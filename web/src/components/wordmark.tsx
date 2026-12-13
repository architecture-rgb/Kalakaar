/**
 * Central typographic wordmark — replace this single component when the
 * official logo files arrive. Do not scatter the wordmark across the app.
 */
export function Wordmark({
  className = "",
  dark = false,
}: {
  className?: string;
  dark?: boolean;
}) {
  return (
    <span
      className={`inline-flex items-baseline gap-2 font-display ${className}`}
      aria-hidden="false"
    >
      <span className={`text-2xl font-semibold tracking-tight ${dark ? "text-inverse-foreground" : "text-charcoal"}`}>
        Kalakaar
      </span>
      <span
        className={`text-[0.65rem] font-sans font-medium uppercase tracking-[0.22em] ${
          dark ? "text-inverse-foreground/70" : "text-charcoal/60"
        }`}
      >
        Design Studios
      </span>
    </span>
  );
}
