# Animated Stickman Horror & What-If Shorts

**Working title:** What Happens Next?

## Series Concept

Each episode drops an expressive, stylized lead into a tense horror or impossible "What If" scenario with a grounded narrator, atmospheric 3D settings, sharp sound design, and bold white captions with red/yellow emphasis.

Built primarily for TikTok, Instagram Reels, Facebook Reels, and YouTube Shorts (`1080×1920`, 9:16, 30 fps) as well as optional 16:9 widescreen long-form episodes (`1920×1080`).

## Core Style & Tech Stack ($0 Local)

- **Characters:** Use the shared SVG stickman cast for authored views and 3D rigs for designs that must read across camera angles. Sculpt and texture detailed threats in local Blender and animate the exported assets in Three.js.
- **Environments:** Reusable stylized 3D sets in Three.js (`@remotion/three`) for main locations, with layered SVG for simple inserts. The set's routes, obstacles, and sightlines shape the story and the camera.
- **Motion & Clues:** Stage steps and reaches against real set coordinates. Separate walk, sprint, stop, and pivot timing. Use frame-driven Remotion timing, foot and hand anchors, and SVG stroke draw-on for proof inserts.
- **Voice & Sound:** Local Qwen3-TTS VoiceDesign for narrator and MC performances + local FFmpeg (`%LOCALAPPDATA%\AIShortVideos\ffmpeg-*`) for horror drones, foley, and final audio mixing.
- **Delivery:** H.264 MP4 + AAC stereo audio with burned-in captions, backed up to Google Drive via `tools/gdrive-sync.mjs`.

Follow [WORKFLOW.md](WORKFLOW.md), [AGENTS.md](AGENTS.md), and the [studio skill](.agents/skills/stickman-horror-studio/SKILL.md) for every episode.
