const repo = "https://github.com/coderpie11/CamStage";
const versionName = "1.0.0";
export const product = {
  name: "CamStage",
  versionName,
  versionCode: 2,
  id: "com.camstage.app",
  creator: "Kishlay Choudhary",
  handle: "@coderpie11",
  site: "https://camstage.coderpie.tech",
  portfolio: "https://coderpie.tech",
  repo,
  licenseUrl: "https://www.apache.org/licenses/LICENSE-2.0",
  issues: repo + "/issues",
  contributing: repo + "/blob/main/CONTRIBUTING.md",
  profile: "https://github.com/coderpie11",
  storage: {
    Videos: "Movies/CamStage/",
    Snapshots: "Pictures/CamStage/",
    Projects: "filesDir/Projects/<projectId>/",
  },

  releases: repo + "/releases/latest",
  apk:
    repo +
    `/releases/download/v${versionName}/CamStage-v${versionName}-universal.apk`,
  logo: "/assets/camstage-logo.png",
  stage: "/assets/02_stage_live_drawing.png",
  license: "Apache 2.0",
  tests: 148,
  transitions: 10,
  permissions: ["CAMERA", "RECORD_AUDIO"],
  internetPermissions: 0,
  ai: false,
  recording: "Up to 1080p60",
  requirement:
    "Recording requires a compatible hardware H.264 encoder. Resolution and frame rate may step down to 720p or 30 fps.",
  trust: "Android 10–15 · Universal APK · Free & Offline",
  headline: ["One screen.", "Your entire lesson"],
  description:
    "Present slides, draw live and record yourself on Android. Keep your controls and timer visible while the finished MP4 stays clean.",
  tagline: "You control the presentation. Your audience sees the lesson.",
  provenance:
    "Android 15 emulator screenshot with a seeded timer. Clean MP4 preview is a simulation.",
} as const;

export const sections = {
  "how-it-works": "How It Works",
  why: "Why",
  playground: "Playground",
  screens: "Screens",
  privacy: "Privacy",
  download: "Download",
};
