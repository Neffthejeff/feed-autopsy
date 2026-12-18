import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { score } from '@/lib/score'
import { count } from '@/lib/count'
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table'
import { fixHref, useReveal, type Result } from '@/lib/site'
import { Opener } from './Opener'
import { Marked, clip } from './Marked'
import { ScoreCard, saveCard } from './ScoreCard'

/* The scored result. Sources: shadcn/ui Table (ledger), Badge and Textarea; lucide check and cross. */
function Flags({ goods, costs, max = 6 }: { goods: string[]; costs: string[]; max?: number }) {
  const rows = goods.map((t) => ({ t, ok: true })).concat(costs.map((t) => ({ t, ok: false }))).slice(0, max)
  if (!rows.length) return <p className="text-fg-muted text-[0.9375rem]">Nothing marked down.</p>
  return (
    <ul className="space-y-2 text-[0.9375rem] leading-[1.35]">
      {rows.map((x) => (
        <li key={x.t} className="grid grid-cols-[1.25rem_1fr] gap-2">
          {x.ok ? <Check aria-hidden className="text-good mt-0.5 size-4" /> : <X aria-hidden className="text-fg-muted mt-0.5 size-4" />}
          <span className={x.ok ? 'text-fg' : 'text-fg-muted'}><span className="sr-only">{x.ok ? 'Working: ' : 'Marked down: '}</span>{x.t}</span>
        </li>
      ))}
    </ul>
  )
}

function Shot({ p, r, best, worst }: { p: any; r: Result; best: any; worst: any }) {
  const ref = useReveal<HTMLElement>(0.35)
  const tag = p === best ? 'Your best' : p === worst && !p.playful ? 'Lost the most' : p.playful ? 'Light post' : ''
  return (
    <article ref={ref} data-reveal="" className={(p === best ? 'border-fg' : 'border-line') + ' bg-bg grid overflow-hidden rounded-[var(--radius-card)] border md:grid-cols-12'}>
      <div className="p-6 md:col-span-8 md:p-8">
        <header className="mb-5 flex items-center gap-3">
          <h3 className="font-mono text-sm font-medium">{r.n === 1 ? 'Your post' : 'Post ' + (p.idx + 1)}</h3>
          {tag && <Badge variant="outline" className={(p === best ? 'bg-good-bg text-good border-transparent' : 'border-line text-fg-muted') + ' rounded-[var(--radius-pill)] font-mono font-medium'}>{tag}</Badge>}
        </header>
        <Marked text={clip(p.text)} marks={p.text.length > 420 ? [] : p.marks} className="whitespace-pre-wrap text-xl leading-[1.7] [overflow-wrap:anywhere]" />
      </div>
      <div className="bg-surface p-6 md:col-span-4 md:p-8">
        <p className="tnum mb-5 font-serif text-[3.25rem] font-light leading-[0.9] tracking-[-0.04em]">{Math.round(p.composite)}<span className="text-fg-muted ml-1.5 font-mono text-xs tracking-normal">/ 100</span></p>
        <Flags goods={p.goods} costs={p.costs} />
      </div>
    </article>
  )
}

/* The writer fixes the post first. The marks re-run as they type. A suggested order is offered only if they ask for it. */
function Workbench({ r }: { r: Result }) {
  const start = r.work.text as string
  const before = r.posts[r.work.postNo - 1]
  const [text, setText] = useState(start)
  const [show, setShow] = useState(false)
  const [copied, setCopied] = useState(false)
  useEffect(() => { setText(start); setShow(false) }, [start])
  const now = useMemo(() => { const x = score(text + '\n---\n'); return x.error ? null : x.posts[0] }, [text])
  const was = Math.round(before.composite), is = now ? Math.round(now.composite) : 0
  const copy = () => navigator.clipboard?.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1600) }, () => {})
  const hasIdea = !r.rewrite.none && r.rewrite.postNo === r.work.postNo
  return (
    <section aria-labelledby="work-h" className="bg-surface mx-2 mt-24 rounded-[var(--radius-panel)] py-14 md:mx-3 md:mt-36 md:py-24">
      <div className="mx-auto max-w-[80rem] px-5 md:px-12">
        <Opener id="work-h" title={r.n === 1 ? 'Now fix it yourself' : 'Now fix post ' + r.work.postNo + ' yourself'}>Edit it here. The marks on the right update as you type. Nothing leaves your browser.</Opener>
        <div className="mt-10 grid grid-cols-1 items-start gap-5 md:mt-14 md:grid-cols-12">
          <div className="bg-bg border-line rounded-[var(--radius-card)] border p-4 md:col-span-8 md:p-6">
            <label htmlFor="work-box" className="font-mono text-sm font-medium">Your post</label>
            <Textarea id="work-box" value={text} onChange={(e) => setText(e.target.value)} rows={8} spellCheck className="border-field mt-3 min-h-[14rem] resize-y rounded-[var(--radius-ctl)] p-4 text-lg leading-[1.55] md:text-lg" />
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button type="button" onClick={copy} className="btn btn-solid min-w-[9rem]">{copied ? 'Copied' : 'Copy post'}</button>
              {text !== start && <button type="button" onClick={() => setText(start)} className="btn">Start again</button>}
              <span className={(text.length > 280 ? 'text-danger' : 'text-fg-muted') + ' tnum ml-auto font-mono text-sm'}>{text.length} / 280</span>
            </div>
          </div>
          <div aria-live="polite" className="bg-ink text-on-ink on-dark rounded-[var(--radius-card)] p-6 md:col-span-4 md:p-8">
            <p className="text-on-ink-muted font-mono text-sm">Post score</p>
            <p className="tnum mt-2 font-serif text-[4.5rem] font-light leading-[0.9] tracking-[-0.04em]">{is}<span className="text-on-ink-muted ml-2 font-mono text-xs tracking-normal">was {was}</span></p>
            <ul className="mt-6 space-y-2 text-[0.9375rem] leading-[1.35]">
              {(now ? now.goods : []).map((t: string) => <li key={t} className="grid grid-cols-[1.25rem_1fr] gap-2"><Check aria-hidden className="mt-0.5 size-4" /><span><span className="sr-only">Working: </span>{t}</span></li>)}
              {(now ? now.costs : ['The box is empty']).map((t: string) => <li key={t} className="text-on-ink-muted grid grid-cols-[1.25rem_1fr] gap-2"><X aria-hidden className="mt-0.5 size-4" /><span><span className="sr-only">Still marked: </span>{t}</span></li>)}
            </ul>
          </div>
        </div>
        {hasIdea ? (
          <div className="mt-5">
            {!show ? (
              <div className="border-field flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-card)] border border-dashed p-6">
                <p className="text-fg-muted max-w-[52ch]">Stuck? There is a suggested order for this post, built only from your own sentences. Try your own fix first.</p>
                <button type="button" onClick={() => setShow(true)} className="btn">Show the suggestion</button>
              </div>
            ) : (
              <div className="bg-bg border-line rounded-[var(--radius-card)] border p-6 md:p-8">
                <h3 className="font-mono text-sm font-medium">Suggested order</h3>
                <p className="mt-4 whitespace-pre-wrap text-xl leading-[1.5] [overflow-wrap:anywhere]">{r.rewrite.draft}</p>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                  <p className="text-fg-muted max-w-[52ch] text-sm">{r.rewrite.slot ? 'The first line is blank on purpose. Only you know why this matters, so write it yourself.' : 'Every sentence here is yours. Only the order changed.'}{r.rewrite.asked ? ' The closing question is a suggestion. Cut it if it does not fit.' : ''}</p>
                  <button type="button" onClick={() => setText(r.rewrite.draft)} className="btn">Put it in the box</button>
                </div>
                <details className="mt-8 max-w-3xl">
                  <summary className="link underline">See the 4-step order behind it</summary>
                  <ol className="mt-4 grid gap-6">
                    {r.rewrite.steps.map((st: any) => (
                      <li key={st.label}>
                        <div className="font-medium">{st.label}</div>
                        {st.yours ? (
                          <>
                            {st.lead && <span className="text-fg-muted mt-1 block text-sm">{st.lead}</span>}
                            <p className="mt-1 [overflow-wrap:anywhere]">{st.yours}</p>
                            {!st.lead && <span className="text-fg-muted mt-1 block text-sm">Your words</span>}
                          </>
                        ) : (
                          <>
                            <p className="border-field text-fg-muted mt-2 rounded-[var(--radius-ctl)] border border-dashed px-4 py-3">{st.fill}</p>
                            <span className="text-fg-muted mt-1 block text-sm">Missing from your post. Only you can write this.</span>
                          </>
                        )}
                      </li>
                    ))}
                  </ol>
                  {r.rewrite.tidy.length > 0 && <ul className="text-fg-muted mt-6 list-disc pl-5 text-sm">{r.rewrite.tidy.map((t: string) => <li key={t}>{t}</li>)}</ul>}
                </details>
              </div>
            )}
          </div>
        ) : (
          <p className="text-fg-muted mt-5 max-w-[60ch] text-sm">No suggested order for this one. That only works on announcements, where the fix is a change of order. Here the marks are your guide.</p>
        )}
      </div>
    </section>
  )
}

/* Opt-in free fix. A mailto link only: the visitor's own mail app sends it, the site stores and sends nothing. */
function FreeFix({ r, post }: { r: Result; post: any }) {
  const no = post.idx + 1, pts = Math.round(post.composite)
  return (
    <aside id="freefix" aria-labelledby="freefix-h" className="border-field scroll-mt-6 mt-10 grid gap-6 rounded-[var(--radius-card)] border border-dashed p-6 md:mt-14 md:grid-cols-12 md:items-center md:gap-12 md:p-8">
      <div className="md:col-span-7">
        <h2 id="freefix-h" className="text-[clamp(1.75rem,3vw,2.25rem)]">Want a free fix?</h2>
        <p className="text-fg-muted mt-3 max-w-[48ch]">Neff will remake your weakest post as a short video or carousel, free. Send it to him and he will reply within 2 days.</p>
        <p className="text-fg-muted mt-3 font-mono text-sm">{r.n === 1 ? 'Your post scored ' + pts + '/100.' : 'Post ' + no + ' is your weakest, at ' + pts + '/100.'} The email includes it.</p>
      </div>
      <div className="md:col-span-5">
        <a href={fixHref(r.total, { no, score: pts, text: post.text })} onClick={() => count('free-fix')} className="btn w-full sm:w-auto">Email Neff the fix request</a>
        <p className="text-fg-muted mt-3 max-w-[40ch] text-sm leading-[1.4]">Your posts are never stored on this site. This opens your own email app, so you choose what to send.</p>
      </div>
    </aside>
  )
}

export function Results({ r, focus }: { r: Result; focus: boolean }) {
  const h = useRef<HTMLHeadingElement>(null)
  const top = useRef<HTMLDivElement>(null)
  const [saving, setSaving] = useState('Save the card')
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!focus) return
    top.current?.scrollIntoView()
    h.current?.focus({ preventScroll: true })
  }, [r, focus])

  const sorted = r.posts.slice().sort((a: any, b: any) => a.composite - b.composite)
  const worst = sorted[0]
  let best = sorted[sorted.length - 1]
  if (r.n < 2 || best.composite < 55) best = null
  /* For the free fix: the lowest-scoring post that is not a joke (jokes are never rewritten), else the lowest overall. Same post the "Lost the most" tag marks. */
  const weakest = sorted.find((p: any) => !p.playful) || worst
  const here = /^https?:/.test(location.protocol) && !/^(localhost|127\.|\[::1\])/.test(location.host) ? ' ' + location.origin + location.pathname : ''
  const postHref = 'https://x.com/intent/post?text=' + encodeURIComponent('My Feed Autopsy score: ' + r.total + '/100. "' + r.verdict.card + '"\n\nScore yours, free (by @neffthejeff):' + (here && here + '?from=x'))
  /* Other platforms: Threads takes the words, LinkedIn and Facebook only take the page address. */
  const page = here.trim() || 'https://feed-autopsy.vercel.app/'
  const scoreText = (from: string) => 'My Feed Autopsy score: ' + r.total + '/100. "' + r.verdict.card + '"\n\nScore yours, free: ' + page + '?from=' + from
  const copyScore = () => { count('copy-score'); navigator.clipboard?.writeText(scoreText('copy')).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1600) }, () => {}) }
  const others: [string, string][] = [
    ['Threads', 'https://www.threads.net/intent/post?text=' + encodeURIComponent(scoreText('threads'))],
    ['LinkedIn', 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(page + '?from=linkedin')],
    ['Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(page + '?from=facebook')],
  ]
  const wrap = 'mx-auto max-w-[80rem] px-5 md:px-12'

  return (
    <div ref={top} className="rise scroll-mt-4">
      <section aria-labelledby="score-h" className="bg-surface mx-2 mt-24 rounded-[var(--radius-panel)] py-14 md:mx-3 md:mt-36 md:py-24">
        <div className={wrap + ' grid items-center gap-12 md:grid-cols-12'}>
          <ScoreCard r={r} className="w-[min(22rem,88%)] md:col-span-5 md:justify-self-center" />
          <div className="md:col-span-7">
            <p className="sr-only">Your Feed Autopsy score: {r.total} out of 100.</p>
            <p className="text-fg-muted font-mono text-sm">Stage {r.verdict.stage} of 4: {r.verdict.stageName.toLowerCase()}.</p>
            <h2 id="score-h" ref={h} tabIndex={-1} className="mt-4 text-[clamp(2.5rem,5.2vw,4.5rem)] outline-none">{r.verdict.title}</h2>
            <p className="text-fg-muted mt-5 max-w-[36ch] text-xl leading-[1.45]">{r.verdict.body}</p>
            {r.note && <p className="text-fg-muted mt-4 max-w-[52ch] text-sm">{r.note}</p>}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a href={postHref} target="_blank" rel="noopener" onClick={() => count('share-x')} className="btn btn-solid">Post my score on X</a>
              <button type="button" disabled={saving === 'Saving…'} className="btn min-w-[11rem]" onClick={() => { count('save-card'); setSaving('Saving…'); saveCard(r, () => { setSaving('Saved'); setTimeout(() => setSaving('Save the card'), 1600) }) }}>{saving}</button>
              <button type="button" className="btn min-w-[11rem]" onClick={copyScore}>{copied ? 'Copied' : 'Copy my score'}</button>
            </div>
            <p className="text-fg-muted mt-4 text-[0.9375rem]">
              Or share it on{' '}
              {others.map(([name, href], n) => (
                <span key={name}>{n === 0 ? '' : n === others.length - 1 ? ' or ' : ', '}<a href={href} target="_blank" rel="noopener" onClick={() => count('share-' + name.toLowerCase())} className="text-fg hover:text-accent inline-block py-3 font-medium underline underline-offset-4">{name}</a></span>
              ))}
              . LinkedIn and Facebook only take the link, so copy your score and paste it in. Save the card to attach it.
            </p>
            <p className="text-fg-muted mt-4 max-w-[44ch] text-[0.9375rem]">
              Rather have it made for you? Neff makes videos, carousels and posts for founders, starting with a free fix of your weakest post.{' '}
              <a href="#freefix" className="text-fg hover:text-accent font-medium underline underline-offset-4">See the free fix</a>
            </p>
          </div>
        </div>
      </section>

      <section className={wrap + ' pt-24 md:pt-36'}>
        <Opener title="Where the points went">{r.n === 1 ? 'This is your post.' : 'These are your posts.'} The highlighted words are the ones that cost you.</Opener>
        <div className="mt-10 grid gap-5 md:mt-14">{r.posts.map((p: any) => <Shot key={p.idx} p={p} r={r} best={best} worst={worst} />)}</div>
        <FreeFix r={r} post={weakest} />
      </section>

      <section aria-labelledby="fix-h" className="on-dark bg-ink text-on-ink mx-2 mt-24 rounded-[var(--radius-panel)] py-14 md:mx-3 md:mt-36 md:py-24">
        <div className={wrap}>
          <Opener dark id="fix-h" title={r.fixes.length ? 'Fix these first' : 'Nothing left to fix'}>{r.fixes.length ? 'Sorted by how many points each one wins back. Start at the left.' : 'Every rule scored within a point of full marks.'}</Opener>
          <div className="mt-10 grid gap-10 md:mt-14 lg:grid-cols-3 lg:gap-12">
            {r.fixes.map((f: any) => (
              <article key={f.id} className="border-ink-line flex flex-col border-t pt-6">
                <div className="tnum font-serif text-[4.5rem] font-light leading-[0.86] tracking-[-0.04em]">
                  +{f.gain}
                  <small className="text-on-ink-muted mt-3 block font-mono text-xs leading-[1.3] tracking-normal">{f.gain === 1 ? 'point to win back' : 'points to win back'}</small>
                </div>
                <h3 className="mt-8 font-serif text-[1.75rem] font-light leading-[1.08] tracking-[-0.045em]">{f.title}</h3>
                <p className="text-on-ink-muted mb-5 mt-3">{f.line}</p>
                <p className="border-ink-line mt-auto rounded-[var(--radius-ctl)] border px-4 py-3">{f.tryThis}</p>
              </article>
            ))}
          </div>
          <details className="mt-14 max-w-3xl">
            <summary className="link underline">See all 8 things that were counted</summary>
            <Table className="mt-4 text-sm">
              <TableBody>
                {r.dims.map((d: any) => (
                  <TableRow key={d.id} className="border-ink-line hover:bg-transparent">
                    <TableCell className="whitespace-normal px-0 py-3 align-top">{d.name}<span className="text-on-ink-muted block max-w-[60ch]">{d.line}</span></TableCell>
                    <TableCell className="tnum px-0 py-3 pl-6 text-right align-top font-medium">{d.points} / {d.weight}</TableCell>
                  </TableRow>
                ))}
                <TableRow className="border-on-ink-muted hover:bg-transparent border-t text-base font-medium"><TableCell className="px-0 py-3">Total</TableCell><TableCell className="tnum px-0 py-3 text-right">{r.total} / 100</TableCell></TableRow>
              </TableBody>
            </Table>
          </details>
        </div>
      </section>

      {r.work ? <Workbench r={r} /> : (
        <section className={wrap + ' pt-24 md:pt-36'}>
          <Opener title="Nothing here to fix">Every post is either a light one or tripped no rule. Leave them as you wrote them.</Opener>
        </section>
      )}
    </div>
  )
}
