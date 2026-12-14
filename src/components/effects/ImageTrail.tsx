"use client";
import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type CSSProperties,
} from "react";

type Item = { id: number; x: number; y: number; angle: number };
type Props = {
  items: ReactNode[];
  label: string;
  className?: string;
  children?: ReactNode;
  limit?: number;
  distance?: number;
  onActive?: (active: boolean) => void;
};

// Coordinates are local to the band. Each animated node owns its own lifetime.
export function ImageTrail({
  items,
  label,
  className,
  children,
  limit = 8,
  distance = 76,
  onActive,
}: Props) {
  const [trail, setTrail] = useState<Item[]>([]);
  const [dealt, setDealt] = useState<number | null>(null);
  const serial = useRef(0);
  const swiped = useRef(false);
  const last = useRef({ x: 0, y: 0, t: 0 });
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion:no-preference)");
    function clear() {
      if (!media.matches) setTrail([]);
    }
    media.addEventListener("change", clear);
    return () => media.removeEventListener("change", clear);
  }, []);
  const enabled = () =>
    matchMedia("(prefers-reduced-motion:no-preference)").matches;
  return (
    <button
      type="button"
      data-pause-fluid={onActive ? "" : undefined}
      className={className}
      aria-label={label}
      style={{ position: "relative", overflow: "hidden", isolation: "isolate" }}
      onPointerDown={(e) => {
        swiped.current = false;
        if (e.pointerType === "touch" && enabled()) {
          const r = e.currentTarget.getBoundingClientRect();
          last.current = {
            x: e.clientX - r.left,
            y: e.clientY - r.top,
            t: performance.now(),
          };
          e.currentTarget.setPointerCapture(e.pointerId);
        }
      }}
      onPointerEnter={() => onActive?.(true)}
      onPointerLeave={() => {
        last.current.t = 0;
        onActive?.(false);
      }}
      onPointerCancel={() => onActive?.(false)}
      onPointerMove={(e) => {
        if (!items.length || !e.isPrimary || !enabled()) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left,
          y = e.clientY - rect.top,
          t = performance.now();
        const prev = last.current,
          dx = x - prev.x,
          dy = y - prev.y;
        const d = Math.hypot(dx, dy);
        const narrow = rect.width < 640 || e.pointerType === "touch";
        const spacing = narrow ? Math.min(distance, 38) : distance;
        if (prev.t && d < spacing) return;
        if (e.pointerType === "touch") swiped.current = true;
        const angle = prev.t
          ? Math.max(-14, Math.min(14, (dx * 4) / Math.max(1, t - prev.t)))
          : 0;
        last.current = { x, y, t };
        const card = { x, y, angle, id: serial.current++ };
        setDealt(null);
        setTrail((old) =>
          [...old, card].slice(
            -Math.max(1, narrow ? Math.min(6, limit) : limit),
          ),
        );
      }}
      onClick={(e) => {
        if (e.detail && swiped.current) return;
        if (items.length) setDealt(serial.current++ % items.length);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setDealt(null);
      }}
      onBlur={() => setDealt(null)}
    >
      {children}
      {items.length > 0 && dealt !== null && (
        <span
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeItems: "center",
            pointerEvents: "none",
          }}
        >
          {items[dealt % items.length]}
        </span>
      )}
      {items.length > 0 &&
        trail.map(({ x, y, id, angle }) => (
          <span
            key={id}
            aria-hidden
            style={{
              position: "absolute",
              left: x,
              top: y,
              pointerEvents: "none",
              width: "max-content",
              transform: "translate(-50%,-50%) rotate(" + angle + "deg)",
            }}
          >
            <span
              style={
                {
                  display: "block",
                  animation: "trail-pop 960ms both",
                } as CSSProperties
              }
              onAnimationEnd={(e) => {
                if (e.currentTarget === e.target)
                  setTrail((old) => old.filter((item) => item.id !== id));
              }}
            >
              {items[id % items.length]}
            </span>
          </span>
        ))}
      <style>{`@keyframes trail-pop{0%{transform:translateY(12px) scale(.62);opacity:0}18%{transform:scale(1.055);opacity:1}32%,58%{opacity:1;transform:scale(1)}100%{transform:translateY(-28px) scale(.9);opacity:0}}`}</style>
    </button>
  );
}
