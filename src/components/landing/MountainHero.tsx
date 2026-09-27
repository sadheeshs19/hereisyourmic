// Hero illustration: layered snowy mountains with a glowing platinum wireless mic
// floating over the snow in front of the main peak, bobbing like a game
// pickup. Pure SVG so it stays crisp at any width; the bob, glow, sound rings
// and sparkles are animated in globals.css.

// Platinum head with an icy glow, to sit in the snowy palette. Swap these to
// recolor the mic.
const MIC = {
  grille: ['#64748b', '#f8fafc', '#cbd5e1', '#475569'],
  mesh: '#334155',
  highlight: '#ffffff',
  shade: '#0f172a',
  glowCore: '#e0f2fe',
  glow: '#7dd3fc',
  groundGlow: '#bae6fd',
  sparkle: '#f0f9ff',
}

const SPARKLES = [
  { x: 600, y: 200, r: 2.5, d: '0s' },
  { x: 846, y: 170, r: 2, d: '0.8s' },
  { x: 586, y: 330, r: 1.8, d: '1.6s' },
  { x: 870, y: 300, r: 2.4, d: '0.4s' },
  { x: 650, y: 120, r: 1.6, d: '2.1s' },
  { x: 800, y: 110, r: 2, d: '1.2s' },
  { x: 630, y: 420, r: 1.8, d: '2.6s' },
  { x: 820, y: 430, r: 2.2, d: '1.9s' },
]

export default function MountainHero() {
  return (
    <div className="mountain-hero" aria-hidden>
      <svg viewBox="0 0 1440 560" preserveAspectRatio="xMidYMax slice" width="100%" height="100%">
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
            <stop offset="0" stopColor={MIC.glowCore} stopOpacity="0.95" />
            <stop offset="0.35" stopColor={MIC.glow} stopOpacity="0.45" />
            <stop offset="1" stopColor={MIC.glow} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="mh-ground-glow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor={MIC.groundGlow} stopOpacity="0.6" />
            <stop offset="1" stopColor={MIC.groundGlow} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="mh-grille" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={MIC.grille[0]} />
            <stop offset="0.35" stopColor={MIC.grille[1]} />
            <stop offset="0.6" stopColor={MIC.grille[2]} />
            <stop offset="1" stopColor={MIC.grille[3]} />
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
            <circle cx="720" cy="226" r="52" />
          </clipPath>
          <radialGradient id="mh-sheen" cx="0.32" cy="0.28" r="0.75">
            <stop offset="0" stopColor={MIC.highlight} stopOpacity="0.9" />
            <stop offset="0.25" stopColor={MIC.highlight} stopOpacity="0.25" />
            <stop offset="0.7" stopColor={MIC.shade} stopOpacity="0" />
            <stop offset="1" stopColor={MIC.shade} stopOpacity="0.35" />
          </radialGradient>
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

        {/* Foreground snow drifts */}
        <path fill="#e3edf9" d="M0 520 C200 470 420 486 600 494 C760 500 900 470 1080 478 C1240 486 1360 470 1440 480 V600 H0 Z" />
        <path fill="url(#mh-snow)" d="M0 548 C220 510 470 520 720 508 C980 496 1200 520 1440 530 V600 H0 Z" />

        {/* Warm light pooled on the snow, and the mic's shadow — both breathe with the bob */}
        <ellipse cx="720" cy="522" rx="220" ry="30" fill="url(#mh-ground-glow)" />
        <ellipse className="mh-shadow" cx="720" cy="530" rx="64" ry="9" fill="#475569" />

        {/* The floating wireless mic */}
        <g className="mh-bob">
          <circle className="mh-glow" cx="720" cy="236" r="160" fill="url(#mh-glow)" />
          <g fill="none" stroke={MIC.glow} strokeWidth="2">
            <circle className="mh-ring" cx="720" cy="236" r="70" />
            <circle className="mh-ring mh-ring-2" cx="720" cy="236" r="70" />
            <circle className="mh-ring mh-ring-3" cx="720" cy="236" r="70" />
          </g>

          {/* Body */}
          <path d="M682 292 L758 292 L743 468 Q720 486 697 468 Z" fill="url(#mh-body)" />
          <path d="M700 300 L712 300 L706 462 L700 458 Z" fill="#ffffff" opacity="0.12" />
          <rect x="705" y="340" width="30" height="18" rx="4" fill="#0b1220" />
          <rect x="708" y="343" width="24" height="12" rx="2" fill="#38bdf8" opacity="0.85" />
          <circle className="mh-led" cx="720" cy="322" r="3.5" fill="#34d399" />
          <g stroke="#0f172a" strokeWidth="2" opacity="0.6">
            <line x1="701" y1="416" x2="739" y2="416" />
            <line x1="702" y1="426" x2="738" y2="426" />
            <line x1="703" y1="436" x2="737" y2="436" />
          </g>
          {/* Stub antenna */}
          <rect x="712" y="472" width="16" height="24" rx="6" fill="#0f172a" />
          <rect x="715" y="490" width="10" height="6" rx="3" fill={MIC.glow} />

          {/* Collar */}
          <path d="M672 272 L768 272 L760 296 L680 296 Z" fill="url(#mh-band)" />
          <rect x="672" y="270" width="96" height="6" rx="3" fill="#e2e8f0" />

          {/* Ball grille head */}
          <circle cx="720" cy="226" r="56" fill={MIC.glow} opacity="0.55" filter="url(#mh-soft)" />
          <circle cx="720" cy="226" r="52" fill="url(#mh-grille)" />
          <g clipPath="url(#mh-head-clip)" stroke={MIC.mesh} strokeOpacity="0.4" strokeWidth="1.4">
            {Array.from({ length: 14 }, (_, i) => (
              <line key={`h${i}`} x1="660" x2="780" y1={176 + i * 8} y2={176 + i * 8} />
            ))}
            {Array.from({ length: 14 }, (_, i) => (
              <line key={`v${i}`} y1="170" y2="290" x1={668 + i * 8} x2={668 + i * 8} />
            ))}
          </g>
          <circle cx="720" cy="226" r="52" fill="url(#mh-sheen)" />
        </g>

        {/* Sparkles */}
        {SPARKLES.map((s, i) => (
          <circle key={i} className="mh-sparkle" cx={s.x} cy={s.y} r={s.r} fill={MIC.sparkle} style={{ animationDelay: s.d }} />
        ))}
      </svg>
    </div>
  )
}
