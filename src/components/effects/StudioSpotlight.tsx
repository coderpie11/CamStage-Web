"use client";
import { useEffect, useRef } from "react";

export function StudioSpotlight() {
  const dots = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = dots.current!;
    const media = matchMedia(
      "(pointer:fine) and (prefers-reduced-motion:no-preference)",
    );
    let frame = 0;
    function move(e: PointerEvent) {
      if (!media.matches || frame) return;
      frame = requestAnimationFrame(() => {
        node.style.setProperty("--x", e.clientX + "px");
        node.style.setProperty("--y", e.clientY + "px");
        frame = 0;
      });
    }
    window.addEventListener("pointermove", move);
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <div className="rig" aria-hidden>
      <div className="beam" />
      <div className="bulb" />
      <div className="matrix" />
      <div className="matrix scramble" ref={dots} />
    </div>
  );
}
