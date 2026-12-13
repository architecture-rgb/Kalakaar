import type { ComponentProps } from "react";
import { Link } from "@/i18n/navigation";
import { buttonClasses, type ButtonVariant } from "./button-classes";

export type { ButtonVariant };

type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: ButtonVariant;
};

/** Link styled as a button — use for navigation CTAs. */
export function ButtonLink({
  variant = "primary",
  className = "",
  ...props
}: ButtonLinkProps) {
  return (
    <Link className={buttonClasses(variant, className)} {...props} />
  );
}

/** Canonical primary CTA. */
export function PrimaryButton(props: ButtonLinkProps) {
  return <ButtonLink variant="primary" {...props} />;
}
