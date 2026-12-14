"use client";
import { useEffect, useRef } from "react";

export function StudioSpotlight() {
  const dots = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = dots.current!;
    const media = matchMedia("(prefers-reduced-motion:no-preference)");
    let frame = 0;
    function move(e: PointerEvent | Touch) {
      if (!media.matches || frame) return;
      frame = requestAnimationFrame(() => {
        node.style.setProperty("--x", e.clientX + "px");
        node.style.setProperty("--y", e.clientY + "px");
        frame = 0;
      });
    }
    function touch(e: TouchEvent) {
      if (e.touches.length === 1) move(e.touches[0]);
    }
    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      node.style.removeProperty("--x");
      node.style.removeProperty("--y");
    }
    window.addEventListener("touchmove", touch, { passive: true });
    window.addEventListener("touchend", reset);
    window.addEventListener("touchcancel", reset);
    window.addEventListener("pointermove", move);
    return () => {
      window.removeEventListener("touchmove", touch);
      window.removeEventListener("touchend", reset);
      window.removeEventListener("touchcancel", reset);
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
