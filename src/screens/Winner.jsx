import React, { useMemo } from 'react'
import { CarSVG } from '../cars.jsx'

const CONFETTI_COLORS = ['#36f9f6', '#ff2d9c', '#ffd24a', '#39ff6a', '#a64dff', '#ff9b1a']

export default function Winner({ winner, mode, onRematch, onNewCars, onHome }) {
  const confetti = useMemo(
    () =>
      Array.from({ length: 60 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: 6 + Math.random() * 10,
        delay: Math.random() * 2.5,
        duration: 2.5 + Math.random() * 2.5,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      })),
    []
  )

  return (
    <div className="screen">
      {confetti.map((c) => (
        <span
          key={c.id}
          className="confetti"
          style={{
            left: `${c.left}%`,
            width: c.size,
            height: c.size * 0.6,
            background: c.color,
            animationDelay: `${c.delay}s`,
            animationDuration: `${c.duration}s`,
          }}
        />
      ))}
      <div className="trophy">🏆</div>
      <div className="winner-name">{winner.name}</div>
      <div className="winner-label">{mode === 'race' ? 'WINS THE RACE!' : 'WINS THE BATTLE!'}</div>
      <div className="winner-car">
        <CarSVG car={winner} spinning />
      </div>
      <div className="winner-btns">
        <button className="big-btn" onClick={onRematch}>🔁 AGAIN!</button>
        <button className="big-btn alt" onClick={onNewCars}>🚗 NEW CARS</button>
      </div>
    </div>
  )
}
