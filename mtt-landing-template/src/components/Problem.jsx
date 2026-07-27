import Reveal from './Reveal.jsx'

const TRUTHS = [
  '“I have 27 students, 27 different levels, and one planning period.”',
  '“I stayed until 7pm Friday writing next week’s lessons. Again.”',
  '“I love this job. I just need 3 more hours in every day.”',
]

export default function Problem() {
  return (
    <section id="problem" className="relative bg-[#f6f4ef] py-24 sm:py-28 lg:py-36">
      <div className="mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
        <div className="order-2 lg:order-1">
          <Reveal x={-28} y={16}>
            <p className="wide-kern flex items-center gap-3 text-[11px] font-semibold uppercase text-slate-500">
              <span className="h-px w-8 bg-slate-400" />
              Said out loud in every staff room
            </p>
          </Reveal>

          <div className="mt-10 space-y-9 lg:space-y-11">
            {TRUTHS.map((t, i) => (
              <Reveal key={t} y={38} delay={0.08 * i}>
                <blockquote className="group border-l-[3px] border-sky-500 pl-6 transition-all duration-300 hover:border-l-[6px] hover:pl-7 sm:pl-8">
                  <p className="font-display text-[22px] leading-[1.25] text-[#0a0f1e] sm:text-[26px] lg:text-[29px]">
                    {t}
                  </p>
                </blockquote>
              </Reveal>
            ))}
          </div>

          <Reveal y={30} delay={0.28}>
            <p className="mt-12 text-[19px] font-medium text-sky-600 sm:text-[21px]">
              That&apos;s exactly what we built this for.
            </p>
          </Reveal>

          <Reveal y={24} delay={0.34}>
            <div className="mt-12 flex flex-wrap items-center gap-x-10 gap-y-6 border-t border-slate-300/70 pt-8">
              <div>
                <div className="font-display text-[30px] leading-none text-[#0a0f1e]">6.4 hrs</div>
                <p className="mt-1.5 max-w-[22ch] text-[13px] leading-snug text-slate-500">
                  Unpaid prep the average K–5 teacher does each week.
                </p>
              </div>
              <div>
                <div className="font-display text-[30px] leading-none text-[#0a0f1e]">1 of 3</div>
                <p className="mt-1.5 max-w-[22ch] text-[13px] leading-snug text-slate-500">
                  Elementary teachers who plan on Sunday nights.
                </p>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Overlapping photo composition */}
        <div className="relative order-1 lg:order-2">
          <Reveal x={30} y={24} amount={0.2}>
            <div className="relative">
              <div className="absolute -left-4 -top-4 hidden h-full w-full rounded-sm border border-slate-300/80 lg:block" />
              <div className="relative overflow-hidden rounded-sm shadow-[0_40px_80px_-40px_rgba(10,15,30,0.45)]">
                <img
                  data-aiwp-slot="2"
                  src="https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1600&q=80"
                  alt="A classroom bulletin board covered in student work, sharp in the center and softly blurred at the edges"
                  className="h-[420px] w-full object-cover sm:h-[520px] lg:h-[640px]"
                />
                <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_90px_28px_rgba(246,244,239,0.85)]" />
              </div>

              <div className="absolute -bottom-7 left-4 max-w-[260px] rounded-sm border border-slate-200 bg-white p-5 shadow-[0_24px_50px_-24px_rgba(10,15,30,0.35)] sm:-bottom-9 sm:-left-8">
                <p className="text-[13px] leading-snug text-slate-600">
                  Every piece of paper on that wall took a teacher&apos;s evening to make.
                </p>
                <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-sky-600">
                  Room 14 · 2nd Grade
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}