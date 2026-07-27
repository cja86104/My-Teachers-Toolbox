interface LogoProps {
  dark?: boolean
  className?: string
}

export default function Logo({ dark = false, className = '' }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className="relative grid h-9 w-9 place-items-center rounded-md bg-sky-500 shadow-[0_6px_20px_-6px_rgba(14,165,233,0.9)]">
        <span className="absolute inset-x-2 top-2 h-[3px] rounded-full bg-white/90" />
        <span className="absolute inset-x-2.5 bottom-2.5 h-[9px] rounded-sm bg-[#0a0f1e]" />
      </span>
      <span className="leading-none">
        <span
          className={`font-display block text-[15px] tracking-[-0.04em] ${
            dark ? 'text-[#0a0f1e]' : 'text-white'
          }`}
        >
          My Teachers Toolbox
        </span>
        <span className="mt-0.5 block text-[10px] font-medium uppercase tracking-[0.2em] text-sky-500">
          K–5
        </span>
      </span>
    </span>
  )
}
