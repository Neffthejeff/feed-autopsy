/* Section opener: big two-line headline left, short paragraph right on its bottom line. */
export function Opener({ title, children, id, dark }: { title: React.ReactNode; children?: React.ReactNode; id?: string; dark?: boolean }) {
  return (
    <div className="grid items-end gap-6 md:grid-cols-12 md:gap-12">
      <h2 id={id} className="text-h2 md:col-span-7">{title}</h2>
      {children && <p className={(dark ? 'text-on-ink-muted' : 'text-fg-muted') + ' max-w-[44ch] md:col-span-5 md:pb-1.5'}>{children}</p>}
    </div>
  )
}
