/* A post with its costly words in focus brackets. */
export function Marked({ text, marks, className }: { text: string; marks: [number, number][]; className?: string }) {
  const out: React.ReactNode[] = []
  let at = 0
  marks.forEach((m, i) => {
    if (m[0] > at) out.push(text.slice(at, m[0]))
    out.push(<span key={i} className={m[1] - m[0] > 28 ? 'hit long' : 'hit'}>{text.slice(m[0], m[1])}</span>)
    at = m[1]
  })
  if (at < text.length) out.push(text.slice(at))
  return <p className={className}>{out}</p>
}

export const clip = (t: string) => (t.length > 420 ? t.slice(0, 400).replace(/\s+\S*$/, '') + ' …' : t)
