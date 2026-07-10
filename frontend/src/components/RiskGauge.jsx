const LEVELS = {
  Low: { color: '#7fa084', angle: 55, order: 1 },
  Medium: { color: '#d98e2f', angle: 125, order: 2 },
  High: { color: '#c1440e', angle: 180, order: 3 },
}

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 180) * Math.PI) / 180
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
}

function arcPath(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle)
  const end = polarToCartesian(cx, cy, r, startAngle)
  const largeArc = endAngle - startAngle > 180 ? 1 : 0
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y}`
}

export default function RiskGauge({ level }) {
  const cx = 90
  const cy = 90
  const r = 72
  const active = LEVELS[level] || LEVELS.Low
  const needle = polarToCartesian(cx, cy, r - 14, active.angle)

  return (
    <div className="gauge-wrap">
      <svg viewBox="0 0 180 110" width="180" height="110">
        <path d={arcPath(cx, cy, r, 0, 180)} fill="none" stroke="rgba(237,230,214,0.12)" strokeWidth="14" />
        <path d={arcPath(cx, cy, r, 0, 60)} fill="none" stroke="#7fa084" strokeWidth="14" strokeLinecap="round" opacity={level === 'Low' ? 1 : 0.35} />
        <path d={arcPath(cx, cy, r, 60, 120)} fill="none" stroke="#d98e2f" strokeWidth="14" opacity={level === 'Medium' ? 1 : 0.35} />
        <path d={arcPath(cx, cy, r, 120, 180)} fill="none" stroke="#c1440e" strokeWidth="14" strokeLinecap="round" opacity={level === 'High' ? 1 : 0.35} />
        <line x1={cx} y1={cy} x2={needle.x} y2={needle.y} stroke="#ede6d6" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx={cx} cy={cy} r="5" fill="#ede6d6" />
      </svg>
      <p className="gauge-label">Risk level</p>
      <p style={{
        fontFamily: 'var(--font-display)',
        fontSize: '22px',
        fontWeight: 600,
        color: active.color,
        margin: 0,
      }}>
        {level}
      </p>
    </div>
  )
}
