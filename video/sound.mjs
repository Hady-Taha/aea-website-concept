// The sound-effects track.
//
// Every sound is synthesized here from the stage's cue list (window.stage.sounds), so the
// video needs no audio files, and each sound lands on the exact frame of the event it
// belongs to: a click when the pointer clicks, a key tick per typed letter, a soft pop
// when a caption appears, a whoosh on each big move, a chime on the title and end cards.
// There is no music.

const RATE = 48000
const TAU = Math.PI * 2
const dB = (value) => Math.pow(10, value / 20)

/** A small seeded random generator, so every render produces the same track. */
function random(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Band-pass filter (state variable). `cutoff` may change from sample to sample. */
function bandpass(q) {
  let low = 0
  let band = 0
  return (input, cutoff) => {
    const f = 2 * Math.sin((Math.PI * Math.min(cutoff, RATE / 6.5)) / RATE)
    low += f * band
    const high = input - low - band / q
    band += f * high
    return band
  }
}

/** One sound: a short stereo buffer, written by `fill(i, time)` → [left, right]. */
function voice(seconds, fill) {
  const length = Math.ceil(seconds * RATE)
  const left = new Float32Array(length)
  const right = new Float32Array(length)
  let peak = 0
  for (let i = 0; i < length; i++) {
    const [l, r] = fill(i, i / RATE, i / length)
    left[i] = l
    right[i] = r
    peak = Math.max(peak, Math.abs(l), Math.abs(r))
  }
  return { left, right, peak }
}

const pan = (sample, position) => {
  const angle = ((position + 1) * Math.PI) / 4
  return [sample * Math.cos(angle) * Math.SQRT2, sample * Math.sin(angle) * Math.SQRT2]
}

// --- The sounds -------------------------------------------------------------------------

/** Air moving past: filtered noise that swells, brightens and falls away. */
function whoosh({ length = 1.2, low = 220, high = 2600, q = 1.4, shape = 2, sweep = 0, seed = 1 }) {
  const noise = random(seed)
  const air = bandpass(q)
  const body = bandpass(0.8)
  return voice(length, (i, time, p) => {
    const bell = Math.sin(Math.PI * p)
    const x = noise() * 2 - 1
    const cutoff = low * Math.pow(high / low, Math.pow(bell, 1.3))
    const sample = (air(x, cutoff) + 0.45 * body(x, 150) * bell) * Math.pow(bell, shape)
    return pan(sample, sweep * (p * 2 - 1))
  })
}

/** A caption bubble appearing: a short, soft, rising blip. */
function pop() {
  let phase = 0
  return voice(0.3, (i, time) => {
    const frequency = 390 + 430 * (1 - Math.exp(-time / 0.03))
    phase += (TAU * frequency) / RATE
    const envelope = (1 - Math.exp(-time / 0.002)) * Math.exp(-time / 0.055)
    const sample = (Math.sin(phase) + 0.18 * Math.sin(2 * phase)) * envelope
    return [sample, sample]
  })
}

/** One half of a mouse click: a tiny filtered tick with a little weight under it. */
function tick({ centre, decay, thud, weight, level = 1, position = 0, seed = 1 }) {
  const noise = random(seed)
  const filter = bandpass(2.2)
  return voice(0.09, (i, time) => {
    const snap = filter(noise() * 2 - 1, centre) * Math.exp(-time / decay)
    const low = Math.sin(TAU * thud * time) * Math.exp(-time / (decay * 2.4)) * weight
    return pan((snap + low) * level, position)
  })
}

/** A struck, bell-like chord that blooms upwards and rings out. */
function chime({ notes, spacing, decay }) {
  const length = notes.length * spacing + decay * 4.2
  const phases = notes.map(() => [0, 0])
  return voice(length, (i, time) => {
    let l = 0
    let r = 0
    notes.forEach((frequency, k) => {
      const local = time - k * spacing
      if (local < 0) return
      const ring = decay * (1 - 0.07 * k)
      const envelope = (1 - Math.exp(-local / 0.006)) * Math.exp(-local / ring)
      const level = 1 / (1 + 0.3 * k)
      // The two channels are a hair apart in pitch, which gives the chord its width.
      phases[k][0] += (TAU * frequency * 0.9988) / RATE
      phases[k][1] += (TAU * frequency * 1.0012) / RATE
      const tone = (phase) =>
        Math.sin(phase) +
        0.2 * Math.sin(2 * phase) * Math.exp(-local / (ring * 0.35)) +
        0.06 * Math.sin(3 * phase) * Math.exp(-local / (ring * 0.2))
      l += tone(phases[k][0]) * envelope * level
      r += tone(phases[k][1]) * envelope * level
    })
    return [l, r]
  })
}

const A3 = 220
const E4 = 329.63
const A4 = 440
const CS5 = 554.37
const E5 = 659.25
const A5 = 880

/** Each kind of cue: how to make it, its peak level, and how much room sound it gets. */
const KINDS = {
  logo: { make: () => chime({ notes: [A3, E4, A4, CS5], spacing: 0.055, decay: 0.85 }), peak: -11, room: 0.5 },
  chime: { make: () => chime({ notes: [A3, E4, CS5, E5, A5], spacing: 0.07, decay: 1.15 }), peak: -10, room: 0.5 },
  whoosh: {
    make: (cue, n) => whoosh({ length: cue.length, sweep: n % 2 ? -0.5 : 0.5, seed: 11 + n }),
    peak: -13,
    room: 0.25,
  },
  swish: {
    make: (cue, n) => whoosh({ length: cue.length, low: 700, high: 3200, q: 0.8, shape: 1.5, seed: 41 + n }),
    peak: -21,
    room: 0.2,
  },
  pop: { make: () => pop(), peak: -15, room: 0.2 },
  key: {
    make: (cue, n) => {
      const r = random(71 + n)
      return tick({
        centre: 1500 + r() * 900,
        decay: 0.007,
        thud: 170 + r() * 60,
        weight: 0.8,
        level: 0.85 + r() * 0.15,
        position: (r() - 0.5) * 0.24,
        seed: 91 + n,
      })
    },
    peak: -18,
    room: 0.06,
  },
}

/** A click is two ticks: the button going down, then coming back up. */
function addClick(add, t, n) {
  add(tick({ centre: 2400, decay: 0.0035, thud: 150, weight: 0.6, seed: 131 + n }), t, -16, 0.06)
  add(tick({ centre: 3200, decay: 0.003, thud: 190, weight: 0.4, seed: 151 + n }), t + 0.09, -21, 0.06)
}

// --- Room --------------------------------------------------------------------------------

/** A small, soft reverb (parallel damped combs into two all-pass stages), one per channel. */
function room(input, offset) {
  const combs = [1695, 1760, 1623, 1548].map((size) => ({ buffer: new Float32Array(size + offset), at: 0, store: 0 }))
  const passes = [245, 605].map((size) => ({ buffer: new Float32Array(size + offset), at: 0 }))
  const output = new Float32Array(input.length)
  for (let i = 0; i < input.length; i++) {
    let sum = 0
    for (const comb of combs) {
      const delayed = comb.buffer[comb.at]
      comb.store = delayed * 0.72 + comb.store * 0.28
      comb.buffer[comb.at] = input[i] + comb.store * 0.8
      comb.at = (comb.at + 1) % comb.buffer.length
      sum += delayed
    }
    let sample = sum * 0.25
    for (const pass of passes) {
      const delayed = pass.buffer[pass.at]
      pass.buffer[pass.at] = sample + delayed * 0.5
      pass.at = (pass.at + 1) % pass.buffer.length
      sample = delayed - sample * 0.5
    }
    output[i] = sample
  }
  return output
}

// --- The track ---------------------------------------------------------------------------

/**
 * Mixes the cues into one stereo track.
 * @param cues      [{ t, type, length? }] from window.stage.sounds
 * @param duration  length of the video, in seconds
 * @param fadeOutAt when the picture starts fading out; the sound fades with it
 * @returns a 16-bit, 48 kHz stereo WAV file as a Buffer
 */
export function soundtrack(cues, duration, fadeOutAt = duration) {
  const total = Math.round(duration * RATE)
  const dry = [new Float32Array(total), new Float32Array(total)]
  const send = new Float32Array(total)

  const add = (sound, t, peak, toRoom) => {
    const gain = dB(peak) / (sound.peak || 1)
    const start = Math.round(t * RATE)
    for (let i = 0; i < sound.left.length && start + i < total; i++) {
      if (start + i < 0) continue
      const l = sound.left[i] * gain
      const r = sound.right[i] * gain
      dry[0][start + i] += l
      dry[1][start + i] += r
      send[start + i] += (l + r) * 0.5 * toRoom
    }
  }

  const counts = {}
  for (const cue of cues) {
    const n = (counts[cue.type] = (counts[cue.type] ?? 0) + 1)
    if (cue.type === 'click') {
      addClick(add, cue.t, n)
      continue
    }
    const kind = KINDS[cue.type]
    if (!kind) throw new Error(`Unknown sound cue: ${cue.type}`)
    add(kind.make(cue, n), cue.t, kind.peak, kind.room)
  }

  const wet = [room(send, 0), room(send, 23)]
  let peak = 0
  for (let c = 0; c < 2; c++) {
    for (let i = 0; i < total; i++) {
      const time = i / RATE
      const fade = Math.min(1, Math.max(0, (duration - time) / Math.max(0.05, duration - fadeOutAt)))
      dry[c][i] = (dry[c][i] + wet[c][i] * 0.55) * fade
      peak = Math.max(peak, Math.abs(dry[c][i]))
    }
  }

  // The loudest moment sits at -5 dBFS; everything else keeps its place below it.
  const master = peak > 0 ? dB(-5) / peak : 1
  const data = Buffer.alloc(total * 4)
  for (let i = 0; i < total; i++) {
    for (let c = 0; c < 2; c++) {
      const sample = Math.max(-1, Math.min(1, dry[c][i] * master))
      data.writeInt16LE(Math.round(sample * 32767), i * 4 + c * 2)
    }
  }

  const header = Buffer.alloc(44)
  header.write('RIFF', 0)
  header.writeUInt32LE(36 + data.length, 4)
  header.write('WAVEfmt ', 8)
  header.writeUInt32LE(16, 16)
  header.writeUInt16LE(1, 20) // PCM
  header.writeUInt16LE(2, 22) // stereo
  header.writeUInt32LE(RATE, 24)
  header.writeUInt32LE(RATE * 4, 28)
  header.writeUInt16LE(4, 32)
  header.writeUInt16LE(16, 34)
  header.write('data', 36)
  header.writeUInt32LE(data.length, 40)
  return Buffer.concat([header, data])
}
