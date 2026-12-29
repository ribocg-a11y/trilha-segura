import { Link } from "wouter";
import AppShell from "@/components/AppShell";
import { libraryThemes } from "@/lib/support-data";

export default function Library() {
  return (
    <AppShell eyebrow="CONSULTA POR TEMA" title="Vazante · Biblioteca" active="Documentos">
      <section className="prazos-hero">
        <span className="eyebrow">BIBLIOTECA</span>
        <h1>Explore por tema, sem pressa</h1>
        <p>Cada tema abre uma área já existente do App. O conteúdo continua marcado como recebido, piloto ou pendente.</p>
      </section>
      <div className="support-list">
        {libraryThemes.map((theme) => (
          <Link key={theme.id} href={theme.href} className="prazo-item">
            <div>
              <h3>{theme.title}</h3>
              <p>{theme.detail}</p>
            </div>
          </Link>
        ))}
      </div>
    </AppShell>
  );
}
