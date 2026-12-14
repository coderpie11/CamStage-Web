export const layers = [
  [
    "Presentation media",
    "Images, GIFs, video and fills. Ten GPU transitions, with 250 ms animations and an immediate cut.",
  ],
  [
    "Live annotations",
    "Pen, highlighter, arrows, shapes and text sit above the slide and behind the camera.",
  ],
  [
    "Live camera",
    "A CameraX texture with a circle or 3–10 sides, plus a custom or RGB border.",
  ],
  [
    "Creator HUD",
    "Preview only. Timer, drawing tools, seek bar, slide counter and eight camera handles.",
  ],
] as const;

export const beats = [
  [
    "Stage",
    "One screen. Four layers.",
    "Your slides, ink and camera share the Stage with the controls you need to teach.",
  ],
  [
    "Layers",
    "Inside the renderer.",
    "CamStage builds the lesson from the bottom up. The controls sit on a separate plane.",
  ],
  [
    "Split",
    "One scene. Two paths.",
    "OpenGL ES 3.0 sends the same three-layer composite to two surfaces. Only your screen gets the controls.",
  ],
  [
    "MP4",
    "Just the lesson.",
    "The hardware encoder receives your slides, drawings and camera. No timer or toolbar enters the MP4.",
  ],
  [
    "Inspect",
    "See the difference.",
    "Switch between the four layers and the finished video. Your audience gets the lesson, even while you use the controls.",
  ],
] as const;
export const comparison = [
  "Presentation slides",
  "Live drawings",
  "Camera overlay",
  "Camera border",
  "Recording timer",
  "Drawing toolbar",
  "Video seek bar",
  "Camera resize handles",
  "Recording buttons",
  "Slide counter",
] as const;

export const workflow = [
  [
    "Prepare",
    "Create a 9:16 or 16:9 project and tap + Add Media. Drag the handles or use the arrows to reorder slides. Check each slide’s fill badge (Edge Extend or Full Match), then tap ▷ Stage to present.",
    "07_slide_editor",
    "Slide Sequence Editor",
  ],
  [
    "Frame",
    "Choose Edge Extend, Blur, Solid or 1×–4× Zoom/Pan. Set the camera polygon and border, then snap it to a corner.",
    "03_camera_polygons",
    "Camera framing",
  ],
  [
    "Explain",
    "Draw behind your camera. Tap the screen edges or use the volume keys to move between slides. Pause when you need to think.",
    "02_stage_live_drawing",
    "Live Stage · seeded timer",
  ],
  [
    "Export",
    "Stop to save your MP4 in Movies/CamStage/. If you continued a draft, CamStage joins compatible saved segments locally.",
    "06_recordings_tab",
    "Recordings · sample take",
  ],
] as const;
