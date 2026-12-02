# Local Remotion project

Install the pinned editor packages from the repository root:

```bash
npm ci --legacy-peer-deps --prefix tools/remotion
```

Use a local Chromium-compatible browser. Set `BROWSER_BIN` to its executable path if discovery cannot find it. This project uses the Remotion free license for eligible individuals and small teams. [License terms](https://www.remotion.dev/docs/license)

| Task | Command from the repository root |
| --- | --- |
| Open the containment proofs in Studio | `npm run studio --prefix tools/remotion` |
| Render the approved containment review proof | `node episodes/containment-window/render.mjs` |
| Render the standalone Black Shuck proof | `node episodes/containment-window/render.mjs --black-shuck` |
| Render the Black Shuck selected roulette | `node episodes/containment-window/render.mjs --black-shuck-roulette` |
| Render the prior face comparison | `node episodes/containment-window/render.mjs --comparison` |
| Render the effects-off motion proof | `node episodes/containment-window/render.mjs --blocking` |
| Preview a new episode | `node tools/render-episode.mjs <slug> --preview --gl=angle` |
| Render an episode | `node tools/render-episode.mjs <slug> --gl=angle` |

For new episodes, put a Remotion composition in `episodes/<slug>/episode.jsx` and name its composition in `script.json`. Keep captions and the mixed audio under that episode’s `assets/`. The shared [containment scene](containment/index.jsx) builds 3D frames directly from the Remotion frame number. Use [the episode plan](../../templates/episode-plan.md) to record approval, previews, and exports.
