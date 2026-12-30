import { Link } from "wouter";
import { assetUrl } from "@/lib/asset-url";
import NexaWordmark from "@/components/NexaWordmark";

type BrandLockupProps = {
  asLink?: boolean;
  compact?: boolean;
};

function LockupBody({ compact }: { compact?: boolean }) {
  return (
    <>
      <div className="brand-mark">
        <img src={assetUrl("/trilha-segura-mark.svg")} alt="" />
      </div>
      <div className="brand-copy">
        <strong>Trilha Segura</strong>
        <span className="brand-partner">
          <span className="brand-partner-label">{compact ? "Contratadas" : "Contratadas · parceria"}</span>
          <NexaWordmark size={compact ? "md" : "lg"} />
        </span>
      </div>
    </>
  );
}

export default function BrandLockup({ asLink = false, compact = false }: BrandLockupProps) {
  const className = `brand brand-lockup${compact ? " brand-lockup-compact" : ""}`;
  if (asLink) {
    return (
      <Link href="/" className={className}>
        <LockupBody compact={compact} />
      </Link>
    );
  }
  return (
    <div className={className}>
      <LockupBody compact={compact} />
    </div>
  );
}