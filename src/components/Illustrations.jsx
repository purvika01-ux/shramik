// Simple inline SVG pictures (no image files to download – fast on slow mobile data)

/** App logo: a worker with a yellow hard hat */
export function WorkerLogo({ className = 'size-14' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path d="M8 63c0-13 11-20 24-20s24 7 24 20z" fill="#15803d" />
      <path d="M25 43.5 32 53l7-9.5" fill="#fff" />
      <path d="M28.5 45h7l-3.5 5z" fill="#16a34a" />
      <circle cx="32" cy="29" r="11.5" fill="#16a34a" />
      <rect x="23.5" y="31" width="17" height="7.5" rx="3.75" fill="#fff" />
      <path d="M17.5 25c0-11 6.5-15.5 14.5-15.5S46.5 14 46.5 25z" fill="#facc15" />
      <rect x="14.5" y="23" width="35" height="5" rx="2.5" fill="#eab308" />
      <rect x="29.5" y="9.5" width="5" height="12" rx="2" fill="#fde047" />
    </svg>
  )
}

/** Light green city + crane line drawing for the bottom of auth pages */
export function Skyline({ className = '' }) {
  const buildings = [
    [0, 58, 22], [24, 40, 18], [44, 66, 26], [72, 30, 16], [90, 50, 20], [112, 22, 24], [138, 46, 18], [158, 60, 22],
    [182, 34, 20], [204, 52, 16], [222, 26, 22], [246, 44, 18], [266, 62, 26], [294, 38, 20], [316, 54, 18],
    [336, 30, 22], [360, 48, 18], [380, 64, 20],
  ]
  return (
    <svg viewBox="0 0 400 100" preserveAspectRatio="xMidYMax slice" className={`w-full ${className}`} aria-hidden="true">
      {buildings.map(([x, h, w], i) => (
        <rect key={i} x={x} y={100 - h} width={w} height={h} rx="1.5" fill={i % 2 ? '#dcfce7' : '#bbf7d0'} />
      ))}
      {/* crane */}
      <g stroke="#86efac" strokeWidth="2" fill="none">
        <path d="M300 100V14M308 100V14M300 30l8-8M300 46l8-8M300 62l8-8M300 78l8-8M300 94l8-8" />
        <path d="M250 14h100M262 14l42-10 40 10" />
        <path d="M262 14v26" />
      </g>
      <rect x="0" y="96" width="400" height="4" fill="#bbf7d0" />
    </svg>
  )
}
