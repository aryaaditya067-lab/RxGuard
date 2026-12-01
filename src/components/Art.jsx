import React from 'react'

// Shield + capsule logo (matches the mockups)
export function Logo({ size = 44 }) {
  return (
    <svg width={size} height={size * 1.1} viewBox="0 0 100 110" aria-hidden="true">
      <defs>
        <linearGradient id="lg-sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fdba74" /><stop offset="1" stopColor="#ea580c" /></linearGradient>
        <linearGradient id="lg-in" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#14695e" /><stop offset="1" stopColor="#0b3f39" /></linearGradient>
      </defs>
      <path d="M50 4 L92 18 V52 C92 78 74 96 50 106 C26 96 8 78 8 52 V18 Z" fill="url(#lg-sh)" />
      <path d="M50 14 L83 25 V52 C83 73 69 88 50 96 C31 88 17 73 17 52 V25 Z" fill="url(#lg-in)" />
      <g transform="rotate(-40 50 55)">
        <rect x="26" y="44" width="48" height="22" rx="11" fill="#fff" />
        <path d="M50 44 H63 a11 11 0 0 1 0 22 H50 Z" fill="#f97316" />
        <rect x="30" y="47" width="14" height="4" rx="2" fill="#fff" opacity=".9" />
      </g>
    </svg>
  )
}

// Stylised Bengaluru civic building (domed, colonnade) for the warm footer art
export function Palace({ className = '', opacity = 1 }) {
  const cols = Array.from({ length: 14 }, (_, i) => i)
  return (
    <svg viewBox="0 0 420 200" className={className} style={{ opacity }} aria-hidden="true">
      <defs>
        <linearGradient id="pal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fed7aa" /><stop offset="1" stopColor="#f97316" /></linearGradient>
        <linearGradient id="palsh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fb923c" /><stop offset="1" stopColor="#c2410c" /></linearGradient>
      </defs>
      <g fill="url(#pal)">
        <rect x="40" y="120" width="340" height="60" rx="2" />
        <rect x="150" y="92" width="120" height="30" />
        <rect x="185" y="68" width="50" height="26" />
        <path d="M180 70 Q210 18 240 70 Z" />
        <rect x="207" y="10" width="6" height="22" />
        <circle cx="210" cy="10" r="4" />
        <path d="M56 120 Q74 96 92 120 Z" /><path d="M328 120 Q346 96 364 120 Z" />
        <path d="M120 120 Q133 102 146 120 Z" /><path d="M274 120 Q287 102 300 120 Z" />
        <rect x="20" y="176" width="380" height="10" rx="2" />
      </g>
      <g fill="url(#palsh)" opacity=".55">
        {cols.map(i => <rect key={i} x={58 + i * 22.5} y={132} width="6" height="40" rx="2" />)}
        <rect x="160" y="100" width="100" height="6" />
      </g>
    </svg>
  )
}

export function Background({ dark = false }) {
  return (
    <div className="app-bg" aria-hidden="true">
      <div className="blob" style={{ width: 520, height: 520, right: -120, top: -160, background: '#ffcfa1' }} />
      <div className="blob" style={{ width: 420, height: 420, left: '30%', bottom: -200, background: '#ffd8b0' }} />
      <div className="blob" style={{ width: 300, height: 300, left: '55%', top: '30%', background: '#c9efe6', opacity: .35 }} />
      <svg viewBox="0 0 1440 220" preserveAspectRatio="none" style={{ height: 180 }}>
        <path d="M0 140 C 300 60, 520 220, 860 130 S 1300 60, 1440 120 V220 H0Z" fill="#fdba74" opacity=".45" />
        <path d="M0 180 C 260 120, 600 230, 980 160 S 1320 130, 1440 170 V220 H0Z" fill="#f97316" opacity=".55" />
      </svg>
      <svg viewBox="0 0 1440 160" preserveAspectRatio="none" style={{ top: 0, bottom: 'auto', height: 140, transform: 'scaleY(-1)', opacity: .5 }}>
        <path d="M600 160 C 900 40, 1200 140, 1440 60 V160Z" fill="#fed7aa" />
      </svg>
    </div>
  )
}

export function Pill({ color = '#f97316', size = 34, white = true }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <g transform="rotate(-40 20 20)">
        <rect x="5" y="13" width="30" height="14" rx="7" fill={white ? '#fff' : color} stroke="rgba(0,0,0,.08)" />
        <path d="M20 13 H28 a7 7 0 0 1 0 14 H20 Z" fill={color} />
        <rect x="8" y="15.5" width="9" height="3" rx="1.5" fill="#fff" opacity=".8" />
      </g>
    </svg>
  )
}

// Little medicine pack thumbnail for bill rows
export function Pack({ med }) {
  return (
    <div className="relative h-12 w-[74px] shrink-0 rounded-lg overflow-hidden border border-black/5 shadow-sm" style={{ background: 'linear-gradient(135deg,#fff 0%,#f5f5f4 100%)' }}>
      <div className="absolute left-0 top-0 bottom-0 w-2" style={{ background: med.color }} />
      <div className="absolute right-0 bottom-0 h-5 w-10 rounded-tl-xl" style={{ background: med.color, opacity: .9 }} />
      <div className="absolute left-3.5 top-1.5 text-[10px] font-extrabold leading-tight text-stone-800 truncate w-[56px]">{med.brand}</div>
      <div className="absolute left-3.5 top-[22px] text-[7px] text-stone-500 w-[40px] truncate">{med.name}</div>
    </div>
  )
}
