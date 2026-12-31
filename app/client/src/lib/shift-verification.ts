export const SHIFT_TIME_ZONE = "America/Sao_Paulo";
export const FRONT_UNCLASSIFIED = "a_classificar" as const;

export type ShiftId = "manha" | "tarde" | "noite";
export type ControlCheckState = "nao_verificado" | "consigo_mostrar" | "nao_consigo_mostrar";
export type ShiftVerificationState = "nao_verificado" | "consigo_mostrar" | "lacuna";

export type ShiftControlInput = {
  id: string;
  title: string;
  criterion: string;
};

export type ShiftControlRecord = ShiftControlInput & {
  state: ControlCheckState;
};

export type ShiftVerificationRecord = {
  date: string;
  shift: ShiftId;
  activityId: string;
  activityName: string;
  front: typeof FRONT_UNCLASSIFIED;
  state: ShiftVerificationState;
  controls: ShiftControlRecord[];
  updatedAt: string;
  barrier?: import("./barrier-map").HeightBarrierState;
};

export type ShiftContext = {
  date: string;
  shift: ShiftId;
  shiftLabel: string;
  front: typeof FRONT_UNCLASSIFIED;
};

export const SHIFT_LABEL: Record<ShiftId, string> = {
  manha: "Manhã",
  tarde: "Tarde",
  noite: "Noite",
};

export const CONTROL_STATE_LABEL: Record<ControlCheckState, string> = {
  nao_verificado: "Não verificado",
  consigo_mostrar: "Consigo mostrar",
  nao_consigo_mostrar: "Não consigo mostrar",
};

export const VERIFICATION_STATE_LABEL: Record<ShiftVerificationState, string> = {
  nao_verificado: "Não verificado",
  consigo_mostrar: "Consigo mostrar as barreiras deste turno",
  lacuna: "Lacuna aberta",
};

const SHIFT_IDS: ShiftId[] = ["manha", "tarde", "noite"];

export function isShiftId(value: unknown): value is ShiftId {
  return typeof value === "string" && SHIFT_IDS.includes(value as ShiftId);
}

export function isControlCheckState(value: unknown): value is ControlCheckState {
  return value === "nao_verificado" || value === "consigo_mostrar" || value === "nao_consigo_mostrar";
}

export function isShiftVerificationState(value: unknown): value is ShiftVerificationState {
  return value === "nao_verificado" || value === "consigo_mostrar" || value === "lacuna";
}

function zonedParts(now: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: SHIFT_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const read = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "";
  return {
    date: `${read("year")}-${read("month")}-${read("day")}`,
    hour: Number(read("hour")),
  };
}

export function shiftFromHour(hour: number): ShiftId {
  if (hour >= 6 && hour < 14) return "manha";
  if (hour >= 14 && hour < 22) return "tarde";
  return "noite";
}

export function currentShiftContext(now: Date = new Date()): ShiftContext {
  const { date, hour } = zonedParts(now);
  const shift = shiftFromHour(hour);
  return {
    date,
    shift,
    shiftLabel: SHIFT_LABEL[shift],
    front: FRONT_UNCLASSIFIED,
  };
}

export function formatShiftDate(date: string) {
  const [year, month, day] = date.split("-");
  if (!year || !month || !day) return date;
  return `${day}/${month}/${year}`;
}

export function isCurrentShiftRecord(
  record: Pick<ShiftVerificationRecord, "date" | "shift"> | null | undefined,
  context: Pick<ShiftContext, "date" | "shift">,
) {
  return Boolean(record && record.date === context.date && record.shift === context.shift);
}

export function isDatedShiftRecord(value: unknown): value is ShiftVerificationRecord {
  if (!value || typeof value !== "object") return false;
  const record = value as Partial<ShiftVerificationRecord>;
  return (
    typeof record.date === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(record.date) &&
    isShiftId(record.shift) &&
    typeof record.activityId === "string" &&
    record.activityId.length > 0 &&
    typeof record.activityName === "string" &&
    record.front === FRONT_UNCLASSIFIED &&
    isShiftVerificationState(record.state) &&
    Array.isArray(record.controls) &&
    typeof record.updatedAt === "string"
  );
}

export function emptyControls(controls: ShiftControlInput[]): ShiftControlRecord[] {
  return controls.map((control) => ({ ...control, state: "nao_verificado" }));
}

export function blankShiftVerification(
  activityId: string,
  activityName: string,
  controls: ShiftControlInput[],
  context: ShiftContext = currentShiftContext(),
): ShiftVerificationRecord {
  return {
    date: context.date,
    shift: context.shift,
    activityId,
    activityName,
    front: FRONT_UNCLASSIFIED,
    state: "nao_verificado",
    controls: emptyControls(controls),
    updatedAt: new Date().toISOString(),
  };
}

export function mergeControls(stored: ShiftControlRecord[], live: ShiftControlInput[]): ShiftControlRecord[] {
  return live.map((control) => {
    const previous = stored.find((item) => item.id === control.id);
    return {
      ...control,
      state: previous && isControlCheckState(previous.state) ? previous.state : "nao_verificado",
    };
  });
}

export function overallState(controls: ShiftControlRecord[], declared?: ShiftVerificationState): ShiftVerificationState {
  if (controls.some((control) => control.state === "nao_consigo_mostrar")) return "lacuna";
  if (declared === "consigo_mostrar") return "consigo_mostrar";
  if (controls.length > 0 && controls.every((control) => control.state === "consigo_mostrar")) return "consigo_mostrar";
  return "nao_verificado";
}

export function markHappyPath(record: ShiftVerificationRecord): ShiftVerificationRecord {
  const controls = record.controls.map((control) => ({ ...control, state: "consigo_mostrar" as const }));
  return {
    ...record,
    front: FRONT_UNCLASSIFIED,
    state: "consigo_mostrar",
    controls,
    updatedAt: new Date().toISOString(),
  };
}

export function markControlSeen(record: ShiftVerificationRecord, controlId: string): ShiftVerificationRecord {
  const controls = record.controls.map((control) =>
    control.id === controlId ? { ...control, state: "consigo_mostrar" as const } : control,
  );
  return {
    ...record,
    front: FRONT_UNCLASSIFIED,
    state: overallState(controls),
    controls,
    updatedAt: new Date().toISOString(),
  };
}

export function markControlGap(record: ShiftVerificationRecord, controlId: string): ShiftVerificationRecord {
  const controls = record.controls.map((control) =>
    control.id === controlId ? { ...control, state: "nao_consigo_mostrar" as const } : control,
  );
  return {
    ...record,
    front: FRONT_UNCLASSIFIED,
    state: "lacuna",
    controls,
    updatedAt: new Date().toISOString(),
  };
}

export function unmarkControlGap(record: ShiftVerificationRecord, controlId: string): ShiftVerificationRecord {
  const controls = record.controls.map((control) =>
    control.id === controlId ? { ...control, state: "nao_verificado" as const } : control,
  );
  return {
    ...record,
    front: FRONT_UNCLASSIFIED,
    state: overallState(controls),
    controls,
    updatedAt: new Date().toISOString(),
  };
}
