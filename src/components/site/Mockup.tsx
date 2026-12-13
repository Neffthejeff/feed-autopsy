import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { LayoutDashboard, FileText, Wrench, PenLine, ListChecks, Lock, MoreHorizontal } from 'lucide-react'
import { Meter, MeterTrack, MeterIndicator } from '@/components/ui/meter'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { sample as r } from '@/lib/site'

/* The product, drawn in HTML from a real run of the scorer on the Quillmoth example.
   Sources: coss ui (Meter), shadcn/ui (Table), lucide icons. */
const lost = r.dims.reduce((s: number, d: any) => s + (d.weight - d.points), 0)
const phrases = r.posts.reduce((s: number, p: any) => s + p.marks.length, 0)
const sorted = r.posts.slice().sort((a: any, b: any) => a.composite - b.composite)
const worst = sorted[0], best = sorted[sorted.length - 1]
const nav = [
  { icon: LayoutDashboard, name: 'Overview', on: true },
  { icon: FileText, name: 'Posts', n: r.n },
  { icon: Wrench, name: 'Fixes', n: r.fixes.length },
  { icon: PenLine, name: 'Fix it', n: 1 },
  { icon: ListChecks, name: 'Rubric', n: r.dims.length },
]

function Stat({ label, value, unit, note, good }: { label: string; value: string; unit?: string; note: string; good?: boolean }) {
  return (
    <div className="border-line rounded-[10px] border p-3.5">
      <div className="text-fg-muted flex items-center justify-between"><span>{label}</span><MoreHorizontal className="size-3.5" /></div>
      <div className="tnum mt-2 font-serif text-[2.125rem] font-light leading-none tracking-[-0.03em]">{value}{unit && <span className="text-fg-muted ml-1 font-sans text-xs tracking-normal">{unit}</span>}</div>
      <div className={(good ? 'text-good' : 'text-fg-muted') + ' mt-2'}>{note}</div>
    </div>
  )
}

export function Mockup() {
  return (
    <div role="img" aria-label={`Example result for a made-up company, Quillmoth: ${r.total} out of 100, stage ${r.verdict.stage} of 4, ${r.verdict.stageName.toLowerCase()}.`} className="bg-bg border-line text-fg w-[66rem] max-w-none overflow-hidden rounded-[12px] border text-xs leading-[1.4]">
      <div aria-hidden className="grid grid-cols-[11.5rem_1fr]">
        <aside className="border-line bg-surface flex flex-col border-r p-3">
          <div className="flex items-center gap-2 px-2 py-1.5 font-medium">
            <Avatar className="size-5"><AvatarFallback className="bg-ink text-on-ink text-[0.625rem] font-medium">Q</AvatarFallback></Avatar>
            @quillmoth
          </div>
          <ul className="mt-3 space-y-0.5">
            {nav.map((n) => (
              <li key={n.name} className={(n.on ? 'bg-bg border-line font-medium ' : 'text-fg-muted border-transparent ') + 'flex items-center gap-2 rounded-[8px] border px-2 py-1.5'}>
                <n.icon className="size-3.5" />{n.name}
                {n.n != null && <span className="tnum ml-auto">{n.n}</span>}
              </li>
            ))}
          </ul>
          <div className="text-fg-muted mt-auto flex items-start gap-2 px-2 pt-24"><Lock className="mt-0.5 size-3.5 shrink-0" />Scored in your browser. Nothing stored.</div>
        </aside>
        <div className="p-4 pb-6">
          <div className="flex items-center justify-between">
            <div><span className="font-medium">Overview</span><span className="text-fg-muted ml-2">3 posts scanned, 13 Dec 2026, 09:41</span></div>
            <div className="flex gap-2">
              <span className="border-line rounded-full border px-3 py-1.5">Save the card</span>
              <span className="bg-ink text-bg rounded-full px-3 py-1.5">Post my score on X</span>
            </div>
          </div>
          <div className="mt-3.5 grid grid-cols-4 gap-3">
            <Stat label="Score" value={String(r.total)} unit="/ 100" note={`Stage ${r.verdict.stage} of 4: ${r.verdict.stageName.toLowerCase()}`} />
            <Stat label="Points to win back" value={String(Math.round(lost))} note={`Top 3 fixes return ${r.fixes.reduce((s: number, f: any) => s + f.gain, 0)}`} />
            <Stat label="Costly phrases" value={String(phrases)} note={`${worst.marks.length} of them in post ${worst.idx + 1}`} />
            <Stat label="Best post" value={String(Math.round(best.composite))} unit="/ 100" note={`Post ${best.idx + 1}: ${best.goods[0].toLowerCase()}`} good />
          </div>
          <div className="mt-3 grid grid-cols-[1fr_1.15fr] gap-3">
            <div className="border-line rounded-[10px] border p-3.5">
              <div className="flex justify-between"><span className="font-medium">Points by rule</span><span className="text-fg-muted">earned / possible</span></div>
              <div className="mt-3 space-y-2.5">
                {r.dims.map((d: any, i: number) => (
                  <div key={d.id} className="relative">
                    <Meter value={d.points} max={d.weight} className="gap-1.5">
                      <div className="flex justify-between"><span>{d.name}</span><span className="tnum text-fg-muted">{d.points} / {d.weight}</span></div>
                      <MeterTrack className="bg-surface h-1 rounded-none"><MeterIndicator className="bg-ink rounded-none" /></MeterTrack>
                    </Meter>
                    {i === 1 && (
                      <div className="bg-ink text-bg absolute left-[26%] top-[1.5rem] z-10 w-[13rem] rounded-[8px] p-2.5">
                        <div className="font-medium">0 of 3 posts take a stance</div>
                        <div className="text-on-ink-muted mt-0.5">Half or more earns all 20 points.</div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="border-line rounded-[10px] border p-3.5">
              <div className="flex justify-between"><span className="font-medium">Posts</span><span className="text-fg-muted">lowest first</span></div>
              <Table className="mt-2 text-xs">
                <TableHeader><TableRow className="hover:bg-transparent"><TableHead className="text-fg-muted h-8 px-0 font-normal">First line</TableHead><TableHead className="text-fg-muted h-8 font-normal">Cost</TableHead><TableHead className="text-fg-muted h-8 px-0 text-right font-normal">Score</TableHead></TableRow></TableHeader>
                <TableBody>
                  {sorted.map((p: any) => (
                    <TableRow key={p.idx} className="hover:bg-transparent">
                      <TableCell className="max-w-[13rem] truncate px-0 py-2.5">{p.firstLine}</TableCell>
                      <TableCell className="py-2.5">
                        {p === best
                          ? <span className="bg-good-bg text-good rounded-[5px] px-1.5 py-0.5 font-medium">Best post</span>
                          : <span className="text-fg-muted">{p.marks.length} phrases, {p.costs.length} flags</span>}
                      </TableCell>
                      <TableCell className="tnum px-0 py-2.5 text-right font-medium">{Math.round(p.composite)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="border-line mt-3 rounded-[8px] border p-3">
                <div className="text-fg-muted">Fix first</div>
                {r.fixes.map((f: any) => (
                  <div key={f.id} className="mt-2 flex items-baseline justify-between gap-3"><span>{f.title}</span><span className="tnum font-serif text-base leading-none">+{f.gain}</span></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
