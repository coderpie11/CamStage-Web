"use client";
import { useRef } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { workflow } from "@/content/renderer";
import { HoverPreview } from "./effects/HoverPreview";

export function WorkflowSection() {
  const list = useRef<HTMLDivElement>(null);
  return (
    <section className="workflow" aria-labelledby="workflow-title">
      <div className="section-label">Workflow</div>
      <h2 id="workflow-title">
        From an idea to a finished MP4<span>.</span>
      </h2>
      <div ref={list}>
        {workflow.map(([name, description, file, caption], i) => (
          <HoverPreview
            key={file}
            bounds={list}
            topInset={110}
            className="workflow-row"
            preview={
              <figure className="capture">
                <Image
                  src={"/assets/" + file + ".png"}
                  alt={"CamStage " + caption}
                  width={1080}
                  height={2160}
                  unoptimized
                />
                <figcaption>
                  {caption}
                  <br />
                  Android 15 emulator
                </figcaption>
              </figure>
            }
          >
            <span>0{i + 1} /</span>
            <strong>{name}</strong>
            <span>{description}</span>
            <ArrowUpRight />
          </HoverPreview>
        ))}
      </div>
    </section>
  );
}
