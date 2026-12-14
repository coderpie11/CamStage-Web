// Independent, illustrative 16:9 planes. The emulator captures stay intact.
export function Media() {
  return (
    <svg viewBox="0 0 640 360">
      <rect width="640" height="360" fill="#101c33" />
      <path d="M40 170H600M40 206H600M40 242H600M40 278H600" stroke="#263650" />
      <g fontFamily="var(--sans)" fontWeight="700">
        <text x="40" y="75" fill="#ff977e" fontSize="13" letterSpacing="2">
          ● ENERGY / 01
        </text>
        <text x="38" y="122" fill="#f2f5ff" fontSize="42" letterSpacing="-2">
          Solar power
        </text>
        <text x="40" y="151" fill="#b9c9e3" fontSize="17" fontWeight="400">
          A day on the grid
        </text>
        <text x="315" y="121" fill="#43e5c7" fontSize="28">
          4.8 kW
        </text>
        {[5, 12, 22, 42, 61, 82, 96, 108, 99, 78, 60, 34, 16, 8].map((h, i) => (
          <rect
            key={i}
            x={44 + i * 40}
            y={278 - h}
            width="24"
            height={h}
            rx="2"
            fill={i === 7 ? "#ff9178" : "#3ddcc2"}
          />
        ))}
        {["6 AM", "NOON", "6 PM"].map((t, i) => (
          <text key={t} x={42 + i * 260} y="299" fontSize="12" fill="#c3cee6">
            {t}
          </text>
        ))}
      </g>
    </svg>
  );
}
export function Ink() {
  return (
    <svg
      viewBox="0 0 640 360"
      fill="none"
      stroke="#ffdb39"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M363 157C326 134 293 186 329 203C371 221 393 158 351 151M262 132Q295 135 309 159L290 155M309 159L307 141M457 213Q518 137 585 179" />
      <text
        x="208"
        y="158"
        fontSize="24"
        stroke="none"
        fontWeight="700"
        fill="#ffdb39"
        transform="rotate(-6 208 158)"
      >
        Peak
      </text>
    </svg>
  );
}
export function Camera() {
  return (
    <svg viewBox="0 0 640 360">
      <g transform="translate(456 48)">
        <path
          d="M68 0L130 36V109L68 145L6 109V36Z"
          fill="#647c92"
          stroke="#ff9675"
          strokeWidth="5"
        />
        <path d="M11 107Q23 87 68 88T125 107L68 142Z" fill="#152032" />
        <path d="M56 77V94Q68 113 80 94V73" fill="#b77755" />
        <ellipse cx="68" cy="59" rx="26" ry="31" fill="#e7a579" />
        <path
          d="M43 63Q25 21 65 20Q106 17 93 63L84 44Q59 51 54 41Z"
          fill="#212132"
        />
        <path
          d="M56 60h2m20 0h2M60 75q8 6 16 0"
          stroke="#342238"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </svg>
  );
}
export function Hud() {
  return (
    <svg viewBox="0 0 640 360" fill="var(--digits)" fontSize="15">
      <rect x="10" y="8" width="620" height="30" rx="15" fill="var(--timer)" />
      <text x="28" y="29">
        ‹ Exit
      </text>
      <text x="303" y="29">
        1 / 3
      </text>
      <text x="499" y="29">
        Dynamic Zoom
      </text>
      <rect
        x="12"
        y="310"
        width="616"
        height="41"
        rx="20"
        fill="var(--timer)"
      />
      <circle cx="34" cy="330" r="5" fill="var(--rec)" />
      <text
        x="48"
        y="336"
        fontFamily="var(--mono)"
        fontSize="17"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        00:04:37.729
      </text>
      <path d="M194 324h12v12h-12Z" fill="var(--rec)" />
      <path d="M233 324v13m7-13v13" stroke="var(--paused)" strokeWidth="4" />
      <path d="M270 330h148" stroke="#687183" strokeWidth="4" />
      <path d="M270 330h59" stroke="white" strokeWidth="4" />
      <circle cx="329" cy="330" r="5" />
      <path
        d="M458 338l14-14 4 4-14 14h-4Zm43-6h16m-7-7 7 7-7 7m30-14h13v13h-13Z"
        stroke="white"
        strokeWidth="2"
        fill="none"
      />
      <text x="585" y="337" fontSize="19">
        T
      </text>
      {[
        [461, 46],
        [524, 46],
        [587, 46],
        [461, 121],
        [587, 121],
        [461, 196],
        [524, 196],
        [587, 196],
      ].map(([x, y]) => (
        <circle key={x + "-" + y} cx={x} cy={y} r="5" stroke="var(--timer)" />
      ))}
    </svg>
  );
}
