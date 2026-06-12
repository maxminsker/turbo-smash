// Tiny WebAudio synth — no audio files needed.
let ctx = null
let muted = false

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)()
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

export function setMuted(m) { muted = m }
export function isMuted() { return muted }

function tone({ freq = 440, end = freq, time = 0.15, type = 'square', vol = 0.2, when = 0 }) {
  if (muted) return
  try {
    const c = ac()
    const t0 = c.currentTime + when
    const osc = c.createOscillator()
    const gain = c.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, t0)
    osc.frequency.exponentialRampToValueAtTime(Math.max(end, 1), t0 + time)
    gain.gain.setValueAtTime(vol, t0)
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + time)
    osc.connect(gain).connect(c.destination)
    osc.start(t0)
    osc.stop(t0 + time + 0.02)
  } catch { /* audio is best-effort */ }
}

function noise({ time = 0.4, vol = 0.35, filterFrom = 1200, filterTo = 80, when = 0 }) {
  if (muted) return
  try {
    const c = ac()
    const t0 = c.currentTime + when
    const len = Math.floor(c.sampleRate * time)
    const buf = c.createBuffer(1, len, c.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len)
    const src = c.createBufferSource()
    src.buffer = buf
    const filter = c.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(filterFrom, t0)
    filter.frequency.exponentialRampToValueAtTime(filterTo, t0 + time)
    const gain = c.createGain()
    gain.gain.setValueAtTime(vol, t0)
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + time)
    src.connect(filter).connect(gain).connect(c.destination)
    src.start(t0)
  } catch { /* audio is best-effort */ }
}

export const sfx = {
  click: () => tone({ freq: 600, end: 900, time: 0.08, type: 'square', vol: 0.12 }),
  pick: () => { tone({ freq: 500, end: 750, time: 0.1, vol: 0.15 }); tone({ freq: 750, end: 1000, time: 0.12, when: 0.08, vol: 0.15 }) },
  countdown: () => tone({ freq: 440, end: 440, time: 0.18, type: 'triangle', vol: 0.3 }),
  go: () => tone({ freq: 880, end: 880, time: 0.45, type: 'triangle', vol: 0.32 }),
  boost: () => { tone({ freq: 200, end: 900, time: 0.3, type: 'sawtooth', vol: 0.18 }); noise({ time: 0.2, vol: 0.1, filterFrom: 3000, filterTo: 800 }) },
  rev: () => tone({ freq: 90, end: 220, time: 0.5, type: 'sawtooth', vol: 0.2 }),
  hit: () => { noise({ time: 0.3, vol: 0.4 }); tone({ freq: 150, end: 50, time: 0.25, type: 'square', vol: 0.25 }) },
  block: () => { tone({ freq: 1200, end: 400, time: 0.2, type: 'square', vol: 0.2 }); tone({ freq: 1600, end: 600, time: 0.25, when: 0.04, type: 'square', vol: 0.12 }) },
  explosion: () => { noise({ time: 0.9, vol: 0.5, filterFrom: 900, filterTo: 50 }); tone({ freq: 90, end: 30, time: 0.7, type: 'sawtooth', vol: 0.3 }) },
  fanfare: () => {
    const notes = [523, 659, 784, 1047]
    notes.forEach((f, i) => tone({ freq: f, end: f, time: 0.22, when: i * 0.14, type: 'triangle', vol: 0.28 }))
    tone({ freq: 1319, end: 1319, time: 0.5, when: 0.58, type: 'triangle', vol: 0.3 })
  },
}
