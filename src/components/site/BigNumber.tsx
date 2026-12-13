import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table'
import { DIMS } from '@/lib/score'
import { asset } from '@/lib/site'

/* The one dark section, set on the lower half of the hero painting under a flat ink overlay. Sources: Tailark "veil" stats (number + caption), shadcn/ui Avatar group and Table. */

export function BigNumber() {
  return (
    <section id="rubric" aria-labelledby="rubric-h" className="on-dark bg-ink text-on-ink relative mx-2 mt-24 overflow-hidden rounded-[var(--radius-panel)] py-16 md:mx-3 md:mt-40 md:py-28">
      <img aria-hidden alt="" src={asset('img/scene-floor.jpg')} width={1601} height={1200} loading="lazy" className="absolute inset-0 size-full object-cover" />
      <div aria-hidden className="absolute inset-0 bg-[var(--scene-deep)]" />
      <div className="relative mx-auto grid max-w-[80rem] gap-16 px-5 md:grid-cols-12 md:gap-12 md:px-12">
        <div className="md:col-span-5">
          <p className="tnum font-serif text-[clamp(9rem,22vw,19rem)] font-light leading-[0.8] tracking-[-0.05em]">0</p>
          <p className="mt-8 max-w-[26ch] text-xl leading-[1.35]">posts stored, logins asked for or AI calls made. The scoring runs in your browser.</p>
        </div>
        <div className="md:col-span-7">
          <h2 id="rubric-h" className="text-h2">Fixed rules, <span className="text-on-ink-muted block">shown in full.</span></h2>
          <p className="text-on-ink-muted mt-6 max-w-[48ch]">The score counts patterns. It does not read minds. The rubric is one person&rsquo;s opinion about founder content, laid out so you can argue with it.</p>
          <Table className="mt-10 text-[0.9375rem]">
            <TableBody>
              {DIMS.map((d: any) => (
                <TableRow key={d.id} className="border-ink-line hover:bg-transparent">
                  <TableCell className="px-0 py-3.5">{d.name}</TableCell>
                  <TableCell className="tnum text-on-ink-muted px-0 py-3.5 text-right">{d.weight} points</TableCell>
                </TableRow>
              ))}
              <TableRow className="border-on-ink-muted hover:bg-transparent border-t font-medium"><TableCell className="px-0 py-3.5">Total</TableCell><TableCell className="tnum px-0 py-3.5 text-right">100 points</TableCell></TableRow>
            </TableBody>
          </Table>
        </div>
      </div>
    </section>
  )
}
