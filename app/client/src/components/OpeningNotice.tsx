import { Bell, Megaphone, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { COMUNICADOS_EVENT, loadComunicados, unreadComunicados, type Comunicado } from "@/lib/comunicados";
import { readAlerts } from "@/lib/local-store";
import {
  OPENING_NOTICE_EVENT,
  acknowledgeDeadlineReminder,
  buildOpeningNotices,
  clearDismissedOpeningNotices,
  dismissOpeningNotice,
  migrateAlertReminders,
  readDeadlineReminders,
  readDismissedNoticeIds,
  showDeviceNotice,
  type OpeningNotice as OpeningNoticeItem,
} from "@/lib/opening-notices";

export default function OpeningNotice() {
  const [, navigate] = useLocation();
  const [notices, setNotices] = useState<OpeningNoticeItem[]>([]);

  useEffect(() => {
    let active = true;
    const announced = new Set<string>();

    async function refresh(announce: boolean) {
      migrateAlertReminders(readAlerts());
      const comunicados = await loadComunicados().catch(() => [] as Comunicado[]);
      if (!active) return;
      const next = buildOpeningNotices({
        comunicados,
        unreadIds: unreadComunicados(comunicados).map((item) => item.id),
        dismissedIds: readDismissedNoticeIds(),
        reminders: readDeadlineReminders(),
      });
      setNotices(next);
      if (!announce) return;
      for (const notice of next) {
        if (announced.has(notice.id)) continue;
        announced.add(notice.id);
        showDeviceNotice(notice.title, `${notice.body} ${notice.openLabel}.`);
      }
    }

    const onRefresh = () => { void refresh(false); };
    const onVisible = () => {
      if (document.visibilityState === "visible") void refresh(true);
    };

    clearDismissedOpeningNotices();
    void refresh(true);
    const timer = window.setInterval(() => void refresh(true), 20000);
    window.addEventListener(OPENING_NOTICE_EVENT, onRefresh);
    window.addEventListener(COMUNICADOS_EVENT, onRefresh);
    window.addEventListener("storage", onRefresh);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener(OPENING_NOTICE_EVENT, onRefresh);
      window.removeEventListener(COMUNICADOS_EVENT, onRefresh);
      window.removeEventListener("storage", onRefresh);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  if (notices.length === 0) return null;

  function openNotice(notice: OpeningNoticeItem) {
    if (notice.kind === "prazo") acknowledgeDeadlineReminder(notice.id.replace(/^prazo:/, ""));
    if (notice.kind === "comunicado") dismissOpeningNotice(notice.id);
    navigate(notice.href);
  }

  function closeNotice(notice: OpeningNoticeItem) {
    if (notice.kind === "prazo") acknowledgeDeadlineReminder(notice.id.replace(/^prazo:/, ""));
    else dismissOpeningNotice(notice.id);
    setNotices((current) => current.filter((item) => item.id !== notice.id));
  }

  return (
    <section className="opening-notice" aria-live="polite" aria-label="Avisos da abertura">
      {notices.map((notice) => (
        <article key={notice.id} className={`opening-notice-card ${notice.kind}`}>
          <div className="opening-notice-icon">{notice.kind === "comunicado" ? <Megaphone size={18} /> : <Bell size={18} />}</div>
          <div>
            <span className="eyebrow">{notice.kind === "comunicado" ? "COMUNICADO NOVO" : "PRAZO MARCADO"}</span>
            <h2>{notice.title}</h2>
            <p>{notice.body}</p>
            <small>{notice.rule}</small>
            <div className="opening-notice-actions">
              <button type="button" className="primary-button" onClick={() => openNotice(notice)}>{notice.openLabel}</button>
              <button type="button" className="text-button" onClick={() => closeNotice(notice)}>Dispensar</button>
            </div>
          </div>
          <button type="button" className="icon-button" onClick={() => closeNotice(notice)} aria-label="Dispensar aviso"><X size={16} /></button>
        </article>
      ))}
    </section>
  );
}
