// Renders the showcase video from the real, built website.
//
// The stage page (video/stage) embeds the production build in iframes and exposes
// window.stage.seek(t). This script steps time frame by frame, takes a screenshot of
// each frame and pipes them into ffmpeg. Nothing is recorded in real time, so the
// result is exactly 60 fps with no dropped frames. It has no audio track unless --sound
// is given, which adds the sound effects built by sound.mjs.
//
//   node render.mjs                         full edit, silent -> out/aea-website-showcase.mp4
//   node render.mjs --cut short --sound     30-second edit with sound -> out/aea-website-showcase-30s.mp4
//   node render.mjs --stills 6,19,30        single frames -> out/stills (for checking)
//   node render.mjs --from 16 --to 23       part of the video
//   node render.mjs --cut short --wav       only the sound track, as a WAV file
//
// Needs: `npm run build` in the project root, Chrome, and ffmpeg on the PATH.
import http from 'node:http'
import path from 'node:path'
import fs from 'node:fs'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import puppeteer from 'puppeteer-core'
import { soundtrack } from './sound.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')

const args = Object.fromEntries(
  process.argv.slice(2).reduce((pairs, arg, i, all) => {
    if (arg.startsWith('--')) pairs.push([arg.slice(2), all[i + 1]?.startsWith('--') ? true : (all[i + 1] ?? true)])
    return pairs
  }, []),
)

const FPS = Number(args.fps ?? 60)
const WIDTH = 1920
const HEIGHT = 1080
const stills = args.stills ? String(args.stills).split(',').map(Number) : null
const outDir = path.join(here, 'out')
const cut = args.cut === 'short' ? 'short' : 'full'
const defaultName = cut === 'short' ? 'aea-website-showcase-30s.mp4' : 'aea-website-showcase.mp4'
const outFile = path.join(outDir, String(args.out ?? defaultName))
const wavFile = outFile.replace(/\.mp4$/, '') + '.wav'

const chromePaths = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].filter(Boolean)
const executablePath = chromePaths.find((p) => fs.existsSync(p))
if (!executablePath) throw new Error('Chrome not found. Set CHROME_PATH.')
if (!fs.existsSync(path.join(root, 'dist/index.html'))) throw new Error('Run `npm run build` first.')

// --- Static server: the built site at /, the stage and its assets under /__… --------
const mounts = [
  ['/__stage/', path.join(here, 'stage')],
  ['/__fonts/', path.join(root, 'node_modules/@fontsource-variable/alexandria/files')],
  ['/__brand/', path.join(root, 'src/assets/images/brand')],
  ['/', path.join(root, 'dist')],
]
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
}
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  const [prefix, dir] = mounts.find(([p]) => url.startsWith(p))
  let file = path.join(dir, url.slice(prefix.length) || 'index.html')
  if (!file.startsWith(dir) || !fs.existsSync(file)) return res.writeHead(404).end()
  if (fs.statSync(file).isDirectory()) file = path.join(file, 'index.html')
  res.writeHead(200, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream' })
  fs.createReadStream(file).pipe(res)
})
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const origin = `http://127.0.0.1:${server.address().port}`

// --- Virtual clock, installed in every embedded copy of the site ---------------------
// Inside the iframes requestAnimationFrame, Date.now and performance.now are driven by
// the stage, and CSS transitions are stepped by hand. The site's GSAP animations then
// advance exactly one frame per captured frame, however long a screenshot takes.
const virtualClock = () => {
  if (window.top === window) return
  let now = 0
  let nextId = 0
  const queue = new Map()
  const epoch = Date.now()
  window.requestAnimationFrame = (cb) => (queue.set(++nextId, cb), nextId)
  window.cancelAnimationFrame = (id) => queue.delete(id)
  Date.now = () => epoch + now
  performance.now = () => now

  const seen = new WeakSet()
  window.__clock = {
    advance(ms) {
      now += ms
      const callbacks = [...queue.values()]
      queue.clear()
      callbacks.forEach((cb) => cb(now))
      for (const animation of document.getAnimations()) {
        try {
          if (!seen.has(animation)) {
            seen.add(animation)
            animation.pause()
            animation.currentTime = 0
            continue
          }
          const end = animation.effect?.getComputedTiming().endTime ?? 0
          const next = Number(animation.currentTime ?? 0) + ms
          if (next >= end) animation.finish()
          else animation.currentTime = next
        } catch {
          // An animation that was cancelled mid-step needs no stepping.
        }
      }
    },
  }
}

const browser = await puppeteer.launch({
  executablePath,
  headless: true,
  defaultViewport: { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1 },
  args: [
    `--window-size=${WIDTH},${HEIGHT}`,
    '--hide-scrollbars',
    '--force-color-profile=srgb',
    '--font-render-hinting=none',
    // Software rendering. Reading frames back from a GPU can take a second per capture;
    // this way a capture takes about a tenth of that, and frames are identical on any machine.
    '--disable-gpu',
  ],
})

let ffmpeg
try {
  const page = await browser.newPage()
  page.on('pageerror', (error) => console.error('[page error]', error.message))
  page.on('console', (message) => message.type() === 'error' && console.error('[console]', message.text()))
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }])
  await page.evaluateOnNewDocument(virtualClock)
  await page.goto(`${origin}/__stage/index.html?cut=${cut}`, { waitUntil: 'load' })
  await page.waitForFunction('window.stage && window.stage.ready === true', { timeout: 90_000 })

  const duration = await page.evaluate(() => window.stage.duration)
  const from = Number(args.from ?? 0)
  const to = Math.min(Number(args.to ?? duration), duration)
  const lastFrame = Math.round((stills ? Math.max(...stills) : to) * FPS)
  const stillFrames = stills ? new Set(stills.map((s) => Math.round(s * FPS))) : null

  fs.mkdirSync(path.join(outDir, 'stills'), { recursive: true })

  // The sound-effects track is built from the stage's own cue list, then muxed in below.
  const withSound = Boolean(args.sound || args.wav) && !stills
  if (withSound) {
    const { sounds, fadeOut } = await page.evaluate(() => ({ sounds: window.stage.sounds, fadeOut: window.stage.fadeOut }))
    fs.writeFileSync(wavFile, soundtrack(sounds, duration, fadeOut))
    if (args.wav) {
      console.log(`Wrote ${wavFile} (${sounds.length} cues)`)
      await browser.close()
      server.close()
      process.exit(0)
    }
  }

  if (!stills) {
    ffmpeg = spawn(
      'ffmpeg',
      [
        '-y', '-loglevel', 'error',
        '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
        ...(withSound
          ? ['-ss', String(from), '-t', String(to - from), '-i', wavFile, '-map', '0:v:0', '-map', '1:a:0', '-c:a', 'aac', '-b:a', '192k']
          : ['-an']),
        '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
        '-c:v', 'libx264', '-preset', 'slow', '-crf', '15',
        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
        '-r', String(FPS), '-movflags', '+faststart',
        outFile,
      ],
      { stdio: ['pipe', 'inherit', 'inherit'] },
    )
  }

  const started = Date.now()
  let mouseDown = false
  for (let frame = 0; frame <= lastFrame; frame++) {
    const t = frame / FPS
    const act = await page.evaluate((time) => window.stage.seek(time), t)

    // A real pointer and real key presses, so hover, pressed and focus states are the site's own.
    await page.mouse.move(act.mouse.x, act.mouse.y)
    if (act.mouse.down && !mouseDown) (await page.mouse.down(), (mouseDown = true))
    if (!act.mouse.down && mouseDown) (await page.mouse.up(), (mouseDown = false))
    for (const char of act.type) await page.keyboard.sendCharacter(char)

    const wanted = stills ? stillFrames.has(frame) : t >= from && t < to
    if (!wanted) continue

    const png = await page.screenshot({ type: 'png', optimizeForSpeed: true })
    if (stills) {
      fs.writeFileSync(path.join(outDir, 'stills', `t${t.toFixed(2).padStart(5, '0')}.png`), png)
    } else if (!ffmpeg.stdin.write(png)) {
      await new Promise((resolve) => ffmpeg.stdin.once('drain', resolve))
    }

    if (frame % (FPS * 2) === 0) {
      const elapsed = (Date.now() - started) / 1000
      console.log(`t=${t.toFixed(1)}s / ${to.toFixed(1)}s  (${elapsed.toFixed(0)}s elapsed)`)
    }
  }

  if (ffmpeg) {
    ffmpeg.stdin.end()
    const code = await new Promise((resolve) => ffmpeg.on('close', resolve))
    if (code !== 0) throw new Error(`ffmpeg exited with code ${code}`)
    if (withSound) fs.rmSync(wavFile, { force: true })
    console.log(`Wrote ${outFile}`)
  } else {
    console.log(`Wrote ${stills.length} stills to ${path.join(outDir, 'stills')}`)
  }
} finally {
  await browser.close()
  server.close()
}
