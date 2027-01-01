import { Home } from "lucide-react";
import { useEffect } from "react";
import { Link } from "wouter";
import AppShell from "@/components/AppShell";

export default function NotFound() {
  useEffect(() => {
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex";
    document.head.appendChild(robots);
    return () => robots.remove();
  }, []);

  return (
    <AppShell eyebrow="TRILHA SEGURA" title="Página não encontrada" active="Início">
      <section className="prazos-hero">
        <span className="eyebrow">ENDEREÇO INEXISTENTE</span>
        <h1>Esta página não existe no App</h1>
        <p>O endereço aberto não faz parte da Trilha Segura. Você continua dentro do App e pode voltar ao início.</p>
      </section>
      <Link href="/" className="primary-button">
        <Home size={16} /> Voltar ao início
      </Link>
    </AppShell>
  );
}
