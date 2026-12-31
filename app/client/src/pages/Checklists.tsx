import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import AppShell from "@/components/AppShell";
import { loadAcervoCatalog, type CatalogItem } from "@/lib/acervo-catalog";
import {
  activityHue,
  activityIcon,
  activityMapProgress,
  CHECKLIST_GOLDEN_RULE_SHORT,
} from "@/lib/checklist-map";
import { resolveAllContentSlots } from "@/lib/content-slots";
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
          <span className="mind-map-swatch missing">Falta ver</span>
          <span className="mind-map-swatch seen">Visto</span>
          <span className="mind-map-swatch gap">Lacuna</span>
        </div>
        <div className="mind-map-stage">
          <div className="mind-map-center">
            <h1>Riscos críticos</h1>
            <p className="mind-map-golden-short">{CHECKLIST_GOLDEN_RULE_SHORT}</p>
            <p className="mind-map-shift-note">
              {formatShiftDate(context.date)} · {context.shiftLabel} · {missingCount} incompletos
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
                      <Icon size={18} strokeWidth={2.2} />
                    </span>
                    <span className="mind-map-node-copy">
                      <strong>{slot.activityName}</strong>
                    </span>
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
