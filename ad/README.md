# 10-second ad

`ad.mp4` — 1080×1920 (9:16), 30fps, 10s, with a synthesized music bed. Built without any AI video service: `ad.html` is a deterministic animation (`window.renderAt(t)`), and `render.mjs` screenshots each frame with Playwright and encodes with ffmpeg (libx264 + AAC).

| Time | Scene |
| --- | --- |
| 0–2.5s | "Say a few words?" — filler words pile up |
| 2.5–5s | Logo punches in: "Here's your mic." + surprise topic card |
| 5–7.6s | 60-second record ring, waveform, feedback scores |
| 7.6–10s | "Become dangerously articulate. One minute a day." + CTA |

Re-render after editing `ad.html`:

```bash
npm i -g playwright          # or have it resolvable from ad/node_modules
FFMPEG=/path/to/ffmpeg node ad/render.mjs
```

Fonts (Bricolage Grotesque, Saira) are vendored in `fonts/` so renders don't depend on network access.
