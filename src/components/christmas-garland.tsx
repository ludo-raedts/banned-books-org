'use client'

import { useEffect, useState } from 'react'

/**
 * Subtle seasonal garland: a thin pine swag with a few red berries hanging
 * under the site header, 25 Nov – 26 Dec (same window as the homepage
 * Christmas callout). Decoration only: aria-hidden, no pointer events, no
 * layout shift (it overlays the first pixels of the page).
 *
 * Date check runs in an effect, not on the server, so the statically
 * rendered layout never freezes the decision at build time.
 */
export default function ChristmasGarland() {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const d = new Date()
    const md = (d.getUTCMonth() + 1) * 100 + d.getUTCDate()
    setOn(md >= 1125 && md <= 1226)
  }, [])
  if (!on) return null
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none absolute left-0 right-0 top-full h-[18px] w-full print:hidden"
    >
      <defs>
        <pattern id="xmas-swag" width="80" height="18" patternUnits="userSpaceOnUse">
          <path d="M0 1 Q40 15 80 1" fill="none" stroke="#1f5a3a" strokeWidth="1.6" />
          <g stroke="#2f7a4f" strokeWidth="1.3" strokeLinecap="round">
            <path d="M12 4.6 L8.5 9.2 M12 4.6 L15.5 9.2" />
            <path d="M26 7.2 L22.5 11.8 M26 7.2 L29.5 11.8" />
            <path d="M40 8 L36.5 12.6 M40 8 L43.5 12.6" />
            <path d="M54 7.2 L50.5 11.8 M54 7.2 L57.5 11.8" />
            <path d="M68 4.6 L64.5 9.2 M68 4.6 L71.5 9.2" />
          </g>
          <g fill="#b3202a">
            <circle cx="19" cy="10" r="1.7" />
            <circle cx="33" cy="12.4" r="1.7" />
            <circle cx="47" cy="12.4" r="1.7" />
            <circle cx="61" cy="10" r="1.7" />
            <circle cx="0" cy="2.4" r="2" />
            <circle cx="80" cy="2.4" r="2" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="18" fill="url(#xmas-swag)" opacity="0.9" />
    </svg>
  )
}
