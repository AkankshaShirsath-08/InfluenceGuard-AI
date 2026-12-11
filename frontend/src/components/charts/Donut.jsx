import { useState } from 'react'

// SVG donut chart.
// segments: [{ value, color, label? }]
// Hover a segment -> it grows slightly, the others fade and a tooltip shows
// "label: value (percent%)". Children are drawn in the centre.
export default function Donut({
  segments = [],
  size = 150,
  thickness = 11,
  children,
  onSegmentClick,
}) {
  const [hover, setHover] = useState(null) // { index, x, y }

  const r = 50 - thickness / 2
  const C = 2 * Math.PI * r

  const total = segments.reduce(
    (sum, s) => sum + Math.max(0, Number(s.value) || 0),
    0
  )

  let acc = 0

  const track = (e, index) => {
    const box = e.currentTarget.ownerSVGElement.parentElement.getBoundingClientRect()
    setHover({ index, x: e.clientX - box.left, y: e.clientY - box.top })
  }

  const active = hover !== null ? segments[hover.index] : null
  const activeValue = active ? Math.max(0, Number(active.value) || 0) : 0
  const activePct = total > 0 ? ((activeValue / total) * 100).toFixed(1) : '0'

  return (
    <div
      className="donut"
      style={{ width: size, height: size, position: 'relative' }}
      onMouseLeave={() => setHover(null)}
    >
      <svg
        viewBox="0 0 100 100"
        width="100%"
        height="100%"
        style={{ overflow: 'visible' }}
      >
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="#e0d8fa"
          strokeWidth={thickness}
        />

        {total > 0 &&
          segments.map((s, i) => {
            const value = Math.max(0, Number(s.value) || 0)
            if (value <= 0) return null

            const len = (value / total) * C
            const offset = acc
            acc += len

            const isActive = hover?.index === i
            const dimmed = hover !== null && !isActive

            return (
              <g key={i}>
                {/* Visible segment */}
                <circle
                  cx="50"
                  cy="50"
                  r={r}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={isActive ? thickness + 3 : thickness}
                  strokeLinecap="round"
                  strokeDasharray={`${Math.max(len - 2, 0)} ${C}`}
                  strokeDashoffset={-offset}
                  transform="rotate(-90 50 50)"
                  style={{
                    pointerEvents: 'none',
                    opacity: dimmed ? 0.35 : 1,
                    transition: 'stroke-width .15s ease, opacity .15s ease',
                  }}
                />

                {/* Larger hover / click area */}
                <circle
                  cx="50"
                  cy="50"
                  r={r}
                  fill="none"
                  stroke="transparent"
                  strokeWidth={Math.max(thickness + 12, 22)}
                  strokeDasharray={`${len} ${C}`}
                  strokeDashoffset={-offset}
                  transform="rotate(-90 50 50)"
                  style={{
                    cursor: onSegmentClick ? 'pointer' : 'default',
                    pointerEvents: 'stroke',
                  }}
                  onMouseEnter={(e) => track(e, i)}
                  onMouseMove={(e) => track(e, i)}
                  onClick={() => onSegmentClick?.(s)}
                />
              </g>
            )
          })}
      </svg>

      <div className="donut-center">{children}</div>

      {active && (
        <div
          className="donut-tip"
          style={{ left: hover.x + 12, top: hover.y + 12 }}
        >
          <i style={{ background: active.color }} />
          <span>
            {active.label ? `${active.label}: ` : ''}
            <b>{activeValue}</b> ({activePct}%)
          </span>
        </div>
      )}
    </div>
  )
}