import { useRef, type PointerEvent } from "react";
import { Annotation } from "./Annotation";
import { Slides } from "./Slides";
import { Presenter } from "./Presenter";
import { RecordingBar } from "./RecordingBar";
import {
  position,
  transitions,
  clamp,
  type Mark,
  type Point,
  type Stage,
  type CameraState,
} from "./stage-state";

type Gesture = {
  id: number;
  origin: Point;
  camera: CameraState;
  mark: Mark;
  kind: "drag" | "resize" | "ink";
  edge: number;
  erased: Set<number>;
};

export function Monitor({
  stage: s,
  creator,
}: {
  stage: Stage;
  creator: boolean;
}) {
  const gesture = useRef<Gesture | null>(null);
  function xy(e: PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    return {
      x: clamp(((e.clientX - r.left) * 640) / r.width, 0, 640),
      y: clamp(((e.clientY - r.top) * 360) / r.height, 0, 360),
    };
  }
  function erase(e: PointerEvent, g: Gesture) {
    const hits = document.elementsFromPoint(e.clientX, e.clientY);
    for (const hit of hits) {
      if (!e.currentTarget.contains(hit)) continue;
      const object = hit.closest("[data-object]");
      if (object) {
        g.erased.add(Number(object.getAttribute("data-object")));
        s.setErasing(new Set(g.erased));
        break;
      }
    }
  }
  function down(e: PointerEvent<HTMLDivElement>) {
    if (
      (s.clean && matchMedia("(max-width:1023px)").matches) ||
      !creator ||
      !e.isPrimary ||
      e.button !== 0 ||
      gesture.current
    )
      return;
    const target = e.target as Element;
    if (target.closest("button,.rec-controls")) return;
    e.currentTarget.focus({ preventScroll: true });
    const point = xy(e);
    const kind = target.closest("[data-grip]")
      ? "resize"
      : target.closest('[data-lens="drag"]')
        ? "drag"
        : "ink";
    e.currentTarget.setPointerCapture(e.pointerId);
    const g: Gesture = {
      id: e.pointerId,
      origin: point,
      camera: s.camera,
      kind,
      edge: point.x < 41 ? -1 : point.x > 599 ? 1 : 0,
      erased: new Set(),
      mark: { tool: s.tool, color: s.color, width: s.width, points: [point] },
    };
    gesture.current = g;
    if (kind === "ink" && s.tool === "Object Eraser" && !g.edge) erase(e, g);
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    const p = xy(e),
      a = g.origin,
      c = g.camera;
    if (g.kind === "drag") {
      s.setCamera(position({ ...c, x: c.x + p.x - a.x, y: c.y + p.y - a.y }));
      return;
    }
    if (g.kind === "resize") {
      s.setCamera(
        position({
          ...c,
          size: clamp(
            Math.round(Math.max(Math.abs(p.x - c.x), Math.abs(p.y - c.y)) * 2),
            64,
            226,
          ),
        }),
      );
      return;
    }
    if (g.edge && Math.hypot(p.x - a.x, p.y - a.y) < 5) return;
    g.edge = 0;
    const m = g.mark;
    if (m.tool === "Object Eraser") {
      erase(e, g);
      return;
    }
    if (m.tool === "Text") return;
    g.mark = {
      ...m,
      points:
        m.tool === "Pen" || m.tool === "Highlighter"
          ? [...m.points, p]
          : [a, p],
    };
    s.setDraft(g.mark);
  }
  function end(e: PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    gesture.current = null;
    if (g.erased.size) s.setErasing(new Set());
    s.setDraft(null);
    if (g.kind !== "ink" || e.type !== "pointerup") return;
    if (g.edge) {
      s.next(g.edge);
      return;
    }
    const m = g.mark;
    if (m.tool === "Object Eraser") {
      if (g.erased.size)
        s.commit((old) => old.filter((_, i) => !g.erased.has(i)));
      return;
    }
    if (m.tool === "Text") {
      const text = window.prompt("Text on this slide")?.trim();
      if (!text) return;
      m.text = text;
    }
    if (
      m.points.length === 1 &&
      ["Arrow", "Rectangle", "Circle"].includes(m.tool)
    )
      return;
    s.commit((old) => [...old, m]);
  }
  return (
    <div
      className={
        creator ? "monitor creator-monitor" : "monitor audience-monitor"
      }
    >
      <div className="monitor-name">
        {creator ? (
          <>
            <span className="creator-only">
              What You See <small>Creator screen</small>
            </span>
            <span className="mobile-output">
              What They See <small>Recorded MP4</small>
            </span>
          </>
        ) : (
          <span>
            What They See <small>Exported MP4</small>
          </span>
        )}
      </div>
      <div
        className="stage-screen"
        tabIndex={creator ? 0 : undefined}
        role="group"
        aria-label={
          creator
            ? "Interactive stage. Left and right arrows switch slides."
            : "Simulated recorded output"
        }
        onKeyDown={(e) => {
          if (
            !creator ||
            gesture.current ||
            !["ArrowLeft", "ArrowRight"].includes(e.key)
          )
            return;
          e.preventDefault();
          s.next(e.key === "ArrowLeft" ? -1 : 1);
        }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        onLostPointerCapture={end}
      >
        <Slides page={s.page} />
        <svg className="ink-layer" viewBox="0 0 640 360" aria-hidden>
          {s.history.present.map(
            (m, i) =>
              !s.erasing.has(i) && <Annotation key={i} mark={m} index={i} />,
          )}
          {s.draft && <Annotation mark={s.draft} index={-1} />}
        </svg>
        <Presenter stage={s} creator={creator} />
        {creator && (
          <div className="creator-only monitor-hud">
            <div className="screen-readout">
              <span>{s.page.index + 1} / 3</span>
              <span>{transitions[s.transition]}</span>
            </div>
            <RecordingBar />
          </div>
        )}
      </div>
    </div>
  );
}
