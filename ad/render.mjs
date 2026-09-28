// Renders ad.html frame by frame and encodes ad.mp4 (1080x1920, 30fps, 10s).
// Usage: FFMPEG=/path/to/ffmpeg node ad/render.mjs
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'

const dir = path.dirname(fileURLToPath(import.meta.url))
const FPS = 30
const DURATION = 10
const ffmpegBin = process.env.FFMPEG || 'ffmpeg'
const out = path.join(dir, 'ad.mp4')

// Music bed, synthesized: a tense riser while the speaker freezes, then a
// 120 BPM kick + hat groove with a warm chord from the "Here's your mic" drop.
const drop = 2.5
const kt = `mod(t-${drop},0.5)`
const ht = `mod(t-${drop}-0.25,0.5)`
const audio = [
  `if(lt(t,${drop}), 0.10*sin(2*PI*(110+120*t)*t)*(t/${drop}), 0)`,
  `if(gte(t,${drop}), 0.9*sin(2*PI*(48+110*exp(-${kt}*28))*${kt})*exp(-${kt}*9), 0)`,
  `if(gte(t,${drop}), 0.10*(random(0)*2-1)*exp(-${ht}*40), 0)`,
  `if(gte(t,${drop}), 0.05*(sin(2*PI*220*t)+sin(2*PI*277.18*t)+sin(2*PI*329.63*t))*min(1,(t-${drop})*2)*min(1,(${DURATION}-t)*1.5), 0)`,
].join('+')

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 })
await page.goto(pathToFileURL(path.join(dir, 'ad.html')).href)
await page.evaluate(() => window.adReady)

const ff = spawn(ffmpegBin, [
  '-y', '-loglevel', 'error',
  '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
  '-f', 'lavfi', '-i', `aevalsrc='${audio}':s=44100:d=${DURATION}`,
  '-filter:a', 'alimiter=limit=0.8',
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'slow',
  '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart',
  out,
], { stdio: ['pipe', 'inherit', 'inherit'] })
const done = new Promise((res, rej) => ff.on('close', (c) => (c === 0 ? res() : rej(new Error('ffmpeg exited ' + c)))))

const frames = FPS * DURATION
for (let i = 0; i < frames; i++) {
  await page.evaluate((t) => window.renderAt(t), i / FPS)
  const buf = await page.screenshot({ type: 'png' })
  if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r))
  if (i % 60 === 0) console.log(`frame ${i}/${frames}`)
}
ff.stdin.end()
await done
await browser.close()
console.log('wrote', out)
