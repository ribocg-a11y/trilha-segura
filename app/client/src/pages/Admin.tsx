import { FormEvent, useEffect, useState } from "react";
import { Link } from "wouter";
import { toast } from "sonner";
import AppShell from "@/components/AppShell";
import {
  adminTotals,
  blockPerson,
  createAdminAccount,
  loadAdminDashboard,
  replyHelpRequest,
  unblockPerson,
  type AdminDashboard,
  type HelpRow,
} from "@/lib/admin-sheet";

export default function Admin() {
  const [dashboard, setDashboard] = useState<AdminDashboard | null>(null);
  const [error, setError] = useState("");
  const [blockName, setBlockName] = useState("");
  const [blockRegistration, setBlockRegistration] = useState("");
  const [blockReason, setBlockReason] = useState("");
  const [newLogin, setNewLogin] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [selectedHelp, setSelectedHelp] = useState<HelpRow | null>(null);
  const [reply, setReply] = useState("");
  const totals = dashboard ? adminTotals(dashboard) : null;

  async function refresh() {
    try {
      setDashboard(await loadAdminDashboard());
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível abrir o painel.");
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  async function onBlock(event: FormEvent) {
    event.preventDefault();
    try {
      await blockPerson(blockName, blockRegistration, blockReason);
      setBlockName("");
      setBlockRegistration("");
      setBlockReason("");
      toast.success("Acesso bloqueado");
      await refresh();
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Não foi possível bloquear.");
    }
  }

  async function onCreateAdmin(event: FormEvent) {
    event.preventDefault();
    try {
      await createAdminAccount(newLogin, newPassword);
      setNewLogin("");
      setNewPassword("");
      toast.success("ADM cadastrado");
      await refresh();
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Não foi possível cadastrar o ADM.");
    }
  }

  async function onReply(event: FormEvent) {
    event.preventDefault();
    if (!selectedHelp) return;
    try {
      await replyHelpRequest(selectedHelp.id, reply);
      setReply("");
      setSelectedHelp(null);
      toast.success("Resposta enviada por e-mail");
      await refresh();
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Não foi possível enviar a resposta.");
    }
  }

  return (
    <AppShell eyebrow="GESTÃO DO SISTEMA" title="Administração" active="Administração">
      <section className="prazos-hero">
        <span className="eyebrow">PAINEL DO ADM</span>
        <h1>Acessos, empresas, buscas e pedidos de ajuda</h1>
        <p>Esta área é restrita. Os números vêm da planilha de gestão, compartilhada entre os aparelhos.</p>
        <Link href="/admin/mapa" className="primary-button admin-map-link">Abrir mapa das frentes</Link>
      </section>
      {error && <p className="identity-error">{error}</p>}
      {!dashboard && !error && <p>Carregando o painel…</p>}
      {dashboard && totals && (
        <>
        <div className="admin-totals">
          <div><strong>{totals.people}</strong><span>Pessoas</span></div>
          <div><strong>{totals.companies}</strong><span>Empresas</span></div>
          <div><strong>{totals.accesses}</strong><span>Acessos</span></div>
          <div><strong>{totals.searches}</strong><span>Buscas</span></div>
          <div><strong>{totals.openHelp}</strong><span>Pedidos abertos</span></div>
          <div><strong>{totals.answeredHelp}</strong><span>Pedidos respondidos</span></div>
          <div><strong>{totals.blocked}</strong><span>Bloqueados</span></div>
          <div><strong>{totals.admins}</strong><span>ADMs</span></div>
        </div>
        <div className="admin-grid">
          <section className="admin-card">
            <h2>Pessoas que acessaram</h2>
            <p><strong>{dashboard.peopleCount}</strong> pessoa{dashboard.peopleCount === 1 ? "" : "s"} com nome e matrícula distintos.</p>
            {dashboard.accesses.slice(0, 8).map((item) => (
              <div key={`${item.matricula}-${item.data}`} className="admin-gap">
                <strong>{item.nome}</strong>
                <span>{item.matricula} · {item.empresa}</span>
                <span>{item.data ? new Date(item.data).toLocaleString("pt-BR") : ""}</span>
              </div>
            ))}
          </section>
          <section className="admin-card">
            <h2>Empresas</h2>
            {dashboard.companies.length === 0 && <p>Nenhuma empresa registrada ainda.</p>}
            {dashboard.companies.map((item) => (
              <div key={item.name} className="admin-row"><strong>{item.name}</strong><span>{item.count}</span></div>
            ))}
          </section>
          <section className="admin-card">
            <h2>Mais pesquisado no Buscar</h2>
            {dashboard.topSearches.length === 0 && <p>Ainda não há busca registrada.</p>}
            {dashboard.topSearches.map((item) => (
              <div key={item.text} className="admin-row"><strong>{item.text}</strong><span>{item.count}</span></div>
            ))}
          </section>
          <section className="admin-card">
            <h2>Pedidos de ajuda</h2>
            <p>{dashboard.openHelp} aberto{dashboard.openHelp === 1 ? "" : "s"} · {dashboard.answeredHelp} respondido{dashboard.answeredHelp === 1 ? "" : "s"}.</p>
            {dashboard.helps.length === 0 && <p>Nenhum pedido chegou ainda.</p>}
            {dashboard.helps.map((item) => (
              <button key={item.id} type="button" className="admin-gap admin-help-button" onClick={() => { setSelectedHelp(item); setReply(item.resposta); }}>
                <strong>{item.pergunta}</strong>
                <span>{item.email} · {item.status}</span>
              </button>
            ))}
          </section>
          {selectedHelp && (
            <section className="admin-card admin-card-wide">
              <h2>Responder pedido</h2>
              <p><strong>E-mail.</strong> {selectedHelp.email}</p>
              <p><strong>Pergunta.</strong> {selectedHelp.pergunta}</p>
              <form className="admin-form" onSubmit={onReply}>
                <label>
                  Resposta
                  <textarea value={reply} onChange={(event) => setReply(event.target.value)} rows={5} />
                </label>
                <button className="primary-button" type="submit">Enviar resposta por e-mail</button>
              </form>
            </section>
          )}
          <section className="admin-card">
            <h2>Pessoas bloqueadas</h2>
            {dashboard.blocked.length === 0 && <p>Ninguém está bloqueado.</p>}
            {dashboard.blocked.map((item) => (
              <div key={`${item.nome}-${item.matricula}`} className="admin-gap">
                <strong>{item.nome}</strong>
                <span>{item.matricula} · {item.motivo}</span>
                <button type="button" className="text-button" onClick={() => void unblockPerson(item.nome, item.matricula).then(refresh)}>Desbloquear</button>
              </div>
            ))}
            <form className="admin-form" onSubmit={onBlock}>
              <label>Nome<input value={blockName} onChange={(event) => setBlockName(event.target.value)} /></label>
              <label>Matrícula<input value={blockRegistration} onChange={(event) => setBlockRegistration(event.target.value)} /></label>
              <label>Motivo<input value={blockReason} onChange={(event) => setBlockReason(event.target.value)} /></label>
              <button className="primary-button" type="submit">Bloquear acesso</button>
            </form>
          </section>
          <section className="admin-card">
            <h2>ADMs cadastrados</h2>
            {dashboard.admins.map((item) => (
              <div key={item.login} className="admin-row"><strong>{item.login}</strong><span>{item.ativo ? "ativo" : "inativo"}</span></div>
            ))}
            <form className="admin-form" onSubmit={onCreateAdmin}>
              <label>Novo login<input value={newLogin} onChange={(event) => setNewLogin(event.target.value)} /></label>
              <label>Senha<input type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} /></label>
              <button className="primary-button" type="submit">Cadastrar ADM</button>
            </form>
          </section>
        </div>
        </>
      )}
    </AppShell>
  );
}
