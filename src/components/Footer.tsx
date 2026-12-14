import Image from "next/image";
import { ArrowUpRight, Star } from "lucide-react";
import { product as p } from "@/content/product";
export function Footer() {
  return (
    <footer className="explore site-footer">
      <div className="section-label">Open source</div>
      <div className="invitation">
        <div>
          <h2>
            Built in the open<span>.</span>
          </h2>
          <p>
            Inspect the renderer, report a problem or help improve CamStage.
          </p>
        </div>
        <a className="outline-action" href={p.repo}>
          <Star /> Star on GitHub
        </a>
      </div>
      <div className="project-links">
        <a href={p.repo}>
          Inspect code <ArrowUpRight />
        </a>
        <a href={p.issues}>
          Report an issue <ArrowUpRight />
        </a>
        <a href={p.contributing}>
          CONTRIBUTING.md <ArrowUpRight />
        </a>
      </div>
      <div className="credits">
        <a className="brand flex items-center" href="#top">
          <Image src={p.logo} width={40} height={40} alt="" />
          {p.name}
        </a>
        <a href={p.licenseUrl}>{p.license} license</a>
        <span>
          Built by {p.creator} <a href={p.profile}>{p.handle}</a>
        </span>
        <a href={p.portfolio}>
          coderpie.tech <ArrowUpRight />
        </a>
      </div>
    </footer>
  );
}
