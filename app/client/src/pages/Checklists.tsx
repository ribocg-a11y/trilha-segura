import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import AppShell from "@/components/AppShell";
import { loadAcervoCatalog, type CatalogItem } from "@/lib/acervo-catalog";
import {
  activityHue,
  activityIcon,
  activityMapProgress,
  CHECKLIST_MAP_HOWTO,
  CHECKLIST_MAP_PURPOSE,
} from "@/lib/checklist-map";
import { resolveAllContentSlots, SLOT_STATE_LABEL } from "@/lib/content-slots";
import { readCurrentShiftVerifications } from "@/lib/local-store";
import { currentShiftContext, formatShiftDate } from "@/lib/shift-verification";

export default function Checklists() {
  const [catalogItems, setCatalogItems] = useState<CatalogItem[]>([]);
  const [now] = useState(() => new Date());
  const context = useMemo(() => currentShiftContext(now), [now]);

  useEffect(() => {
    void loadAcervoCatalog().then((catalog) => setCatalogItems(catalog.itens)).catch(() => setCatalogItems([]));
  }, []);

  const slots = resolveAllContentSlots(catalogItems);
  const records = readCurrentShiftVerifications(now);
  const missingCount = slots.filter((slot) => {
    const record = records.find((item) => item.activityId === slot.activityId);
    return activityMapProgress(record, slot.controls.length).tone !== "seen";
  }).length;

  return (
    <AppShell eyebrow="VERIFICAÇÃO DE CAMPO" title="Vazante · Checklists" active="Checklists">
      <section
        className="mind-map risk-mind-map"
        data-map-complete={missingCount === 0 ? "true" : "false"}
      >
        <div className="mind-map-legend" aria-label="Cores do mapa">
          <span className="mind-map-swatch missing">Ainda falta ver</span>
          <span className="mind-map-swatch seen">Já visto</span>
          <span className="mind-map-swatch gap">Ainda falta garantir</span>
        </div>
        <div className="mind-map-stage">
          <div className="mind-map-center">
            <span className="eyebrow">MAPA DOS RISCOS CRÍTICOS</span>
            <h1>O que ainda falta garantir neste turno</h1>
            <p className="mind-map-purpose">{CHECKLIST_MAP_PURPOSE}</p>
            <p className="mind-map-howto">{CHECKLIST_MAP_HOWTO}</p>
            <p className="mind-map-shift-note">
              {formatShiftDate(context.date)} · turno {context.shiftLabel}. {missingCount} de {slots.length} mapas ainda incompletos.
            </p>
          </div>
          <div className="mind-map-branches risk-branches" role="list">
            {slots.map((slot, index) => {
              const record = records.find((item) => item.activityId === slot.activityId);
              const progress = activityMapProgress(record, slot.controls.length);
              const Icon = activityIcon(slot.activityId);
              return (
                <Link
                  key={slot.activityId}
                  href={`/checklists/${slot.activityId}`}
                  role="listitem"
                  className={`mind-map-branch ${progress.tone} ${progress.seen + progress.gaps > 0 ? "formed" : "incomplete"} ${index % 2 === 0 ? "left" : "right"}`}
                  style={{ ["--map-hue" as string]: activityHue(slot.activityId) }}
                  data-activity-id={slot.activityId}
                  data-map-tone={progress.tone}
                >
                  <span className="mind-map-connector" aria-hidden />
                  <span className="mind-map-node">
                    <span className="mind-map-node-icon" aria-hidden>
                      <Icon size={20} strokeWidth={2.2} />
                    </span>
                    <span className="mind-map-node-copy">
                      <strong>{slot.activityName}</strong>
                      <small>{progress.label} · {progress.seen + progress.gaps}/{progress.total}</small>
                    </span>
                  </span>
                  <span className="mind-map-branch-event">{slot.severeEvent}</span>
                  <span className="mind-map-branch-meta">
                    {slot.stateLabels.map((label) => (
                      <span key={label} className={slot.state === "padrao_nexa" ? "status-tag received" : "status-tag warning"}>{label}</span>
                    ))}
                    {slot.waitingForNexa && <small>{SLOT_STATE_LABEL.aguardando_nexa}: {slot.nexaDocumentCode}</small>}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </AppShell>
  );
}
