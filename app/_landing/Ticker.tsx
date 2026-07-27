'use client'

const CITIES: [string, string][] = [
  ['🇺🇸', 'Denver'],
  ['🇨🇦', 'Toronto'],
  ['🇦🇺', 'Melbourne'],
  ['🇬🇧', 'London'],
  ['🇿🇦', 'Cape Town'],
  ['🇯🇵', 'Osaka'],
  ['🇧🇷', 'São Paulo'],
  ['🇮🇳', 'Mumbai'],
  ['🇩🇪', 'Leipzig'],
  ['🇰🇪', 'Nairobi'],
  ['🇵🇭', 'Cebu'],
  ['🇸🇪', 'Malmö'],
]

export default function Ticker() {
  const row = [...CITIES, ...CITIES]
  return (
    <div className="relative z-20 border-y border-white/10 bg-[#070b16]/90 backdrop-blur-sm">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-[#070b16] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-[#070b16] to-transparent" />
      <div className="overflow-hidden py-3.5">
        <div className="animate-marquee flex w-[200%] items-center">
          {row.map(([flag, city], i) => (
            <span
              key={`${city}-${i}`}
              className="flex shrink-0 items-center gap-2 whitespace-nowrap px-6 text-[13px] font-medium uppercase tracking-[0.18em] text-slate-400"
            >
              <span aria-hidden="true" className="text-base">{flag}</span>
              {city}
              <span className="ml-6 text-slate-700">·</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
