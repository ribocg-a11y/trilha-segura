import { Link } from "wouter";
import { assetUrl } from "@/lib/asset-url";

type BrandLockupProps = {
  asLink?: boolean;
  compact?: boolean;
};

function LockupBody() {
  return (
    <>
      <div className="brand-mark">
        <img src={assetUrl("/trilha-segura-mark.svg")} alt="" />
      </div>
      <div className="brand-copy">
        <strong>Trilha Segura</strong>
        <span className="brand-subtitle">Contratadas - Nexa</span>
      </div>
    </>
  );
}

export default function BrandLockup({ asLink = false, compact = false }: BrandLockupProps) {
  const className = `brand brand-lockup${compact ? " brand-lockup-compact" : ""}`;
  if (asLink) {
    return (
      <Link href="/" className={className}>
        <LockupBody />
      </Link>
    );
  }
  return (
    <div className={className}>
      <LockupBody />
    </div>
  );
}
