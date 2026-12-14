"use client";
import { motion, useSpring, useMotionValue } from "motion/react";
import {
  useLayoutEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";

type Props = {
  children: ReactNode;
  preview: ReactNode;
  bounds?: RefObject<HTMLElement | null>;
  className?: string;
  topInset?: number;
};

// The optional bounds ref lets several independent triggers share a tracking area.
export function HoverPreview({
  children,
  preview,
  bounds,
  className,
  topInset = 10,
}: Props) {
  const host = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const id = useId();
  const [mode, setMode] = useState<"off" | "float" | "inline">("off");
  const scale = useMotionValue(1);
  const spring = { stiffness: 320, damping: 38, mass: 0.65 };
  const x = useSpring(0, spring),
    y = useSpring(0, spring);
  const pointer = useRef({ x: 0, y: 0 });
  useLayoutEffect(() => {
    if (mode === "inline") {
      card.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
      return;
    }
    if (mode !== "float") return;
    const reduced = matchMedia("(prefers-reduced-motion:reduce)");
    function place(reset: boolean) {
      const origin = host.current!.getBoundingClientRect();
      const area = bounds?.current?.getBoundingClientRect() ?? origin;
      const { offsetWidth: width, offsetHeight: height } = card.current!;
      const left = Math.max(10, area.left),
        top = Math.max(topInset, area.top);
      const fit = Math.min(
        1,
        (Math.min(innerWidth - 10, area.right) - left - 1) / width,
        (Math.min(innerHeight - 10, area.bottom) - top - 1) / height,
      );
      const w = width * fit,
        h = height * fit;
      scale.set(fit);
      const right = Math.min(innerWidth - 10, area.right) - w,
        bottom = Math.min(innerHeight - 10, area.bottom) - h;
      const p = pointer.current;
      if (
        fit <= 0 ||
        right < left ||
        bottom < top ||
        p.y < origin.top ||
        p.y > origin.bottom
      ) {
        setMode("off");
        return;
      }
      const tx = Math.max(left, Math.min(right, p.x + 28)) - origin.left;
      const ty = Math.max(top, Math.min(bottom, p.y - h / 2)) - origin.top;
      if (reset || reduced.matches) {
        x.jump(tx);
        y.jump(ty);
      } else {
        x.set(tx);
        y.set(ty);
      }
    }
    const move = () => place(false);
    const reset = () => place(true);
    const el = host.current!;
    reset();
    el.addEventListener("pointermove", move);
    window.addEventListener("resize", reset);
    window.addEventListener("scroll", reset, true);
    return () => {
      el.removeEventListener("pointermove", move);
      window.removeEventListener("resize", reset);
      window.removeEventListener("scroll", reset, true);
    };
  }, [mode, bounds, topInset, scale, x, y]);
  return (
    <div
      ref={host}
      style={{ position: "relative" }}
      onPointerMoveCapture={(e) => {
        if (
          e.pointerType !== "mouse" ||
          mode === "inline" ||
          !matchMedia("(hover:hover) and (pointer:fine)").matches
        )
          return;
        pointer.current = { x: e.clientX, y: e.clientY };
        setMode("float");
      }}
      onPointerLeave={() => {
        if (mode === "float") setMode("off");
      }}
    >
      <button
        className={className}
        aria-expanded={mode !== "off"}
        aria-controls={id}
        onFocus={(e) => {
          if (e.currentTarget.matches(":focus-visible")) setMode("inline");
        }}
        onBlur={() => setMode("off")}
        onKeyDown={(e) => {
          if (e.key === "Escape") setMode("off");
        }}
        onClick={() => setMode(mode === "inline" ? "off" : "inline")}
      >
        {children}
      </button>
      <motion.div
        ref={card}
        id={id}
        hidden={mode === "off"}
        style={
          mode === "float"
            ? {
                position: "absolute",
                top: 0,
                left: 0,
                zIndex: 3,
                scale,
                transformOrigin: "top left",
                pointerEvents: "none",
                x,
                y,
                width: "max-content",
                maxWidth: "100%",
              }
            : {
                position: "relative",
                width: "fit-content",
                marginInline: "auto",
                scale: 1,
                x: 0,
                y: 0,
              }
        }
      >
        {preview}
      </motion.div>
    </div>
  );
}
