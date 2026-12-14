"use client";
import { useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Layers3, Film } from "lucide-react";
import { beats, layers } from "@/content/renderer";
import { Media, Ink, Camera, Hud } from "./StageArtwork";
import { TextScramble } from "./effects/TextScramble";

gsap.registerPlugin(useGSAP, ScrollTrigger);
const planes = [Media, Ink, Camera, Hud];
const flat = {
  rotationX: 0,
  rotationZ: 0,
  xPercent: 0,
  yPercent: 0,
  scale: 1,
  opacity: 1,
};
function pose(beat: number, i: number, mobile: boolean) {
  if (beat === 1 || beat === 4)
    return {
      ...flat,
      rotationX: mobile ? 61 : 58,
      rotationZ: mobile ? -9 : -12,
      xPercent: -5,
      yPercent: (1.5 - i) * 41,
      scale: mobile ? 0.7 : 0.64,
    };
  if (beat === 2)
    return {
      ...flat,
      rotationX: 14,
      rotationZ: -4,
      xPercent: i === 3 ? -17 : 17,
      yPercent: i === 3 ? -40 : 40 + (1 - i) * 1.5,
      scale: 0.59,
      opacity: i === 3 ? 0.78 : 1,
    };
  if (beat === 3 && i === 3)
    return { ...flat, xPercent: -26, yPercent: -64, scale: 0.46, opacity: 0 };
  return flat;
}

function LayerList() {
  return (
    <ol className="layer-list">
      {layers.map(([title, body], i) => (
        <li key={title} data-hud={i === 3}>
          <span>L0{i + 1}</span>
          <div>
            <strong>{title}</strong>
            <p>{body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function LayerPeelScroll() {
  const root = useRef<HTMLElement>(null);
  const jump = useRef<(beat: number) => void>(() => {});
  const [active, setActive] = useState(0);
  useGSAP(
    () => {
      ScrollTrigger.config({ ignoreMobileResize: true });
      const mm = gsap.matchMedia();
      let initial = true;
      mm.add(
        {
          desktop: "(min-width:1024px)",
          reduce: "(prefers-reduced-motion: reduce)",
          all: "all",
        },
        (context) => {
          const mobile = !context.conditions!.desktop;
          const pinned = !context.conditions!.reduce;
          const box = root.current!;
          const items = box.querySelectorAll<HTMLElement>(".plane");
          const panel = box.querySelector<HTMLElement>(".peel-panel")!;
          const tl = gsap.timeline({ paused: true });
          // Each stop has a short dwell so the labels can settle before the next peel.
          items.forEach((item, i) => {
            tl.set(item, flat, 0);
            for (let step = 1; step <= 4; step++) {
              tl.to(
                item,
                {
                  ...pose(step, i, mobile),
                  duration: 0.8,
                  ease: step === 3 ? "power3.inOut" : "power2.inOut",
                },
                step - 1 + 0.1,
              );
            }
          });
          // Fade the shared composition in underneath the HUD only during the split.
          const preview = panel.querySelector(".duplicate")!;
          tl.fromTo(
            preview,
            { ...pose(1, 3, mobile), opacity: 0 },
            {
              ...pose(2, 3, mobile),
              opacity: 0.64,
              duration: 0.8,
              ease: "power2.inOut",
            },
            1.1,
          ).to(
            preview,
            { ...pose(3, 3, mobile), duration: 0.8, ease: "power3.inOut" },
            2.1,
          );
          tl.to({ end: 0 }, { end: 1, duration: 0.1 }, 3.9);
          let previous = -1;
          tl.eventCallback("onUpdate", () => {
            const beat = Math.round(tl.time());
            if (previous !== beat) {
              previous = beat;
              setActive(beat);
            }
          });
          const trigger = pinned
            ? ScrollTrigger.create({
                trigger: panel,
                pin: panel,
                start: "top 120px",
                end: () =>
                  "+=" +
                  (mobile
                    ? Math.max(240, panel.offsetHeight * 0.56)
                    : Math.max(innerHeight * 0.8, 480)) *
                    4,
                animation: tl,
                scrub: mobile ? 0.19 : 0.32,
                invalidateOnRefresh: true,
                anticipatePin: 1,
              })
            : null;
          if (!trigger) setActive(0);
          jump.current = (step) => {
            if (trigger) {
              window.scrollTo({
                top: trigger.start + ((trigger.end - trigger.start) * step) / 4,
                behavior: "smooth",
              });
            } else {
              tl.time(step);
              setActive(step);
            }
          };
          let disposed = false;
          let frame = 0;
          document.fonts.ready.then(() => {
            if (disposed) return;
            frame = requestAnimationFrame(() => {
              ScrollTrigger.refresh();
              const target = document.getElementById(location.hash.slice(1));
              if (
                initial &&
                target &&
                Math.abs(target.getBoundingClientRect().top - 120) > 5 &&
                window.scrollY < box.offsetTop + panel.offsetHeight
              ) {
                target.scrollIntoView({ behavior: "instant" });
              }
              initial = false;
            });
          });
          return () => {
            disposed = true;
            cancelAnimationFrame(frame);
            trigger?.kill();
            tl.kill();
          };
        },
      );
      return () => mm.revert();
    },
    { scope: root },
  );

  const peeled = active === 1 || active === 4;
  return (
    <section ref={root} id="how-it-works" aria-label="How CamStage works">
      <div className="peel-panel" data-step={active}>
        <div className="peel-copy">
          <div className="section-label">Inside the renderer</div>
          <div aria-live="polite" className="beat-copy">
            <h2>{beats[active][1]}</h2>
            <p>{beats[active][2]}</p>
          </div>
          <LayerList />
        </div>
        <div className="viewer">
          <div className="view-top">
            <span>
              <i />{" "}
              {active === 3
                ? "Exported MP4"
                : active === 2
                  ? "Dual surface"
                  : "Stage composite"}
            </span>
            <span>16:9 / {String(active + 1).padStart(2, "0")}</span>
          </div>
          <div className="scene" aria-hidden>
            <div className="deck">
              {planes.map((Plane, i) => (
                <div className="plane" key={i}>
                  <Plane />
                </div>
              ))}
              <div className="duplicate">
                <Media />
                <Ink />
                <Camera />
              </div>
              {peeled &&
                layers.map(([name], i) => (
                  <span
                    className="callout"
                    style={{ top: 50 + (1.5 - i) * 41 + "%" }}
                    key={name}
                  >
                    <TextScramble intro>{"L0" + (i + 1)}</TextScramble>
                  </span>
                ))}
            </div>
            {active === 2 && (
              <>
                <div className="output preview">
                  Your screen <small>Preview EGLSurface + Compose HUD</small>
                </div>
                <div className="output encoder">
                  Encoder EGLSurface <small>Hardware MediaCodec</small>
                </div>
              </>
            )}
          </div>
          <div className="view-bottom">
            {
              [
                "Creator view · illustrative Stage",
                "L01 – L03 → MP4   /   L04 → Preview",
                "Shared framebuffer · OpenGL ES 3.0",
                "Exported MP4 · Layers 01 – 03",
                "L01 – L03 → MP4   /   L04 → Preview",
              ][active]
            }
          </div>
        </div>
        <div className="peel-controls">
          <div role="group" aria-label="Renderer steps">
            {beats.map(([label], i) => (
              <button
                key={label}
                aria-pressed={active === i}
                onClick={() => jump.current(i)}
              >
                <b>0{i + 1}</b>
                {label}
              </button>
            ))}
          </div>
          <button
            className="compare"
            onClick={() => jump.current(active === 3 ? 4 : 3)}
          >
            {active === 3 ? <Layers3 /> : <Film />}
            {active === 3 ? "Show All 4 Layers" : "Show Clean MP4"}
          </button>
        </div>
      </div>
      <LayerList />
    </section>
  );
}
