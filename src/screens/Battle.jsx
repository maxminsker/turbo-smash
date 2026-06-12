import React, { useEffect, useRef, useState } from 'react'
import { CarSVG, getCar } from '../cars.jsx'
import { sfx } from '../sound.js'

const MAX_HP = 5

const ATTACKS = {
  ram:  { dmg: 1, dur: 800,  impactAt: 320, words: ['POW!', 'BAM!', 'CRUNCH!'] },
  spin: { dmg: 1, dur: 950,  impactAt: 440, words: ['SPIN SMASH!', 'WHAM!'] },
  mega: { dmg: 2, dur: 1100, impactAt: 540, words: ['MEGA SMASH!!'] },
}

function rand(min, max) { return min + Math.random() * (max - min) }

// The battle plays itself — attacks, dodges, and blocks are directed
// automatically so the kids just watch the show.
export default function Battle({ picks, onWin }) {
  const cars = [getCar(picks[0]), getCar(picks[1])]
  const [hp, setHp] = useState([MAX_HP, MAX_HP])
  const [anim, setAnim] = useState(['', ''])
  const [banner, setBanner] = useState(null)
  const [effects, setEffects] = useState([])
  const arenaRef = useRef(null)
  const fighterRefs = [useRef(null), useRef(null)]
  const [dists, setDists] = useState([0, 0])
  const fxId = useRef(0)

  const addEffects = (items) => setEffects((e) => [...e.slice(-60), ...items])

  const boomAt = (x, y, big = false) => {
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
    addEffects([{ id: fxId.current++, kind: 'flash', x, y }, ...parts, ...smoke])
  }

  const floatWord = (text, x, y, color) => {
    addEffects([{ id: fxId.current++, kind: 'word', text, x, y, color }])
  }

  const centerOf = (el) => {
    const a = arenaRef.current.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    return { x: r.left - a.left + r.width / 2, y: r.top - a.top + r.height / 2 }
  }

  // measure lunge distances once mounted
  useEffect(() => {
    const arena = arenaRef.current
    const w0 = fighterRefs[0].current?.clientWidth || 0
    if (arena && w0) {
      const d = arena.clientWidth / 2 - w0 * 0.72
      setDists([d, -d])
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const timeouts = new Set()
    const sched = (fn, ms) => {
      const id = setTimeout(() => { timeouts.delete(id); fn() }, ms)
      timeouts.add(id)
    }
    const hpLive = [MAX_HP, MAX_HP]
    let over = false
    let dodgeStreak = 0

    const setFighterAnim = (i, cls) =>
      setAnim((a) => { const n = [...a]; n[i] = cls; return n })

    const doTurn = (attacker) => {
      if (over) return
      const defender = 1 - attacker
      const megaChance = cars[attacker].type === 'monster' ? 0.3 : 0.12
      const kind = Math.random() < megaChance ? 'mega' : Math.random() < 0.45 ? 'spin' : 'ram'
      const atk = ATTACKS[kind]
      setFighterAnim(attacker, `atk-${kind}`)
      sfx.rev()

      sched(() => {
        if (over) return
        const mid = centerOf(fighterRefs[defender].current)
        const dir = attacker === 0 ? 1 : -1
        const impactX = mid.x - dir * 60
        const defenderIsGD = cars[defender].id === 'gravedigger'
        const dodged = !defenderIsGD && dodgeStreak < 2 && Math.random() < 0.16

        if (dodged) {
          dodgeStreak++
          sfx.boost()
          setFighterAnim(defender, 'dodge')
          floatWord('MISS!', impactX, mid.y - 40, '#9adfff')
          sched(() => setFighterAnim(defender, ''), 520)
        } else if (defenderIsGD && atk.dmg >= hpLive[defender]) {
          // GRAVE DIGGER NEVER GOES DOWN 💪
          dodgeStreak = 0
          sfx.block()
          floatWord('BLOCKED!', impactX, mid.y - 40, 'var(--neon-green)')
          addEffects(Array.from({ length: 10 }, () => ({
            id: fxId.current++, kind: 'spark',
            x: impactX, y: mid.y,
            dx: rand(-1, 1) * 120, dy: rand(-1, 1) * 100,
            color: '#39ff6a',
          })))
        } else {
          dodgeStreak = 0
          sfx.hit()
          boomAt(impactX, mid.y, kind === 'mega')
          const word = atk.words[Math.floor(Math.random() * atk.words.length)]
          floatWord(word, impactX, mid.y - 40, kind === 'mega' ? '#ff7a3c' : '#ffd24a')
          setFighterAnim(defender, 'shake')
          sched(() => setFighterAnim(defender, ''), 450)
          hpLive[defender] = Math.max(hpLive[defender] - atk.dmg, 0)
          setHp([...hpLive])

          if (hpLive[defender] <= 0) {
            over = true
            sched(() => {
              sfx.explosion()
              const c = centerOf(fighterRefs[defender].current)
              boomAt(c.x, c.y, true)
              setFighterAnim(defender, 'dead')
              sched(() => { sfx.fanfare(); onWin(cars[attacker]) }, 1700)
            }, 350)
            return
          }
        }
      }, atk.impactAt)

      sched(() => setFighterAnim(attacker, ''), atk.dur)
      sched(() => doTurn(defender), atk.dur + 600 + Math.random() * 600)
    }

    setBanner('FIGHT!')
    sfx.go()
    sched(() => setBanner(null), 1400)
    sched(() => doTurn(Math.random() < 0.5 ? 0 : 1), 1200)
    return () => timeouts.forEach(clearTimeout)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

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
          <div
            ref={fighterRefs[0]}
            className={`fighter ${anim[0]}`}
            style={{ '--dist': `${dists[0]}px`, '--rot': '360deg', '--dodge': '-70px' }}
          >
            <CarSVG car={cars[0]} />
          </div>
          <div
            ref={fighterRefs[1]}
            className={`fighter ${anim[1]}`}
            style={{ '--dist': `${dists[1]}px`, '--rot': '-360deg', '--dodge': '70px' }}
          >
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
        {banner && <div className="event-banner">{banner}</div>}
      </div>
    </div>
  )
}
