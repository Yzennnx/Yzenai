# Animated Stickman Horror & What-If Shorts

**Working title:** What Happens Next?

## Series Concept

Each episode drops a simple, expressive **2D vector stickman** into a tense horror or impossible "What If" scenario—in the clean, atmospheric **`@sana.animations` / Nightmare Roulette** style—paired with a grounded narrator, moody hybrid environments (parallax night forests, glowing fireflies, stylized Three.js bridges/streets, soft fog), sharp horror sound design, and bold white captions with red/yellow emphasis.

Built primarily for TikTok, Instagram Reels, Facebook Reels, and YouTube Shorts (`1080×1920`, 9:16, 30 fps) as well as optional 16:9 widescreen long-form episodes (`1920×1080`).

## Core Style & Tech Stack ($0 Local)

- **Characters:** Pure 2D SVG stickman components in React/Remotion (shaded white head, dark outline, high-contrast expressions, geometric outfit, smooth stick limbs) — zero 3D human-rig bugs, unlimited acting flexibility.
- **Environments:** Reusable stylized 3D sets in Three.js (`@remotion/three`) for main locations, with layered SVG for simple inserts. The set's routes, obstacles, and sightlines shape the story and the camera.
- **Motion & Clues:** Remotion `spring()`/`interpolate()` and GSAP patterns drive straight 2D limbs from the shoulder and hip. Stage simple steps, whole-arm reaches, and prop contacts against the 3D set. Use SVG stroke draw-on for proof inserts.
- **Voice & Sound:** Local Chatterbox Nano CPU (`%LOCALAPPDATA%\AIShortVideos\chatterbox`) + local FFmpeg (`%LOCALAPPDATA%\AIShortVideos\ffmpeg-*`) for horror drones, foley, and final audio mixing.
- **Delivery:** H.264 MP4 + AAC stereo audio with burned-in captions, backed up to Google Drive via `tools/gdrive-sync.mjs`.

Follow [AGENTS.md](AGENTS.md) and `.agents/skills/stickman-horror-studio/SKILL.md` for every episode.
