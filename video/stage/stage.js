// The showcase timeline.
//
// Three live copies of the built website run in iframes: one desktop window and two
// phones. window.stage.seek(t) lays out a single frame for time t (in seconds): it
// scrolls the sites, advances their clocks by one frame, moves the camera and the
// captions, and tells the renderer where the real mouse pointer should be.
// render.mjs calls it once per frame, in order.

const $ = (selector) => document.querySelector(selector)
const FRAME = 1000 / 60

// --- Easing and keyframes -----------------------------------------------------------
const clamp01 = (x) => Math.min(1, Math.max(0, x))
const EASE = {
  linear: (x) => x,
  inOut: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  soft: (x) => -(Math.cos(Math.PI * x) - 1) / 2,
  out: (x) => 1 - Math.pow(1 - x, 4),
  back: (x) => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2),
}
const num = (value) => (typeof value === 'function' ? value() : value)

/** Keyframes: [[time, value, easeIntoThisKey], …]. A value may be a function, read each frame. */
function kf(t, keys) {
  if (t <= keys[0][0]) return num(keys[0][1])
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1]
      const [t1, v1, ease = 'inOut'] = keys[i]
      const a = num(v0)
      return a + (num(v1) - a) * EASE[ease]((t - t0) / (t1 - t0))
    }
  }
  return num(keys.at(-1)[1])
}

/** Presence of something shown from `a` to `b`: 0 → 1 → 0. */
const span = (t, a, b, fadeIn = 0.5, fadeOut = 0.4) =>
  Math.min(clamp01((t - a) / fadeIn), clamp01((b - t) / fadeOut))

// --- One embedded copy of the website -----------------------------------------------
class Site {
  constructor(frame) {
    this.frame = frame
  }

  get win() {
    return this.frame.contentWindow
  }

  get doc() {
    return this.frame.contentDocument
  }

  async load() {
    await new Promise((resolve) => {
      this.frame.addEventListener('load', resolve, { once: true })
      this.frame.src = '/'
    })
    const style = this.doc.createElement('style')
    // A blinking caret would flicker at random between captured frames.
    style.textContent = 'input { caret-color: transparent !important; }'
    this.doc.head.append(style)
    // Every photo is loaded and decoded up front, so none pops in mid-shot.
    for (const img of this.doc.images) {
      img.loading = 'eager'
      img.decoding = 'sync'
    }
    await this.doc.fonts.ready
    await Promise.all([...this.doc.images].map((img) => img.decode().catch(() => {})))
  }

  $(selector) {
    return this.doc.querySelector(selector)
  }

  /** Document offset of an element's top edge. */
  top(selector) {
    return this.$(selector).getBoundingClientRect().top + this.win.scrollY
  }

  scroll(y) {
    if (Math.abs(this.win.scrollY - y) < 0.05) return
    this.win.scrollTo({ top: y, behavior: 'instant' })
    this.doc.dispatchEvent(new Event('scroll', { bubbles: true }))
  }

  advance(ms) {
    if (ms > 0) this.win.__clock.advance(ms)
  }

  /** Where a point of an element inside the site currently is on the 1920×1080 frame. */
  point(selector, fx = 0.5, fy = 0.5) {
    const frame = this.frame.getBoundingClientRect()
    const scale = frame.width / this.frame.clientWidth
    const rect = this.$(selector).getBoundingClientRect()
    return {
      x: frame.left + (rect.left + rect.width * fx) * scale,
      y: frame.top + (rect.top + rect.height * fy) * scale,
    }
  }
}

const desk = new Site($('#desk'))
const mobA = new Site($('#mobA'))
const mobB = new Site($('#mobB'))

// --- Choreography ---------------------------------------------------------------------
// Two edits of the same material: the full showcase and a 30-second cut. Pick one with
// ?cut=full or ?cut=short on the stage URL. All times are seconds on that edit's timeline.

const pinEnd = () =>
  desk.top('.pin-spacer') + desk.$('.pin-spacer').offsetHeight - desk.win.innerHeight

// The pointer is the browser's real mouse: hover, pressed and focus states are the site's own.
const HOME = { x: 1560, y: 1010 }
const tab = (id) => () => desk.point(`#tab-${id}`, 0.45, 0.55)
const panelButton = () => desk.point('[role=tabpanel] a.btn', 0.35, 0.55)
const searchField = () => desk.point('#branch-search', 0.72, 0.55)
const phoneButton = () => desk.point('#branches a[href^="tel:"]', 0.45, 0.55)

const CUTS = {
  full: {
    duration: 57.6,
    fadeIn: 0.5,
    fadeOut: 57.0,
    intro: { starts: [0.35, 0.8, 1.05, 1.5], leave: 3.5, leaveFor: 0.7, gone: 4.3 },
    browser: { in: 3.8, out: 45.5, back: 52.4, backFade: 1.0 },
    deskStart: 4.1, // the desktop site's clock starts here, so its hero entrance is on camera
    deskReset: 46.8, // back to the top, off camera, for the closing shot
    mobAStart: 45.1,
    mobBStart: 44.6,
    phones: [45.0, 45.25],
    mobileCopy: [45.6, 51.9],
    outro: 54.0,

    deskScroll: [
      [9.8, 0],
      [12.2, () => desk.top('#method') - 40],
      [16.0, () => desk.top('#method') + 110, 'linear'], // a slow drift while the section reveals itself
      [17.6, () => desk.top('#programs') + 335],
      [22.4, () => desk.top('#programs') + 335],
      [24.2, () => desk.top('main > section.on-dark') - 10],
      [25.8, () => desk.top('main > section.on-dark') - 10],
      [27.2, () => desk.top('.pin-spacer')],
      [27.7, () => desk.top('.pin-spacer')],
      [33.6, pinEnd, 'soft'], // sideways through the pinned graduation gallery
      [34.1, pinEnd],
      [35.6, () => desk.top('#feedback') + 70],
      [38.4, () => desk.top('#feedback') + 150, 'soft'],
      [39.8, () => desk.top('#branches') + 170],
      [44.8, () => desk.top('#branches') + 170],
    ],
    mobAScroll: [
      [48.9, 0],
      [51.7, () => mobA.top('#method') + 200],
      [52.3, () => mobA.top('#method') + 200],
      [53.6, 0],
    ],
    mobBScroll: [
      [45.2, () => mobB.top('#programs') - 70],
      [51.9, () => mobB.top('#programs') + 520, 'soft'],
    ],

    // Camera: [time, centre x, centre y, zoom, ease]. The browser window is centred on (0, 0).
    camera: [
      [0, 160, -125, 1.5],
      [4.4, 160, -125, 1.5],
      [6.8, 166, -120, 1.57, 'linear'],
      [8.6, 0, 6, 1.06],
      [17.4, 0, 6, 1.09, 'linear'],
      [18.5, 0, 20, 1.22],
      [22.0, 0, 20, 1.25, 'linear'],
      [23.6, 0, 6, 1.08],
      [35.6, 0, 6, 1.1, 'linear'],
      [36.8, 0, 50, 1.2],
      [38.5, 0, 50, 1.23, 'linear'],
      [39.8, 0, 6, 1.08],
      [41.0, 0, -20, 1.28],
      [44.4, 0, -20, 1.31, 'linear'],
      [46.2, 1090, 0, 1.05],
      [51.8, 1090, 0, 1.07, 'linear'],
      [53.8, 490, 70, 0.68],
      [57.6, 490, 70, 0.7, 'linear'],
    ],

    captions: [
      [8.4, 11.6, 'An Arabic-first home for the academy'],
      [18.3, 22.0, 'Real programs, clearly explained'],
      [28.0, 33.4, 'Real graduates. Real photos.'],
      [36.0, 38.8, 'Feedback in students’ own words'],
      [41.4, 44.6, '31 branches, found in seconds'],
    ],

    pointer: [
      {
        from: 17.8,
        to: 22.3,
        path: [
          [17.8, () => HOME],
          [18.65, tab('reading-club')],
          [19.2, tab('reading-club')],
          [20.05, tab('spelling-bee')],
          [20.6, tab('spelling-bee')],
          [21.5, panelButton],
          [22.3, panelButton],
        ],
        clicks: [18.8, 20.2],
        typing: [],
      },
      {
        from: 40.2,
        to: 44.7,
        path: [
          [40.2, () => HOME],
          [41.0, searchField],
          [42.9, searchField],
          [43.7, phoneButton],
          [44.7, phoneButton],
        ],
        clicks: [41.15],
        typing: [
          [41.6, 'ط'],
          [41.85, 'ن'],
          [42.1, 'ط'],
          [42.35, 'ا'],
        ],
      },
    ],

    // Sound: [start, length] of each big move. Clicks, keys and caption pops follow the lists above.
    whooshes: [
      [3.45, 1.2],
      [44.95, 1.3],
      [51.9, 1.6],
    ],
    swishes: [
      [9.9, 2.0],
      [16.1, 1.3],
      [22.5, 1.5],
      [25.9, 1.2],
      [34.2, 1.2],
      [38.5, 1.2],
    ],
  },

  short: {
    duration: 30,
    fadeIn: 0.4,
    fadeOut: 29.5,
    intro: { starts: [0.25, 0.6, 0.8, 1.15], leave: 2.2, leaveFor: 0.6, gone: 2.9 },
    browser: { in: 2.4, out: 24.0, back: 26.9, backFade: 0.8 },
    deskStart: 2.4,
    deskReset: 24.4,
    mobAStart: 23.6,
    mobBStart: 23.1,
    phones: [23.5, 23.7],
    mobileCopy: [24.0, 26.6],
    outro: 27.9,

    deskScroll: [
      [6.8, 0],
      [8.8, () => desk.top('#programs') + 335],
      [11.5, () => desk.top('#programs') + 335],
      [13.0, () => desk.top('.pin-spacer')],
      [13.2, () => desk.top('.pin-spacer')],
      [16.8, pinEnd, 'soft'],
      [17.0, pinEnd],
      [18.0, () => desk.top('#feedback') + 70],
      [18.9, () => desk.top('#feedback') + 130, 'linear'], // a short beat on the students' own words
      [20.0, () => desk.top('#branches') + 170],
      [23.4, () => desk.top('#branches') + 170],
    ],
    mobAScroll: [[0, 0]],
    mobBScroll: [
      [23.8, () => mobB.top('#programs') - 70],
      [26.8, () => mobB.top('#programs') + 420, 'soft'],
    ],

    camera: [
      [0, 160, -125, 1.5],
      [2.8, 160, -125, 1.5],
      [4.6, 166, -120, 1.56, 'linear'],
      [6.0, 0, 6, 1.06],
      [8.2, 0, 6, 1.08, 'linear'],
      [9.2, 0, 20, 1.22],
      [11.5, 0, 20, 1.25, 'linear'],
      [12.7, 0, 6, 1.08],
      [19.6, 0, 6, 1.1, 'linear'],
      [20.5, 0, -20, 1.28],
      [23.2, 0, -20, 1.31, 'linear'],
      [24.6, 1090, 0, 1.05],
      [26.6, 1090, 0, 1.07, 'linear'],
      [28.0, 490, 70, 0.68],
      [30, 490, 70, 0.7, 'linear'],
    ],

    captions: [
      [9.1, 11.5, 'Real programs, clearly explained'],
      [13.4, 16.6, 'Real graduates. Real photos.'],
      [20.2, 23.2, '31 branches, found in seconds'],
    ],

    pointer: [
      {
        from: 8.8,
        to: 11.6,
        path: [
          [8.8, () => HOME],
          [9.65, tab('spelling-bee')],
          [10.25, tab('spelling-bee')],
          [11.0, panelButton],
          [11.6, panelButton],
        ],
        clicks: [9.8],
        typing: [],
      },
      {
        from: 20.0,
        to: 23.3,
        path: [
          [20.0, () => HOME],
          [20.6, searchField],
          [21.9, searchField],
          [22.6, phoneButton],
          [23.3, phoneButton],
        ],
        clicks: [20.7],
        typing: [
          [21.0, 'ط'],
          [21.2, 'ن'],
          [21.4, 'ط'],
          [21.6, 'ا'],
        ],
      },
    ],

    whooshes: [
      [2.15, 1.1],
      [23.25, 1.2],
      [26.55, 1.4],
    ],
    swishes: [
      [6.9, 1.7],
      [11.6, 1.3],
      [17.1, 0.9],
      [19.0, 0.9],
    ],
  },
}

const CUT_NAME = new URLSearchParams(location.search).get('cut') === 'short' ? 'short' : 'full'
const CUT = CUTS[CUT_NAME]
const DURATION = CUT.duration
const [camX, camY, camZoom] = [1, 2, 3].map((i) => CUT.camera.map((key) => [key[0], key[i], key[4]]))

/** What should be heard, and when: the renderer turns this list into the sound-effects track. */
function soundCues(cut) {
  const cues = [
    { t: cut.intro.starts[0], type: 'logo' },
    { t: cut.intro.starts[3], type: 'pop' },
    { t: cut.outro, type: 'chime' },
  ]
  for (const [t, length] of cut.whooshes) cues.push({ t, type: 'whoosh', length })
  for (const [t, length] of cut.swishes) cues.push({ t, type: 'swish', length })
  for (const [t] of cut.captions) cues.push({ t, type: 'pop' })
  for (const shot of cut.pointer) {
    for (const t of shot.clicks) cues.push({ t, type: 'click' })
    for (const [t] of shot.typing) cues.push({ t, type: 'key' })
  }
  return cues.sort((a, b) => a.t - b.t)
}

// --- Stage elements ---------------------------------------------------------------------
const world = $('#world')
const browser = $('#browser')
const phones = [
  [$('#phoneA'), CUT.phones[0]],
  [$('#phoneB'), CUT.phones[1]],
]
const intro = $('#intro')
const introItems = [...intro.querySelectorAll('[data-in]')]
const introStarts = CUT.intro.starts
const caption = $('#caption')
const mobileCopy = $('#mobile-copy')
const outro = $('#outro')
const cursor = $('#cursor')
const ripple = $('#ripple')
const fade = $('#fade')

let last = 0

function seek(t) {
  const dt = Math.max(0, t - last) * 1000
  const previous = last
  last = t

  // 1. The sites: scroll, then let one frame of their own animation run.
  if (t >= CUT.deskStart) {
    desk.scroll(t >= CUT.deskReset ? 0 : kf(t, CUT.deskScroll))
    desk.advance(dt)
  }
  if (t >= CUT.mobBStart) {
    mobB.scroll(kf(t, CUT.mobBScroll))
    mobB.advance(dt)
  }
  if (t >= CUT.mobAStart) {
    mobA.scroll(kf(t, CUT.mobAScroll))
    mobA.advance(dt)
  }

  // 2. Camera.
  const zoom = kf(t, camZoom)
  world.style.transform = `translate(960px, 540px) scale(${zoom}) translate(${-kf(t, camX)}px, ${-kf(t, camY)}px)`

  // 3. Browser window and phones.
  const win = CUT.browser
  const rise = EASE.out(clamp01((t - win.in) / 1.2))
  browser.style.opacity = Math.max(span(t, win.in, win.out, 0.7, 0.7), clamp01((t - win.back) / win.backFade))
  browser.style.transform = `translateY(${(1 - rise) * 110}px)`
  for (const [phone, at] of phones) {
    phone.style.opacity = clamp01((t - at) / 0.6)
    phone.style.transform = `translateY(${(1 - EASE.out(clamp01((t - at) / 1.0))) * 110}px)`
  }

  // 4. Intro card.
  introItems.forEach((el, i) => {
    const p = clamp01((t - introStarts[i]) / 0.65)
    const pops = i === 0 || i === 3
    el.style.opacity = clamp01(p * 2.2)
    el.style.transform = pops
      ? `scale(${0.55 + 0.45 * EASE.back(p)}) rotate(${i === 3 ? -2 : 0}deg)`
      : `translateY(${(1 - EASE.out(p)) * 46}px)`
  })
  const leave = EASE.inOut(clamp01((t - CUT.intro.leave) / CUT.intro.leaveFor))
  intro.style.opacity = 1 - leave
  const push = 0.04 * clamp01(t / CUT.intro.gone) // a slow push-in, so the title card is never a frozen frame
  intro.style.transform = `scale(${1 + push + leave * 0.08}) translateY(${-leave * 30}px)`
  intro.style.visibility = t > CUT.intro.gone ? 'hidden' : 'visible'

  // 5. Captions.
  const current = CUT.captions.find(([a, b]) => t >= a && t <= b)
  if (current) {
    const [a, b, text] = current
    if (caption.textContent !== text) caption.textContent = text
    const p = clamp01((t - a) / 0.45)
    caption.style.opacity = Math.min(clamp01(p * 2.5), clamp01((b - t) / 0.3))
    caption.style.transform = `scale(${0.6 + 0.4 * EASE.back(p)}) rotate(-1.5deg)`
  } else {
    caption.style.opacity = 0
  }

  const [copyIn, copyOut] = CUT.mobileCopy
  mobileCopy.style.opacity = span(t, copyIn, copyOut, 0.6, 0.5)
  mobileCopy.style.transform = `translateY(-50%) translateX(${(1 - EASE.out(clamp01((t - copyIn) / 0.9))) * -50}px)`

  const closing = clamp01((t - CUT.outro) / 0.8)
  outro.style.opacity = closing
  outro.style.transform = `translateY(${(1 - EASE.out(closing)) * 30}px)`

  fade.style.opacity = clamp01(Math.max(1 - t / CUT.fadeIn, (t - CUT.fadeOut) / (DURATION - CUT.fadeOut)))

  // 6. Pointer.
  const mouse = { x: 3, y: 3, down: false }
  const type = []
  const shot = CUT.pointer.find(({ from, to }) => t >= from && t <= to)
  if (shot) {
    const { path } = shot
    let i = path.findIndex(([time]) => t <= time)
    if (i < 1) i = i === 0 ? 1 : path.length - 1
    const [t0, a] = path[i - 1]
    const [t1, b] = path[i]
    const p = EASE.inOut(clamp01((t - t0) / (t1 - t0)))
    const pa = a()
    const pb = b()
    mouse.x = pa.x + (pb.x - pa.x) * p
    mouse.y = pa.y + (pb.y - pa.y) * p
    mouse.down = shot.clicks.some((click) => t >= click && t < click + 0.09)

    const click = shot.clicks.find((time) => t >= time && t < time + 0.5)
    const spread = click === undefined ? 1 : (t - click) / 0.5
    ripple.style.opacity = click === undefined ? 0 : 1 - spread
    ripple.style.transform = `scale(${0.3 + spread * 0.9})`

    for (const [time, char] of shot.typing) if (time > previous && time <= t) type.push(char)

    cursor.style.opacity = span(t, shot.from, shot.to, 0.3, 0.3)
    cursor.style.transform = `translate(${mouse.x}px, ${mouse.y}px) scale(${mouse.down ? 0.88 : 1})`
  } else {
    cursor.style.opacity = 0
  }

  return { mouse, type }
}

window.stage = { ready: false, cut: CUT_NAME, duration: DURATION, fadeOut: CUT.fadeOut, sounds: soundCues(CUT), seek }

await Promise.all([
  desk.load(),
  mobA.load(),
  mobB.load(),
  document.fonts.load('800 60px Alexandria', 'Aا'),
  document.fonts.load('500 30px Alexandria', 'A'),
])

// The second phone has already played its entrance and waits in the programs section.
for (let i = 0; i < 200; i++) mobB.advance(FRAME)
mobB.scroll(mobB.top('#programs') - 70)
for (let i = 0; i < 90; i++) mobB.advance(FRAME)

seek(0)
window.stage.ready = true
