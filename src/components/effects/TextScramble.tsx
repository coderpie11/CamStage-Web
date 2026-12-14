"use client";
import { useEffect, useRef } from "react";

export function TextScramble({
  children,
  intro = false,
}: {
  children: string;
  intro?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = ref.current!;
    const target = node.closest("a,button") ?? node;
    let timer = 0;
    function play() {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      clearInterval(timer);
      let step = 0;
      timer = window.setInterval(() => {
        const index = Math.floor((++step * children.length) / 9);
        node.textContent = children
          .split("")
          .map((ch, i) =>
            i < index || i > index + 3 || ch === " "
              ? ch
              : "01X#/"[Math.floor(Math.random() * 5)],
          )
          .join("");
        if (step >= 9) clearInterval(timer);
      }, 32);
    }
    if (intro) play();
    target.addEventListener("pointerenter", play);
    return () => {
      clearInterval(timer);
      target.removeEventListener("pointerenter", play);
    };
  }, [children, intro]);
  return (
    <span className="relative inline-block">
      <span className="opacity-0">{children}</span>
      <span
        ref={ref}
        className="absolute inset-0 whitespace-nowrap"
        aria-hidden
      >
        {children}
      </span>
    </span>
  );
}
