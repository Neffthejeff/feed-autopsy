import { forwardRef, useImperativeHandle, useRef, useState } from 'react'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Frame, FramePanel } from '@/components/ui/frame'
import { score, parsePosts, splitInput, resolveLinks, EXAMPLES } from '@/lib/score'
import type { Result } from '@/lib/site'
import { Opener } from './Opener'

/* The working tool. Sources: coss ui (Frame), shadcn/ui (Textarea, Label). Scoring logic unchanged. */
export type ScannerHandle = { example: () => void; focus: () => void }
type Err = { title: string; body: string }

function count(value: string) {
  const split = splitInput(value)
  let n = split.nLinks
  split.segs.forEach((s: any) => { if (s.text) n += parsePosts(s.text).posts.length })
  return { posts: n, links: split.nLinks, chars: value.trim().length }
}

export const Scanner = forwardRef<ScannerHandle, { onResult: (r: Result | null, focus?: boolean) => void }>(function Scanner({ onResult }, ref) {
  const [value, setValue] = useState('')
  const [err, setErr] = useState<Err | null>(null)
  const [busy, setBusy] = useState(false)
  const box = useRef<HTMLTextAreaElement>(null)
  const c = count(value)
  const state = c.posts === 0 ? 'Waiting for your posts.' : c.posts < 3 ? `Add ${3 - c.posts} more for a fair score.` : c.posts > 10 ? 'Only the first 10 get scored.' : 'Ready to score.'

  function fail(e: Err) { onResult(null); setErr(e) }
  function finish(text: string, linkNote: string, handle: string) {
    let r: Result
    try { r = score(text) } catch (e) {
      console.error(e)
      return fail({ title: 'Something went wrong', body: 'The scorer hit an error on this text. Try separating posts with a line containing --- and run it again.' })
    }
    if (r.error) { fail(r.error); box.current?.focus(); return }
    r.note = [linkNote, r.note].filter(Boolean).join(' ')
    r.handle = handle || ''
    setErr(null)
    onResult(r, true)
  }
  function run(text: string, handle = '') {
    const split = splitInput(text)
    if (!split.nLinks) return finish(text, '', handle)
    const first = split.segs.filter((s: any) => s.url)[0]
    handle = handle || first.url.split('/')[3]
    setBusy(true); setErr(null)
    resolveLinks(split).then((res: any) => {
      setBusy(false)
      if (res.error) return fail(res.error)
      finish(res.text, res.note, handle)
    })
  }
  const turn = useRef(0)
  /* Each press shows the next made-up feed, so the examples cover every score band. */
  function example() { const e = EXAMPLES[turn.current++ % EXAMPLES.length]; setValue(e.text); run(e.text, e.handle) }
  function clear() { setValue(''); setErr(null); onResult(null); box.current?.focus() }
  useImperativeHandle(ref, () => ({ example, focus: () => { box.current?.focus(); box.current?.select() } }))

  return (
    <section id="scan" aria-labelledby="scan-h" className="bg-surface mx-2 mt-16 rounded-[var(--radius-panel)] py-14 md:mx-3 md:mt-24 md:py-24">
      <div className="mx-auto max-w-[80rem] px-3 md:px-12">
      <Opener id="scan-h" title={<>Paste 3 or more posts. <span className="block">Read the verdict.</span></>}>
        Links or plain text both work.
      </Opener>
      <Frame className="mt-10 rounded-[var(--radius-card)] bg-transparent p-0 md:mt-14">
        <FramePanel className="border-line bg-bg grid rounded-[var(--radius-card)] border p-0 shadow-none before:hidden md:grid-cols-[1fr_17rem]">
          <div className="p-5 md:p-7">
            <Label htmlFor="posts" className="text-base font-medium">Paste 3 or more posts, or their links</Label>
            <p id="posts-hint" className="text-fg-muted mt-1 text-sm">Up to 10. More posts give a fairer score. One link per line. Pasting text? Leave a blank line between posts.</p>
            <Textarea
              id="posts" ref={box} value={value} spellCheck={false} aria-describedby="posts-hint scan-state scan-private"
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') run(value) }}
              placeholder={'https://x.com/you/status/123...\nhttps://x.com/you/status/456...\nhttps://x.com/you/status/789...'}
              className="border-field placeholder:text-fg-muted hover:border-fg focus-visible:border-fg focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-fg mt-4 min-h-40 rounded-[var(--radius-ctl)] bg-bg p-4 font-mono text-[0.9375rem] leading-[1.5] shadow-none focus-visible:ring-0 md:text-[0.9375rem]"
            />
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => run(value)} disabled={busy} className="btn btn-solid w-full min-w-[13.5rem] sm:w-auto">{busy ? 'Reading your posts…' : 'Score my posts'}</button>
              <button type="button" onClick={example} className="btn flex-1 sm:flex-none">{turn.current ? 'See another example' : 'See an example'}</button>
              <button type="button" onClick={clear} className="link px-2 text-[0.9375rem] underline">Clear</button>
            </div>
            {err && (
              <div role="alert" className="bg-surface mt-4 rounded-[var(--radius-ctl)] p-4">
                <h3 className="font-medium">{err.title}</h3>
                <p className="text-fg-muted mt-1 text-sm">{err.body}</p>
              </div>
            )}
          </div>
          <div className="border-line flex flex-col gap-5 border-t p-5 md:border-l md:border-t-0 md:p-7">
            <dl className="grid grid-cols-3 gap-4 md:grid-cols-1">
              {[['Posts found', c.posts], ['Links', c.links], ['Characters', c.chars.toLocaleString('en')]].map(([k, v]) => (
                <div key={k}><dt className="text-fg-muted text-sm">{k}</dt><dd className="tnum mt-1 font-serif text-4xl font-light leading-none tracking-[-0.03em]">{v}</dd></div>
              ))}
            </dl>
            <p id="scan-state" aria-live="polite" className="mt-auto text-sm font-medium">{state}</p>
            <p id="scan-private" className="text-fg-muted text-sm leading-[1.4]">If you paste links, your browser asks X for the text of those posts. Nothing else is sent.</p>
          </div>
        </FramePanel>
      </Frame>
      </div>
    </section>
  )
})
