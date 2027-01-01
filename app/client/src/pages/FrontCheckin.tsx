import { useEffect, useState } from "react";
import { toast } from "sonner";
import AppShell from "@/components/AppShell";
import { useIdentity } from "@/hooks/useIdentity";
import { captureAccessLocation } from "@/lib/location-capture";
import { currentShiftContext } from "@/lib/shift-verification";
import {
  FRONT_MAP_EVENT,
  MAP_ACTIVITIES,
  SHIFT_LETTERS,
  SITE_AREAS,
  checkoutFront,
  currentShiftCheckins,
  isShiftLetter,
  mapActivity,
  readFrontCheckins,
  roleLabel,
  saveFrontCheckin,
  shiftLetterLabel,
  siteArea,
  type FrontRole,
  type ShiftLetter,
  type TstAnswer,
} from "@/lib/front-map";
import { recordFrontCheckin } from "@/lib/admin-sheet";

export default function FrontCheckin() {
  const { identity } = useIdentity();
  const shift = currentShiftContext();
  const [local, setLocal] = useState(readFrontCheckins);
  const [areaId, setAreaId] = useState(SITE_AREAS[0].id);
  const [role, setRole] = useState<FrontRole>("colaborador");
  const [activityId, setActivityId] = useState("rotina");
  const [tstAccompanying, setTstAccompanying] = useState<TstAnswer>("nao_sei");
  const [shiftLetter, setShiftLetter] = useState<ShiftLetter | "">("");
  const [saving, setSaving] = useState(false);

  const mine = currentShiftCheckins(local).find((item) => item.registration === identity?.registration?.toUpperCase());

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
    if (mine?.shiftLetter && isShiftLetter(mine.shiftLetter)) setShiftLetter(mine.shiftLetter);
  }, [mine?.shiftLetter]);

  async function submitCheckin() {
    if (!identity) return;
    const area = siteArea(areaId);
    const activity = mapActivity(activityId);
    if (!area || !activity) return;
    if (!isShiftLetter(shiftLetter)) {
      toast.error("Informe a letra do seu turno.");
      return;
    }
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
        shiftLetter,
        latitude: location.latitude,
        longitude: location.longitude,
        accuracyMeters: location.accuracyMeters,
      });
      setLocal(readFrontCheckins());
      try {
        await recordFrontCheckin(record);
        toast.success("Check-in gravado", { description: `${area.name} · ${shiftLetterLabel(shiftLetter)}. Isso não libera a atividade.` });
      } catch {
        toast("Check-in ficou neste aparelho", { description: "A planilha de gestão ainda não recebeu este check-in." });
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
    } catch {
      // A saída local permanece se a planilha ainda não receber o check-in.
    }
    toast("Saída da frente registrada neste aparelho.");
  }

  return (
    <AppShell eyebrow="FRENTES DE VAZANTE" title="Vazante · Check-in" active="Check-in da frente">
      <section className="prazos-hero">
        <span className="eyebrow">CHECK-IN DO TURNO</span>
        <h1>Diga onde você está nesta frente</h1>
        <p>Informe a letra do turno, a área, a atividade e se há TST acompanhando. Isso não libera a atividade.</p>
      </section>

      <section className="prazo-item front-checkin">
        <div>
          <span className="status-tag warning">CHECK-IN</span>
          <h3>{identity?.name} · {shift.shiftLabel}</h3>
          <div className="front-checkin-grid">
            <label>Qual a letra do seu turno?
              <select value={shiftLetter} onChange={(event) => setShiftLetter(event.target.value as ShiftLetter | "")}>
                <option value="">Escolha a letra</option>
                {SHIFT_LETTERS.map((letter) => <option key={letter} value={letter}>{letter}</option>)}
              </select>
            </label>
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
          {mine && <small>Seu check-in atual: {siteArea(mine.areaId)?.name} · {mine.activityName} · {roleLabel(mine.role)} · {shiftLetterLabel(mine.shiftLetter)}</small>}
        </div>
        <div className="prazo-item-actions">
          <button className="primary-button" disabled={saving} onClick={() => void submitCheckin()}>{saving ? "Gravando…" : "Entrar nesta área"}</button>
          {mine && <button onClick={() => void leaveFront()}>Sair da área</button>}
        </div>
      </section>
    </AppShell>
  );
}
