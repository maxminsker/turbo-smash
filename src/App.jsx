import React, { useState } from 'react'
import Title from './screens/Title.jsx'
import ModeSelect from './screens/ModeSelect.jsx'
import CarSelect from './screens/CarSelect.jsx'
import Race from './screens/Race.jsx'
import Battle from './screens/Battle.jsx'
import Winner from './screens/Winner.jsx'
import { sfx, setMuted, isMuted } from './sound.js'

export default function App() {
  const [screen, setScreen] = useState('title')
  const [mode, setMode] = useState(null) // 'race' | 'battle'
  const [picks, setPicks] = useState([null, null]) // [carId, carId]
  const [winner, setWinner] = useState(null) // car object
  const [muted, setMutedState] = useState(isMuted())

  const toggleMute = () => {
    const m = !muted
    setMuted(m)
    setMutedState(m)
  }

  const goHome = () => {
    sfx.click()
    setScreen('title')
    setMode(null)
    setPicks([null, null])
    setWinner(null)
  }

  const onWin = (car) => {
    setWinner(car)
    setScreen('winner')
  }

  return (
    <>
      <button className="mute-btn" onClick={toggleMute} aria-label="mute">
        {muted ? '🔇' : '🔊'}
      </button>
      {screen !== 'title' && (
        <button className="home-btn" onClick={goHome} aria-label="home">🏠</button>
      )}
      {screen === 'title' && (
        <Title onStart={() => { sfx.pick(); setScreen('mode') }} />
      )}
      {screen === 'mode' && (
        <ModeSelect onPick={(m) => { sfx.pick(); setMode(m); setScreen('select') }} />
      )}
      {screen === 'select' && (
        <CarSelect
          mode={mode}
          picks={picks}
          setPicks={setPicks}
          onGo={() => { sfx.rev(); setScreen(mode) }}
        />
      )}
      {screen === 'race' && <Race picks={picks} onWin={onWin} />}
      {screen === 'battle' && <Battle picks={picks} onWin={onWin} />}
      {screen === 'winner' && (
        <Winner
          winner={winner}
          mode={mode}
          onRematch={() => { sfx.rev(); setScreen(mode) }}
          onNewCars={() => { sfx.click(); setPicks([null, null]); setScreen('select') }}
          onHome={goHome}
        />
      )}
    </>
  )
}
