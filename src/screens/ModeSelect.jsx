import React from 'react'

export default function ModeSelect({ onPick }) {
  return (
    <div className="screen">
      <div className="mode-title">PICK A GAME!</div>
      <div className="mode-cards">
        <button className="mode-card race" onClick={() => onPick('race')}>
          <span className="mode-emoji">🏁</span>
          RACE!
        </button>
        <button className="mode-card battle" onClick={() => onPick('battle')}>
          <span className="mode-emoji">💥</span>
          BATTLE!
        </button>
      </div>
    </div>
  )
}
