import { Check, Minus } from "lucide-react";
import { comparison } from "@/content/renderer";
import { product as p } from "@/content/product";

export function CreatorStory() {
  return (
    <section id="why" className="story">
      <h2 className="section-label">Why I built CamStage</h2>
      <blockquote>
        “I wanted to see the recording timer.{" "}
        <span>I didn’t want my audience to see it.”</span>
      </blockquote>
      <div className="story-grid">
        <div className="prose">
          <p>
            I wanted to make explainers for YouTube and social media. Draw on a
            slide, talk through a clip and keep my face in one corner.
          </p>
          <p>
            With OBS, I could keep the lesson on one monitor and the controls on
            another. On my phone I could spend hours cropping out toolbars,
            syncing recordings and cutting pauses.
          </p>
          <p>
            I work in AI/ML. I’m more comfortable with system design than
            Kotlin, so I started by mapping out what belonged in the video. That
            gave me a way to do both jobs on one Android screen.
          </p>
          <p>
            I kept it offline for speed and privacy. This problem didn’t need
            AI. I built CamStage for myself and{" "}
            <a href={p.repo}>shared it freely on GitHub</a>.
          </p>
          <address>
            {p.creator} <a href={p.portfolio}>{p.handle}</a>
          </address>
        </div>
        <table>
          <caption className="sr-only">
            What you see compared with what your audience sees
          </caption>
          <thead>
            <tr>
              <th scope="col">On Stage</th>
              <th scope="col">What you see</th>
              <th scope="col">What they see</th>
            </tr>
          </thead>
          <tbody>
            {comparison.map((label, i) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td>
                  <Check />
                  <span className="sr-only">Visible</span>
                </td>
                <td>
                  {i < 4 ? <Check /> : <Minus />}
                  <span className="sr-only">
                    {i < 4 ? "Visible" : "Excluded"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
