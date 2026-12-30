import { useEffect, useState } from "react";
import {
  COMUNICADOS_EVENT,
  detectNewComunicados,
  loadComunicados,
  playComunicadoSound,
  unreadComunicadoCount,
  unlockComunicadoSound,
  type Comunicado,
} from "@/lib/comunicados";

export function useComunicados() {
  const [items, setItems] = useState<Comunicado[]>([]);
  const [unread, setUnread] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    unlockComunicadoSound();

    async function refresh(playIfNew: boolean) {
      const next = await loadComunicados();
      if (!active) return;
      const incoming = detectNewComunicados(next);
      setItems(next);
      setUnread(unreadComunicadoCount(next));
      setReady(true);
      if (playIfNew && incoming.length > 0) void playComunicadoSound();
    }

    void refresh(true);
    const timer = window.setInterval(() => void refresh(true), 20000);
    const sync = () => {
      void loadComunicados().then((next) => {
        if (!active) return;
        setItems(next);
        setUnread(unreadComunicadoCount(next));
        setReady(true);
      });
    };
    window.addEventListener(COMUNICADOS_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener(COMUNICADOS_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return { items, unread, ready };
}
