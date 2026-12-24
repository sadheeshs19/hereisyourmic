# Already Manifest player screen

Open `index.html` in a browser. The still images in `renders/` are all 1080x1920.
Rebuild them with `node render.cjs` (needs Playwright).

URL options, combined with `&`:

- `?view=phone` puts the screen in a phone frame on pink
- `?bg=clear` removes the background behind the phone
- `?art=cut` makes the artwork area transparent; `?art=photo.jpg` uses your own image
- `?time=morning|afternoon|night`
- `?state=playing` starts the waveform moving; `?t=42` sets the start second

Fonts: Cormorant Garamond and Hanken Grotesk, both under the SIL Open Font License (`fonts/`). The fonts,
`icon.webp` and the palette come from alreadymanifest.com.
