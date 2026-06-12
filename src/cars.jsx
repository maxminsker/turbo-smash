import React, { useMemo } from 'react'

// All vehicles are original designs drawn in SVG — shaded, glossy,
// console-racer style (gradients + speculars instead of cartoon outlines).

export const CARS = [
  { id: 'blaze',    name: 'Blaze',        type: 'speedster', body: '#e0231d', accent: '#ffd24a', rim: '#ffd24a', stars: 5 },
  { id: 'bolt',     name: 'Nitro Bolt',   type: 'speedster', body: '#ffc400', accent: '#1e90ff', rim: '#1e90ff', stars: 5 },
  { id: 'shark',    name: 'Shark Bite',   type: 'speedster', body: '#1573e6', accent: '#aef3ff', rim: '#dfe9ff', stars: 4 },
  { id: 'comet',    name: 'Comet',        type: 'speedster', body: '#8e2de2', accent: '#ff7ce0', rim: '#ff7ce0', stars: 4 },
  { id: 'venom',    name: 'Venom',        type: 'muscle',    body: '#1db954', accent: '#073315', rim: '#baffce', stars: 4 },
  { id: 'midnight', name: 'Midnight',     type: 'muscle',    body: '#23263a', accent: '#36f9f6', rim: '#36f9f6', stars: 5 },
  { id: 'pinky',    name: 'Pink Rocket',  type: 'speedster', body: '#f43f9d', accent: '#fff04a', rim: '#ffffff', stars: 3 },
  { id: 'crush',    name: 'Big Crush',    type: 'muscle',    body: '#f07015', accent: '#2b1500', rim: '#ffd24a', stars: 4 },
  { id: 'gravedigger', name: 'GRAVE DIGGER', type: 'monster', body: '#16181e', accent: '#39ff6a', rim: '#a64dff', stars: 5, flames: true, legend: true },
  { id: 'rexroar',  name: 'Rex Roar',     type: 'monster',   body: '#c01f1f', accent: '#ffd24a', rim: '#ffd24a', stars: 4 },
  { id: 'megaspike', name: 'Mega Spike',  type: 'monster',   body: '#b9c2d4', accent: '#1e90ff', rim: '#1e90ff', stars: 4 },
  { id: 'bulldoze', name: 'Bull Dozer',   type: 'monster',   body: '#e87f12', accent: '#23263a', rim: '#ff4d4d', stars: 4 },
]

export const getCar = (id) => CARS.find((c) => c.id === id)

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16)
  const ch = (v) => Math.max(0, Math.min(255, Math.round(amt >= 0 ? v + (255 - v) * amt : v * (1 + amt))))
  return `rgb(${ch((n >> 16) & 255)},${ch((n >> 8) & 255)},${ch(n & 255)})`
}

function CarDefs({ uid, car }) {
  const glass = car.flames
    ? ['#d8ffe6', '#6fdc97', '#10381f'] // Grave Digger gets a green-tinted cab
    : ['#e8f6ff', '#8fb6d8', '#26415e']
  return (
    <defs>
      <linearGradient id={`${uid}b`} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0%" stopColor={shade(car.body, 0.6)} />
        <stop offset="30%" stopColor={shade(car.body, 0.16)} />
        <stop offset="55%" stopColor={car.body} />
        <stop offset="100%" stopColor={shade(car.body, -0.62)} />
      </linearGradient>
      <linearGradient id={`${uid}g`} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0%" stopColor={glass[0]} />
        <stop offset="45%" stopColor={glass[1]} />
        <stop offset="100%" stopColor={glass[2]} />
      </linearGradient>
      <radialGradient id={`${uid}t`} cx="35%" cy="35%" r="75%">
        <stop offset="0%" stopColor="#54545e" />
        <stop offset="55%" stopColor="#23232a" />
        <stop offset="100%" stopColor="#0b0b0f" />
      </radialGradient>
      <radialGradient id={`${uid}r`} cx="38%" cy="35%" r="80%">
        <stop offset="0%" stopColor="#f4f7fb" />
        <stop offset="55%" stopColor="#aeb6c4" />
        <stop offset="100%" stopColor="#3e4350" />
      </radialGradient>
      <radialGradient id={`${uid}s`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="rgba(0,0,0,0.55)" />
        <stop offset="65%" stopColor="rgba(0,0,0,0.35)" />
        <stop offset="100%" stopColor="rgba(0,0,0,0)" />
      </radialGradient>
      <linearGradient id={`${uid}m`} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0%" stopColor="#e9eef5" />
        <stop offset="50%" stopColor="#99a2b2" />
        <stop offset="100%" stopColor="#3f4552" />
      </linearGradient>
    </defs>
  )
}

function Wheel3D({ uid, cx, cy, r, accent, spinning, monster = false }) {
  const nSpokes = monster ? 6 : 5
  const spokes = Array.from({ length: nSpokes }, (_, i) => (
    <rect
      key={i}
      x={cx - r * 0.055} y={cy - r * 0.56}
      width={r * 0.11} height={r * 0.5} rx={r * 0.05}
      fill="#dfe5ee"
      transform={`rotate(${(360 / nSpokes) * i} ${cx} ${cy})`}
    />
  ))
  const lugs = monster
    ? Array.from({ length: 12 }, (_, i) => (
        <rect
          key={i}
          x={cx - r * 0.09} y={cy - r - 1}
          width={r * 0.18} height={r * 0.24} rx={r * 0.06}
          fill="#1d1d24"
          transform={`rotate(${30 * i} ${cx} ${cy})`}
        />
      ))
    : null
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={`url(#${uid}t)`} />
      <g className={spinning ? 'wheel-spin' : ''} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
        {lugs}
        <circle cx={cx} cy={cy} r={r * 0.58} fill={`url(#${uid}r)`} />
        <circle cx={cx} cy={cy} r={r * 0.58} fill="none" stroke={accent} strokeWidth={r * 0.09} opacity="0.95" />
        {spokes}
        <circle cx={cx} cy={cy} r={r * 0.15} fill="#1a1d24" />
        <circle cx={cx - r * 0.04} cy={cy - r * 0.05} r={r * 0.07} fill="#f2f5f9" />
      </g>
      <path
        d={`M ${cx - r * 0.78} ${cy - r * 0.52} A ${r * 0.93} ${r * 0.93} 0 0 1 ${cx + r * 0.46} ${cy - r * 0.8}`}
        fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth={r * 0.08} strokeLinecap="round"
      />
    </g>
  )
}

function RearFlame({ x, y, scale = 1 }) {
  return (
    <g className="boost-flame" transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M0,0 C-14,-9 -30,-7 -44,0 C-31,3 -26,5 -20,9 C-12,11 -4,8 0,4 Z" fill="#ff8c1a" opacity="0.95" />
      <path d="M-2,1 C-12,-5 -23,-4 -32,0 C-23,3 -18,5 -12,7 C-7,8 -3,6 -2,4 Z" fill="#ffd24a" />
      <path d="M-3,2 C-9,-2 -15,-2 -20,1 C-15,3 -10,4 -7,5 Z" fill="#fff8e1" />
    </g>
  )
}

function StackFlames() {
  return (
    <g className="boost-flame">
      <path d="M78,12 C74,2 76,-6 80,-14 C84,-6 86,2 85,12 Z" fill="#ff8c1a" />
      <path d="M79,12 C77,5 78,-1 81,-7 C83,-1 84,5 84,12 Z" fill="#ffd24a" />
      <path d="M89,8 C85,-2 87,-10 91,-18 C95,-10 97,-2 96,8 Z" fill="#ff8c1a" />
      <path d="M90,8 C88,1 89,-5 92,-11 C94,-5 95,1 95,8 Z" fill="#ffd24a" />
    </g>
  )
}

function Speedster({ car, uid, spinning, boosting }) {
  return (
    <svg viewBox="0 0 220 120" className="car-svg" aria-label={car.name}>
      <CarDefs uid={uid} car={car} />
      <ellipse cx="112" cy="103" rx="95" ry="8" fill={`url(#${uid}s)`} />
      <ellipse cx="112" cy="98" rx="80" ry="5" fill={car.accent} opacity="0.3" />
      {boosting && <RearFlame x={14} y={78} />}
      {/* rear wing */}
      <rect x="8" y="45" width="38" height="6" rx="3" fill={`url(#${uid}m)`} />
      <rect x="8" y="45" width="38" height="2.4" rx="1.2" fill={car.accent} opacity="0.9" />
      <rect x="20" y="50" width="6" height="14" rx="2" fill="#171a21" />
      {/* body */}
      <path
        d="M16,88 C9,85 8,73 18,67 L36,62 C50,42 92,34 122,40 C146,45 168,53 184,60 C199,64 209,71 210,79 C211,86 205,90 197,90 L186,90 A24,24 0 0 0 138,90 L88,90 A24,24 0 0 0 40,90 L26,90 C21,90 18,89 16,88 Z"
        fill={`url(#${uid}b)`}
      />
      {/* side skirt between arches */}
      <rect x="90" y="84" width="48" height="6" fill={shade(car.body, -0.75)} />
      {/* glass canopy */}
      <path d="M72,59 C86,45 114,41 130,45 L149,56 C128,51 100,52 80,61 Z" fill={`url(#${uid}g)`} />
      <path d="M96,47 L110,44 L88,58 L80,59 Z" fill="#fff" opacity="0.3" />
      {/* intake before rear wheel */}
      <path d="M132,66 L148,62 L150,82 L136,84 Z" fill={shade(car.body, -0.8)} />
      <path d="M132,66 L148,62 L148.5,66 L133,70 Z" fill={car.accent} opacity="0.6" />
      {/* accent swoosh */}
      <path d="M28,76 C80,70 150,66 202,76 L202,80 C150,70 80,74 28,80 Z" fill={car.accent} opacity="0.9" />
      {/* specular highlight */}
      <path d="M40,58 C90,40 150,46 196,64 C150,52 95,46 48,62 Z" fill="#fff" opacity="0.2" />
      {/* lights */}
      <path d="M196,66 L208,72 L206,77 L192,71 Z" fill="#eaf6ff" opacity="0.95" />
      <rect x="12" y="68" width="6" height="7" rx="2" fill="#ff3b3b" opacity="0.9" />
      <Wheel3D uid={uid} cx={64} cy={90} r={21} accent={car.rim} spinning={spinning} />
      <Wheel3D uid={uid} cx={162} cy={90} r={21} accent={car.rim} spinning={spinning} />
    </svg>
  )
}

function Muscle({ car, uid, spinning, boosting }) {
  return (
    <svg viewBox="0 0 220 120" className="car-svg" aria-label={car.name}>
      <CarDefs uid={uid} car={car} />
      <ellipse cx="112" cy="103" rx="95" ry="8" fill={`url(#${uid}s)`} />
      <ellipse cx="112" cy="98" rx="80" ry="5" fill={car.accent} opacity="0.3" />
      {boosting && <RearFlame x={12} y={80} />}
      {/* exhaust tip */}
      <circle cx="12" cy="84" r="3.5" fill={`url(#${uid}m)`} />
      {/* body */}
      <path
        d="M14,88 C8,84 8,74 16,68 L26,63 C32,48 52,43 76,43 L98,43 C118,44 132,50 144,57 L170,60 C190,63 206,70 208,78 C209,85 202,90 194,90 L186,90 A24,24 0 0 0 138,90 L90,90 A24,24 0 0 0 42,90 L24,90 C18,90 16,89 14,88 Z"
        fill={`url(#${uid}b)`}
      />
      <rect x="90" y="84" width="48" height="6" fill={shade(car.body, -0.75)} />
      {/* glass */}
      <path d="M64,60 C70,48 86,46 100,46 L114,47 C126,49 134,54 140,58 L126,60 C106,54 84,56 70,62 Z" fill={`url(#${uid}g)`} />
      <path d="M84,49 L96,47 L78,59 L70,60 Z" fill="#fff" opacity="0.28" />
      {/* hood scoop */}
      <rect x="148" y="50" width="28" height="9" rx="3.5" fill={`url(#${uid}m)`} />
      <rect x="148" y="50" width="28" height="3" rx="1.5" fill={shade(car.body, -0.5)} />
      {/* side stripe */}
      <rect x="22" y="70" width="182" height="9" rx="3" fill={car.accent} opacity="0.92" />
      <rect x="22" y="80" width="182" height="3" rx="1.5" fill={car.accent} opacity="0.45" />
      {/* specular */}
      <path d="M34,56 C85,42 145,48 196,66 C150,54 92,48 42,60 Z" fill="#fff" opacity="0.18" />
      {/* lights */}
      <rect x="196" y="66" width="11" height="7" rx="2" fill="#eaf6ff" opacity="0.95" />
      <rect x="11" y="70" width="6" height="8" rx="2" fill="#ff3b3b" opacity="0.9" />
      <Wheel3D uid={uid} cx={66} cy={90} r={22} accent={car.rim} spinning={spinning} />
      <Wheel3D uid={uid} cx={162} cy={90} r={22} accent={car.rim} spinning={spinning} />
    </svg>
  )
}

function Monster({ car, uid, spinning, boosting }) {
  return (
    <svg viewBox="0 0 220 170" className="car-svg" aria-label={car.name}>
      <CarDefs uid={uid} car={car} />
      <ellipse cx="110" cy="158" rx="100" ry="8" fill={`url(#${uid}s)`} />
      <ellipse cx="110" cy="148" rx="85" ry="6" fill={car.accent} opacity="0.25" />
      {boosting && <StackFlames />}
      {/* exhaust stacks */}
      <rect x="77" y="12" width="7" height="34" rx="3" fill={`url(#${uid}m)`} />
      <rect x="88" y="8" width="7" height="38" rx="3" fill={`url(#${uid}m)`} />
      <ellipse cx="80.5" cy="12" rx="3.5" ry="1.6" fill="#16181d" />
      <ellipse cx="91.5" cy="8" rx="3.5" ry="1.6" fill="#16181d" />
      {/* suspension */}
      <rect x="50" y="80" width="8" height="36" rx="4" fill="#20232c" transform="rotate(18 54 80)" />
      <rect x="52.4" y="82" width="3" height="32" rx="1.5" fill="#aab3c4" transform="rotate(18 54 80)" />
      <rect x="162" y="80" width="8" height="36" rx="4" fill="#20232c" transform="rotate(-18 166 80)" />
      <rect x="164.4" y="82" width="3" height="32" rx="1.5" fill="#aab3c4" transform="rotate(-18 166 80)" />
      <rect x="58" y="116" width="104" height="9" rx="4" fill="#14161c" />
      {/* body — pickup, cab to the front */}
      <path
        d="M30,78 L30,52 C30,47 34,44 39,44 L92,44 L97,31 C100,24 106,20 114,20 L134,20 C143,20 149,25 151,33 L154,44 L174,46 C186,48 191,54 191,62 L191,78 Z"
        fill={`url(#${uid}b)`}
      />
      {/* cab glass */}
      <path d="M104,42 C106,31 111,27 118,27 L131,27 C138,27 142,32 144,42 Z" fill={`url(#${uid}g)`} />
      <path d="M112,29 L120,28 L108,41 L105,41 Z" fill="#fff" opacity="0.3" />
      {/* roof light bar */}
      <rect x="106" y="14" width="36" height="5" rx="2.5" fill="#181b22" />
      {[112, 120, 128, 136].map((x) => (
        <circle key={x} cx={x} cy="13.5" r="2.6" fill="#ffd76a" />
      ))}
      {/* decal */}
      {car.flames ? (
        <>
          <path
            d="M32,78 C42,62 50,72 60,56 C66,70 78,66 86,52 C92,68 104,64 112,50 C118,66 130,64 138,54 C144,68 156,66 164,56 C172,68 182,70 189,72 L189,78 Z"
            fill={car.accent} opacity="0.95"
          />
          <path
            d="M44,78 C52,68 58,72 66,62 C72,72 82,70 88,60 C94,72 106,70 112,60 C118,72 128,70 136,62 C142,72 152,72 160,64 C168,72 178,74 185,75 L185,78 Z"
            fill={shade(car.accent, 0.5)} opacity="0.9"
          />
        </>
      ) : (
        <>
          <rect x="36" y="58" width="150" height="10" rx="4" fill={car.accent} opacity="0.92" />
          <rect x="36" y="70" width="150" height="3.5" rx="1.75" fill={car.accent} opacity="0.45" />
        </>
      )}
      {/* specular along hood/cab */}
      <path d="M40,47 C70,44 100,44 150,47 L186,52 C140,46 80,46 44,50 Z" fill="#fff" opacity="0.16" />
      {/* headlight */}
      <rect x="184" y="51" width="8" height="6" rx="2" fill="#fff4c4" opacity="0.95" />
      <Wheel3D uid={uid} cx={62} cy={122} r={40} accent={car.rim} spinning={spinning} monster />
      <Wheel3D uid={uid} cx={158} cy={122} r={40} accent={car.rim} spinning={spinning} monster />
    </svg>
  )
}

let uidCounter = 0

export function CarSVG({ car, spinning = false, boosting = false, flipped = false, className = '' }) {
  const uid = useMemo(() => `cv${(uidCounter++).toString(36)}_`, [])
  const Comp = car.type === 'monster' ? Monster : car.type === 'muscle' ? Muscle : Speedster
  return (
    <div className={`car-wrap ${flipped ? 'flipped' : ''} ${className}`}>
      <Comp car={car} uid={uid} spinning={spinning} boosting={boosting} />
    </div>
  )
}
