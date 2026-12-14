export const captures = [
  [
    "01_home_projects",
    "Projects Library",
    "Organize each lesson as a project. Choose portrait or landscape and build your slide sequence.",
    "CamStage project library showing six portrait and landscape presentation projects in dark mode.",
  ],
  [
    "07_slide_editor",
    "Slide Sequence Editor",
    "Arrange the four solar power slides and check how each fits before opening the Stage.",
    "CamStage’s 9:16 Solar power project with four slide thumbnails, drag handles, reorder arrows, Edge Extend and Full Match badges, and Add Media and Stage buttons.",
  ],
  [
    "02_stage_live_drawing",
    "Live Stage",
    "Explain the chart, mark the peak and keep your camera in view.",
    "CamStage presenting a solar power chart with a yellow arrow, circle and text annotation, hexagonal camera overlay and live recording timer.",
  ],
  [
    "03_camera_polygons",
    "Camera Polygons",
    "Choose your camera shape, size and position before you press Record.",
    "CamStage camera settings with a portrait preview, bottom-right positioning, 33 percent camera size and six-sided polygon selected.",
  ],
  [
    "04_transition_preview",
    "Transition Preview",
    "Preview ten transitions and choose the movement that suits your presentation.",
    "CamStage transition preview showing the Form and Light sample slide and all ten selectable GPU transitions.",
  ],
  [
    "05_studio_drawer",
    "Studio Drawer",
    "Set your recording quality and studio preferences in one place.",
    "CamStage Studio drawer with dark mode enabled, 720p recording resolution and 30 FPS selected.",
  ],
  [
    "06_recordings_tab",
    "Recordings Library",
    "Find your finished videos, open them in Gallery and share them directly.",
    "CamStage Recordings tab showing a finished MP4 with a video thumbnail, duration, date, resolution and share button.",
  ],
].map(([file, title, caption, alt]) => ({
  src: "/assets/" + file + ".png",
  title,
  caption,
  alt,
}));
