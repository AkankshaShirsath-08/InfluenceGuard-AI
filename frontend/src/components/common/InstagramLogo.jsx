import { useId } from 'react'

// Instagram-style glyph used as the InfluenceGuard AI brand mark.
// mode="color"  -> gradient rounded square with white glyph (default)
// mode="glyph"  -> gradient outlined glyph only (for use on white tiles)
export default function InstagramLogo({ size = 28, mode = 'glyph', className = '' }) {
  const id = useId().replace(/:/g, '')
  const grad = `ig-${id}`

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={grad} x1="4" y1="44" x2="44" y2="4" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#feda75" />
          <stop offset=".25" stopColor="#fa7e1e" />
          <stop offset=".5" stopColor="#d62976" />
          <stop offset=".75" stopColor="#962fbf" />
          <stop offset="1" stopColor="#4f5bd5" />
        </linearGradient>
      </defs>

      {mode === 'color' && <rect x="2" y="2" width="44" height="44" rx="13" fill={`url(#${grad})`} />}

      <rect
        x="8"
        y="8"
        width="32"
        height="32"
        rx="10"
        stroke={mode === 'color' ? '#fff' : `url(#${grad})`}
        strokeWidth="4"
      />
      <circle cx="24" cy="24" r="7.5" stroke={mode === 'color' ? '#fff' : `url(#${grad})`} strokeWidth="4" />
      <circle cx="34" cy="14" r="2.4" fill={mode === 'color' ? '#fff' : `url(#${grad})`} />
    </svg>
  )
}