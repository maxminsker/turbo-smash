import React, { useEffect, useMemo, useRef, useState } from 'react'
import { CarSVG, getCar } from '../cars.jsx'
import { sfx } from '../sound.js'

// The race is a scripted show, not a skill game: a random "story" is generated
// with lead changes, nitro surges, and a close finish, then played back.
function buildStory() {
  const T = 11 + Math.random() * 3 // seconds from GO to the winner crossing
  const N = 6 // story segments
  const winner = Math.random() < 0.5 ? 0 : 1
  const times = Array.from({ length: N + 1 }, (_, i) => (T * i) / N)
  const pos = [[0], [0]]
  let lead = Math.random() < 0.5 ? 0 : 1
  const events = []

  for (let i = 1; i < N; i++) {
    const newLead = i === N - 1 ? winner : Math.random() < 0.6 ? 1 - lead : lead
    const base = (i / N) * 0.92
    const gap = 0.025 + Math.random() * 0.05
    pos[newLead].push(Math.min(base + gap / 2, 0.93))
    pos[1 - newLead].push(Math.max(base - gap / 2, 0.02))
    const tMid = times[i] - T / N / 2
    if (newLead !== lead) {
      events.push({ t: tMid, text: 'OVERTAKE!', boostCar: newLead, sound: 'boost' })
    } else if (Math.random() < 0.55) {
      events.push({ t: tMid, text: 'NITRO BOOST!', boostCar: 1 - newLead, sound: 'rev' })
    }
    lead = newLead
  }

  const finalGap = 0.018 + Math.random() * 0.04
  pos[winner].push(1.04)
  pos[1 - winner].push(1.04 - finalGap)
  events.push({ t: T - 2.4, text: 'FINAL STRETCH!', boostCar: winner, sound: 'boost' })
  if (finalGap < 0.032) {
    events.push({ t: T - 1.1, text: 'PHOTO FINISH!', boostCar: 1 - winner, sound: 'rev' })
  }
  return { T, times, pos, winner, events }
}

// cosine-eased interpolation between story checkpoints
function interp(times, pos, t) {
  const n = times.length
  if (t <= 0) return pos[0]
  if (t >= times[n - 1]) return pos[n - 1]
  let i = 1
  while (times[i] < t) i++
  const f = (t - times[i - 1]) / (times[i] - times[i - 1])
  const s = 0.5 - Math.cos(Math.PI * f) / 2
  return pos[i - 1] + (pos[i] - pos[i - 1]) * s
}

function sparkColor() {
  return ['#ffd24a', '#ff9b1a', '#fff', '#36f9f6'][Math.floor(Math.random() * 4)]
}

export default function Race({ picks, onWin }) {
  const cars = [getCar(picks[0]), getCar(picks[1])]
  const story = useMemo(buildStory, [])
  const [count, setCount] = useState(3)
  const [racing, setRacing] = useState(false)
  const [boostingUI, setBoostingUI] = useState([false, false])
  const [banner, setBanner] = useState(null)
  const [sparks, setSparks] = useState([])

  const carRefs = [useRef(null), useRef(null)]
  const laneRefs = [useRef(null), useRef(null)]
  const finished = useRef(false)
  const sparkId = useRef(0)
  const firedEvents = useRef(new Set())
  const lastSpark = useRef(0)

  useEffect(() => {
    sfx.countdown()
    const timers = [
      setTimeout(() => { setCount(2); sfx.countdown() }, 900),
      setTimeout(() => { setCount(1); sfx.countdown() }, 1800),
      setTimeout(() => { setCount(0); sfx.go(); setRacing(true) }, 2700),
      setTimeout(() => setCount(-1), 3600),
    ]
    return () => timers.forEach(clearTimeout)
  }, [])

  useEffect(() => {
    if (!racing) return
    let raf
    const t0 = performance.now()
    let bannerTimer

    const step = (now) => {
      const t = (now - t0) / 1000
      const boosting = [false, false]

      for (const ev of story.events) {
        const active = t >= ev.t && t < ev.t + 1.3
        if (active) boosting[ev.boostCar] = true
        if (t >= ev.t && !firedEvents.current.has(ev)) {
          firedEvents.current.add(ev)
          setBanner({ text: ev.text, key: ev.t })
          sfx[ev.sound]()
          clearTimeout(bannerTimer)
          bannerTimer = setTimeout(() => setBanner(null), 1500)
        }
      }

      const p = [interp(story.times, story.pos[0], t), interp(story.times, story.pos[1], t)]
      for (let i = 0; i < 2; i++) {
        const lane = laneRefs[i].current
        const el = carRefs[i].current
        if (lane && el) {
          const travel = lane.clientWidth * 0.96 - el.clientWidth - 12
          el.style.transform = `translateX(${Math.min(p[i], 1.04) * travel}px)`
        }
      }

      // spark trail behind whichever car is surging
      if (now - lastSpark.current > 110 && (boosting[0] || boosting[1])) {
        lastSpark.current = now
        const bursts = []
        for (let i = 0; i < 2; i++) {
          if (!boosting[i]) continue
          const lane = laneRefs[i].current
          const el = carRefs[i].current
          if (!lane || !el) continue
          const rect = el.getBoundingClientRect()
          const laneRect = lane.getBoundingClientRect()
          for (let k = 0; k < 3; k++) {
            bursts.push({
              id: sparkId.current++,
              lane: i,
              x: rect.left - laneRect.left + rect.width * 0.12,
              y: rect.top - laneRect.top + rect.height * 0.78,
              dx: -40 - Math.random() * 90,
              dy: (Math.random() - 0.5) * 80,
              color: sparkColor(),
            })
          }
        }
        if (bursts.length) setSparks((s) => [...s.slice(-50), ...bursts])
      }

      setBoostingUI((prev) =>
        prev[0] === boosting[0] && prev[1] === boosting[1] ? prev : boosting
      )

      if (!finished.current && p[story.winner] >= 1) {
        finished.current = true
        sfx.fanfare()
        setTimeout(() => onWin(cars[story.winner]), 1100)
      }
    }

    const tick = (now) => {
      step(now)
      if (!finished.current) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    // rAF pauses when the page is hidden — this keeps the show advancing
    // (and finishing) even if the tab is backgrounded mid-race.
    const fallback = setInterval(() => {
      if (!finished.current) step(performance.now())
    }, 400)
    return () => { cancelAnimationFrame(raf); clearInterval(fallback); clearTimeout(bannerTimer) }
  }, [racing]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="screen race-screen">
      <div className="race-sky" />
      <div className="skyline" />
      <div className="lanes">
        {cars.map((car, i) => (
          <div key={i} ref={laneRefs[i]} className={`lane ${racing ? 'racing' : ''}`}>
            <div className="lane-label">P{i + 1} · {car.name}</div>
            <div className="road-dashes" />
            <div className="finish-line" />
            <div ref={carRefs[i]} className="racer">
              <CarSVG car={car} spinning={racing} boosting={boostingUI[i]} />
            </div>
            <div className="burst-layer">
              {sparks.filter((s) => s.lane === i).map((s) => (
                <span
                  key={s.id}
                  className="particle spark"
                  style={{
                    left: s.x, top: s.y,
                    background: s.color, color: s.color,
                    '--dx': `${s.dx}px`, '--dy': `${s.dy}px`,
                  }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      {banner && (
        <div key={banner.key} className="event-banner">{banner.text}</div>
      )}
      {count >= 0 && (
        <div key={count} className={`countdown ${count === 0 ? 'go' : ''}`}>
          {count === 0 ? 'GO!' : count}
        </div>
      )}
    </div>
  )
}
