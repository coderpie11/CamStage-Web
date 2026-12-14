import { Download, ArrowUpRight, PackageOpen } from "lucide-react";
import { GitHub } from "./Navigation";
import { product as p } from "@/content/product";
export function DownloadHub() {
  return (
    <section className="explore download-hub" id="download">
      <div className="section-label">Download · v{p.versionName}</div>
      <h2>
        Get CamStage for Android<span>.</span>
      </h2>
      <p>
        Designed for Android 10–15 phones, tablets, and foldables. Recording
        quality (up to 1080p60) depends on your device’s hardware H.264 encoder.
      </p>
      <div className="release-grid">
        <article>
          <h3>
            <PackageOpen />
            Universal APK
          </h3>
          <p>One signed package for arm64-v8a, armeabi-v7a, x86_64 and x86.</p>
          <dl>
            <div>
              <dt>Package</dt>
              <dd>{p.id}</dd>
            </div>
            <div>
              <dt>versionName</dt>
              <dd>{p.versionName}</dd>
            </div>
            <div>
              <dt>versionCode</dt>
              <dd>{p.versionCode}</dd>
            </div>
          </dl>
          <a className="direct" href={p.apk}>
            <Download />
            Download APK directly · v{p.versionName}
          </a>
        </article>
        <article>
          <h3>
            <GitHub />
            Download &amp; inspect on GitHub
          </h3>
          <p>
            Review the source, check release notes or choose the universal APK
            from the release assets.
          </p>
          <dl>
            <div>
              <dt>Platform</dt>
              <dd>Android 10–15 (API 29–35)</dd>
            </div>
            <div>
              <dt>Graphics</dt>
              <dd>OpenGL ES 3.0</dd>
            </div>
            <div>
              <dt>License</dt>
              <dd>{p.license}</dd>
            </div>
          </dl>
          <div className="release-links">
            <a href={p.repo}>
              Source code <ArrowUpRight />
            </a>
            <a href={p.releases}>
              GitHub Releases <ArrowUpRight />
            </a>
          </div>
        </article>
      </div>
      <div className="installation">
        <p>
          <strong>Install.</strong> Open the APK from your browser or Files. If
          Android asks, enable “Allow from this source” for that app, then tap
          Install. You can turn the setting off afterward.
        </p>
        <p>
          <strong>Update.</strong> Devices running the official v1.0.0 release
          (versionCode 1) signed with the same release key can update in place
          to versionCode 2.
        </p>
      </div>
    </section>
  );
}
