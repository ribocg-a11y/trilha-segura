import { travouTextFromGap, type TravouDraft } from "./ai-help";
import {
  resolveAllContentSlots,
  SLOT_STATE_LABEL,
  type CatalogSnapshotItem,
  type ResolvedContentSlot,
} from "./content-slots";
import { readCurrentShiftTravouRecords, readCurrentShiftVerifications } from "./local-store";
import {
  currentShiftContext,
  SHIFT_LABEL,
  VERIFICATION_STATE_LABEL,
  type ShiftContext,
  type ShiftVerificationRecord,
} from "./shift-verification";
import { TRAVOU_OWNER, type TravouRecord } from "./travou";

export type SlotReadiness = {
  slots: ResolvedContentSlot[];
  normaGeral: ResolvedContentSlot[];
  aguardandoNexa: ResolvedContentSlot[];
  padraoNexa: ResolvedContentSlot[];
};

export type AdminTravouGap = {
  id: string;
  activityName: string;
  couldNotShow: string;
  reason: string;
  owner: string;
  copyText: string;
  draft: TravouDraft | null;
};

export type AdminShiftReadiness = {
  context: ShiftContext;
  verifications: ShiftVerificationRecord[];
  verificationCount: number;
  travou: TravouRecord[];
  travouCount: number;
  gapsWithoutOwner: AdminTravouGap[];
};

function ownerIsOpen(owner: string | null | undefined) {
  if (!owner?.trim()) return true;
  return /a validar|em aberto|sem dono|ainda não/i.test(owner);
}

function missingControls(record: ShiftVerificationRecord) {
  return record.controls.filter((control) => control.state === "nao_consigo_mostrar").map((control) => control.title);
}

function travouCoversGap(travou: TravouRecord, verification: ShiftVerificationRecord) {
  if (travou.activityId !== verification.activityId) return false;
  const missing = missingControls(verification);
  if (travou.controlTitle && missing.includes(travou.controlTitle)) return true;
  return missing.includes(travou.couldNotShow) || travou.couldNotShow === verification.activityName;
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

export function summarizeAdminShiftReadiness(input: {
  now?: Date;
  verifications?: ShiftVerificationRecord[];
  travou?: TravouRecord[];
}): AdminShiftReadiness {
  const now = input.now ?? new Date();
  const context = currentShiftContext(now);
  const verifications = input.verifications ?? readCurrentShiftVerifications(now);
  const travou = input.travou ?? readCurrentShiftTravouRecords(now);
  const openTravou = travou.filter((record) => ownerIsOpen(record.owner));
  const uncoveredGaps = verifications.filter(
    (record) => record.state === "lacuna" && !travou.some((item) => travouCoversGap(item, record)),
  );

  const gapsWithoutOwner: AdminTravouGap[] = [
    ...openTravou.map((record) => ({
      id: record.id,
      activityName: record.activityName,
      couldNotShow: record.couldNotShow,
      reason: record.reason,
      owner: record.owner,
      copyText: record.copyText,
      draft: travouTextFromGap({
        activityName: record.activityName,
        activityId: record.activityId,
        control: record.controlTitle || record.couldNotShow,
        reason: record.reason,
        date: record.date,
        shift: SHIFT_LABEL[record.shift],
      }),
    })),
    ...uncoveredGaps.map((record) => {
      const couldNotShow = missingControls(record).join("; ") || record.activityName;
      return {
        id: `gap-${record.activityId}-${record.date}-${record.shift}`,
        activityName: record.activityName,
        couldNotShow,
        reason: "Lacuna da verificação deste turno ainda sem registro Travou",
        owner: TRAVOU_OWNER,
        copyText: "",
        draft: travouTextFromGap({
          activityName: record.activityName,
          activityId: record.activityId,
          control: couldNotShow,
          reason: "Não consigo mostrar a barreira neste turno",
          date: record.date,
          shift: SHIFT_LABEL[record.shift],
        }),
      };
    }),
  ];

  return {
    context,
    verifications,
    verificationCount: verifications.length,
    travou,
    travouCount: travou.length,
    gapsWithoutOwner,
  };
}

export { SLOT_STATE_LABEL, VERIFICATION_STATE_LABEL, SHIFT_LABEL };
