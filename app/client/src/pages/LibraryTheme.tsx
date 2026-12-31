import { Link, useRoute } from "wouter";
import AppShell from "@/components/AppShell";
import { findLibraryTheme } from "@/lib/support-data";

export default function LibraryTheme() {
  const [, params] = useRoute("/biblioteca/:themeId");
  const theme = findLibraryTheme(params?.themeId);

  if (!theme) {
    return (
      <AppShell eyebrow="CONSULTA POR TEMA" title="Tema não encontrado" active="Documentos">
        <p>Este tema ainda não está na Biblioteca.</p>
        <Link href="/biblioteca" className="page-back-link">Voltar à biblioteca</Link>
      </AppShell>
    );
  }

  return (
    <AppShell eyebrow="CONSULTA POR TEMA" title={theme.title} active="Documentos">
      <section className="prazos-hero">
        <span className="eyebrow">BIBLIOTECA · {theme.title.toUpperCase()}</span>
        <h1>{theme.title}</h1>
        <p>{theme.intro}</p>
      </section>
      {theme.gap && <div className="prazos-warning"><span>{theme.gap}</span></div>}
      <Link href="/biblioteca" className="page-back-link">Voltar à biblioteca</Link>
      {theme.screens.length > 0 && (
        <section>
          <div className="section-head">
            <div>
              <span className="eyebrow">NO APP</span>
              <h2>Telas deste tema</h2>
            </div>
          </div>
          <div className="support-list">
            {theme.screens.map((item) => (
              <Link key={item.href} href={item.href} className="prazo-item">
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.detail}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
      <section>
        <div className="section-head">
          <div>
            <span className="eyebrow">PADRÃO NEXA</span>
            <h2>Documentos oficiais</h2>
          </div>
        </div>
        <div className="support-list">
          {theme.documents.map((item) => (
            <Link key={item.href} href={item.href} className="prazo-item">
              <div>
                {item.code && <span className="status-tag warning">{item.code}</span>}
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
