import { Logo } from './Header'

/* Source: Tailark "veil" footer/four, restyled. Its divider lines are removed. */
const links = [
  { label: 'Score my posts', href: '#scan' },
  { label: 'Work with Neff', href: '#neff' },
  { label: '@neffthejeff on X', href: 'https://x.com/neffthejeff' },
]

export function Footer() {
  return (
    <footer className="mx-auto max-w-[80rem] px-5 pb-12 pt-24 md:px-12 md:pt-40">
      <div className="grid gap-10 md:grid-cols-12 md:gap-12">
        <div className="md:col-span-4">
          <Logo />
          <p className="text-fg-muted mt-4 max-w-[30ch] text-sm">A free tool by Neff, who makes videos, carousels and posts for founders.</p>
        </div>
      </div>
      <nav aria-label="Footer" className="mt-10 flex flex-wrap gap-x-8">
        {links.map((l) => <a key={l.label} href={l.href} {...(l.href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})} className="link text-fg-muted hover:text-fg text-sm">{l.label}</a>)}
      </nav>
      <p className="text-fg-muted mt-6 text-sm">&copy; 2026 Neff. The companies in the examples are made up.</p>
    </footer>
  )
}
