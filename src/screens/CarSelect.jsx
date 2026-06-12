import React from 'react'
import { CARS, CarSVG, getCar } from '../cars.jsx'
import { sfx } from '../sound.js'

export default function CarSelect({ mode, picks, setPicks, onGo }) {
  const [p1, p2] = picks

  const tapCar = (id) => {
    setPicks(([a, b]) => {
      if (id === a) return [null, b]
      if (id === b) return [a, null]
      if (!a) return [id, b]
      // second pick, or both full: replace player 2's so kids can keep tapping
      return [a, id]
    })
    const unpicking = id === p1 || id === p2
    unpicking ? sfx.click() : sfx.pick()
  }

  const ready = p1 && p2

  return (
    <div className="screen select-screen">
      <div className="select-header">
        <div className={`pick-slot p1 ${p1 ? 'filled' : ''}`}>
          {p1 ? <><CarSVG car={getCar(p1)} /><div>{getCar(p1).name}</div></> : <div style={{ padding: '24px 0' }}>PLAYER 1</div>}
        </div>
        <div className="vs-badge">VS</div>
        <div className={`pick-slot p2 ${p2 ? 'filled' : ''}`}>
          {p2 ? <><CarSVG car={getCar(p2)} /><div>{getCar(p2).name}</div></> : <div style={{ padding: '24px 0' }}>PLAYER 2</div>}
        </div>
      </div>

      <div className="car-grid">
        {CARS.map((car) => {
          const pickedClass = car.id === p1 ? 'picked-1' : car.id === p2 ? 'picked-2' : ''
          return (
            <button
              key={car.id}
              className={`car-card ${pickedClass} ${car.legend ? 'legend' : ''}`}
              onClick={() => tapCar(car.id)}
            >
              {car.id === p1 && <span className="picked-tag t1">P1</span>}
              {car.id === p2 && <span className="picked-tag t2">P2</span>}
              <CarSVG car={car} />
              <span className="car-name">{car.name}</span>
              <span className="car-stars">{'★'.repeat(car.stars)}</span>
            </button>
          )
        })}
      </div>

      {ready && (
        <div className="go-bar">
          <button className="big-btn" onClick={onGo}>
            {mode === 'race' ? '🏁 RACE!' : '💥 BATTLE!'}
          </button>
        </div>
      )}
    </div>
  )
}
