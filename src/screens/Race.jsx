import React, { useEffect, useRef, useState } from 'react'
import { CarSVG, getCar } from '../cars.jsx'
import { sfx } from '../sound.js'

const BASE_SPEED = 0.055 // progress/sec — a no-tap race takes ~18s
const BOOST_SPEED = 0.16 // extra while boosting
const BOOST_MS = 550
const CATCHUP = 0.025 // rubber-band so it stays close

function sparkColor() {
  return ['#ffd24a', '#ff9b1a', '#fff', '#36f9f6'][Math.floor(Math.random() * 4)]
}

export default function Race({ picks, onWin }) {
  const cars = [getCar(picks[0]), getCar(picks[1])]
  const [count, setCount] = useState(3) // 3,2,1,0 = GO, -1 = hidden
  const [racing, setRacing] = useState(false)
  const [boostingUI, setBoostingUI] = useState([false, false])
  const [sparks, setSparks] = useState([])

  const progress = useRef([0, 0])
  const boostUntil = useRef([0, 0])
  const carRefs = [useRef(null), useRef(null)]
  const laneRefs = [useRef(null), useRef(null)]
  const finished = useRef(false)
  const sparkId = useRef(0)

  // countdown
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

  // race loop — positions written straight to the DOM, React stays out of the hot path
  useEffect(() => {
    if (!racing) return
    let raf
    let last = performance.now()
    const phase = [Math.random() * 9, Math.random() * 9]

    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      const p = progress.current

      for (let i = 0; i < 2; i++) {
        const boosting = now < boostUntil.current[i]
        const behind = p[i] < p[1 - i] - 0.04
        const wobble = Math.sin(now / 700 + phase[i]) * 0.012
        const speed = BASE_SPEED + wobble + (boosting ? BOOST_SPEED : 0) + (behind ? CATCHUP : 0)
        p[i] = Math.min(p[i] + speed * dt, 1)

        const lane = laneRefs[i].current
        const el = carRefs[i].current
        if (lane && el) {
          const travel = lane.clientWidth * 0.96 - el.clientWidth - 12
          el.style.transform = `translateX(${p[i] * travel}px)`
        }
      }

      setBoostingUI((prev) => {
        const next = [now < boostUntil.current[0], now < boostUntil.current[1]]
        return next[0] === prev[0] && next[1] === prev[1] ? prev : next
      })

      if (!finished.current && (p[0] >= 1 || p[1] >= 1)) {
        finished.current = true
        const winnerIdx = p[0] >= 1 ? 0 : 1
        sfx.fanfare()
        setTimeout(() => onWin(cars[winnerIdx]), 900)
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [racing]) // eslint-disable-line react-hooks/exhaustive-deps

  const boost = (i) => (e) => {
    if (!racing || finished.current) return
    boostUntil.current[i] = performance.now() + BOOST_MS
    sfx.boost()
    // spark burst where the car is
    const lane = laneRefs[i].current
    const el = carRefs[i].current
    if (!lane || !el) return
    const rect = el.getBoundingClientRect()
    const laneRect = lane.getBoundingClientRect()
    const x = rect.left - laneRect.left + rect.width * 0.15
    const y = rect.top - laneRect.top + rect.height * 0.75
    const burst = Array.from({ length: 8 }, () => ({
      id: sparkId.current++,
      lane: i,
      x, y,
      dx: -30 - Math.random() * 80,
      dy: (Math.random() - 0.5) * 70,
      color: sparkColor(),
    }))
    setSparks((s) => [...s.slice(-40), ...burst])
  }

  return (
    <div className="screen race-screen">
      <div className="race-sky" />
      <div className="skyline" />
      <div className="lanes">
        {cars.map((car, i) => (
          <div
            key={i}
            ref={laneRefs[i]}
            className={`lane ${racing ? 'racing' : ''}`}
            onPointerDown={boost(i)}
          >
            <div className="lane-label">P{i + 1} · {car.name}</div>
            {racing && !finished.current && <div className="tap-hint">TAP! TAP! TAP! ⚡</div>}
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
      {count >= 0 && (
        <div key={count} className={`countdown ${count === 0 ? 'go' : ''}`}>
          {count === 0 ? 'GO!' : count}
        </div>
      )}
    </div>
  )
}
