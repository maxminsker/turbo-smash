import React, { useRef, useState } from 'react'
import { CarSVG, getCar } from '../cars.jsx'
import { sfx } from '../sound.js'

const MAX_HP = 5

function rand(min, max) { return min + Math.random() * (max - min) }

export default function Battle({ picks, onWin }) {
  const cars = [getCar(picks[0]), getCar(picks[1])]
  const [hp, setHp] = useState([MAX_HP, MAX_HP])
  const [anim, setAnim] = useState(['', '']) // 'attack' | 'shake' | 'dead'
  const [busy, setBusy] = useState([false, false])
  const [effects, setEffects] = useState([]) // {id, kind, x, y, ...}
  const arenaRef = useRef(null)
  const over = useRef(false)
  const fxId = useRef(0)

  const addEffects = (items) => setEffects((e) => [...e.slice(-60), ...items])

  const boomAt = (x, y, big = false) => {
    const id = fxId.current++
    const parts = Array.from({ length: big ? 26 : 14 }, () => ({
      id: fxId.current++,
      kind: 'fire',
      x, y,
      dx: rand(-1, 1) * (big ? 220 : 130),
      dy: rand(-1, 1) * (big ? 200 : 120),
      color: ['#ffe14a', '#ff9b1a', '#ff4d4d', '#fff'][Math.floor(Math.random() * 4)],
    }))
    const smoke = Array.from({ length: big ? 8 : 4 }, () => ({
      id: fxId.current++,
      kind: 'smoke',
      x: x + rand(-30, 30), y: y + rand(-20, 20),
      dx: rand(-40, 40), dy: rand(-30, 0),
      color: '#777',
    }))
    addEffects([{ id, kind: 'flash', x, y }, ...parts, ...smoke])
  }

  const floatWord = (text, x, y, color) => {
    addEffects([{ id: fxId.current++, kind: 'word', text, x, y, color }])
  }

  const centerOf = (el) => {
    const a = arenaRef.current.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    return { x: r.left - a.left + r.width / 2, y: r.top - a.top + r.height / 2 }
  }

  const fighterRefs = [useRef(null), useRef(null)]

  const attack = (attacker) => {
    if (over.current || busy[attacker]) return
    const defender = 1 - attacker
    setBusy((b) => { const n = [...b]; n[attacker] = true; return n })
    sfx.rev()

    // lunge toward the middle
    const dir = attacker === 0 ? 1 : -1
    const el = fighterRefs[attacker].current
    const arena = arenaRef.current
    if (el && arena) {
      const dist = arena.clientWidth / 2 - el.clientWidth * 0.7
      el.style.transform = `translateX(${dir * dist}px) rotate(${dir * 6}deg)`
    }

    setTimeout(() => {
      if (over.current) return
      // impact
      const mid = centerOf(fighterRefs[defender].current)
      const impactX = mid.x - dir * 60
      const gdSaved = cars[defender].id === 'gravedigger' && hpRef.current[defender] === 1

      if (gdSaved) {
        // GRAVE DIGGER NEVER GOES DOWN 💪
        sfx.block()
        floatWord('BLOCKED!', impactX, mid.y - 40, 'var(--neon-green)')
        addEffects(Array.from({ length: 10 }, () => ({
          id: fxId.current++, kind: 'spark',
          x: impactX, y: mid.y,
          dx: rand(-1, 1) * 120, dy: rand(-1, 1) * 100,
          color: '#39ff6a',
        })))
      } else {
        sfx.hit()
        boomAt(impactX, mid.y)
        floatWord(['POW!', 'BAM!', 'SMASH!', 'CRUNCH!'][Math.floor(Math.random() * 4)], impactX, mid.y - 40, '#ffd24a')
        setAnim((a) => { const n = [...a]; n[defender] = 'shake'; return n })
        setTimeout(() => setAnim((a) => {
          const n = [...a]
          if (n[defender] === 'shake') n[defender] = ''
          return n
        }), 450)
        const newHp = Math.max(hpRef.current[defender] - 1, 0)
        hpRef.current = hpRef.current.map((h, i) => (i === defender ? newHp : h))
        setHp([...hpRef.current])

        if (newHp <= 0) {
          over.current = true
          const winner = cars[attacker]
          setTimeout(() => {
            sfx.explosion()
            const c = centerOf(fighterRefs[defender].current)
            boomAt(c.x, c.y, true)
            setAnim((a) => { const n = [...a]; n[defender] = 'dead'; return n })
            setTimeout(() => { sfx.fanfare(); onWin(winner) }, 1600)
          }, 350)
        }
      }

      // return to corner
      const el2 = fighterRefs[attacker].current
      if (el2) el2.style.transform = 'translateX(0) rotate(0)'
      setTimeout(() => setBusy((b) => { const n = [...b]; n[attacker] = false; return n }), 450)
    }, 280)
  }

  // hp in a ref so timeouts read fresh values
  const hpRef = useRef([MAX_HP, MAX_HP])

  const gdInBattle = cars.some((c) => c.id === 'gravedigger')

  return (
    <div className="screen">
      <div className="battle-arena" ref={arenaRef}>
        <div className="battle-title">💥 BATTLE! 💥</div>
        {gdInBattle && <div style={{ textAlign: 'center' }} className="gd-banner">⚡ GRAVE DIGGER IS HERE ⚡</div>}
        <div className="hp-row">
          {cars.map((car, i) => (
            <div key={i} className={`hp-box ${i === 0 ? 'left' : 'right'}`}>
              <div>P{i + 1} · {car.name}</div>
              <div className="hp-stars">
                {'⭐'.repeat(hp[i])}{'▫️'.repeat(MAX_HP - hp[i])}
              </div>
            </div>
          ))}
        </div>

        <div className="battle-floor">
          <div ref={fighterRefs[0]} className={`fighter ${anim[0]}`}>
            <CarSVG car={cars[0]} />
          </div>
          <div ref={fighterRefs[1]} className={`fighter ${anim[1]}`}>
            <CarSVG car={cars[1]} flipped />
          </div>

          <div className="burst-layer">
            {effects.map((fx) => {
              if (fx.kind === 'flash') {
                return <span key={fx.id} className="boom-flash" style={{ left: fx.x, top: fx.y }} />
              }
              if (fx.kind === 'word') {
                return (
                  <span key={fx.id} className="float-word" style={{ left: fx.x, top: fx.y, color: fx.color }}>
                    {fx.text}
                  </span>
                )
              }
              return (
                <span
                  key={fx.id}
                  className={`particle ${fx.kind}`}
                  style={{
                    left: fx.x, top: fx.y,
                    background: fx.color, color: fx.color,
                    '--dx': `${fx.dx}px`, '--dy': `${fx.dy}px`,
                  }}
                />
              )
            })}
          </div>
        </div>

        <div className="battle-buttons">
          <button className="smash-btn p1" disabled={busy[0]} onPointerDown={() => attack(0)}>
            💥 P1 SMASH!
          </button>
          <button className="smash-btn p2" disabled={busy[1]} onPointerDown={() => attack(1)}>
            💥 P2 SMASH!
          </button>
        </div>
      </div>
    </div>
  )
}
