import { useEffect, useRef } from "react";
import { polygon, type Stage } from "./stage-state";

function Feed({ stream }: { stream: MediaStream }) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const node = video.current!;
    node.srcObject = stream;
    return () => {
      node.srcObject = null;
    };
  }, [stream]);
  return <video ref={video} muted autoPlay playsInline />;
}
function Avatar() {
  return (
    <svg viewBox="0 0 160 160" aria-hidden>
      <rect width="160" height="160" fill="#7db9cb" />
      <path d="M0 0H95L0 100ZM160 40V160H40Z" fill="#6493ad" />
      <circle cx="81" cy="77" r="65" fill="#94cdce" />
      <path fill="#24283f" d="M8 160Q11 118 66 111H94Q150 119 152 160" />
      <path fill="#cf805c" d="M66 90V116Q80 134 94 116V90Z" />
      <ellipse cx="80" cy="74" rx="36" ry="40" fill="#ffbc8b" />
      <path
        d="M45 80Q30 58 43 43Q39 17 77 18Q105 8 113 34Q133 44 115 80L106 51Q78 63 57 48Z"
        fill="#282335"
      />
      <path
        d="M60 71h5m29 0h5M72 94q9 6 16 0"
        stroke="#352433"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <g fill="none" stroke="#22283b" strokeWidth="3">
        <circle cx="63" cy="74" r="13" />
        <circle cx="97" cy="74" r="13" />
        <path d="M76 74h8M37 76V58a43 43 0 0 1 86 0V76M123 80Q125 106 96 101" />
      </g>
      <path
        d="M38 69V86M122 69V86"
        stroke="#323149"
        strokeWidth="16"
        strokeLinecap="round"
      />
      <path
        d="M37 69V82M123 69V82"
        stroke="#ff9986"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}
export function Presenter({
  stage,
  creator,
}: {
  stage: Stage;
  creator: boolean;
}) {
  const { camera: c, stream } = stage;
  if (!c.on) return null;
  const clipPath = polygon(c.sides);
  return (
    <div
      className="lens-box"
      style={{
        width: c.size / 6.4 + "%",
        left: (c.x - c.size / 2) / 6.4 + "%",
        top: (c.y - c.size / 2) / 3.6 + "%",
      }}
    >
      <div
        data-lens={creator && !c.locked ? "drag" : "fixed"}
        className={"demo-lens rim-" + c.border}
        style={{ clipPath }}
      >
        <div className="subject" style={{ clipPath }}>
          {stream ? <Feed stream={stream} /> : <Avatar />}
        </div>
      </div>
      {creator && !c.locked && (
        <div className="resize-dots creator-only">
          {[
            [0, 0],
            [0.5, 0],
            [1, 0],
            [0, 0.5],
            [1, 0.5],
            [0, 1],
            [0.5, 1],
            [1, 1],
          ].map(([x, y], i) => (
            <i
              key={i}
              data-grip={i}
              style={{ left: x * 100 + "%", top: y * 100 + "%" }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
