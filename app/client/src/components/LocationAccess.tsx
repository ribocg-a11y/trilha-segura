import { useEffect, useRef, useState } from "react";
import {
  captureAccessLocation,
  readLocationConsent,
  recordDeniedAccess,
  saveLocationConsent,
  startLocationWatch,
} from "@/lib/location-capture";

export default function LocationAccess() {
  const [consent, setConsent] = useState(readLocationConsent);
  const [visible, setVisible] = useState(consent === "pending");
  const capturedFromClick = useRef(false);

  useEffect(() => {
    if (consent === "granted") {
      const stop = startLocationWatch();
      if (capturedFromClick.current) {
        capturedFromClick.current = false;
        return stop;
      }
      void captureAccessLocation();
      return stop;
    }
    if (consent === "denied") {
      void recordDeniedAccess();
    }
  }, [consent]);

  async function allow() {
    saveLocationConsent("granted");
    capturedFromClick.current = true;
    setVisible(false);
    await captureAccessLocation();
    setConsent("granted");
  }

  async function refuse() {
    saveLocationConsent("denied");
    setConsent("denied");
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <section className="location-banner" role="dialog" aria-labelledby="location-banner-title">
      <div>
        <span className="eyebrow">USO DO APP</span>
        <h2 id="location-banner-title">Registrar a localização deste acesso</h2>
        <p>Ao abrir o app, a localização ajuda a ver se o uso acontece na frente de serviço, na área operacional ou no escritório. O navegador vai pedir sua permissão. A classificação oficial das áreas ainda será validada pela unidade.</p>
      </div>
      <div className="location-banner-actions">
        <button className="primary-button" onClick={() => void allow()}>Permitir localização</button>
        <button className="text-button" onClick={() => void refuse()}>Agora não</button>
      </div>
    </section>
  );
}
