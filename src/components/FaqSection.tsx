import { Plus } from "lucide-react";
import { product as p } from "@/content/product";
const questions = [
  [
    "Is CamStage free and open source?",
    "Yes. The app is free to use and its source code is available on GitHub under the Apache 2.0 license.",
  ],
  [
    "Do I need an account or Internet access?",
    "No. The Android app has no INTERNET permission and runs offline without an account. Download the APK once to install it.",
  ],
  [
    "Does it use AI?",
    "No. Slides, camera frames, annotations and audio are processed locally without AI models or services.",
  ],
  [
    "Can I record other apps or my whole screen?",
    "No. CamStage records its own Stage composition. It never uses Android’s MediaProjection screen capture API.",
  ],
  [
    "Will the timer or drawing tools appear in my MP4?",
    "Your audience sees the presentation, your ink and the optional camera with its border. The timer, toolbar, slide counter, handles and recording controls stay on your screen.",
  ],
  [
    "Can I record a voice-over without showing my face?",
    "Yes. Switch the camera off and keep your microphone on to narrate while you present and draw.",
  ],
  [
    "Can I mute the speaker and keep the clip audio?",
    "Yes. CamStage mixes clip audio digitally with your microphone. Muting the speaker during recording leaves the clip in the mix. The separate clip mute removes it.",
  ],
  [
    "Can I pause and finish a draft later?",
    "Pause and resume within a take. The recording clock excludes pauses and countdowns. Choose Continue to reopen an unfinished draft and join compatible saved segments locally. An abrupt shutdown can lose the open segment since the last checkpoint.",
  ],
  [
    "Does every device record at 1080p60?",
    "You can select 720p or 1080p at 30 or 60 fps. " +
      p.requirement +
      " You can still present without a compatible encoder.",
  ],
  [
    "Where do my MP4s and annotated PNGs go?",
    "Videos go to " +
      p.storage.Videos +
      " Annotated snapshots go to " +
      p.storage.Snapshots +
      " A snapshot includes the current slide or frame and ink, without the camera or controls.",
  ],
  [
    "Will importing a file change the original?",
    "No. CamStage works on a private copy of each selected file. Removing a project leaves the original media untouched.",
  ],
  [
    "Is there an iPhone or desktop version?",
    "CamStage is available for Android only. The browser playground demonstrates the workflow and doesn’t produce real recordings.",
  ],
];
export function FaqSection() {
  return (
    <section className="explore faq-section" id="faq">
      <div>
        <div className="section-label">FAQ</div>
        <h2>
          Common questions<span>.</span>
        </h2>
      </div>
      <div>
        {questions.map(([q, a]) => (
          <details key={q} name="faq">
            <summary>
              {q}
              <Plus />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
