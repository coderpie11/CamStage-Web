import { WifiOff, Layers3, Video, CircleCheck, Scale } from "lucide-react";
import { product as p } from "@/content/product";

export function ProofStrip() {
  return (
    <ul className="proof" aria-label="CamStage specifications">
      <li>
        <WifiOff />
        {p.internetPermissions} Internet permissions
      </li>
      <li>
        <Layers3 />
        {p.transitions} GPU transitions
      </li>
      <li title={p.requirement}>
        <Video />
        <span>
          {p.recording} <small>(hardware-dependent)</small>
        </span>
      </li>
      <li>
        <CircleCheck />
        {p.tests} passing tests
      </li>
      <li>
        <Scale />
        {p.license}
      </li>
    </ul>
  );
}
