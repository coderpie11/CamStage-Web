"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  AudioLines,
  Download,
  Play,
  SlidersHorizontal,
  Clapperboard,
  Info,
} from "lucide-react";
import { product as p } from "@/content/product";
import { GitHub } from "./Navigation";
import { TextScramble } from "./effects/TextScramble";

function Clock() {
  const time = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const start = performance.now();
    let timer = 0;
    function sync() {
      clearInterval(timer);
      if (document.hidden || motion.matches) return;
      timer = window.setInterval(() => {
        time.current!.textContent = new Date(277729 + performance.now() - start)
          .toISOString()
          .slice(11, 23);
      }, 40);
    }
    sync();
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, []);
  return (
    <div className="clock" aria-label="Simulated recording timer">
      <i />
      <span aria-hidden ref={time}>
        00:04:37.729
      </span>
      <div className="wave" aria-hidden>
        {[6, 12, 21, 10, 16, 7, 13, 5].map((h) => (
          <b key={h} style={{ height: h }} />
        ))}
      </div>
    </div>
  );
}
function Device() {
  const [clean, setClean] = useState(false);
  const phone = useRef<HTMLDivElement>(null);
  function tilt(x = 0, y = 0) {
    phone.current?.style.setProperty("--rx", x + "deg");
    phone.current?.style.setProperty("--ry", y + "deg");
  }
  return (
    <figure className="showcase">
      <div
        className="studio"
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" && e.isPrimary)
            e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerUp={(e) => {
          if (e.pointerType !== "mouse") tilt();
        }}
        onPointerCancel={() => tilt()}
        onPointerMove={(e) => {
          if (
            !e.isPrimary ||
            (e.pointerType !== "mouse" &&
              !e.currentTarget.hasPointerCapture(e.pointerId))
          )
            return;
          const r = e.currentTarget.getBoundingClientRect();
          const unit = (v: number) => Math.max(0, Math.min(1, v));
          tilt(
            (0.5 - unit((e.clientY - r.top) / r.height)) * 14,
            (unit((e.clientX - r.left) / r.width) - 0.5) * 22,
          );
        }}
        onPointerLeave={() => tilt()}
      >
        <div className="orbit" aria-hidden>
          <div />
          <div />
          <div />
          <div />
        </div>
        <div className="guides" aria-hidden>
          <i />
          <i />
          <i />
          <i />
        </div>
        <div ref={phone} className="phone">
          <div className={clean ? "screen clean" : "screen"}>
            <Image
              src={p.stage}
              alt={
                clean
                  ? "Simulated clean output with the solar power chart, ink and camera"
                  : "CamStage showing a solar power chart with yellow ink, hexagonal camera, controls and recording timer"
              }
              width={1080}
              height={2160}
              priority
              draggable={false}
            />
          </div>
        </div>
        {!clean && <Clock />}
      </div>
      <figcaption className="flex items-center justify-center relative">
        <div className="switch flex" role="group" aria-label="Stage preview">
          <button aria-pressed={!clean} onClick={() => setClean(false)}>
            <SlidersHorizontal /> Creator View
          </button>
          <button aria-pressed={clean} onClick={() => setClean(true)}>
            <Clapperboard /> Clean MP4 Preview
          </button>
        </div>
        <details className="info">
          <summary aria-label="About this preview">
            <Info size={15} />
          </summary>
          <p>
            {p.provenance} {p.requirement}
          </p>
        </details>
      </figcaption>
    </figure>
  );
}

export function Hero() {
  return (
    <section className="hero" aria-labelledby="headline">
      <div className="copy">
        <div className="eyebrow flex items-center">
          <AudioLines size={21} />
          <TextScramble intro>ANDROID RECORDING STUDIO</TextScramble>
        </div>
        <h1 id="headline">
          {p.headline[0]}
          <br />
          {p.headline[1]}
          <span>.</span>
        </h1>
        <p className="lead">{p.description}</p>
        <p className="tagline">{p.tagline}</p>
        <div className="actions flex flex-wrap">
          <a className="direct" href={p.apk}>
            <Download /> Download APK Directly{" "}
            <small>
              <TextScramble>{"v" + p.versionName}</TextScramble>
            </small>
          </a>
          <a className="github" href={p.repo}>
            <GitHub />
            Download / Inspect on GitHub
          </a>
        </div>
        <div className="trust flex items-center flex-wrap">
          {p.trust}
          <a href={p.releases}>
            GitHub Releases <ArrowUpRight size={14} />
          </a>
        </div>
        <a className="try inline-flex items-center" href="#playground">
          <Play size={15} fill="currentColor" />
          Try the Live Stage
        </a>
      </div>
      <Device />
    </section>
  );
}
