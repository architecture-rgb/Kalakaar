export type ButtonVariant = "primary" | "secondary" | "inverse";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-charcoal text-paper hover:bg-charcoal/85",
  secondary:
    "border border-charcoal/40 text-charcoal hover:border-charcoal hover:bg-charcoal/5",
  inverse: "bg-paper text-charcoal hover:bg-paper/85",
};

export function buttonClasses(
  variant: ButtonVariant = "primary",
  className = "",
): string {
  return `${base} ${variants[variant]} ${className}`;
}
