export default function ContourBackground() {
  // Stylized topographic contour lines — evokes terrain/hotspot mapping,
  // the recurring visual motif for this project (field terrain ~ conflict zones).
  return (
    <svg
      className="contour-bg"
      viewBox="0 0 1080 320"
      preserveAspectRatio="xMidYMid slice"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7fa084" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#7fa084" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path
          key={i}
          d={`M -50 ${60 + i * 34} C 180 ${10 + i * 30}, 340 ${110 + i * 28}, 560 ${50 + i * 32} S 900 ${100 + i * 26}, 1130 ${40 + i * 30}`}
          fill="none"
          stroke="url(#fade)"
          strokeWidth="1"
          opacity={0.6 - i * 0.07}
        />
      ))}
    </svg>
  )
}
