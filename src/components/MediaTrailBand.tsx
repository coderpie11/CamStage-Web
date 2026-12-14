"use client";
import Image from "next/image";
import { useEffect } from "react";
import { ImageTrail } from "./effects/ImageTrail";
import { useFluidPause } from "./effects/FluidCanvas";
import {
  FileImage,
  Film,
  FolderLock,
  GalleryHorizontal,
  GitFork,
  RectangleHorizontal,
  RectangleVertical,
  Clapperboard,
  MoveRight,
} from "lucide-react";
import "@/styles/media-band.css";

const media = [
  ["Slides", GalleryHorizontal, "#72e2c6", "02_stage_live_drawing"],
  ["Diagrams", GitFork, "#ffc97d", null],
  ["Animated GIFs", Clapperboard, "#f49fb6", null],
  ["Video clips", Film, "#99c6ff", "06_recordings_tab"],
  ["Portrait 9:16", RectangleVertical, "#ff9b88", "03_camera_polygons"],
  ["Landscape 16:9", RectangleHorizontal, "#bdaaff", null],
  ["PNG export", FileImage, "#ffce78", null],
  ["Local vault", FolderLock, "#7fdacb", "01_home_projects"],
] as const;

const items = media.map(([label, Icon, color, file]) => (
  <span className="media-card" key={label} style={{ color }}>
    {file ? (
      <Image
        src={"/assets/" + file + ".png"}
        width={1080}
        height={2160}
        alt=""
      />
    ) : (
      <Icon />
    )}
    <span>{label}</span>
  </span>
));
export function MediaTrailBand() {
  const pause = useFluidPause();
  useEffect(() => () => pause(false), [pause]);
  return (
    <section className="media-band" aria-label="Media library">
      <div className="section-label">Local project vault</div>
      <h2>
        Bring your slides, diagrams, clips &amp; notes{" "}
        <span>— non-destructively.</span>
      </h2>
      <p>Import a copy. Your originals stay untouched.</p>
      <ImageTrail
        className="media-field"
        items={items}
        label="Deal a media card"
        onActive={pause}
      >
        <span className="media-fan" aria-hidden>
          {[0, 1, 3, 5, 7].map((i, n) => (
            <span
              key={i}
              style={{
                transform:
                  "rotate(" +
                  (n - 2) * 9 +
                  "deg) translateY(" +
                  Math.abs(n - 2) * 7 +
                  "px)",
              }}
            >
              {items[i]}
            </span>
          ))}
        </span>
        <span className="deal-hint">
          <span>Move across or </span>tap to deal <MoveRight />
        </span>
      </ImageTrail>
    </section>
  );
}
