export type ButtonVariant = "primary" | "secondary" | "inverse";

const base =
  "inline-flex items-center justify-center gap-2 rounded-none px-6 py-3 text-sm font-semibold uppercase tracking-[0.08em] motion-safe:duration-200 motion-safe:transition-[color,background-color,border-color,transform] motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-action text-action-foreground hover:bg-action-hover",
  secondary:
    "border border-control-border text-charcoal hover:border-foreground hover:bg-foreground/5",
  inverse: "bg-background text-foreground hover:bg-background-secondary",
};

export function buttonClasses(
  variant: ButtonVariant = "primary",
  className = "",
): string {
  return `${base} ${variants[variant]} ${className}`;
}
