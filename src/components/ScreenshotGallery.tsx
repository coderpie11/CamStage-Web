"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  Maximize2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Carousel3D } from "./effects/Carousel3D";
import { captures } from "@/content/gallery";

const cards = captures.map(({ title, src, alt }) => ({
  title,
  content: (
    <Image
      className="capture-glass"
      src={src}
      width={1080}
      height={2160}
      alt={alt}
      draggable={false}
    />
  ),
}));
export function ScreenshotGallery() {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const modal = useRef<HTMLDialogElement>(null);
  const inspect = useRef<HTMLButtonElement>(null);
  const current = captures[index];
  const number = String(index + 1).padStart(2, "0");
  const total = String(cards.length).padStart(2, "0");
  function open() {
    modal.current?.showModal();
  }
  function step(by: number) {
    setZoom(false);
    setIndex((i) => (i + by + cards.length) % cards.length);
  }
  useEffect(() => {
    // Resolve initial deep links after the renderer pin has finished measuring.
    const hash = location.hash;
    if (!["#screens", "#privacy", "#download", "#faq"].includes(hash)) return;
    let disposed = false;
    document.fonts.ready.then(() =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (!disposed && location.hash === hash)
            document
              .getElementById(hash.slice(1))
              ?.scrollIntoView({ behavior: "instant" });
        }),
      ),
    );
    return () => {
      disposed = true;
    };
  }, []);
  return (
    <section id="screens" className="explore gallery">
      <div className="section-label">App screens</div>
      <div className="gallery-title">
        <h2>
          Inside CamStage<span>.</span>
        </h2>
        <button ref={inspect} className="outline-action" onClick={open}>
          <Maximize2 /> Inspect full size
        </button>
      </div>
      <Carousel3D
        label="CamStage screenshots"
        items={cards}
        index={index}
        onChange={setIndex}
        onInspect={open}
        aspectRatio={0.5}
        maxWidth="290px"
      />
      <div className="gallery-caption" aria-live="polite" aria-atomic="true">
        <h3>
          <span>
            {" "}
            {number} / {total}{" "}
          </span>
          {current.title}
        </h3>
        <p>{current.caption}</p>
      </div>
      <p className="source-note">
        These Android 15 emulator captures use sample projects. The Slide
        Sequence Editor shows a synthetic solar power lesson. Live Stage uses a
        seeded recording clock because the emulator has only software H.264
        encoders. Recordings shows a sample MP4.
      </p>
      <dialog
        className="lightbox"
        ref={modal}
        aria-labelledby="photo-title"
        onClose={() => {
          setZoom(false);
          inspect.current?.focus({ preventScroll: true });
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) modal.current?.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            step(e.key === "ArrowLeft" ? -1 : 1);
          }
          if (e.key === "Tab") {
            const controls = Array.from(
              e.currentTarget.querySelectorAll<HTMLElement>(
                'button,[tabindex="0"]',
              ),
            );
            const first = controls[0],
              last = controls.at(-1)!;
            if (e.shiftKey && document.activeElement === first) {
              e.preventDefault();
              last.focus();
            }
            if (!e.shiftKey && document.activeElement === last) {
              e.preventDefault();
              first.focus();
            }
          }
        }}
      >
        <div className="inspection">
          <div className="light-controls">
            <button aria-label="Previous screenshot" onClick={() => step(-1)}>
              <ArrowLeft />
            </button>
            <strong id="photo-title" aria-live="polite">
              {number} · {current.title}
            </strong>
            <button aria-label="Next screenshot" onClick={() => step(1)}>
              <ArrowRight />
            </button>
            <button
              aria-label={zoom ? "Fit screenshot" : "View at 100%"}
              aria-pressed={zoom}
              onClick={() => setZoom(!zoom)}
            >
              {zoom ? <ZoomOut /> : <ZoomIn />}
            </button>
            <button
              aria-label="Close screenshot"
              onClick={() => modal.current?.close()}
            >
              <X />
            </button>
          </div>
          <div
            className="photo-scroll"
            key={index + String(zoom)}
            data-zoom={zoom}
            tabIndex={0}
            aria-label="Screenshot, scroll to pan when zoomed"
          >
            <Image
              src={current.src}
              alt={current.alt}
              width={1080}
              height={2160}
              loading="eager"
            />
          </div>
          <div className="photo-meta">
            1080 × 2160 · {zoom ? "100%" : "Fit"}
            <a href={current.src} target="_blank" rel="noopener noreferrer">
              Open original PNG ↗
            </a>
          </div>
        </div>
      </dialog>
    </section>
  );
}
