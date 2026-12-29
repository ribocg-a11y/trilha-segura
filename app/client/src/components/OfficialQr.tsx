import { useEffect, useState } from "react";
import QRCode from "qrcode";

export default function OfficialQr({ value, label }: { value: string; label: string }) {
  const [src, setSrc] = useState("");

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(value, { margin: 1, width: 168, color: { dark: "#3C3C3B", light: "#FFFFFF" } })
      .then((url) => {
        if (active) setSrc(url);
      })
      .catch(() => {
        if (active) setSrc("");
      });
    return () => {
      active = false;
    };
  }, [value]);

  return (
    <div className="official-qr">
      {src ? <img src={src} alt={`QR da versão oficial: ${label}`} /> : <div className="official-qr-fallback">QR indisponível</div>}
      <div>
        <strong>Versão oficial no App</strong>
        <span>{label}</span>
        <a href={value}>{value}</a>
      </div>
    </div>
  );
}
