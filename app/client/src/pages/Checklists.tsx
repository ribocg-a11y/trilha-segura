import { useEffect, useState } from "react";
import { Link } from "wouter";
import AppShell from "@/components/AppShell";
import { loadAcervoCatalog, type CatalogItem } from "@/lib/acervo-catalog";
import { resolveAllContentSlots, SLOT_STATE_LABEL } from "@/lib/content-slots";
import { TST_CHECK_PURPOSE } from "@/lib/tst-check";

export default function Checklists() {
  const [catalogItems, setCatalogItems] = useState<CatalogItem[]>([]);

  useEffect(() => {
    void loadAcervoCatalog().then((catalog) => setCatalogItems(catalog.itens)).catch(() => setCatalogItems([]));
  }, []);

  const slots = resolveAllContentSlots(catalogItems);

  return (
    <AppShell eyebrow="VERIFICAÇÃO DE CAMPO" title="Vazante · Checklists" active="Checklists">
      <section className="prazos-hero">
        <span className="eyebrow">CHECKLISTS</span>
        <h1>Confira a barreira antes de avançar</h1>
        <p>{TST_CHECK_PURPOSE} A lista abre pelos controles indispensáveis. Sem o documento Nexa da atividade, o App testa o fluxo com norma geral marcada como teste.</p>
      </section>
      <div className="support-list">
        {slots.map((slot) => (
          <Link key={slot.activityId} href={`/checklists/${slot.activityId}`} className="prazo-item">
            <div>
              {slot.stateLabels.map((label) => (
                <span key={label} className={slot.state === "padrao_nexa" ? "status-tag received" : "status-tag warning"}>{label}</span>
              ))}
              <h3>{slot.activityName}</h3>
              <p>{slot.severeEvent}</p>
              <small>{slot.sourceLabel}</small>
              {slot.waitingForNexa && <small>{SLOT_STATE_LABEL.aguardando_nexa}: {slot.nexaDocumentCode}</small>}
            </div>
          </Link>
        ))}
      </div>
    </AppShell>
  );
}
