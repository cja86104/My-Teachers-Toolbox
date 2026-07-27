import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  X,
  FileText,
  Mail,
  Zap,
  Sparkles,
  RotateCcw,
  Copy,
  Check,
  ArrowRight,
  Loader2,
} from 'lucide-react'

const TOOLS = [
  {
    id: 'plan',
    name: 'Lesson Plan',
    icon: FileText,
    placeholder: 'e.g. telling time to the nearest 5 minutes',
    defaultTopic: 'Equivalent fractions with paper strips',
  },
  {
    id: 'email',
    name: 'Parent Email',
    icon: Mail,
    placeholder: 'e.g. Diego read aloud for the first time today',
    defaultTopic: 'Diego read aloud to the class for the first time',
  },
  {
    id: 'activities',
    name: 'Activities',
    icon: Zap,
    placeholder: 'e.g. plant life cycle, multiplication arrays, map skills',
    defaultTopic: 'The water cycle',
  },
]

const GRADES = ['K', '1st', '2nd', '3rd', '4th', '5th']

const DEMO_API = 'https://myteacherstoolbox.com/api/demo/generate'

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export default function DemoModal({ open = false, onClose = () => {} }) {
  const [toolId, setToolId] = useState('plan')
  const [grade, setGrade] = useState('3rd')
  const [topic, setTopic] = useState(TOOLS[0].defaultTopic)
  const [stage, setStage] = useState('form') // form | thinking | typing | done
  const [typed, setTyped] = useState('')
  const [apiOutput, setApiOutput] = useState('')
  const [apiError, setApiError] = useState('')
  const [copied, setCopied] = useState(false)
  const [elapsed, setElapsed] = useState(0)

  const panelRef = useRef(null)
  const inputRef = useRef(null)
  const outputRef = useRef(null)
  const abortRef = useRef(null)

  const tool = TOOLS.find((t) => t.id === toolId) ?? TOOLS[0]

  const reset = useCallback(() => {
    setStage('form')
    setTyped('')
    setCopied(false)
    setElapsed(0)
    setApiOutput('')
    setApiError('')
  }, [])

  // Abort in-flight request when modal closes
  useEffect(() => {
    if (!open && abortRef.current) {
      abortRef.current.abort()
    }
  }, [open])

  // Reset each time the modal opens
  useEffect(() => {
    if (open) {
      reset()
      setToolId('plan')
      setGrade('3rd')
      setTopic(TOOLS[0].defaultTopic)
    }
  }, [open, reset])

  // Keep topic sensible when tool changes
  useEffect(() => {
    setTopic(tool.defaultTopic)
    reset()
  }, [tool, reset])

  // Escape to close + body scroll lock
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 220)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      window.clearTimeout(focusTimer)
    }
  }, [open, onClose])

  // Simple focus containment
  useEffect(() => {
    if (!open) return
    const onTab = (e) => {
      if (e.key !== 'Tab' || !panelRef.current) return
      const nodes = panelRef.current.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )
      const list = Array.from(nodes).filter((n) => !n.hasAttribute('disabled'))
      if (!list.length) return
      const first = list[0]
      const last = list[list.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onTab)
    return () => window.removeEventListener('keydown', onTab)
  }, [open])

  // Typewriter — runs after real API output arrives
  useEffect(() => {
    if (stage !== 'typing') return
    if (prefersReducedMotion()) {
      setTyped(apiOutput)
      setStage('done')
      return
    }
    let i = 0
    setTyped('')
    const id = window.setInterval(() => {
      i += 5
      setTyped(apiOutput.slice(0, i))
      if (outputRef.current) {
        outputRef.current.scrollTop = outputRef.current.scrollHeight
      }
      if (i >= apiOutput.length) {
        window.clearInterval(id)
        setTyped(apiOutput)
        setStage('done')
      }
    }, 14)
    return () => window.clearInterval(id)
  }, [stage, apiOutput])

  // Elapsed timer
  useEffect(() => {
    if (stage !== 'thinking' && stage !== 'typing') return
    const id = window.setInterval(() => setElapsed((e) => e + 0.1), 100)
    return () => window.clearInterval(id)
  }, [stage])

  // Real API call
  const generate = useCallback(async () => {
    if (abortRef.current) abortRef.current.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setCopied(false)
    setElapsed(0)
    setTyped('')
    setApiOutput('')
    setApiError('')
    setStage('thinking')

    try {
      const res = await fetch(DEMO_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: toolId,
          grade,
          topic: topic.trim() || tool.defaultTopic,
        }),
        signal: controller.signal,
      })

      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        setApiError(data.error || 'Something went wrong. Please try again.')
        setStage('form')
        return
      }

      setApiOutput(data.output || '')
      setStage('typing')
    } catch (err) {
      if (err.name === 'AbortError') return
      setApiError('Connection error. Please try again.')
      setStage('form')
    }
  }, [toolId, grade, topic, tool.defaultTopic])

  const copy = async () => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(apiOutput)
      } else if (outputRef.current) {
        const range = document.createRange()
        range.selectNodeContents(outputRef.current)
        const sel = window.getSelection()
        sel?.removeAllRanges()
        sel?.addRange(range)
        document.execCommand('copy')
        sel?.removeAllRanges()
      }
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  if (typeof document === 'undefined') return null

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[90] flex items-end justify-center p-0 sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          role="dialog"
          aria-modal="true"
          aria-label="My Teachers Toolbox interactive demo"
        >
          <div
            className="absolute inset-0 bg-[#04070f]/85 backdrop-blur-md"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.div
            ref={panelRef}
            initial={{ opacity: 0, y: 40, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.99 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex max-h-[94svh] w-full max-w-[980px] flex-col overflow-hidden rounded-t-2xl border border-white/12 bg-[#0a0f1e] shadow-[0_60px_120px_-40px_rgba(0,0,0,0.9)] sm:rounded-2xl"
          >
            {/* Header */}
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-7 sm:py-5">
              <div>
                <p className="wide-kern text-[10px] font-semibold uppercase text-sky-400">
                  Live demo · no signup
                </p>
                <h2 className="font-display mt-1.5 text-[19px] text-white sm:text-[22px]">
                  Make something in under a minute
                </h2>
              </div>
              <button
                onClick={onClose}
                aria-label="Close demo"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/15 text-slate-300 transition-colors hover:border-sky-400/70 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-[300px_1fr] lg:overflow-hidden">
              {/* Controls */}
              <div className="border-b border-white/10 bg-white/[0.02] p-5 sm:p-6 lg:border-b-0 lg:border-r lg:overflow-y-auto">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
                  1 · Choose a tool
                </p>
                <div className="mt-3 space-y-2">
                  {TOOLS.map((t) => {
                    const Icon = t.icon
                    const active = t.id === toolId
                    return (
                      <button
                        key={t.id}
                        onClick={() => setToolId(t.id)}
                        aria-pressed={active}
                        className={`flex w-full items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left text-[13.5px] font-semibold transition-all duration-200 ${
                          active
                            ? 'border-sky-400/50 bg-sky-500/15 text-white'
                            : 'border-white/10 bg-white/[0.02] text-slate-300 hover:border-white/25 hover:text-white'
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${active ? 'text-sky-300' : 'text-slate-500'}`}
                        />
                        {t.name}
                      </button>
                    )
                  })}
                </div>

                <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
                  2 · Grade level
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {GRADES.map((g) => (
                    <button
                      key={g}
                      onClick={() => {
                        setGrade(g)
                        reset()
                      }}
                      aria-pressed={grade === g}
                      className={`rounded-md px-2.5 py-1.5 text-[11.5px] font-semibold transition-all duration-200 ${
                        grade === g
                          ? 'bg-sky-500 text-white shadow-[0_8px_20px_-10px_rgba(14,165,233,1)]'
                          : 'bg-white/5 text-slate-400 ring-1 ring-inset ring-white/10 hover:text-white'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>

                <label
                  htmlFor="demo-topic"
                  className="mt-6 block text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500"
                >
                  3 · What are you teaching?
                </label>
                <textarea
                  id="demo-topic"
                  ref={inputRef}
                  rows={3}
                  value={topic}
                  maxLength={140}
                  onChange={(e) => {
                    setTopic(e.target.value)
                    if (stage !== 'form') reset()
                  }}
                  placeholder={tool.placeholder}
                  className="mt-3 w-full resize-none rounded-lg border border-white/12 bg-white/[0.04] px-3 py-2.5 text-[13px] leading-relaxed text-white placeholder:text-slate-500 focus:border-sky-400/60 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                />
                <p className="mt-1.5 text-right text-[10.5px] text-slate-600">
                  {topic.trim().length}/140
                </p>

                <button
                  onClick={generate}
                  disabled={stage === 'thinking' || stage === 'typing'}
                  className="group mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-[13.5px] font-semibold text-white ring-1 ring-inset ring-white/20 transition-all duration-300 hover:bg-sky-400 hover:shadow-[0_18px_44px_-16px_rgba(14,165,233,0.95)] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {stage === 'thinking' || stage === 'typing' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Working…
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      {stage === 'done' ? 'Generate again' : 'Generate'}
                    </>
                  )}
                </button>

                {apiError && (
                  <p className="mt-3 text-[11.5px] leading-relaxed text-red-400">{apiError}</p>
                )}

                {!apiError && (
                  <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
                    No account needed. This runs the same AI as the real tool.
                  </p>
                )}
              </div>

              {/* Output */}
              <div className="flex min-h-[320px] flex-col bg-[#060a13] lg:min-h-0">
                <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
                  <div className="flex min-w-0 items-center gap-2">
                    <tool.icon className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                    <span className="truncate text-[10.5px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                      {tool.name} · Grade {grade}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="text-[10.5px] font-semibold text-slate-500">
                      {stage === 'form' ? 'Ready' : `${elapsed.toFixed(1)}s`}
                    </span>
                    {stage === 'done' && (
                      <>
                        <button
                          onClick={copy}
                          className="inline-flex items-center gap-1.5 rounded-md border border-white/15 px-2.5 py-1.5 text-[10.5px] font-semibold text-slate-300 transition-colors hover:border-sky-400/70 hover:text-white"
                        >
                          {copied ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-400" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" /> Copy
                            </>
                          )}
                        </button>
                        <button
                          onClick={reset}
                          aria-label="Start over"
                          className="inline-flex items-center gap-1.5 rounded-md border border-white/15 px-2.5 py-1.5 text-[10.5px] font-semibold text-slate-300 transition-colors hover:border-sky-400/70 hover:text-white"
                        >
                          <RotateCcw className="h-3 w-3" /> Reset
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div
                  ref={outputRef}
                  aria-live="polite"
                  className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6"
                >
                  {stage === 'form' && (
                    <div className="flex h-full min-h-[240px] items-center justify-center">
                      <div className="max-w-[34ch] text-center">
                        <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-sky-500/12 text-sky-400 ring-1 ring-inset ring-sky-500/25">
                          <Sparkles className="h-5 w-5" />
                        </span>
                        <p className="mt-5 text-[14px] leading-relaxed text-slate-400">
                          Pick a tool, set your grade, then hit{' '}
                          <span className="font-semibold text-slate-200">Generate</span>. Your
                          result appears here — editable, printable, yours.
                        </p>
                      </div>
                    </div>
                  )}

                  {stage === 'thinking' && (
                    <div className="space-y-3">
                      {[92, 76, 84, 60, 88, 70, 48].map((w, i) => (
                        <motion.div
                          key={i}
                          className="h-3 rounded bg-white/[0.06]"
                          style={{ width: `${w}%` }}
                          animate={{ opacity: [0.35, 0.85, 0.35] }}
                          transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.08 }}
                        />
                      ))}
                    </div>
                  )}

                  {(stage === 'typing' || stage === 'done') && (
                    <div className="rounded-xl bg-white p-4 shadow-[0_30px_60px_-40px_rgba(0,0,0,0.8)] sm:p-6">
                      <pre className="whitespace-pre-wrap break-words font-sans text-[12.5px] leading-relaxed text-slate-800 sm:text-[13px]">
                        {stage === 'typing' ? typed : apiOutput}
                        {stage === 'typing' && (
                          <span className="caret ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] bg-sky-500 align-middle" />
                        )}
                      </pre>
                      {stage === 'done' && (
                        <p className="mt-5 border-t border-slate-200 pt-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-600">
                          Done · everything above is editable
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Footer CTA */}
                <div className="flex shrink-0 flex-col gap-3 border-t border-white/10 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <p className="text-[12px] leading-snug text-slate-500">
                    Start your 14-day free trial and build your first week in under an hour.
                  </p>
                  <a
                    href="#pricing"
                    onClick={onClose}
                    className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/[0.03] px-5 py-2.5 text-[13px] font-semibold text-slate-100 transition-all duration-300 hover:border-sky-400/70 hover:bg-white/[0.07]"
                  >
                    See plans
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  )
}
