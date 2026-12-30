import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

const tones = {
  orange: "nexa-icon-tile tone-orange",
  graphite: "nexa-icon-tile tone-graphite",
  blue: "nexa-icon-tile tone-blue",
  yellow: "nexa-icon-tile tone-yellow",
  neutral: "nexa-icon-tile tone-neutral",
  emergency: "nexa-icon-tile tone-emergency",
} as const;

export default function NexaIconTile({
  icon: Icon,
  tone = "orange",
  size = 21,
  children,
  className = "",
}: {
  icon?: LucideIcon;
  tone?: keyof typeof tones;
  size?: number;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <span className={`${tones[tone]} ${className}`.trim()} aria-hidden>
      {children ?? (Icon ? <Icon size={size} strokeWidth={2.35} /> : null)}
    </span>
  );
}