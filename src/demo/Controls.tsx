import { useRef, useState, useEffect } from "react";
import {
  Pencil,
  Highlighter,
  MoveUpRight,
  Circle,
  Square,
  Type,
  Eraser,
  Undo2,
  Redo2,
  Trash2,
  Lock,
  Unlock,
  Camera,
  CameraOff,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  tools,
  colors,
  corners,
  transitions,
  position,
  type Stage,
} from "./stage-state";
const icons = [Pencil, Highlighter, MoveUpRight, Circle, Square, Type, Eraser];

export function Toolbar({ stage: s }: { stage: Stage }) {
  return (
    <div
      className="drawing-bar creator-only"
      aria-label="Drawing toolbar"
      role="group"
    >
      <div className="tool-set">
        {tools.map((name, i) => {
          const Icon = icons[i];
          return (
            <button
              key={name}
              title={name}
              aria-label={name}
              aria-pressed={s.tool === name}
              onClick={() => s.setTool(name)}
            >
              <Icon />
            </button>
          );
        })}
      </div>
      <div className="swatches">
        {colors.map((color) => (
          <button
            key={color}
            title={color}
            aria-label={color}
            aria-pressed={s.color === color}
            onClick={() => s.setColor(color)}
          >
            <span style={{ background: color }} />
          </button>
        ))}
      </div>
      <label>
        Stroke{" "}
        <select
          aria-label="Stroke width"
          value={s.width}
          onChange={(e) => s.setWidth(+e.target.value)}
        >
          {[2, 3, 5, 8, 12].map((n) => (
            <option key={n} value={n}>
              {n} px
            </option>
          ))}
        </select>
      </label>
      <div className="tool-set">
        {(["Undo", "Redo", "Clear"] as const).map((name, i) => {
          const Icon = [Undo2, Redo2, Trash2][i];
          return (
            <button
              key={name}
              title={name}
              aria-label={name}
              disabled={
                ![s.history.past, s.history.future, s.history.present][i].length
              }
              onClick={[s.undo, s.redo, () => s.commit(() => [])][i]}
            >
              <Icon />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Webcam({ stage: s }: { stage: Stage }) {
  const [error, setError] = useState(false);
  const [pending, setPending] = useState(false);
  const request = useRef(0);
  const live = useRef<MediaStream | null>(null);
  const { setStream } = s;
  useEffect(
    () => () => {
      request.current++;
      live.current?.getTracks().forEach((t) => t.stop());
    },
    [],
  );
  function stop() {
    request.current++;
    live.current?.getTracks().forEach((t) => t.stop());
    live.current = null;
    setStream(null);
    setPending(false);
  }
  async function start() {
    const id = ++request.current;
    setError(false);
    setPending(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });
      if (id !== request.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      live.current = stream;
      stream.getVideoTracks()[0].onended = () => {
        if (id === request.current) stop();
      };
      setStream(stream);
    } catch {
      if (id === request.current) setError(true);
    } finally {
      if (id === request.current) setPending(false);
    }
  }
  return (
    <div className="webcam">
      <button onClick={s.stream || pending ? stop : start}>
        {pending
          ? "Cancel webcam request"
          : s.stream
            ? "Stop webcam"
            : "Use my webcam locally"}
      </button>
      {error && (
        <span role="status">Camera unavailable. Using the illustration.</span>
      )}
    </div>
  );
}

export function CameraControls({ stage: s }: { stage: Stage }) {
  const c = s.camera;
  return (
    <div className="camera-controls creator-only">
      <div className="camera-main">
        <button
          aria-label="Camera"
          aria-pressed={c.on}
          onClick={() => {
            if (c.on) s.setStream(null);
            s.setCamera({ ...c, on: !c.on });
          }}
        >
          {c.on ? <Camera /> : <CameraOff />} Camera {c.on ? "on" : "off"}
        </button>
        <button
          disabled={!c.on}
          aria-label="Lock"
          aria-pressed={c.locked}
          onClick={() => s.setCamera({ ...c, locked: !c.locked })}
        >
          {c.locked ? <Lock /> : <Unlock />}
          {c.locked ? "Locked" : "Lock"}
        </button>
        {c.on && <Webcam stage={s} />}
      </div>
      <fieldset disabled={!c.on}>
        <div className="snap">
          {Object.entries(corners).map(([name, [x, y]]) => (
            <button
              disabled={c.locked}
              onClick={() => s.setCamera(position({ ...c, x, y }))}
              key={name}
            >
              {name}
            </button>
          ))}
        </div>
        <label>
          Shape{" "}
          <select
            value={c.sides}
            onChange={(e) => s.setCamera({ ...c, sides: +e.target.value })}
          >
            {[0, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
              <option key={n} value={n}>
                {n ? n + " sides" : "Circle"}
              </option>
            ))}
          </select>
        </label>
        <label>
          Size{" "}
          <input
            disabled={c.locked}
            type="range"
            min={64}
            max={226}
            value={c.size}
            onChange={(e) =>
              s.setCamera(position({ ...c, size: +e.target.value }))
            }
          />
        </label>
        <label>
          Border{" "}
          <select
            value={c.border}
            onChange={(e) => s.setCamera({ ...c, border: +e.target.value })}
          >
            {[
              "Solid white",
              "2-color gradient",
              "3-color gradient",
              "Animated RGB",
            ].map((name, i) => (
              <option key={name} value={i}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </fieldset>
    </div>
  );
}
export function DeckControls({ stage: s }: { stage: Stage }) {
  return (
    <div className="deck-controls creator-only">
      <div>
        <button aria-label="Previous slide" onClick={() => s.next(-1)}>
          <ChevronLeft />
        </button>
        <span>
          {["Solar Power", "Form & Light", "Color Theory"][s.page.index]}
        </span>
        <button aria-label="Next slide" onClick={() => s.next(1)}>
          <ChevronRight />
        </button>
      </div>
      <label>
        Transition{" "}
        <select
          value={s.transition}
          onChange={(e) => s.setTransition(+e.target.value)}
        >
          {transitions.map((t, i) => (
            <option key={t} value={i}>
              {t}
            </option>
          ))}
        </select>
        <span className="ms">
          <span>{s.transition ? 250 : 0}</span> ms
        </span>
      </label>
    </div>
  );
}
