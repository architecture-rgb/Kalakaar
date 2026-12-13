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
      className={`mx-auto w-full max-w-[110rem] px-[clamp(1.25rem,4vw,5rem)] ${className}`}
    >
      {children}
    </div>
  );
}
