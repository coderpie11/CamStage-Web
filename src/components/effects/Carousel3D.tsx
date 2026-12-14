"use client";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type CSSProperties,
} from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import styles from "./Carousel3D.module.css";

type Props = {
  label: string;
  items: readonly { title: string; content: ReactNode }[];
  index: number;
  onChange: (index: number) => void;
  onInspect?: (index: number) => void;
  aspectRatio?: number;
  maxWidth?: string;
};

// The parent owns selection so captions and any inspector can share it.
export function Carousel3D({
  label,
  items,
  index,
  onChange,
  onInspect,
  aspectRatio = 0.75,
  maxWidth = "340px",
}: Props) {
  const viewport = useRef<HTMLDivElement>(null);
  const start = useRef<{ id: number; x: number; time: number } | null>(null);
  const dragged = useRef(false);
  const [travel, setTravel] = useState(0);
  const count = items.length;
  const step = useCallback(
    (direction: number) => {
      if (count > 1) onChange((index + direction + count) % count);
    },
    [index, count, onChange],
  );
  const wheelAt = useRef(0);
  useEffect(() => {
    const area = viewport.current!;
    function wheel(e: WheelEvent) {
      if (e.ctrlKey || count < 2 || !(e.target as Element).closest("button"))
        return;
      const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      const delta = horizontal ? e.deltaX : e.deltaY;
      const direction = Math.sign(delta);
      // Let vertical scrolling continue past either end of the deck.
      if (!horizontal && (index + direction < 0 || index + direction >= count))
        return;
      if (!direction) return;
      e.preventDefault();
      const now = performance.now();
      if (
        now - wheelAt.current < 350 ||
        Math.abs(delta) < (e.deltaMode ? 1 : 5)
      )
        return;
      wheelAt.current = now;
      step(direction);
    }
    area.addEventListener("wheel", wheel, { passive: false });
    return () => area.removeEventListener("wheel", wheel);
  }, [index, count, step]);
  if (!count) return null;
  return (
    <div
      className={styles.deck}
      role="region"
      aria-label={label}
      aria-roledescription="carousel"
      style={{ "--ratio": aspectRatio, "--cap": maxWidth } as CSSProperties}
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        step(e.key === "ArrowRight" ? 1 : -1);
        if (viewport.current?.contains(e.target as Node))
          viewport.current.focus({ preventScroll: true });
      }}
    >
      <div
        className={styles.arc}
        ref={viewport}
        tabIndex={-1}
        data-drag={!!travel}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          dragged.current = false;
          start.current = {
            id: e.pointerId,
            x: e.clientX,
            time: performance.now(),
          };
          const target =
            (e.target as Element).closest("button") ?? e.currentTarget;
          target.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const origin = start.current;
          if (!origin || origin.id !== e.pointerId) return;
          const dx = e.clientX - origin.x;
          if (Math.abs(dx) > 6) dragged.current = true;
          if (dragged.current) {
            const width = e.currentTarget.clientWidth;
            const limit =
              width < 920 ? width * (width < 576 ? 0.085 : 0.05) : 120;
            setTravel(Math.max(-limit, Math.min(limit, dx * 0.6)));
          }
        }}
        onPointerUp={(e) => {
          const origin = start.current;
          if (!origin || origin.id !== e.pointerId) return;
          const dx = e.clientX - origin.x;
          const speed =
            Math.abs(dx) / Math.max(1, performance.now() - origin.time);
          const threshold = e.currentTarget.clientWidth < 580 ? 28 : 42;
          if (Math.abs(dx) > threshold || (speed > 0.36 && Math.abs(dx) > 14)) {
            dragged.current = true;
            step(dx < 0 ? 1 : -1);
          }
          start.current = null;
          setTravel(0);
        }}
        onPointerCancel={() => {
          start.current = null;
          setTravel(0);
        }}
      >
        {items.map(({ title, content }, i) => {
          let delta = i - index;
          if (delta > count / 2) delta -= count;
          if (delta < -count / 2) delta += count;
          const rank = Math.abs(delta);
          const active = i === index;
          return (
            <button
              key={i}
              className={styles.card}
              data-rank={rank}
              aria-label={
                active && onInspect ? "Inspect " + title : "Show " + title
              }
              aria-current={active ? "true" : undefined}
              aria-hidden={!active}
              tabIndex={active ? 0 : -1}
              style={
                {
                  "--side": Math.sign(delta),
                  "--x":
                    (rank === 0
                      ? 0
                      : Math.sign(delta) *
                        (rank === 1 ? 97 : rank === 2 ? 173 : 212)) + "%",
                  "--y": rank * 3 + "%",
                  "--z": -rank * 78 + "px",
                  "--yaw": -Math.sign(delta) * (rank === 1 ? 24 : 32) + "deg",
                  "--scale": 1 - rank * 0.07,
                  "--drag": travel + "px",
                  zIndex: count - rank,
                  opacity:
                    rank === 0 ? 1 : rank === 1 ? 0.84 : rank === 2 ? 0.54 : 0,
                  visibility: rank > 2 ? "hidden" : "visible",
                } as CSSProperties
              }
              onClick={(e) => {
                if (e.detail && dragged.current) return;
                if (active) onInspect?.(i);
                else {
                  viewport.current?.focus({ preventScroll: true });
                  onChange(i);
                }
              }}
            >
              {content}
            </button>
          );
        })}
      </div>
      <div className={styles.controls}>
        <button aria-label="Previous card" onClick={() => step(-1)}>
          <ArrowLeft />
        </button>
        <div className={styles.dots}>
          {items.map(({ title }, i) => (
            <button
              key={i}
              aria-label={`Go to ${i + 1}: ${title}`}
              aria-current={index === i ? "true" : undefined}
              onClick={() => onChange(i)}
            />
          ))}
        </div>
        <button aria-label="Next card" onClick={() => step(1)}>
          <ArrowRight />
        </button>
      </div>
    </div>
  );
}
