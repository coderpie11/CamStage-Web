import { useState } from "react";

export const colors = [
  "#FFFFFF",
  "#000000",
  "#EF4444",
  "#FFDF00",
  "#00E5FF",
  "#22C55E",
  "#4F46E5",
  "#EC4899",
];
export const transitions = [
  "Crisp Instant Cut",
  "Dynamic Zoom Punch",
  "Motion-Blur Whip Pan",
  "3D Depth Card Push",
  "Radial Iris Reveal",
  "Morph Blur Dissolve",
  "Parallax Glide",
  "Zoom-Out Drop",
  "Subtle 3D Cube Turn",
  "Minimalist Split Curtain",
];
export const tools = [
  "Pen",
  "Highlighter",
  "Arrow",
  "Circle",
  "Rectangle",
  "Text",
  "Object Eraser",
] as const;
export type Tool = (typeof tools)[number];
export type Point = { x: number; y: number };
export type Mark = {
  tool: Tool;
  color: string;
  width: number;
  points: Point[];
  text?: string;
};
export type CameraState = Point & {
  size: number;
  sides: number;
  border: number;
  locked: boolean;
  on: boolean;
};
export const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));
export function position(cam: CameraState) {
  const r = cam.size / 2;
  return {
    ...cam,
    x: clamp(cam.x, r + 6, 634 - r),
    y: clamp(cam.y, r + 44, 312 - r),
  };
}
export const corners = {
  TL: [0, 0],
  TR: [640, 0],
  BL: [0, 360],
  BR: [640, 360],
  Center: [320, 180],
};
export function polygon(n: number) {
  if (!n) return "circle(50%)";
  return (
    "polygon(" +
    Array.from({ length: n }, (_, i) => {
      const angle = (2 * Math.PI * i) / n;
      return (
        Number((50 + 50 * Math.sin(angle)).toFixed(3)) +
        "% " +
        Number((50 - 50 * Math.cos(angle)).toFixed(3)) +
        "%"
      );
    }).join(", ") +
    ")"
  );
}

type History = { past: Mark[][]; present: Mark[]; future: Mark[][] };
function initial(): History[] {
  const seed = { color: colors[3], width: 4 };
  return [
    {
      past: [],
      future: [],
      present: [
        { ...seed, tool: "Text", text: "Peak", points: [{ x: 207, y: 158 }] },
        {
          ...seed,
          tool: "Arrow",
          points: [
            { x: 265, y: 134 },
            { x: 310, y: 160 },
          ],
        },
        {
          ...seed,
          tool: "Circle",
          points: [
            { x: 310, y: 145 },
            { x: 363, y: 198 },
          ],
        },
      ],
    },
    ...[1, 2].map(() => ({ past: [], present: [], future: [] })),
  ];
}

export function useStage() {
  const [deck, setDeck] = useState(initial);
  const [page, setPage] = useState({
    index: 0,
    previous: 0,
    sequence: 0,
    effect: 0,
    direction: 1,
  });
  const [transition, setTransition] = useState(1);
  const [camera, setCamera] = useState<CameraState>({
    on: true,
    size: 138,
    sides: 6,
    border: 2,
    x: 535,
    y: 121,
    locked: false,
  });
  const [tool, setTool] = useState<Tool>("Pen");
  const [color, setColor] = useState(colors[3]);
  const [width, setWidth] = useState(5);
  const [erasing, setErasing] = useState<Set<number>>(new Set());
  const [draft, setDraft] = useState<Mark | null>(null);
  const [clean, setClean] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const history = deck[page.index];
  function update(action: (h: History) => History) {
    setDeck((old) => old.map((h, i) => (i === page.index ? action(h) : h)));
  }
  function commit(change: (marks: Mark[]) => Mark[]) {
    update((h) => {
      const present = change(h.present);
      return present === h.present
        ? h
        : { past: [...h.past.slice(-59), h.present], present, future: [] };
    });
  }
  function undo() {
    update((h) =>
      h.past.length
        ? {
            past: h.past.slice(0, -1),
            present: h.past.at(-1)!,
            future: [h.present, ...h.future],
          }
        : h,
    );
  }
  function redo() {
    update((h) =>
      h.future.length
        ? {
            past: [...h.past, h.present],
            present: h.future[0],
            future: h.future.slice(1),
          }
        : h,
    );
  }
  function next(direction: number) {
    setDraft(null);
    setPage((old) => ({
      index: (old.index + direction + 3) % 3,
      previous: old.index,
      sequence: old.sequence + 1,
      direction,
      effect: matchMedia("(prefers-reduced-motion:reduce)").matches
        ? 0
        : transition,
    }));
  }
  return {
    page,
    next,
    transition,
    setTransition,
    camera,
    setCamera,
    tool,
    setTool,
    color,
    setColor,
    width,
    setWidth,
    history,
    commit,
    undo,
    redo,
    erasing,
    setErasing,
    draft,
    setDraft,
    clean,
    setClean,
    stream,
    setStream,
  };
}
export type Stage = ReturnType<typeof useStage>;
