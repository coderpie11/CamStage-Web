import { memo } from "react";
import type { Mark } from "./stage-state";
export const Annotation = memo(function Annotation({
  mark,
  index,
}: {
  mark: Mark;
  index: number;
}) {
  const { points, tool, width, color } = mark;
  const a = points[0],
    b = points.at(-1)!;
  const dx = b.x - a.x,
    dy = b.y - a.y;
  const angle = Math.atan2(dy, dx);
  const head = Math.max(13, width * 3);
  const wing = (offset: number) =>
    [
      b.x - head * Math.cos(angle + offset),
      b.y - head * Math.sin(angle + offset),
    ].join(",");
  const common = { stroke: color, strokeWidth: width, fill: "none" };
  return (
    <g
      data-object={index}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={tool === "Highlighter" ? 0.43 : 1}
    >
      {tool === "Text" ? (
        <text
          x={a.x}
          y={a.y}
          fontWeight="650"
          fontSize={16 + width * 2}
          fill={color}
        >
          {mark.text}
        </text>
      ) : tool === "Circle" ? (
        <ellipse
          {...common}
          cx={a.x + dx / 2}
          cy={a.y + dy / 2}
          rx={Math.abs(dx / 2)}
          ry={Math.abs(dy / 2)}
        />
      ) : tool === "Rectangle" ? (
        <rect
          {...common}
          x={Math.min(a.x, b.x)}
          y={Math.min(a.y, b.y)}
          width={Math.abs(dx)}
          height={Math.abs(dy)}
        />
      ) : tool === "Arrow" ? (
        <path
          {...common}
          d={`M${a.x},${a.y}L${b.x},${b.y}M${wing(0.52)}L${b.x},${b.y} ${wing(-0.52)}`}
        />
      ) : (
        <polyline
          {...common}
          strokeWidth={width * (tool === "Highlighter" ? 4 : 1)}
          points={
            points.map((p) => p.x + "," + p.y).join(" ") + " " + b.x + "," + b.y
          }
        />
      )}
    </g>
  );
});
