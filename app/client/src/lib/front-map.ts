import { criticalActivities } from "@/lib/pilot-data";
import { currentShiftContext, type ShiftId } from "@/lib/shift-verification";

export const FRONT_MAP_EVENT = "trilha-front-map";
export const FRONT_CHECKIN_KEY = "trilha-front-checkins";
export const SITE_CENTER = { lat: -17.9541826, lng: -46.8480885 };
export const SITE_ZOOM = 15;

export type FrontRole = "colaborador" | "lideranca" | "tst";
export type TstAnswer = "sim" | "nao" | "nao_sei";
export type RiskGrade = "critico" | "rotina";
export type ShiftLetter = "A" | "B" | "C" | "D" | "E";

export const SHIFT_LETTERS: ShiftLetter[] = ["A", "B", "C", "D", "E"];

export function isShiftLetter(value: unknown): value is ShiftLetter {
  return value === "A" || value === "B" || value === "C" || value === "D" || value === "E";
}

export type SiteArea = {
  id: string;
  name: string;
  kind: "superficie" | "subsolo";
  source: string;
};

export type FrontCheckin = {
  id: string;
  name: string;
  registration: string;
  company: string;
  role: FrontRole;
  areaId: string;
  activityId: string;
  activityName: string;
  risk: RiskGrade;
  tstAccompanying: TstAnswer;
  shiftLetter?: ShiftLetter;
  latitude?: number;
  longitude?: number;
  accuracyMeters?: number;
  date: string;
  shift: ShiftId;
  active: boolean;
  updatedAt: string;
};

export type FrontSummary = {
  area: SiteArea;
  peopleCount: number;
  companies: string[];
  risk: RiskGrade | "vazio";
  riskLabel: string;
  tst: "presente" | "declarado" | "ausente" | "sem_informacao";
  people: FrontCheckin[];
};

export const SITE_AREAS: SiteArea[] = [
  { id: "acesso", name: "Acesso e portaria", kind: "superficie", source: "Área pública do sítio. A frente oficial ainda será validada pela unidade." },
  { id: "escritorio", name: "Escritório e apoio", kind: "superficie", source: "Área pública do sítio. A frente oficial ainda será validada pela unidade." },
  { id: "oficina", name: "Oficina e laboratório", kind: "superficie", source: "Parecer FEAM da USICON cita oficina de manutenção e laboratório químico." },
  { id: "britagem", name: "Britagem", kind: "superficie", source: "Parecer FEAM da USICON cita britagem W." },
  { id: "moagem", name: "Moagem", kind: "superficie", source: "Parecer FEAM da USICON cita moagem W e moagem." },
  { id: "flotacao", name: "Flotação", kind: "superficie", source: "Parecer FEAM da USICON cita flotação Pb/Ag e flotação Zn." },
  { id: "filtracao", name: "Filtração", kind: "superficie", source: "Parecer FEAM da USICON cita filtração." },
  { id: "pilha", name: "Pilha e pátio", kind: "superficie", source: "Parecer FEAM da USICON cita pilha de material britado e homogeneizado." },
  { id: "cava", name: "Cava", kind: "superficie", source: "Relatório técnico cita cavas históricas e áreas de cava da operação." },
  { id: "mina-vazante", name: "Mina subterrânea Vazante", kind: "subsolo", source: "Nexa RI e relatório técnico: mina subterrânea Vazante. GPS do celular não confirma o subsolo." },
  { id: "extremo-norte", name: "Extremo Norte", kind: "subsolo", source: "Relatório técnico: mina subterrânea Extremo Norte. GPS do celular não confirma o subsolo." },
  { id: "aroeira", name: "Barragem Aroeira", kind: "superficie", source: "Parecer FEAM cita a Barragem Aroeira." },
];

export const MAP_ACTIVITIES = [
  { id: "rotina", name: "Atividade sem risco crítico declarado", risk: "rotina" as const },
  ...criticalActivities.map((item) => ({ id: item.id, name: item.name, risk: "critico" as const })),
];

export function siteArea(id: string) {
  return SITE_AREAS.find((item) => item.id === id);
}

export function mapActivity(id: string) {
  return MAP_ACTIVITIES.find((item) => item.id === id);
}

function notify() {
  window.dispatchEvent(new Event(FRONT_MAP_EVENT));
}

export function readFrontCheckins(): FrontCheckin[] {
  try {
    const value = JSON.parse(localStorage.getItem(FRONT_CHECKIN_KEY) ?? "[]");
    return Array.isArray(value) ? value.filter(isFrontCheckin) : [];
  } catch {
    return [];
  }
}

export function writeFrontCheckins(items: FrontCheckin[]) {
  localStorage.setItem(FRONT_CHECKIN_KEY, JSON.stringify(items.slice(0, 400)));
  notify();
  return items;
}

export function isFrontCheckin(value: unknown): value is FrontCheckin {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<FrontCheckin>;
  return Boolean(
    item.id &&
    item.name &&
    item.registration &&
    item.company &&
    item.areaId &&
    item.activityId &&
    item.date &&
    item.shift &&
    typeof item.active === "boolean" &&
    item.updatedAt,
  );
}

export function latestCheckins(items: FrontCheckin[]) {
  const latest = new Map<string, FrontCheckin>();
  for (const item of items) {
    const key = item.registration.trim().toUpperCase();
    const current = latest.get(key);
    if (!current || current.updatedAt < item.updatedAt) latest.set(key, item);
  }
  return [...latest.values()];
}

export function currentShiftCheckins(items: FrontCheckin[], now = new Date()) {
  const context = currentShiftContext(now);
  return latestCheckins(items).filter((item) => item.active && item.date === context.date && item.shift === context.shift);
}

export function saveFrontCheckin(input: Omit<FrontCheckin, "id" | "date" | "shift" | "active" | "updatedAt" | "shiftLetter"> & { shiftLetter: ShiftLetter; now?: Date }) {
  if (!isShiftLetter(input.shiftLetter)) throw new Error("Informe a letra do turno.");
  const now = input.now ?? new Date();
  const context = currentShiftContext(now);
  const record: FrontCheckin = {
    id: crypto.randomUUID(),
    name: input.name.trim(),
    registration: input.registration.trim().toUpperCase(),
    company: input.company.trim(),
    role: input.role,
    areaId: input.areaId,
    activityId: input.activityId,
    activityName: input.activityName,
    risk: input.risk,
    tstAccompanying: input.tstAccompanying,
    shiftLetter: input.shiftLetter,
    latitude: input.latitude,
    longitude: input.longitude,
    accuracyMeters: input.accuracyMeters,
    date: context.date,
    shift: context.shift,
    active: true,
    updatedAt: now.toISOString(),
  };
  const next = [record, ...readFrontCheckins().filter((item) => item.registration !== record.registration)];
  writeFrontCheckins(next);
  return record;
}

export function checkoutFront(registration: string, now = new Date()) {
  const key = registration.trim().toUpperCase();
  const next = readFrontCheckins().map((item) => (
    item.registration === key ? { ...item, active: false, updatedAt: now.toISOString() } : item
  ));
  writeFrontCheckins(next);
  return next;
}

export function mergeCheckins(local: FrontCheckin[], remote: FrontCheckin[]) {
  return latestCheckins([...remote, ...local]);
}

function tstState(people: FrontCheckin[]): FrontSummary["tst"] {
  if (people.some((item) => item.role === "tst")) return "presente";
  if (people.some((item) => item.tstAccompanying === "sim")) return "declarado";
  if (people.some((item) => item.tstAccompanying === "nao")) return "ausente";
  return "sem_informacao";
}

export function summarizeFronts(items: FrontCheckin[], now = new Date()): FrontSummary[] {
  const current = currentShiftCheckins(items, now);
  return SITE_AREAS.map((area) => {
    const people = current.filter((item) => item.areaId === area.id);
    const companies = [...new Set(people.map((item) => item.company).filter(Boolean))];
    const critical = people.find((item) => item.risk === "critico");
    return {
      area,
      peopleCount: people.length,
      companies,
      risk: people.length === 0 ? "vazio" : critical ? "critico" : "rotina",
      riskLabel: people.length === 0 ? "Sem check-in neste turno" : critical ? `Risco crítico · ${critical.activityName}` : "Sem risco crítico declarado",
      tst: people.length === 0 ? "sem_informacao" : tstState(people),
      people,
    };
  });
}

export function tstLabel(value: FrontSummary["tst"]) {
  if (value === "presente") return "TST na frente";
  if (value === "declarado") return "TST declarado, ainda sem check-in de TST";
  if (value === "ausente") return "Sem TST acompanhando";
  return "TST sem informação";
}

export function roleLabel(role: FrontRole) {
  if (role === "tst") return "TST";
  if (role === "lideranca") return "Liderança";
  return "Colaborador";
}

export function shiftLetterLabel(letter: ShiftLetter | undefined) {
  return letter ? `Turno ${letter}` : "Letra do turno não informada";
}
