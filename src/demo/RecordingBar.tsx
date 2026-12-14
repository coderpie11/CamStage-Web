import { memo, useEffect, useRef, useState } from "react";
import { Pause, Play, Square } from "lucide-react";

type Phase = "idle" | "countdown" | "live" | "paused" | "saved";
export const RecordingBar = memo(function RecordingBar() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [count, setCount] = useState(3);
  const [announcement, announce] = useState("");
  const elapsed = useRef(0),
    start = useRef(0);
  const time = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (phase === "saved") {
      const id = setTimeout(() => setPhase("idle"), 2600);
      return () => clearTimeout(id);
    }
    if (phase === "countdown") {
      const finish = performance.now() + 3000;
      const id = setInterval(() => {
        const left = Math.ceil((finish - performance.now()) / 1000);
        if (left > 0) {
          setCount(left);
          return;
        }
        clearInterval(id);
        start.current = performance.now();
        setPhase("live");
        announce(elapsed.current ? "Recording resumed" : "Recording started");
      }, 40);
      return () => clearInterval(id);
    }
    if (phase === "live" || phase === "paused") {
      function tick() {
        const ms =
          elapsed.current +
          (phase === "live" ? performance.now() - start.current : 0);
        if (time.current)
          time.current.textContent = new Date(ms).toISOString().slice(11, 23);
      }
      tick();
      if (phase === "live") {
        const id = setInterval(tick, 40);
        return () => clearInterval(id);
      }
    }
  }, [phase]);
  function begin() {
    setCount(3);
    setPhase("countdown");
    announce("Recording countdown");
  }
  function pause() {
    elapsed.current += performance.now() - start.current;
    setPhase("paused");
    announce("Recording paused");
  }
  function stop() {
    elapsed.current = 0;
    setPhase("saved");
    announce("Recording stopped. Simulated MP4 saved — timer & tools excluded");
  }
  return (
    <>
      <span className="sr-only" role="status">
        {announcement}
      </span>
      {phase === "countdown" && (
        <div className="count-in" aria-hidden>
          {count}
        </div>
      )}
      {phase === "saved" && (
        <div className="save-note">
          Simulated MP4 saved — timer &amp; tools excluded
        </div>
      )}
      <div
        className="rec-controls"
        data-phase={phase}
        onTouchEnd={(event) => {
          // A quick tap after drawing can lose its synthetic click in Chromium.
          const finger = event.changedTouches[0];
          const button = (event.target as Element).closest("button");
          if (!button || !finger || !event.cancelable || event.touches.length)
            return;
          event.preventDefault();
          if (
            button.contains(
              document.elementFromPoint(finger.clientX, finger.clientY),
            )
          )
            button.click();
        }}
      >
        {phase === "idle" || phase === "saved" ? (
          <button onClick={begin}>
            <i />
            Start Recording
          </button>
        ) : (
          <>
            {phase === "countdown" ? (
              <button
                onClick={() => {
                  setPhase(elapsed.current ? "paused" : "idle");
                  announce("Countdown cancelled");
                }}
              >
                Cancel
              </button>
            ) : (
              <>
                <span className="elapsed" aria-hidden>
                  <i />
                  <span ref={time} />
                </span>
                {phase === "live" ? (
                  <button onClick={pause} aria-label="Pause">
                    <Pause />
                    Pause
                  </button>
                ) : (
                  <button onClick={begin} aria-label="Resume">
                    <Play />
                    Resume
                  </button>
                )}
                <button onClick={stop} aria-label="Stop">
                  <Square />
                  Stop
                </button>
              </>
            )}
          </>
        )}
      </div>
    </>
  );
});
