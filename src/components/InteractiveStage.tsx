"use client";
import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { useFluidPause } from "./effects/FluidCanvas";
import { useStage } from "@/demo/stage-state";
import { Monitor } from "@/demo/Monitor";
import { CameraControls, DeckControls, Toolbar } from "@/demo/Controls";
import "@/demo/transitions.css";
import "@/styles/playground.css";

function Console({ reset }: { reset: () => void }) {
  const stage = useStage();
  const pause = useFluidPause();
  useEffect(() => () => pause(false), [pause]);
  return (
    <>
      <div className="demo-title">
        <h2>
          Try the live Stage<span>.</span>
        </h2>
        <button className="reset-demo" onClick={reset}>
          <RotateCcw /> Reset Demo
        </button>
      </div>
      <p className="demo-hint">
        Draw across the camera, then drag the lens to reveal your ink. No camera
        or microphone required.
      </p>
      <div
        className="studio-console"
        data-pause-fluid=""
        data-clean={stage.clean}
        onPointerEnter={() => pause(true)}
        onPointerLeave={() => pause(false)}
        onPointerCancel={() => pause(false)}
      >
        <div className="view-toggle" role="group" aria-label="Preview mode">
          <button
            aria-pressed={!stage.clean}
            onClick={() => stage.setClean(false)}
          >
            My Screen
          </button>
          <button
            aria-pressed={stage.clean}
            onClick={() => stage.setClean(true)}
          >
            Recorded MP4
          </button>
        </div>
        <div className="monitors">
          <Monitor stage={stage} creator />
          <Monitor stage={stage} creator={false} />
        </div>
        <Toolbar stage={stage} />
        <DeckControls stage={stage} />
        <CameraControls stage={stage} />
      </div>
      <p className="demo-note">
        Tap a slide edge or focus the Stage and press ← / →. On Android, use the
        volume keys. This simulation doesn’t record or save video.
      </p>
    </>
  );
}
export function InteractiveStage() {
  // A deep link may resolve before ScrollTrigger has inserted its pin spacer.
  useEffect(() => {
    if (location.hash !== "#playground") return;
    let cancelled = false;
    document.fonts.ready.then(() =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (!cancelled && location.hash === "#playground")
            document
              .getElementById("playground")
              ?.scrollIntoView({ behavior: "instant" });
        }),
      ),
    );
    return () => {
      cancelled = true;
    };
  }, []);
  const [session, setSession] = useState(0);
  return (
    <section id="playground" aria-label="Interactive Mini-Stage">
      <div className="section-label">Interactive browser simulation</div>
      <Console key={session} reset={() => setSession((v) => v + 1)} />
    </section>
  );
}
