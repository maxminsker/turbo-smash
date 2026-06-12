// All vehicles are original cartoon designs drawn in SVG — toy-car style.

export const CARS = [
  { id: 'blaze',    name: 'Blaze',        type: 'speedster', body: '#ff2d2d', accent: '#ffd24a', rim: '#ffd24a', stars: 5 },
  { id: 'bolt',     name: 'Nitro Bolt',   type: 'speedster', body: '#ffd400', accent: '#1e90ff', rim: '#1e90ff', stars: 5 },
  { id: 'shark',    name: 'Shark Bite',   type: 'speedster', body: '#1e90ff', accent: '#aef3ff', rim: '#dfe9ff', stars: 4 },
  { id: 'comet',    name: 'Comet',        type: 'speedster', body: '#a64dff', accent: '#ff7ce0', rim: '#ff7ce0', stars: 4 },
  { id: 'venom',    name: 'Venom',        type: 'muscle',    body: '#26d94a', accent: '#0a2b12', rim: '#baffce', stars: 4 },
  { id: 'midnight', name: 'Midnight',     type: 'muscle',    body: '#23263a', accent: '#36f9f6', rim: '#36f9f6', stars: 5 },
  { id: 'pinky',    name: 'Pink Rocket',  type: 'speedster', body: '#ff5fb0', accent: '#fff04a', rim: '#ffffff', stars: 3 },
  { id: 'crush',    name: 'Big Crush',    type: 'muscle',    body: '#ff7a1a', accent: '#3a1a00', rim: '#ffd24a', stars: 4 },
  { id: 'gravedigger', name: 'GRAVE DIGGER', type: 'monster', body: '#15171c', accent: '#39ff6a', rim: '#a64dff', stars: 5, flames: true, legend: true },
  { id: 'rexroar',  name: 'Rex Roar',     type: 'monster',   body: '#d42b2b', accent: '#ffd24a', rim: '#ffd24a', stars: 4 },
  { id: 'megaspike', name: 'Mega Spike',  type: 'monster',   body: '#cfd6e4', accent: '#1e90ff', rim: '#1e90ff', stars: 4 },
  { id: 'bulldoze', name: 'Bull Dozer',   type: 'monster',   body: '#ff8c1a', accent: '#23263a', rim: '#ff4d4d', stars: 4 },
]

export const getCar = (id) => CARS.find((c) => c.id === id)

function Wheel({ cx, cy, r, rim, spinning }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#16161c" stroke="#000" strokeWidth="3" />
      <circle
        cx={cx} cy={cy} r={r - 3} fill="none" stroke="#2c2c36" strokeWidth="5"
        strokeDasharray="6 7"
      />
      <g className={spinning ? 'wheel-spin' : ''} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
        <circle cx={cx} cy={cy} r={r * 0.48} fill={rim} stroke="#0a0a10" strokeWidth="2.5" />
        <rect x={cx - r * 0.45} y={cy - 2.5} width={r * 0.9} height="5" rx="2.5" fill="#0a0a10" />
        <rect x={cx - 2.5} y={cy - r * 0.45} width="5" height={r * 0.9} rx="2.5" fill="#0a0a10" />
      </g>
      <circle cx={cx} cy={cy} r={r * 0.14} fill="#0a0a10" />
    </g>
  )
}

function FlameDecal({ x, y, w, color }) {
  // cartoon flame zigzag pointing toward the front (right)
  const s = w / 100
  return (
    <path
      d={`M ${x} ${y}
          q ${18 * s} ${-10 * s} ${30 * s} 0
          q ${-8 * s} ${-14 * s} ${12 * s} ${-12 * s}
          q ${16 * s} ${2 * s} ${26 * s} ${10 * s}
          q ${-6 * s} ${-2 * s} ${-2 * s} ${6 * s}
          q ${14 * s} ${-2 * s} ${24 * s} ${8 * s}
          l ${-90 * s} 0 z`}
      fill={color}
      opacity="0.95"
    />
  )
}

function Speedster({ car, spinning, boosting }) {
  return (
    <svg viewBox="0 0 210 120" className="car-svg" aria-label={car.name}>
      {boosting && (
        <g className="boost-flame">
          <path d="M 18 84 q -20 -6 -34 2 q 16 4 10 8 q 14 4 24 -4 z" fill="#ff9b1a" />
          <path d="M 18 86 q -14 -2 -22 3 q 10 3 7 5 q 9 2 15 -3 z" fill="#ffe14a" />
        </g>
      )}
      {/* body */}
      <rect x="12" y="58" width="186" height="34" rx="16" fill={car.body} stroke="#0a0a10" strokeWidth="3.5" />
      {/* nose */}
      <path d="M 160 58 q 30 4 38 26 l -38 8 z" fill={car.body} />
      {/* cabin */}
      <path d="M 56 62 q 4 -28 36 -30 l 28 0 q 26 2 32 30 z" fill={car.body} stroke="#0a0a10" strokeWidth="3.5" />
      <path d="M 66 58 q 6 -18 28 -19 l 22 0 q 18 1 24 19 z" fill="#bfeaff" stroke="#0a0a10" strokeWidth="2.5" />
      {/* stripe */}
      <rect x="16" y="66" width="178" height="9" rx="4.5" fill={car.accent} />
      {/* spoiler */}
      <path d="M 10 44 l 26 0 l -4 12 l -18 0 z" fill={car.accent} stroke="#0a0a10" strokeWidth="3" />
      <rect x="20" y="54" width="7" height="10" fill="#0a0a10" />
      {/* headlight */}
      <circle cx="192" cy="68" r="5" fill="#fff8c4" stroke="#0a0a10" strokeWidth="2" />
      <Wheel cx="56" cy="92" r="21" rim={car.rim} spinning={spinning} />
      <Wheel cx="158" cy="92" r="21" rim={car.rim} spinning={spinning} />
    </svg>
  )
}

function Muscle({ car, spinning, boosting }) {
  return (
    <svg viewBox="0 0 210 120" className="car-svg" aria-label={car.name}>
      {boosting && (
        <g className="boost-flame">
          <path d="M 16 80 q -20 -6 -34 2 q 16 4 10 8 q 14 4 24 -4 z" fill="#ff9b1a" />
          <path d="M 16 82 q -14 -2 -22 3 q 10 3 7 5 q 9 2 15 -3 z" fill="#ffe14a" />
        </g>
      )}
      <rect x="10" y="52" width="190" height="40" rx="13" fill={car.body} stroke="#0a0a10" strokeWidth="3.5" />
      {/* cabin set back */}
      <path d="M 44 56 q 6 -26 34 -27 l 22 0 q 24 2 28 27 z" fill={car.body} stroke="#0a0a10" strokeWidth="3.5" />
      <path d="M 54 52 q 6 -16 24 -17 l 18 0 q 16 1 20 17 z" fill="#bfeaff" stroke="#0a0a10" strokeWidth="2.5" />
      {/* hood scoop */}
      <rect x="142" y="42" width="34" height="12" rx="5" fill={car.accent} stroke="#0a0a10" strokeWidth="2.5" />
      {/* side stripes */}
      <rect x="14" y="60" width="182" height="7" rx="3.5" fill={car.accent} />
      <rect x="14" y="72" width="182" height="5" rx="2.5" fill={car.accent} opacity="0.6" />
      <circle cx="194" cy="64" r="5" fill="#fff8c4" stroke="#0a0a10" strokeWidth="2" />
      <Wheel cx="54" cy="92" r="23" rim={car.rim} spinning={spinning} />
      <Wheel cx="156" cy="92" r="23" rim={car.rim} spinning={spinning} />
    </svg>
  )
}

function Monster({ car, spinning, boosting }) {
  return (
    <svg viewBox="0 0 210 170" className="car-svg" aria-label={car.name}>
      {boosting && (
        <g className="boost-flame">
          <path d="M 30 70 q -24 -8 -40 2 q 18 5 12 10 q 16 5 28 -5 z" fill="#ff9b1a" />
          <path d="M 30 73 q -16 -3 -26 3 q 12 4 8 6 q 11 2 18 -4 z" fill="#ffe14a" />
        </g>
      )}
      {/* suspension struts */}
      <rect x="50" y="78" width="9" height="42" rx="4" fill="#3a3a46" stroke="#0a0a10" strokeWidth="2.5" transform="rotate(14 54 78)" />
      <rect x="148" y="78" width="9" height="42" rx="4" fill="#3a3a46" stroke="#0a0a10" strokeWidth="2.5" transform="rotate(-14 152 78)" />
      {/* body perched high */}
      <rect x="30" y="36" width="148" height="46" rx="11" fill={car.body} stroke="#0a0a10" strokeWidth="3.5" />
      {/* cabin */}
      <path d="M 62 38 q 6 -22 32 -23 l 16 0 q 24 1 30 23 z" fill={car.body} stroke="#0a0a10" strokeWidth="3.5" />
      <path d="M 72 36 q 5 -13 22 -14 l 12 0 q 15 1 19 14 z" fill={car.flames ? '#9cffb8' : '#bfeaff'} stroke="#0a0a10" strokeWidth="2.5" />
      {/* decals */}
      {car.flames ? (
        <FlameDecal x={38} y={74} w={120} color={car.accent} />
      ) : (
        <rect x="36" y="56" width="136" height="9" rx="4.5" fill={car.accent} />
      )}
      {/* exhaust pipes */}
      <rect x="36" y="18" width="8" height="22" rx="3" fill="#9aa3b5" stroke="#0a0a10" strokeWidth="2" />
      <rect x="48" y="14" width="8" height="26" rx="3" fill="#9aa3b5" stroke="#0a0a10" strokeWidth="2" />
      <circle cx="172" cy="50" r="5" fill="#fff8c4" stroke="#0a0a10" strokeWidth="2" />
      {/* monster wheels */}
      <Wheel cx="58" cy="124" r="38" rim={car.rim} spinning={spinning} />
      <Wheel cx="150" cy="124" r="38" rim={car.rim} spinning={spinning} />
    </svg>
  )
}

export function CarSVG({ car, spinning = false, boosting = false, flipped = false, className = '' }) {
  const Comp = car.type === 'monster' ? Monster : car.type === 'muscle' ? Muscle : Speedster
  return (
    <div className={`car-wrap ${flipped ? 'flipped' : ''} ${className}`}>
      <Comp car={car} spinning={spinning} boosting={boosting} />
    </div>
  )
}
