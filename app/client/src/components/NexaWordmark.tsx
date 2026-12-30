/** Wordmark inspirado no padrão público da marca: grafite em cima, laranja na base. Valores provisórios. */
export default function NexaWordmark({
  className = "",
  size = "md",
}: {
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <span className={`nexa-wordmark nexa-wordmark-${size} ${className}`.trim()} role="img" aria-label="Nexa">
      nexa
    </span>
  );
}
