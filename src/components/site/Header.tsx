import { useState } from 'react'
import { Menu, X } from 'lucide-react'

/* Source: Tailark "veil" hero-section/one header, restyled. Fixed blur bar removed. */
const links = [
  { name: 'How it scores', href: '#rubric' },
  { name: 'Work with Neff', href: '#neff' },
]

export function Logo() {
  return <span className="font-medium tracking-[-0.01em]">Feed Autopsy</span>
}

/* dark: sits on top of the hero image, white text */
export function Header({ dark }: { dark?: boolean }) {
  const [open, setOpen] = useState(false)
  return (
    <header className={(dark && open ? 'bg-ink ' : '') + 'relative z-30'}>
      <nav aria-label="Main" className="relative mx-auto flex max-w-[90rem] flex-wrap items-center justify-between gap-x-8 px-5 py-3 md:px-9">
        <a href="#top" aria-label="Feed Autopsy, home" className="link text-[0.9375rem] hover:no-underline">
          <Logo />
        </a>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="site-menu" aria-label={open ? 'Close menu' : 'Open menu'} className="-mr-2.5 grid size-11 place-items-center lg:hidden">
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
        <div id="site-menu" className={(open ? 'flex' : 'hidden') + ' w-full flex-col gap-1 pb-4 lg:flex lg:w-auto lg:flex-1 lg:flex-row lg:items-center lg:justify-end lg:pb-0'}>
          <ul className="flex flex-col lg:absolute lg:left-1/2 lg:top-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2 lg:flex-row lg:gap-8">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} onClick={() => setOpen(false)} className={(dark ? 'text-on-ink' : 'text-fg-muted hover:text-fg') + ' link text-[0.9375rem]'}>{l.name}</a>
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:gap-6">
            <a href="https://x.com/neffthejeff" target="_blank" rel="noopener" className="link text-[0.9375rem]">@neffthejeff</a>
            <a href="#scan" onClick={() => setOpen(false)} className={(dark ? 'btn-light' : 'btn-solid') + ' btn btn-sm'}>Score my posts</a>
          </div>
        </div>
      </nav>
    </header>
  )
}
