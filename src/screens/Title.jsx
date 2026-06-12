import React from 'react'
import { CARS, CarSVG } from '../cars.jsx'

const driveBys = [
  { car: CARS[0], duration: 5, delay: 0 },
  { car: CARS[8], duration: 8, delay: 2.2 }, // Grave Digger cruises by
  { car: CARS[1], duration: 4.4, delay: 5 },
]

export default function Title({ onStart }) {
  return (
    <div className="screen">
      <div className="title-logo">TURBO<br />SMASH!</div>
      <div className="title-sub">⭐ HANK &amp; PERRY'S SPEEDWAY ⭐</div>
      <div style={{ height: '6vh' }} />
      <button className="big-btn" onClick={onStart}>▶ PLAY!</button>
      {driveBys.map((d, i) => (
        <div
          key={i}
          className="drive-by"
          style={{
            animationDuration: `${d.duration}s`,
            animationDelay: `${d.delay}s`,
            bottom: `${7 + i * 4}%`,
          }}
        >
          <CarSVG car={d.car} spinning />
        </div>
      ))}
    </div>
  )
}
