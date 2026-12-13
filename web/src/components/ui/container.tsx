import type { ReactNode } from "react";

export function Container({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`mx-auto w-full px-[clamp(1.5rem,4vw,5rem)] ${className}`}
    >
      {children}
    </div>
  );
}
