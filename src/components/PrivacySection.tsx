import { FileCode2, Check, Minus, FolderLock } from "lucide-react";
import { product as p } from "@/content/product";

export function PrivacySection() {
  return (
    <section className="explore privacy" id="privacy">
      <div className="section-label">Privacy by design</div>
      <div className="privacy-grid">
        <div>
          <h2>
            Your camera. <br />
            Your files. <br />
            Your device<span>.</span>
          </h2>
          <p>
            The Android app makes no network connections. It has no Internet
            permission, account, cloud processing, AI services, analytics or ad
            SDKs.
          </p>
          <h3>
            <FolderLock /> Stored on your device
          </h3>
          <dl>
            {Object.entries(p.storage).map(([name, path]) => (
              <div key={path}>
                <dt>{name}</dt>
                <dd>
                  <code>{path}</code>
                </dd>
              </div>
            ))}
          </dl>
          <p>
            CamStage copies imports into a private vault and leaves your
            originals untouched. Clearing app data or uninstalling removes local
            projects. Export your work first.
          </p>
        </div>
        <article className="manifest">
          <h3>
            <FileCode2 /> AndroidManifest.xml
          </h3>
          <h4>Requested permissions · 02</h4>
          {p.permissions.map((permission, i) => (
            <div className="permission" key={permission}>
              <Check />
              <div>
                <code>
                  android.permission.<b>{permission}</b>
                </code>
                <p>
                  {i === 0 ? "Live camera overlay" : "Microphone narration"}
                </p>
              </div>
            </div>
          ))}
          <h4>Absent permissions</h4>
          <ul>
            {[
              "INTERNET",
              "ACCESS_NETWORK_STATE",
              "READ_MEDIA_VIDEO",
              "READ_MEDIA_IMAGES",
              "STORAGE (broad legacy access)",
            ].map((key) => (
              <li key={key}>
                <Minus />
                <code>{key}</code>
              </li>
            ))}
          </ul>
          <h4>Unused screen capture API</h4>
          <p>
            <code>MediaProjection</code> is never used. CamStage renders its own
            slides, ink and camera directly to the encoder.
          </p>
        </article>
      </div>
      <p className="source-note">
        The offline guarantee applies to the Android app. This website contacts
        its host to load the page and assets. Downloads come from GitHub.
      </p>
    </section>
  );
}
