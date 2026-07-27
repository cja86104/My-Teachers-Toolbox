import { useState } from 'react'
import {
  FileText,
  Printer,
  Sparkles,
  Check,
  Mail,
  Send,
  RefreshCw,
  BookOpen,
  ClipboardCheck,
} from 'lucide-react'

function Chrome({ title, icon: Icon, right }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-[#0b1120]/80 px-3.5 py-2.5">
      <div className="flex min-w-0 items-center gap-2">
        <Icon className="h-3.5 w-3.5 shrink-0 text-sky-400" />
        <span className="truncate text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
          {title}
        </span>
      </div>
      {right}
      <div className="flex shrink-0 gap-1.5">
        <span className="h-2 w-2 rounded-full bg-slate-700" />
        <span className="h-2 w-2 rounded-full bg-slate-700" />
        <span className="h-2 w-2 rounded-full bg-sky-500/70" />
      </div>
    </div>
  )
}

export function LessonPlanMock() {
  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0a1020]">
      <Chrome title="Lesson Plan Generator" icon={FileText} />
      <div className="grid grid-cols-1 gap-0 sm:grid-cols-[168px_1fr]">
        <div className="border-b border-white/[0.07] bg-white/[0.02] p-3.5 sm:border-b-0 sm:border-r">
          {[
            ['Grade', '3rd'],
            ['Subject', 'Math'],
            ['Topic', 'Equivalent fractions'],
            ['Length', '45 min'],
            ['Standard', '3.NF.A.3'],
          ].map(([k, v]) => (
            <div key={k} className="mb-3 last:mb-0">
              <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                {k}
              </p>
              <p className="mt-0.5 text-[12px] font-medium text-slate-200">{v}</p>
            </div>
          ))}
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-sky-500/15 px-2 py-1.5 text-[10px] font-semibold text-sky-300 ring-1 ring-inset ring-sky-500/30">
            <Sparkles className="h-3 w-3" /> Generated in 8s
          </div>
        </div>

        <div className="bg-white p-4">
          <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-sky-600">
            Grade 3 · Mathematics
          </p>
          <h4 className="font-display mt-1.5 text-[16px] leading-tight text-[#0a0f1e]">
            Seeing Equivalent Fractions with Paper Strips
          </h4>

          <div className="mt-3.5 space-y-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Objective
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-slate-700">
                Students will fold and label paper strips to prove that 1/2 = 2/4 = 4/8, then explain
                their reasoning to a partner.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Warm-up · 5 min
                </p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-slate-700">
                  Quick-draw: “Show me half of this brownie two different ways.”
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Mini-lesson · 12 min
                </p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-slate-700">
                  Model one fold, one label, one sentence stem on the board.
                </p>
              </div>
            </div>

            <div className="rounded-lg bg-sky-50 p-3 ring-1 ring-inset ring-sky-100">
              <p className="text-[10px] font-bold uppercase tracking-wider text-sky-700">
                Differentiation
              </p>
              <ul className="mt-1.5 space-y-1">
                {[
                  'Below level: pre-folded strips, halves and fourths only',
                  'On level: strips + number line matching',
                  'Above level: find three equivalents for 3/4',
                ].map((line) => (
                  <li key={line} className="flex gap-1.5 text-[11.5px] leading-snug text-slate-700">
                    <Check className="mt-[3px] h-3 w-3 shrink-0 text-sky-600" />
                    {line}
                  </li>
                ))}
              </ul>
            </div>

            <div className="paper-lines h-14 rounded-md border border-slate-200" />
          </div>
        </div>
      </div>
    </div>
  )
}

export function WorksheetMock() {
  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0a1020]">
      <Chrome title="Worksheet Builder" icon={Printer} />
      <div className="bg-[#fdfcf8] p-4">
        <div className="flex items-end justify-between border-b border-slate-300 pb-2">
          <div>
            <p className="text-[11px] font-bold text-[#0a0f1e]">Name ______________</p>
            <p className="mt-1 text-[9px] uppercase tracking-[0.14em] text-slate-500">
              Adding to 20 · Set B
            </p>
          </div>
          <span className="text-[9px] font-semibold text-sky-600">1 of 2</span>
        </div>
        <ol className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5">
          {['8 + 6 =', '13 + 4 =', '7 + 9 =', '11 + 8 =', '5 + 14 =', '9 + 9 ='].map((q, i) => (
            <li key={q} className="flex items-baseline gap-1.5 text-[12px] text-slate-800">
              <span className="text-[10px] font-bold text-slate-400">{i + 1}.</span>
              <span className="font-medium">{q}</span>
              <span className="ml-1 h-4 w-8 border-b border-slate-400" />
            </li>
          ))}
        </ol>
        <div className="mt-3.5 rounded-md border border-dashed border-slate-300 p-2.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Word problem
          </p>
          <p className="mt-1 text-[11.5px] leading-snug text-slate-700">
            Maya read 12 pages Monday and 7 pages Tuesday. How many pages did she read?
          </p>
        </div>
      </div>
    </div>
  )
}

const LEVELS = ['K', '1st', '2nd', '3rd', '4th', '5th']
const TEXTS = {
  K: 'The moon goes around Earth. It looks big at night.',
  '1st': 'The moon moves around the Earth. At night, it looks very big and bright.',
  '2nd': 'The moon travels around Earth. It has no light of its own — it reflects the sun.',
  '3rd': 'The moon orbits Earth about once a month. It produces no light itself; we see sunlight bouncing off its surface.',
  '4th': 'The moon completes one orbit of Earth roughly every 27 days. It emits no light of its own — what we observe is reflected sunlight.',
  '5th': 'The moon revolves around Earth approximately every 27.3 days. Because it generates no light, its brightness comes entirely from reflected solar radiation.',
}

export function ReadingLevelMock() {
  const [level, setLevel] = useState('2nd')
  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0a1020]">
      <Chrome title="Reading Level Adapter" icon={BookOpen} />
      <div className="p-3.5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
          Paste any text. Choose grade level. Done.
        </p>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {LEVELS.map((l) => (
            <button
              key={l}
              onClick={() => setLevel(l)}
              aria-pressed={level === l}
              className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-all duration-200 ${
                level === l
                  ? 'bg-sky-500 text-white shadow-[0_8px_20px_-10px_rgba(14,165,233,1)]'
                  : 'bg-white/5 text-slate-400 ring-1 ring-inset ring-white/10 hover:text-white'
              }`}
            >
              {l}
            </button>
          ))}
        </div>
        <div className="mt-3 rounded-lg bg-white p-3">
          <div className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-wider text-sky-600">
            <RefreshCw className="h-3 w-3" /> {level} grade version
          </div>
          <p className="mt-1.5 min-h-[76px] text-[12px] leading-relaxed text-slate-800">
            {TEXTS[level]}
          </p>
        </div>
      </div>
    </div>
  )
}

export function ParentEmailMock() {
  const [tone, setTone] = useState('Warm')
  const bodies = {
    Warm: "Hi Mr. Alvarez,\n\nI wanted to share something good from today: Diego volunteered to read his paragraph out loud — a first for him this year. He was nervous, and he did it anyway.\n\nOne small ask: we're working on nightly reading for 10 minutes. If you can sign his log on Fridays, that's all we need.\n\nThank you for everything you do at home.",
    Direct:
      "Hi Mr. Alvarez,\n\nQuick update on Diego. He read aloud to the class today for the first time — great step.\n\nNext: 10 minutes of reading each night, log signed on Fridays.\n\nThanks for the support.",
    Concerned:
      "Hi Mr. Alvarez,\n\nI want to keep you in the loop. Diego is doing well socially, but his reading log hasn't come back for two weeks and I'm seeing it in his fluency.\n\nCould we find 10 minutes a night? I'm happy to send books home. Let me know what works.",
  }
  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0a1020]">
      <Chrome
        title="Parent Communication"
        icon={Mail}
        right={
          <div className="hidden gap-1.5 sm:flex">
            {Object.keys(bodies).map((t) => (
              <button
                key={t}
                onClick={() => setTone(t)}
                aria-pressed={tone === t}
                className={`rounded px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                  tone === t
                    ? 'bg-sky-500/20 text-sky-300 ring-1 ring-inset ring-sky-500/40'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        }
      />
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_150px]">
        <div className="bg-white p-4">
          <div className="space-y-2 border-b border-slate-200 pb-3">
            {[
              ['To', 'r.alvarez@email.com'],
              ['Subject', 'A good day for Diego 🎉'],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center gap-3">
                <span className="w-14 shrink-0 text-[9px] font-bold uppercase tracking-wider text-slate-400">
                  {k}
                </span>
                <span className="flex-1 rounded border border-slate-200 bg-slate-50 px-2 py-1 text-[11.5px] text-slate-700">
                  {v}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-3 whitespace-pre-line text-[12px] leading-relaxed text-slate-800">
            {bodies[tone]}
          </p>
          <div className="mt-4 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-sky-600 px-3 py-1.5 text-[11px] font-semibold text-white">
              <Send className="h-3 w-3" /> Send
            </span>
            <span className="text-[10.5px] text-slate-400">Also available in Spanish · 12 more</span>
          </div>
        </div>
        <div className="border-t border-white/[0.07] bg-white/[0.02] p-3.5 sm:border-l sm:border-t-0">
          <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            Editable fields
          </p>
          <ul className="mt-2 space-y-1.5">
            {['Student name', 'Behavior noted', 'Ask of parent', 'Tone', 'Language'].map((f) => (
              <li
                key={f}
                className="rounded-md bg-white/5 px-2 py-1.5 text-[11px] text-slate-300 ring-1 ring-inset ring-white/10"
              >
                {f}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

export function AssessmentMock() {
  const [picked, setPicked] = useState(1)
  const options = ['2/4', '1/3', '3/8', '2/6']
  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0a1020]">
      <Chrome title="Assessment Creator" icon={ClipboardCheck} />
      <div className="bg-white p-4">
        <div className="flex items-center justify-between">
          <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-500">
            Exit ticket · Fractions
          </p>
          <span className="text-[9px] font-semibold text-sky-600">Q2 of 6</span>
        </div>
        <p className="mt-2.5 text-[12.5px] font-semibold text-[#0a0f1e]">
          Which fraction is equivalent to 1/2?
        </p>
        <div className="mt-2.5 space-y-1.5">
          {options.map((o, i) => (
            <button
              key={o}
              onClick={() => setPicked(i)}
              className={`flex w-full items-center gap-2.5 rounded-md border px-2.5 py-1.5 text-left text-[11.5px] transition-colors duration-200 ${
                picked === i
                  ? 'border-sky-500 bg-sky-50 text-sky-900'
                  : 'border-slate-200 text-slate-700 hover:border-slate-300'
              }`}
            >
              <span
                className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border text-[8px] font-bold ${
                  picked === i ? 'border-sky-500 bg-sky-500 text-white' : 'border-slate-300 text-slate-400'
                }`}
              >
                {String.fromCharCode(65 + i)}
              </span>
              {o}
            </button>
          ))}
        </div>
        <div className="mt-3 h-8 overflow-hidden rounded-md bg-slate-100 px-2.5 py-2">
          <p className="text-[10.5px] text-slate-500">3. Draw a model that shows 3/4 shaded…</p>
        </div>
        <p className="mt-2.5 text-[10px] font-semibold text-emerald-600">Answer key included</p>
      </div>
    </div>
  )
}