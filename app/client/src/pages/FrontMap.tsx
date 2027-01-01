import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import AppShell from "@/components/AppShell";
import SiteMap from "@/components/SiteMap";
import { currentShiftContext } from "@/lib/shift-verification";
import {
  FRONT_MAP_EVENT,
  currentShiftCheckins,
  readFrontCheckins,
  roleLabel,
  shiftLetterLabel,
  summarizeFronts,
  tstLabel,
  type FrontCheckin,
} from "@/lib/front-map";
import { loadFrontMap, loadLocationMap, type PersonLocation } from "@/lib/admin-sheet";

export default function FrontMap() {
  const shift = currentShiftContext();
  const [local, setLocal] = useState(readFrontCheckins);
  const [remote, setRemote] = useState<FrontCheckin[]>([]);
  const [locations, setLocations] = useState<PersonLocation[]>([]);
  const [sharedReady, setSharedReady] = useState(false);
  const [sharedNote, setSharedNote] = useState("O mapa do ADM junta os check-ins da planilha de gestão.");
  const [companyFilter, setCompanyFilter] = useState("todas");
  const [riskFilter, setRiskFilter] = useState("todos");
  const [tstFilter, setTstFilter] = useState("todos");
  const [letterFilter, setLetterFilter] = useState("todas");
  const [selected, setSelected] = useState<string | null>(null);

  const items = sharedReady ? remote : local;
  const summaries = useMemo(() => summarizeFronts(items), [items]);
  const current = currentShiftCheckins(items);
  const companies = [...new Set(current.map((item) => item.company))];
  const letters = [...new Set(current.map((item) => item.shiftLetter).filter(Boolean))];
  const visible = summaries.filter((item) => {
    if (companyFilter !== "todas" && !item.companies.includes(companyFilter)) return false;
    if (riskFilter !== "todos" && item.risk !== riskFilter) return false;
    if (tstFilter === "sem-tst" && item.tst !== "ausente") return false;
    if (tstFilter === "com-tst" && item.tst !== "presente" && item.tst !== "declarado") return false;
    if (letterFilter !== "todas" && !item.people.some((person) => person.shiftLetter === letterFilter)) return false;
    return true;
  });
  const selectedFront = summaries.find((item) => item.area.id === selected) ?? null;

  useEffect(() => {
    const sync = () => setLocal(readFrontCheckins());
    window.addEventListener(FRONT_MAP_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(FRONT_MAP_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    let active = true;
    async function refreshShared() {
      try {
        const payload = await loadFrontMap();
        if (!active) return;
        setRemote(payload.items);
        setSharedReady(true);
        setSharedNote("O mapa do ADM junta os check-ins da planilha de gestão.");
        try {
          const located = await loadLocationMap();
          if (!active) return;
          setLocations(located.items);
        } catch {
          if (active) setLocations([]);
        }
      } catch {
        if (!active) return;
        setSharedReady(false);
        setSharedNote("A planilha ainda não devolveu o mapa compartilhado. Este aparelho mostra o check-in local até a gestão publicar essa leitura.");
      }
    }
    void refreshShared();
    return () => {
      active = false;
    };
  }, [local]);

  return (
    <AppShell eyebrow="FRENTES DE VAZANTE" title="Vazante · Mapa" active="Administração">
      <section className="prazos-hero">
        <span className="eyebrow">MAPA DO TURNO · ADM</span>
        <h1>Onde está cada frente agora</h1>
        <p>Área restrita. Cada área mostra quantidade, risco, empresas, TST e a letra do turno. O nome e o GPS aparecem ao abrir a área. Turno do relógio: {shift.shiftLabel}.</p>
        <Link href="/admin" className="text-button">Voltar à Administração</Link>
      </section>

      <div className="admin-totals">
        <div><strong>{current.length}</strong><span>pessoas neste turno</span></div>
        <div><strong>{summaries.filter((item) => item.peopleCount > 0).length}</strong><span>áreas com check-in</span></div>
        <div><strong>{summaries.filter((item) => item.risk === "critico").length}</strong><span>áreas com risco crítico</span></div>
        <div><strong>{summaries.filter((item) => item.peopleCount > 0 && item.tst === "ausente").length}</strong><span>áreas sem TST</span></div>
      </div>

      <SiteMap points={current} locations={locations} showPeople />
      <p className="front-map-note">Imagem de satélite do sítio. As áreas abaixo são públicas e ainda não são o polígono oficial da frente. No subsolo, o GPS do celular não confirma a posição. Com o App aberto e a localização permitida, o aparelho envia um ponto novo a cada 30 minutos.</p>
      <p className="front-map-note">{sharedNote}</p>

      <div className="front-filters">
        <label>Empresa
          <select value={companyFilter} onChange={(event) => setCompanyFilter(event.target.value)}>
            <option value="todas">Todas</option>
            {companies.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label>Risco
          <select value={riskFilter} onChange={(event) => setRiskFilter(event.target.value)}>
            <option value="todos">Todos</option>
            <option value="critico">Risco crítico</option>
            <option value="rotina">Sem risco crítico declarado</option>
          </select>
        </label>
        <label>TST
          <select value={tstFilter} onChange={(event) => setTstFilter(event.target.value)}>
            <option value="todos">Todos</option>
            <option value="com-tst">Com TST</option>
            <option value="sem-tst">Sem TST</option>
          </select>
        </label>
        <label>Letra do turno
          <select value={letterFilter} onChange={(event) => setLetterFilter(event.target.value)}>
            <option value="todas">Todas</option>
            {letters.map((letter) => <option key={letter} value={letter}>{letter}</option>)}
          </select>
        </label>
      </div>

      <section className="front-list">
        {visible.map((item) => (
          <button key={item.area.id} className={`front-card ${item.risk === "critico" ? "critico" : ""} ${item.tst === "ausente" ? "sem-tst" : ""} ${selected === item.area.id ? "active" : ""}`} onClick={() => setSelected(item.area.id)}>
            <span className="status-tag warning">{item.area.kind === "subsolo" ? "SUBSOLO" : "SUPERFÍCIE"}</span>
            <strong>{item.area.name}</strong>
            <span>{item.peopleCount} {item.peopleCount === 1 ? "pessoa" : "pessoas"}</span>
            <span>{item.riskLabel}</span>
            <span>{item.companies.length ? item.companies.join(" · ") : "Nenhuma empresa neste turno"}</span>
            <span>{tstLabel(item.tst)}</span>
          </button>
        ))}
      </section>

      {selectedFront && (
        <section className="admin-card front-detail">
          <h2>{selectedFront.area.name}</h2>
          <p>{selectedFront.area.source}</p>
          <p>{selectedFront.peopleCount} {selectedFront.peopleCount === 1 ? "pessoa" : "pessoas"} · {selectedFront.riskLabel} · {tstLabel(selectedFront.tst)}</p>
          {selectedFront.people.length === 0 ? <p>Ninguém fez check-in nesta área neste turno.</p> : selectedFront.people.map((person) => (
            <div key={person.registration} className="admin-gap">
              <strong>{person.name}</strong>
              <span>{person.registration} · {person.company} · {roleLabel(person.role)} · {shiftLetterLabel(person.shiftLetter)}</span>
              <span>{person.activityName} · TST {person.tstAccompanying === "sim" ? "declarado" : person.tstAccompanying === "nao" ? "não declarado" : "sem informação"}</span>
              <span>Último registro {new Date(person.updatedAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</span>
              <span>{typeof person.latitude === "number" ? `GPS ${person.latitude.toFixed(5)}, ${person.longitude?.toFixed(5)}` : "Sem GPS neste check-in"}</span>
            </div>
          ))}
        </section>
      )}
    </AppShell>
  );
}
