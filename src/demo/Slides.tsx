import { memo } from "react";
import { Media } from "@/components/StageArtwork";
import type { Stage } from "./stage-state";

function Slide({ index }: { index: number }) {
  if (index === 0) return <Media />;
  return (
    <svg viewBox="0 0 640 360" fontFamily="var(--sans)" fill="#fff6ed">
      {index === 1 ? (
        <>
          <rect width="640" height="360" fill="#281822" />
          <circle cx="397" cy="109" r="63" fill="#ffc193" />
          {Array.from({ length: 13 }, (_, i) => (
            <g key={i} transform={`translate(${147 + 40 * i} ${355 - 26 * i})`}>
              <path
                d="M0 0l20 -14v325H0"
                fill={i % 2 ? "#ef4d63" : "#ff7273"}
              />
              <path
                d="M20 -14l20 12v330H20"
                fill={i % 2 ? "#8e173a" : "#aa213d"}
              />
            </g>
          ))}
          <text x="40" y="80" fill="#ff9688" fontSize="13" letterSpacing="2">
            ● DESIGN / 02
          </text>
          <text
            x="36"
            y="155"
            fontSize="61"
            fontWeight="700"
            letterSpacing="-3"
          >
            Form
          </text>
          <text
            x="36"
            y="216"
            fontSize="61"
            fontWeight="700"
            letterSpacing="-3"
          >
            &amp; light
          </text>
          <text x="40" y="263" fontSize="18">
            Shadows in architecture
          </text>
        </>
      ) : (
        <>
          <rect width="640" height="360" fill="#121d28" />
          <text x="40" y="74" fill="#94d9ec" fontSize="13" letterSpacing="2">
            ● DESIGN / 03
          </text>
          <text
            x="38"
            y="133"
            fontSize="50"
            fontWeight="700"
            letterSpacing="-2"
          >
            Color theory
          </text>
          <text x="40" y="168" fontSize="18">
            Warm meets cool
          </text>
          {[
            "#ef5551",
            "#ff9960",
            "#ffc778",
            "#f5dcab",
            "#84dacc",
            "#38a0c6",
            "#5363c9",
            "#68459e",
          ].map((c, i) => (
            <circle key={c} cx={91 + i * 61} cy="242" r="49" fill={c} />
          ))}
        </>
      )}
    </svg>
  );
}

export const Slides = memo(function Slides({ page }: { page: Stage["page"] }) {
  return (
    <div
      key={page.sequence}
      className={"slide-motion fx-" + page.effect}
      dir={page.direction > 0 ? "ltr" : "rtl"}
    >
      {page.effect !== 0 && (
        <div className="outgoing">
          <Slide index={page.previous} />
        </div>
      )}
      <div className="incoming">
        <Slide index={page.index} />
      </div>
      {page.effect === 9 && (
        <div className="curtain">
          <Slide index={page.index} />
        </div>
      )}
    </div>
  );
});
