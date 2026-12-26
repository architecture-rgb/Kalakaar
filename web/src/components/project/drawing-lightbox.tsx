"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";

interface DrawingLightboxProps {
  /** Original image path shown full-size in the viewer. */
  src: string;
  /** Alt text reused in the viewer. */
  alt: string;
  /** Accessible label for the trigger button and dialog. */
  label: string;
  /** Accessible label for the dialog close button. */
  closeLabel: string;
  children: React.ReactNode;
}

/**
 * Wraps a drawing figure; clicking opens a full-resolution viewer in a
 * native <dialog> (Esc closes, focus is trapped by the platform).
 * No scroll hijacking; the underlying page stays put.
 */
export function DrawingLightbox({
  src,
  alt,
  label,
  closeLabel,
  children,
}: DrawingLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [openState, setOpenState] = useState(false);

  const open = useCallback(() => {
    setOpenState(true);
    dialogRef.current?.showModal();
  }, []);

  const close = useCallback(() => {
    dialogRef.current?.close();
    setOpenState(false);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClick = (event: MouseEvent) => {
      if (event.target === dialog) close();
    };
    dialog.addEventListener("click", onClick);
    return () => dialog.removeEventListener("click", onClick);
  }, [close]);

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="block w-full cursor-zoom-in text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-charcoal"
        aria-label={label}
      >
        {children}
      </button>
      <dialog
        ref={dialogRef}
        onClose={() => setOpenState(false)}
        className="m-auto max-h-[92vh] w-[min(92vw,1100px)] border-0 bg-transparent p-0 backdrop:bg-inverse-surface/80"
        aria-label={label}
      >
        {openState && (
          <div className="section-glass-scrim relative bg-paper p-2 md:p-4">
            <button
              type="button"
              onClick={close}
              className="absolute right-4 top-4 z-10 bg-action px-3 py-1.5 text-xs font-medium uppercase tracking-[0.14em] text-action-foreground hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-focus-ring"
            >
              {closeLabel}
            </button>
            <Image
              src={src}
              alt={alt}
              width={1600}
              height={1200}
              className="mx-auto max-h-[84vh] w-auto object-contain"
              sizes="90vw"
            />
          </div>
        )}
      </dialog>
    </>
  );
}
