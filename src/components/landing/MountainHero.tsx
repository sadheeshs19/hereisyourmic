// Hero illustration: layered snowy mountains with a glowing studio mic planted
// in the snow in front of the main peak. Pure SVG so it stays crisp at any
// width; the glow, sound rings and sparkles are animated in globals.css.

const SPARKLES = [
  { x: 610, y: 230, r: 2.5, d: '0s' },
  { x: 842, y: 205, r: 2, d: '0.8s' },
  { x: 575, y: 330, r: 1.8, d: '1.6s' },
  { x: 880, y: 320, r: 2.4, d: '0.4s' },
  { x: 660, y: 170, r: 1.6, d: '2.1s' },
  { x: 795, y: 150, r: 2, d: '1.2s' },
]

export default function MountainHero() {
  return (
    <div className="mountain-hero" aria-hidden>
      <svg viewBox="0 0 1440 600" preserveAspectRatio="xMidYMax slice" width="100%" height="100%">
        <defs>
          <linearGradient id="mh-far" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#d3e1f4" />
            <stop offset="1" stopColor="#eef4fc" />
          </linearGradient>
          <linearGradient id="mh-mid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#adc4e6" />
            <stop offset="0.75" stopColor="#e6eef9" />
          </linearGradient>
          <linearGradient id="mh-main" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#a9c2e6" />
            <stop offset="0.65" stopColor="#d6e3f5" />
            <stop offset="1" stopColor="#eef4fc" />
          </linearGradient>
          <linearGradient id="mh-shade" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#7f9fd0" stopOpacity="0.7" />
            <stop offset="1" stopColor="#c6d8f0" stopOpacity="0.1" />
          </linearGradient>
          <linearGradient id="mh-snow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#f3f7fc" />
          </linearGradient>
          <radialGradient id="mh-glow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#fde68a" stopOpacity="0.95" />
            <stop offset="0.35" stopColor="#fbbf24" stopOpacity="0.45" />
            <stop offset="1" stopColor="#fbbf24" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="mh-ground-glow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#fcd34d" stopOpacity="0.55" />
            <stop offset="1" stopColor="#fcd34d" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="mh-grille" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#b45309" />
            <stop offset="0.35" stopColor="#fde68a" />
            <stop offset="0.6" stopColor="#fbbf24" />
            <stop offset="1" stopColor="#92400e" />
          </linearGradient>
          <linearGradient id="mh-body" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#1e293b" />
            <stop offset="0.4" stopColor="#64748b" />
            <stop offset="0.6" stopColor="#334155" />
            <stop offset="1" stopColor="#0f172a" />
          </linearGradient>
          <linearGradient id="mh-band" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#94a3b8" />
            <stop offset="0.45" stopColor="#f8fafc" />
            <stop offset="1" stopColor="#64748b" />
          </linearGradient>
          <clipPath id="mh-head-clip">
            <ellipse cx="720" cy="268" rx="46" ry="62" />
          </clipPath>
          <filter id="mh-soft" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>

        {/* Far range */}
        <path fill="url(#mh-far)" d="M0 330 L110 262 L190 298 L320 196 L430 282 L540 222 L640 290 L760 214 L880 286 L1000 206 L1110 276 L1230 214 L1340 270 L1440 236 V600 H0 Z" />
        <path fill="#ffffff" opacity="0.85" d="M320 196 L292 218 L306 222 L322 212 L336 226 L350 214 Z M1000 206 L974 226 L990 230 L1004 220 L1018 232 L1030 222 Z M1230 214 L1206 232 L1220 236 L1234 226 L1248 236 L1256 228 Z" />

        {/* Mid range, flanking the main peak */}
        <path fill="url(#mh-mid)" d="M0 420 L150 300 L240 352 L370 238 L470 330 L540 300 L600 360 L840 360 L900 300 L980 340 L1080 228 L1190 330 L1290 268 L1440 372 V600 H0 Z" />
        <path fill="#ffffff" d="M150 300 L118 326 L136 332 L150 318 L164 334 L180 322 L190 330 Z M370 238 L326 276 L348 282 L366 264 L382 286 L400 268 L418 278 Z M1080 228 L1036 266 L1058 272 L1076 254 L1094 276 L1112 258 L1128 268 Z M1290 268 L1258 294 L1276 300 L1292 284 L1306 300 L1320 288 L1330 294 Z" />

        {/* Main peak behind the mic */}
        <path fill="url(#mh-main)" d="M280 600 L470 352 L560 250 L640 150 L720 40 L792 132 L880 240 L990 362 L1180 600 Z" />
        <path fill="url(#mh-shade)" d="M720 40 L792 132 L880 240 L990 362 L1180 600 L820 600 L770 380 L742 190 Z" />
        <path fill="#ffffff" d="M720 40 L640 150 L596 204 L622 212 L646 190 L662 226 L688 196 L708 234 L728 200 L750 230 L772 198 L800 220 L826 196 L856 216 L880 240 L792 132 Z" />
        <path fill="#d3e2f5" d="M720 40 L792 132 L880 240 L856 216 L826 196 L800 220 L772 198 L750 230 L740 140 Z" />
        <g stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" fill="none">
          <path d="M622 212 L574 280 L548 330" />
          <path d="M662 226 L630 290 L618 330" />
          <path d="M800 220 L828 290 L846 350" />
          <path d="M856 216 L900 290" />
        </g>

        {/* Glow behind the mic */}
        <circle className="mh-glow" cx="720" cy="272" r="150" fill="url(#mh-glow)" />
        <ellipse cx="720" cy="505" rx="210" ry="34" fill="url(#mh-ground-glow)" />

        {/* Sound rings */}
        <g fill="none" stroke="#fbbf24" strokeWidth="2">
          <circle className="mh-ring" cx="720" cy="268" r="80" />
          <circle className="mh-ring mh-ring-2" cx="720" cy="268" r="80" />
          <circle className="mh-ring mh-ring-3" cx="720" cy="268" r="80" />
        </g>

        {/* Foreground snow drifts */}
        <path fill="#e3edf9" d="M0 520 C200 470 420 486 600 494 C760 500 900 470 1080 478 C1240 486 1360 470 1440 480 V600 H0 Z" />
        <path fill="url(#mh-snow)" d="M0 548 C220 510 470 520 720 508 C980 496 1200 520 1440 530 V600 H0 Z" />

        {/* The mic: stand planted in the snow */}
        <g>
          <ellipse cx="720" cy="512" rx="62" ry="10" fill="#94a3b8" opacity="0.35" />
          <path d="M680 510 Q720 496 760 510 L756 516 Q720 505 684 516 Z" fill="#334155" />
          <rect x="716" y="382" width="8" height="126" rx="4" fill="url(#mh-body)" />
          {/* Yoke */}
          <path d="M688 300 Q688 368 720 372 Q752 368 752 300" fill="none" stroke="#475569" strokeWidth="6" strokeLinecap="round" />
          <circle cx="688" cy="300" r="6" fill="#64748b" />
          <circle cx="752" cy="300" r="6" fill="#64748b" />
          {/* Body */}
          <path d="M698 322 L742 322 L736 372 Q720 380 704 372 Z" fill="url(#mh-body)" />
          <rect x="694" y="314" width="52" height="12" rx="4" fill="url(#mh-band)" />
          {/* Head */}
          <ellipse cx="720" cy="268" rx="50" ry="66" fill="#fbbf24" opacity="0.55" filter="url(#mh-soft)" />
          <ellipse cx="720" cy="268" rx="46" ry="62" fill="url(#mh-grille)" />
          <g clipPath="url(#mh-head-clip)" stroke="#92400e" strokeOpacity="0.45" strokeWidth="1.5">
            {Array.from({ length: 15 }, (_, i) => (
              <line key={`h${i}`} x1="660" x2="780" y1={210 + i * 8} y2={210 + i * 8} />
            ))}
            {Array.from({ length: 11 }, (_, i) => (
              <line key={`v${i}`} y1="200" y2="340" x1={680 + i * 8} x2={680 + i * 8} />
            ))}
          </g>
          <ellipse cx="704" cy="238" rx="12" ry="22" fill="#fffbeb" opacity="0.65" />
          <rect x="672" y="264" width="96" height="8" rx="3" fill="url(#mh-band)" opacity="0.9" />
        </g>

        {/* Sparkles */}
        {SPARKLES.map((s, i) => (
          <circle key={i} className="mh-sparkle" cx={s.x} cy={s.y} r={s.r} fill="#fef3c7" style={{ animationDelay: s.d }} />
        ))}
      </svg>
    </div>
  )
}
