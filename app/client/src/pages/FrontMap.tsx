import { useEffect, useMemo, useState } from "react";
import { MapPinned } from "lucide-react";
import { toast } from "sonner";
import AppShell from "@/components/AppShell";
import SiteMap from "@/components/SiteMap";
import { useIdentity } from "@/hooks/useIdentity";
import { readAdminSession } from "@/lib/admin-session";
import { captureAccessLocation } from "@/lib/location-capture";
import { currentShiftContext } from "@/lib/shift-verification";
import {
  FRONT_MAP_EVENT,
  MAP_ACTIVITIES,
  SITE_AREAS,
  checkoutFront,
  currentShiftCheckins,
  mapActivity,
  readFrontCheckins,
  roleLabel,
  saveFrontCheckin,
  siteArea,
  summarizeFronts,
  tstLabel,
  type FrontCheckin,
  type FrontRole,
  type TstAnswer,
} from "@/lib/front-map";
import { loadFrontMap, loadFrontSummary, loadLocationMap, recordFrontCheckin, type PersonLocation } from "@/lib/admin-sheet";

export default function FrontMap() {
  const { identity } = useIdentity();
  const admin = Boolean(readAdminSession());
  const shift = currentShiftContext();
  const [local, setLocal] = useState(readFrontCheckins);
  const [remote, setRemote] = useState<FrontCheckin[]>([]);
  const [locations, setLocations] = useState<PersonLocation[]>([]);
  const [sharedReady, setSharedReady] = useState(false);
  const [sharedNote, setSharedNote] = useState("Os check-ins deste aparelho entram no mapa. A visão de todos os aparelhos depende da planilha de gestão.");
  const [areaId, setAreaId] = useState(SITE_AREAS[0].id);
  const [role, setRole] = useState<FrontRole>("colaborador");
  const [activityId, setActivityId] = useState("rotina");
  const [tstAccompanying, setTstAccompanying] = useState<TstAnswer>("nao_sei");
  const [companyFilter, setCompanyFilter] = useState("todas");
  const [riskFilter, setRiskFilter] = useState("todos");
  const [tstFilter, setTstFilter] = useState("todos");
  const [selected, setSelected] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const items = sharedReady ? remote : local;
  const summaries = useMemo(() => summarizeFronts(items), [items]);
  const current = currentShiftCheckins(items);
  const mine = currentShiftCheckins(local).find((item) => item.registration === identity?.registration?.toUpperCase());
  const companies = [...new Set(current.map((item) => item.company))];
  const visible = summaries.filter((item) => {
    if (companyFilter !== "todas" && !item.companies.includes(companyFilter)) return false;
    if (riskFilter !== "todos" && item.risk !== riskFilter) return false;
    if (tstFilter === "sem-tst" && item.tst !== "ausente") return false;
    if (tstFilter === "com-tst" && item.tst !== "presente" && item.tst !== "declarado") return false;
    return true;
  });
  const selectedFront = summaries.find((item) => item.area.id === selected) ?? null;
  const mapPoints = admin ? current : current.filter((item) => item.registration === identity?.registration?.toUpperCase());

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
        if (admin) {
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
          return;
        }
        const payload = await loadFrontSummary();
        if (!active) return;
        setRemote(payload.items);
        setSharedReady(true);
        setSharedNote("A visão geral mostra quantidade, empresa, risco e TST. Nome de outra pessoa fica na Administração.");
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
  }, [admin, local]);

  async function submitCheckin() {
    if (!identity) return;
    const area = siteArea(areaId);
    const activity = mapActivity(activityId);
    if (!area || !activity) return;
    setSaving(true);
    try {
      const location = await captureAccessLocation();
      const record = saveFrontCheckin({
        name: identity.name,
        registration: identity.registration,
        company: identity.company,
        role,
        areaId: area.id,
        activityId: activity.id,
        activityName: activity.name,
        risk: activity.risk,
        tstAccompanying,
        latitude: location.latitude,
        longitude: location.longitude,
        accuracyMeters: location.accuracyMeters,
      });
      setLocal(readFrontCheckins());
      setSelected(area.id);
      try {
        await recordFrontCheckin(record);
        const payload = admin ? await loadFrontMap() : await loadFrontSummary();
        setRemote(payload.items);
        setSharedReady(true);
        toast.success("Check-in gravado", { description: `${area.name}. A frente oficial ainda será validada pela unidade.` });
      } catch {
        setSharedReady(false);
        toast("Check-in ficou neste aparelho", { description: "A planilha de gestão ainda não recebeu este mapa." });
      }
    } finally {
      setSaving(false);
    }
  }

  async function leaveFront() {
    if (!identity || !mine) return;
    checkoutFront(identity.registration);
    setLocal(readFrontCheckins());
    try {
      await recordFrontCheckin({ ...mine, active: false, updatedAt: new Date().toISOString() });
      const payload = admin ? await loadFrontMap() : await loadFrontSummary();
      setRemote(payload.items);
      setSharedReady(true);
    } catch {
      setSharedReady(false);
    }
    toast("Saída da frente registrada neste aparelho.");
  }

  return (
    <AppShell eyebrow="FRENTES DE VAZANTE" title="Vazante · Mapa" active="Mapa das frentes">
      <section className="prazos-hero">
        <span className="eyebrow">MAPA DO TURNO</span>
        <h1>Onde está cada frente agora</h1>
        <p>O mapa abre pelo sítio de Vazante. Cada área mostra quantidade, risco, empresas e TST. O nome da pessoa aparece ao abrir a área, na Administração.</p>
      </section>

      <div className="admin-totals">
        <div><strong>{current.length}</strong><span>pessoas neste turno</span></div>
        <div><strong>{summaries.filter((item) => item.peopleCount > 0).length}</strong><span>áreas com check-in</span></div>
        <div><strong>{summaries.filter((item) => item.risk === "critico").length}</strong><span>áreas com risco crítico</span></div>
        <div><strong>{summaries.filter((item) => item.peopleCount > 0 && item.tst === "ausente").length}</strong><span>áreas sem TST</span></div>
      </div>

      <SiteMap points={mapPoints} locations={admin ? locations : []} showPeople={admin} />
      <p className="front-map-note">Imagem de satélite do sítio. As áreas abaixo são públicas e ainda não são o polígono oficial da frente. No subsolo, o GPS do celular não confirma a posição. Com o App aberto e a localização permitida, o aparelho envia um ponto novo a cada 30 minutos.</p>
      <p className="front-map-note">{sharedNote}</p>

      <section className="prazo-item front-checkin">
        <div>
          <span className="status-tag warning">CHECK-IN DO TURNO</span>
          <h3>{identity?.name} · {shift.shiftLabel}</h3>
          <p>Diga a área, a atividade e se há TST acompanhando. Isso não libera a atividade.</p>
          <div className="front-checkin-grid">
            <label>Área
              <select value={areaId} onChange={(event) => setAreaId(event.target.value)}>
                {SITE_AREAS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
            <label>Papel
              <select value={role} onChange={(event) => setRole(event.target.value as FrontRole)}>
                <option value="colaborador">Colaborador</option>
                <option value="lideranca">Liderança</option>
                <option value="tst">TST</option>
              </select>
            </label>
            <label>Atividade
              <select value={activityId} onChange={(event) => setActivityId(event.target.value)}>
                {MAP_ACTIVITIES.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
            <label>TST acompanhando
              <select value={tstAccompanying} onChange={(event) => setTstAccompanying(event.target.value as TstAnswer)}>
                <option value="sim">Sim</option>
                <option value="nao">Não</option>
                <option value="nao_sei">Não sei</option>
              </select>
            </label>
          </div>
          {mine && <small>Seu check-in atual: {siteArea(mine.areaId)?.name} · {mine.activityName} · {roleLabel(mine.role)}</small>}
        </div>
        <div className="prazo-item-actions">
          <button className="primary-button" disabled={saving} onClick={() => void submitCheckin()}>{saving ? "Gravando…" : "Entrar nesta área"}</button>
          {mine && <button onClick={() => void leaveFront()}>Sair da área</button>}
        </div>
      </section>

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
          {admin ? (
            selectedFront.people.length === 0 ? <p>Ninguém fez check-in nesta área neste turno.</p> : selectedFront.people.map((person) => (
              <div key={person.registration} className="admin-gap">
                <strong>{person.name}</strong>
                <span>{person.registration} · {person.company} · {roleLabel(person.role)}</span>
                <span>{person.activityName} · TST {person.tstAccompanying === "sim" ? "declarado" : person.tstAccompanying === "nao" ? "não declarado" : "sem informação"}</span>
                <span>Último registro {new Date(person.updatedAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</span>
                <span>{typeof person.latitude === "number" ? `GPS ${person.latitude.toFixed(5)}, ${person.longitude?.toFixed(5)}` : "Sem GPS neste check-in"}</span>
              </div>
            ))
          ) : (
            <p><MapPinned size={15} /> Nome, matrícula e GPS das outras pessoas ficam na Administração. Aqui você vê a quantidade, a empresa, o risco e o TST da área.</p>
          )}
        </section>
      )}
    </AppShell>
  );
}
