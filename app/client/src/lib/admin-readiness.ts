import { travouTextFromGap, type TravouDraft, type VerificationGapInput } from "./ai-help";
import {
  resolveAllContentSlots,
  SLOT_STATE_LABEL,
  type CatalogSnapshotItem,
  type ResolvedContentSlot,
} from "./content-slots";

export const SHIFT_VERIFICATION_STORE_KEYS = [
  "trilha-shift-verifications",
  "trilha-shift-verification",
] as const;

export const TRAVOU_STORE_KEYS = ["trilha-travou", "trilha-travou-records"] as const;

export const FLOW_COUNT_UNAVAILABLE =
  "Ainda não disponível neste aparelho. O fluxo ainda não gravou registro, então o painel não mostra zero como se a verificação ou o Travou já tivessem rodado.";

export type StoreReader = {
  getItem(key: string): string | null;
};

export type SlotReadiness = {
  slots: ResolvedContentSlot[];
  normaGeral: ResolvedContentSlot[];
  aguardandoNexa: ResolvedContentSlot[];
  padraoNexa: ResolvedContentSlot[];
};

export type FlowCount =
  | { available: false; message: string }
  | { available: true; count: number };

export type TravouGapView = {
  id: string;
  draft: TravouDraft;
  ownerOpen: boolean;
};

function defaultStore(): StoreReader | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

function readStoreValue(store: StoreReader | null, keys: readonly string[]) {
  if (!store) return { present: false as const, value: null };
  for (const key of keys) {
    const raw = store.getItem(key);
    if (raw == null) continue;
    try {
      return { present: true as const, value: JSON.parse(raw) as unknown };
    } catch {
      return { present: true as const, value: null };
    }
  }
  return { present: false as const, value: null };
}

function asRecords(value: unknown): Record<string, unknown>[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object");
  }
  if (value && typeof value === "object") {
    return Object.values(value as Record<string, unknown>).filter(
      (item): item is Record<string, unknown> => Boolean(item) && typeof item === "object",
    );
  }
  return [];
}

function textField(record: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return null;
}

function nestedControls(record: Record<string, unknown>) {
  return Array.isArray(record.controls)
    ? record.controls.filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
    : [];
}

function isGapRecord(record: Record<string, unknown>) {
  const state = textField(record, ["state", "status", "result", "value"])?.toLowerCase() ?? "";
  if (record.gap === true || record.cannotShow === true || record.lacuna === true) return true;
  if (["gap", "lacuna", "nao consigo", "não consigo mostrar"].some((token) => state.includes(token))) return true;
  return nestedControls(record).some((control) => {
    const controlState = textField(control, ["state", "status"])?.toLowerCase() ?? "";
    return ["nao_consigo_mostrar", "não consigo mostrar", "lacuna", "gap"].some((token) => controlState.includes(token));
  });
}

function ownerIsOpen(record: Record<string, unknown>) {
  const owner = textField(record, ["owner", "dono", "responsavel", "responsável"]);
  if (!owner) return true;
  return /a validar|em aberto|sem dono|ainda não/i.test(owner);
}

function gapFromRecord(record: Record<string, unknown>): VerificationGapInput {
  const missingControls = nestedControls(record)
    .filter((control) => {
      const controlState = textField(control, ["state", "status"])?.toLowerCase() ?? "";
      return ["nao_consigo_mostrar", "não consigo mostrar", "lacuna", "gap"].some((token) => controlState.includes(token));
    })
    .map((control) => textField(control, ["title", "control", "name"]))
    .filter((title): title is string => Boolean(title));
  return {
    activityName: textField(record, ["activityName", "activity", "atividade"]),
    activityId: textField(record, ["activityId"]),
    control: textField(record, ["control", "controle", "barrier", "barreira"]) ?? (missingControls.join("; ") || null),
    reason: textField(record, ["reason", "motivo", "gapReason"]),
    date: textField(record, ["date", "data"]),
    shift: textField(record, ["shift", "turno"]),
  };
}

export function groupSlotsForAdmin(slots: ResolvedContentSlot[]): SlotReadiness {
  return {
    slots,
    normaGeral: slots.filter((slot) => slot.visibleStates.includes("norma_geral")),
    aguardandoNexa: slots.filter((slot) => slot.waitingForNexa || slot.visibleStates.includes("aguardando_nexa")),
    padraoNexa: slots.filter((slot) => slot.state === "padrao_nexa"),
  };
}

export function resolveAdminSlotReadiness(catalog: CatalogSnapshotItem[] = []) {
  return groupSlotsForAdmin(resolveAllContentSlots(catalog));
}

export function readShiftVerificationCount(store: StoreReader | null = defaultStore()): FlowCount {
  const stored = readStoreValue(store, SHIFT_VERIFICATION_STORE_KEYS);
  if (!stored.present) return { available: false, message: FLOW_COUNT_UNAVAILABLE };
  return { available: true, count: asRecords(stored.value).length };
}

export function readTravouReadiness(store: StoreReader | null = defaultStore()): {
  gapsWithoutOwner: FlowCount;
  drafts: TravouGapView[];
} {
  const travou = readStoreValue(store, TRAVOU_STORE_KEYS);
  const shift = readStoreValue(store, SHIFT_VERIFICATION_STORE_KEYS);
  if (!travou.present && !shift.present) {
    return { gapsWithoutOwner: { available: false, message: FLOW_COUNT_UNAVAILABLE }, drafts: [] };
  }

  const records = [
    ...(travou.present ? asRecords(travou.value) : []),
    ...(shift.present ? asRecords(shift.value).filter(isGapRecord) : []),
  ];
  const open = records.filter(ownerIsOpen);
  const drafts = open.flatMap((record, index) => {
    const draft = travouTextFromGap(gapFromRecord(record));
    if (!draft) return [];
    return [{ id: textField(record, ["id"]) ?? `travou-${index}`, draft, ownerOpen: true }];
  });

  return {
    gapsWithoutOwner: { available: true, count: open.length },
    drafts,
  };
}

export { SLOT_STATE_LABEL };
