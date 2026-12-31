import { loadAcervoCatalog, type CatalogItem } from "./acervo-catalog";
import { GENERAL_STANDARD_NOTICE, getGeneralStandard, type GeneralStandardControl } from "./general-standards";
import { criticalActivities } from "./pilot-data";

export type ContentSlotState = "norma_geral" | "aguardando_nexa" | "padrao_nexa";

export const SLOT_STATE_LABEL: Record<ContentSlotState, string> = {
  norma_geral: "Norma geral de teste",
  aguardando_nexa: "Aguardando documento Nexa",
  padrao_nexa: "Padrão Nexa",
};

export type SlotControl = GeneralStandardControl;

export type CatalogSnapshotItem = Pick<CatalogItem, "id" | "codigo" | "titulo" | "revisao">;

export type ResolvedContentSlot = {
  activityId: string;
  activityName: string;
  state: ContentSlotState;
  visibleStates: ContentSlotState[];
  stateLabels: string[];
  waitingForNexa: boolean;
  nexaDocumentCode: string;
  nexaDocumentTitle: string;
  nexaDocument: CatalogSnapshotItem | null;
  severeEvent: string;
  controls: SlotControl[];
  sourceKind: "norma_geral" | "nexa";
  sourceLabel: string;
  notice: string;
  photoApprovesActivity: false;
  aiPublishesRule: false;
};

type NexaSlotContent = {
  severeEvent: string;
  controls: SlotControl[];
};

const NEXA_PROTOCOL_BY_ACTIVITY: Record<string, { code: string; title: string }> = {
  altura: { code: "PG-SUS-SSO-089-PT", title: "Protocolo de Risco de Trabalho em Altura" },
  confinado: { code: "PG-SUS-SSO-090-PT", title: "Protocolo de Risco de Espaços Confinados" },
  cargas: { code: "PG-SUS-SSO-091-PT", title: "Protocolo de Risco de Cargas Suspensas" },
  energias: { code: "PG-SUS-SSO-092-PT", title: "Protocolo de Risco de Liberação de Energias" },
  moveis: { code: "PG-SUS-SSO-093-PT", title: "Protocolo de Risco de Equipamentos Móveis" },
  veiculos: { code: "PG-SUS-SSO-094-PT", title: "Protocolo de Risco de Veículos Automotores" },
  explosivos: { code: "PG-SUS-SSO-095-PT", title: "Protocolo de Risco de Explosivos" },
  eletricidade: { code: "PG-SUS-SSO-097-PT", title: "Protocolo de Risco de Eletricidade" },
  quimicos: { code: "PG-SUS-SSO-098-PT", title: "Protocolo de Risco de Produtos Químicos Perigosos" },
  pressurizados: { code: "PG-SUS-SSO-099-PT", title: "Protocolo de Risco de Sistemas Pressurizados" },
  macico: { code: "PG-SUS-SSO-100-PT", title: "Protocolo de Risco de Instabilidade do Maciço Rochoso" },
  avalanche: { code: "PG-SUS-SSO-101-PT", title: "Protocolo de Risco de Avalanche e Inundação Subterrânea" },
  "explosao-sub": { code: "PG-SUS-SSO-102-PT", title: "Protocolo de Risco de Explosão e Incêndio Subterrâneo" },
  gaseificacao: { code: "PG-SUS-SSO-103-PT", title: "Protocolo de Risco de Gaseificação Subterrânea" },
};

const NEXA_CONTENT_BY_CODE: Record<string, NexaSlotContent> = {
  "PG-SUS-SSO-093-PT": {
    severeEvent: "Atropelamento, colisão ou tombamento envolvendo equipamento móvel e pessoas, com potencial de morte.",
    controls: [
      {
        id: "nexa-moveis-autorizacao",
        title: "Operador autorizado e identificado",
        criterion: "Somente pessoa formalmente autorizada opera o equipamento e porta identificação visível validada pela unidade.",
      },
      {
        id: "nexa-moveis-inspecao",
        title: "Inspeção diária antes do uso",
        criterion: "O equipamento teve inspeção diária antes do uso. Item de segurança falho impede a operação.",
      },
      {
        id: "nexa-moveis-cinto",
        title: "Cinto de três pontos e alertas do equipamento",
        criterion: "O cinto de três pontos está em uso e alarme de ré, buzina e iluminação funcionam no deslocamento.",
      },
      {
        id: "nexa-moveis-segregacao",
        title: "Segregação entre pessoas e equipamento",
        criterion: "A circulação segue o plano de tráfego e pessoas ficam fora da trajetória e da zona de operação.",
      },
      {
        id: "nexa-moveis-habilitacao",
        title: "Habilitação compatível com o equipamento",
        criterion: "O operador tem licença válida e compatível com o equipamento, conforme a legislação local.",
      },
    ],
  },
};

export const PHOTO_DOES_NOT_APPROVE = "A foto lê o documento e não aprova a atividade.";
export const AI_DOES_NOT_PUBLISH = "A IA não publica regra.";

function compactCode(value: string) {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function findCatalogDocumentByCode(catalog: CatalogSnapshotItem[], code: string) {
  const wanted = compactCode(code);
  return catalog.find((item) => compactCode(item.codigo) === wanted) ?? null;
}

export function nexaProtocolFor(activityId: string) {
  return NEXA_PROTOCOL_BY_ACTIVITY[activityId] ?? null;
}

function labelsFor(states: ContentSlotState[]) {
  return states.map((state) => SLOT_STATE_LABEL[state]);
}

export function resolveContentSlot(activityId: string, catalog: CatalogSnapshotItem[] = []): ResolvedContentSlot | null {
  const activity = criticalActivities.find((item) => item.id === activityId);
  const protocol = NEXA_PROTOCOL_BY_ACTIVITY[activityId];
  const general = getGeneralStandard(activityId);
  if (!activity || !protocol || !general) return null;

  const nexaDocument = findCatalogDocumentByCode(catalog, protocol.code);
  if (nexaDocument) {
    const extracted = NEXA_CONTENT_BY_CODE[protocol.code];
    const visibleStates: ContentSlotState[] = ["padrao_nexa"];
    return {
      activityId,
      activityName: activity.name,
      state: "padrao_nexa",
      visibleStates,
      stateLabels: labelsFor(visibleStates),
      waitingForNexa: false,
      nexaDocumentCode: protocol.code,
      nexaDocumentTitle: nexaDocument.titulo || protocol.title,
      nexaDocument,
      severeEvent: extracted?.severeEvent ?? `Consulte o evento grave no documento ${protocol.code}.`,
      controls: extracted?.controls ?? [],
      sourceKind: "nexa",
      sourceLabel: `${protocol.code} · ${nexaDocument.revisao || "Padrão Nexa"}`,
      notice: extracted
        ? `Fonte Nexa catalogada: ${protocol.code}. A norma geral de teste desta atividade foi substituída.`
        : `O documento ${protocol.code} entrou no acervo. Leia os controles nesse padrão Nexa. A norma geral de teste não é apresentada como Padrão Nexa.`,
      photoApprovesActivity: false,
      aiPublishesRule: false,
    };
  }

  const visibleStates: ContentSlotState[] = ["norma_geral", "aguardando_nexa"];
  return {
    activityId,
    activityName: activity.name,
    state: "norma_geral",
    visibleStates,
    stateLabels: labelsFor(visibleStates),
    waitingForNexa: true,
    nexaDocumentCode: protocol.code,
    nexaDocumentTitle: protocol.title,
    nexaDocument: null,
    severeEvent: general.severeEvent,
    controls: general.controls,
    sourceKind: "norma_geral",
    sourceLabel: `${general.nr} · ${general.nrTitle} · norma geral de teste`,
    notice: `${GENERAL_STANDARD_NOTICE} Documento Nexa esperado: ${protocol.code}.`,
    photoApprovesActivity: false,
    aiPublishesRule: false,
  };
}

export function resolveAllContentSlots(catalog: CatalogSnapshotItem[] = []) {
  return criticalActivities
    .map((activity) => resolveContentSlot(activity.id, catalog))
    .filter((slot): slot is ResolvedContentSlot => Boolean(slot));
}

export function findResolvedSlot(query: string, catalog: CatalogSnapshotItem[] = []) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return null;
  const activity = criticalActivities.find((item) =>
    [item.name, ...item.aliases].some((alias) => normalized.includes(alias.toLowerCase())),
  );
  return activity ? resolveContentSlot(activity.id, catalog) : null;
}

export function slotControlTitles(slot: ResolvedContentSlot) {
  return slot.controls.map((control) => control.title);
}

export async function loadResolvedContentSlots() {
  const catalog = await loadAcervoCatalog().catch(() => ({ itens: [] as CatalogItem[] }));
  return resolveAllContentSlots(catalog.itens);
}

export async function loadResolvedContentSlot(activityId: string) {
  const catalog = await loadAcervoCatalog().catch(() => ({ itens: [] as CatalogItem[] }));
  return resolveContentSlot(activityId, catalog.itens);
}
