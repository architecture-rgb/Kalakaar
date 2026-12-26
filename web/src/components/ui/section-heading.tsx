import type { ReactNode } from "react";

/** Editorial section heading: small caps eyebrow + display title. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  descriptionClassName = "",
  align = "left",
  dark = false,
  level = 2,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  descriptionClassName?: string;
  align?: "left" | "center";
  dark?: boolean;
  level?: 1 | 2;
}) {
  return (
    <div className={align === "center" ? "text-center" : ""}>
      {eyebrow && (
        <p
          data-reveal
          className={`mb-3 text-xs font-medium uppercase tracking-[0.25em] ${
            dark ? "text-inverse-foreground/70" : "text-charcoal/60"
          }`}
        >
          {eyebrow}
        </p>
      )}
      {level === 1 ? (
        <h1
          data-reveal
          data-reveal-delay="1"
          className={`editorial-reveal font-display text-4xl font-medium leading-tight tracking-tight md:text-5xl ${
            dark ? "text-inverse-foreground" : "text-charcoal"
          }`}
        >
          {title}
        </h1>
      ) : (
        <h2
          data-reveal
          data-reveal-delay="1"
          className={`editorial-reveal font-display text-4xl font-medium leading-tight tracking-tight md:text-5xl ${
            dark ? "text-inverse-foreground" : "text-charcoal"
          }`}
        >
          {title}
        </h2>
      )}
      {description && (
        <p
          data-reveal
          data-reveal-delay="2"
          className={`mt-4 max-w-xl text-base leading-relaxed ${
            align === "center" ? "mx-auto" : ""
          } ${descriptionClassName} ${
            dark ? "text-inverse-foreground/75" : "text-charcoal/70"
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
