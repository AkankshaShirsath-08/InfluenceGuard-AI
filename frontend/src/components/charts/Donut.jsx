



// export default function Donut({
//   segments = [],
//   size = 150,
//   thickness = 11,
//   children,
//   onSegmentClick,
// }) {
//   const r = 50 - thickness / 2
//   const C = 2 * Math.PI * r

//   const total = segments.reduce(
//     (sum, s) => sum + Math.max(0, Number(s.value) || 0),
//     0
//   )

//   let acc = 0

//   return (
//     <div
//       className="donut"
//       style={{ width: size, height: size, position: 'relative' }}
//     >
//       <svg
//         viewBox="0 0 100 100"
//         width="100%"
//         height="100%"
//         style={{ overflow: 'visible' }}
//       >
//         <circle
//           cx="50"
//           cy="50"
//           r={r}
//           fill="none"
//           stroke="rgba(255,255,255,0.07)"
//           strokeWidth={thickness}
//         />

//         {total > 0 &&
//           segments.map((s, i) => {
//             const value = Math.max(0, Number(s.value) || 0)
//             if (value <= 0) return null

//             const len = (value / total) * C
//             const offset = acc
//             acc += len

//             return (
//               <g key={i}>
//                 {/* Visible segment */}
//                 <circle
//                   cx="50"
//                   cy="50"
//                   r={r}
//                   fill="none"
//                   stroke={s.color}
//                   strokeWidth={thickness}
//                   strokeLinecap="round"
//                   strokeDasharray={`${Math.max(len - 2, 0)} ${C}`}
//                   strokeDashoffset={-offset}
//                   transform="rotate(-90 50 50)"
//                   style={{ pointerEvents: 'none' }}
//                 />

//                 {/* Larger clickable area */}
//                 <circle
//                   cx="50"
//                   cy="50"
//                   r={r}
//                   fill="none"
//                   stroke="transparent"
//                   strokeWidth={Math.max(thickness + 12, 22)}
//                   strokeDasharray={`${len} ${C}`}
//                   strokeDashoffset={-offset}
//                   transform="rotate(-90 50 50)"
//                   style={{
//                     cursor: 'pointer',
//                     pointerEvents: 'stroke',
//                   }}
//                   onClick={() => onSegmentClick?.(s)}
//                 />
//               </g>
//             )
//           })}
//       </svg>

//       <div className="donut-center">{children}</div>
//     </div>
//   )
// }







import { useState } from 'react'

export default function Donut({
  segments = [],
  size = 150,
  thickness = 11,
  children,
  onSegmentClick,
}) {
  const [hoveredIndex, setHoveredIndex] = useState(null)

  const r = 50 - thickness / 2
  const C = 2 * Math.PI * r

  const total = segments.reduce(
    (sum, s) => sum + Math.max(0, Number(s.value) || 0),
    0
  )

  let acc = 0

  return (
    <div
      className="donut"
      style={{ width: size, height: size, position: 'relative' }}
    >
      <svg
        viewBox="0 0 100 100"
        width="100%"
        height="100%"
        style={{ overflow: 'visible' }}
      >
        {/* Background Track */}
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.07)"
          strokeWidth={thickness}
        />

        {total > 0 &&
          segments.map((s, i) => {
            const value = Math.max(0, Number(s.value) || 0)
            if (value <= 0) return null

            const len = (value / total) * C
            const offset = acc
            acc += len

            const isHovered = hoveredIndex === i

            return (
              <g 
                key={i}
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
                onClick={() => onSegmentClick?.(s)}
                style={{ cursor: 'pointer' }}
              >
                {/* Visible segment */}
                <circle
                  cx="50"
                  cy="50"
                  r={r}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={isHovered ? thickness + 3 : thickness}
                  strokeLinecap="round"
                  strokeDasharray={`${Math.max(len - 2, 0)} ${C}`}
                  strokeDashoffset={-offset}
                  transform="rotate(-90 50 50)"
                  style={{
                    transition: 'all 0.2s ease',
                    filter: isHovered 
                      ? `drop-shadow(0px 0px 10px ${s.color}) brightness(1.2)` 
                      : 'none',
                    opacity: hoveredIndex !== null && !isHovered ? 0.3 : 1,
                  }}
                />
              </g>
            )
          })}
      </svg>

      {/* Center Content */}
      <div 
        className="donut-center"
        style={{
          transition: 'all 0.3s ease',
          transform: hoveredIndex !== null ? 'scale(1.05)' : 'scale(1)',
          pointerEvents: 'none' // Center text click/hover ko block na kare
        }}
      >
        {children}
      </div>
    </div>
  )
}