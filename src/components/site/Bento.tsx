import { Bar, BarChart, XAxis, YAxis } from 'recharts'
import { Check, MoreHorizontal, Quote, Lightbulb, Ruler, MessageCircleQuestion } from 'lucide-react'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { sample as r, useReveal } from '@/lib/site'
import { Opener } from './Opener'
import { Marked } from './Marked'

/* Three unequal cards, each a working slice of the product, all from the Quillmoth run.
   Sources: Tailark "veil" features (card + caption layout), shadcn charts (bar chart with tooltip). */
const data = r.dims.map((d: any) => ({ rule: d.name, earned: d.points, lost: Math.round((d.weight - d.points) * 10) / 10 }))
const config = { earned: { label: 'Points earned', color: 'var(--text)' }, lost: { label: 'Points lost', color: 'var(--line)' } } satisfies ChartConfig
const post = r.posts[0]
const icons = [Lightbulb, Quote, Ruler, MessageCircleQuestion]
const steps = r.rewrite.steps.map((s: any, i: number) => ({
  name: s.label.replace(/^\d+\.\s*/, ''),
  icon: icons[i],
  tag: s.yours ? 'Your words' : i === 1 ? 'Left blank' : 'Drafted',
  good: !!s.yours,
  text: s.yours || (i === 0 ? r.rewrite.draft.split('\n\n')[0] : i === 3 ? r.rewrite.draft.split('\n\n').pop() : 'Only you can write this one.'),
}))

function Caption({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-auto pt-8">
      <h3 className="text-lg font-medium">{title}</h3>
      <p className="text-fg-muted mt-1 max-w-[40ch] text-[0.9375rem]">{children}</p>
    </div>
  )
}
const card = 'bg-surface relative flex flex-col overflow-hidden rounded-[var(--radius-card)] p-6 md:p-8'
const pane = 'bg-bg border-line relative rounded-[12px] border'

export function Bento() {
  const a = useReveal<HTMLDivElement>()
  const c = useReveal<HTMLDivElement>()
  const b = useReveal<HTMLDivElement>()
  return (
    <section id="get" aria-labelledby="get-h" className="mx-auto max-w-[80rem] px-5 pt-24 md:px-12 md:pt-40">
      <Opener id="get-h" title={<>What comes back <span className="block">in 20 seconds</span></>}>
        Everything below is from a made-up company called Quillmoth. Yours comes back with your own words and numbers.
      </Opener>
      <div className="mt-10 grid gap-4 md:mt-16 md:grid-cols-12">
        <div ref={a} data-reveal="" className={card + ' md:col-span-7'}>
          <div className={pane + ' flex-1 p-5 md:p-6'}>
            <div className="text-fg-muted flex items-center justify-between text-sm"><span>Post 1 of 3, @quillmoth</span><span className="tnum text-fg font-medium">{Math.round(post.composite)} / 100</span></div>
            <Marked text={post.text.replace(/https?:\/\/\S+/, 'quillmoth.example/changelog')} marks={[]} className="sr-only" />
            <Marked text={post.text} marks={post.marks} className="text-fg-muted mt-4 text-lg leading-[1.8] [overflow-wrap:anywhere] md:text-xl" />
            <ul className="text-fg-muted mt-5 flex flex-wrap gap-x-5 gap-y-1 text-sm">{post.costs.slice(0, 3).map((t: string) => <li key={t}>{t}</li>)}</ul>
          </div>
          <Caption title="Your own posts, read back">The highlighted words are the ones that cost you. Each post gets its own list of reasons.</Caption>
        </div>

        <div className={card + ' md:col-span-5'}>
          <div ref={b} data-reveal="" className={pane + ' p-4'}>
            <div className="flex items-center justify-between text-sm"><span className="font-medium">Points by rule</span><span className="tnum text-fg-muted">{r.total} of 100</span></div>
            <div className="wipe mt-2 h-[17rem]">
              {(
                <ChartContainer config={config} className="aspect-auto h-full w-full">
                  <BarChart accessibilityLayer data={data} layout="vertical" margin={{ left: 0, right: 8, top: 4, bottom: 0 }} barSize={7}>
                    <XAxis type="number" hide domain={[0, 20]} />
                    <YAxis type="category" dataKey="rule" width={168} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: 'var(--text-muted)' }} />
                    <ChartTooltip cursor={{ fill: 'var(--surface)' }} defaultIndex={1} content={<ChartTooltipContent className="rounded-[8px] border-line shadow-none" />} />
                    <Bar dataKey="earned" stackId="p" fill="var(--color-earned)" animationDuration={400} isAnimationActive={false} />
                    <Bar dataKey="lost" stackId="p" fill="var(--color-lost)" animationDuration={400} isAnimationActive={false} />
                  </BarChart>
                </ChartContainer>
              )}
            </div>
          </div>
          <Caption title="Eight rules, shown in full">Every point is traced to a rule, so you can see why and argue with it.</Caption>
        </div>

        <div ref={c} data-reveal="" className={card + ' md:col-span-12'}>
          <div aria-hidden className="dots absolute inset-0" />
          <ol className="relative grid gap-3 md:grid-cols-4 md:gap-0">
            {steps.map((s: any, i: number) => (
              <li key={s.name} className="chip relative md:pr-8" style={{ '--i': i } as React.CSSProperties}>
                {i < steps.length - 1 && <span aria-hidden className="bg-field absolute left-6 top-full hidden h-px w-8 md:left-auto md:right-0 md:top-7 md:block" />}
                <div className={pane + ' h-full p-4'}>
                  <div className="flex items-center gap-2 text-sm font-medium"><s.icon className="size-4" />{s.name}<MoreHorizontal className="text-fg-muted ml-auto size-4" /></div>
                  <p className="text-fg-muted mt-3 text-sm leading-[1.5]">{s.text}</p>
                  <span className={(s.good ? 'bg-good-bg text-good' : 'bg-surface text-fg-muted') + ' mt-4 inline-flex items-center gap-1 rounded-[5px] px-2 py-1 text-xs font-medium'}>{s.good && <Check className="size-3" />}{s.tag}</span>
                </div>
              </li>
            ))}
          </ol>
          <div className="relative mt-auto"><Caption title="One post, yours to fix">You edit it and the marks update as you type. If you get stuck, there is a suggested order: belief first, product as proof, a question to close.</Caption></div>
        </div>
      </div>
    </section>
  )
}
