import { useLayoutEffect, useRef, useSyncExternalStore } from 'react'
import { asset } from '@/lib/site'
import { Header } from './Header'
import { Mockup } from './Mockup'
import { FeedIcon } from './FeedIcon'

/* Layout source: Tailark "veil" hero-section/one (menu and centred headline over a full-bleed scene).
   The artwork fills the hero at every width and is never enlarged past its own size on a normal screen.
   PC: the whole artwork, moved so the skull's block meets the top of the product screen. A flat ink overlay dims the sky
   so white text passes; the staircase and skull are laid back on top of it at full brightness.
   Phone and tablet: the stair-free part of the sky, with the staircase and skull as a cut-out pinned to the product screen.
   The product screen sits centred at the base, in front of the stairs.
   The short shade behind the menu is the one gradient on the site (asked for by Neff). */
const MOCK_W = 1056
const WIDE = '(min-width: 1024px)'
const onWide = (cb: () => void) => { const m = matchMedia(WIDE); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb) }
const BLOCK_Y = 0.3835 // top of the skull's block, as a share of the artwork's width

export function Hero({ onExample }: { onExample: () => void }) {
  const stage = useRef<HTMLDivElement>(null)
  const mock = useRef<HTMLDivElement>(null)
  const wide = useSyncExternalStore(onWide, () => matchMedia(WIDE).matches)
  useLayoutEffect(() => {
    const el = stage.current, m = mock.current
    if (!el || !m) return
    const fit = () => {
      const w = el.clientWidth, wide = w >= 1024
      // PC: 70% of the width, bleeding off the base. Phone and tablet: the full width fits and the base runs off the bottom of the hero, as on PC.
      const s = Math.min(1.25, ((wide ? 0.7 : w >= 640 ? 0.88 : 0.92) * w) / MOCK_W)
      el.style.setProperty('--ms', String(s))
      el.style.setProperty('--mx', (w - MOCK_W * s) / 2 + 'px')
      el.style.height = Math.round(m.offsetHeight * s * (wide ? 0.86 : 0.9)) + 'px'
      // PC: the artwork at its natural size, moved so the skull's block meets the top of the product screen.
      const top = el.offsetTop, iw = Math.max(w, top / BLOCK_Y), sec = el.parentElement
      if (!sec) return
      sec.style.setProperty('--iw', iw + 'px')
      sec.style.setProperty('--iy', top - BLOCK_Y * iw + 'px')
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    ro.observe(m)
    return () => ro.disconnect()
  }, [])
  return (
    <section id="top" aria-labelledby="hero-h" className="on-dark bg-ink text-on-ink relative overflow-hidden">
      {!wide && <img src={asset('img/hero-sky-s.jpg')} alt="" width={900} height={770} fetchPriority="high" className="absolute inset-0 size-full object-cover object-right-top" />}
      {wide && <img fetchPriority="high" src={asset('img/hero-sky.jpg')} alt="" width={1601} height={1200} className="absolute left-0 top-[var(--iy,0px)] hidden h-auto w-[var(--iw,100%)] max-w-none lg:block" />}
      <div aria-hidden className="absolute inset-0 hidden bg-[var(--scene-dim)] lg:block" />
      {wide && <img src={asset('img/hero-front.webp')} alt="A sand-coloured staircase with a skull resting on its top step." width={1601} height={1200} className="pointer-events-none absolute left-0 top-[var(--iy,0px)] hidden h-auto w-[var(--iw,100%)] max-w-none lg:block" />}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-[linear-gradient(to_bottom,var(--scene-shade),transparent)]" />
      <Header dark />
      <div className="relative px-5 pt-12 text-center md:pt-20">
        <h1 id="hero-h" className="scene-glow text-white text-[clamp(2.75rem,5.6vw,5.5rem)]">
          Your <FeedIcon /> feed <span className="block">is broken.</span>
        </h1>
        <p className="scene-text mx-auto mt-5 max-w-[33rem] text-lg leading-[1.4] font-medium xl:text-xl">
          Paste three or more of your posts from X, LinkedIn, Threads or Facebook. Get a score out of 100, the words that cost you points, and a place to fix your weakest post.
        </p>
        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a href="#scan" className="btn btn-light w-4/5 sm:w-auto">Score my posts</a>
          <button type="button" onClick={onExample} className="btn btn-ghost-light w-4/5 sm:w-auto">See an example</button>
        </div>
      </div>
      <div ref={stage} className="relative mt-28 sm:mt-16">
        {!wide && <div className="pointer-events-none absolute inset-x-0 -top-80 bottom-0 overflow-hidden lg:hidden">
          <img src={asset('img/hero-stairs.webp')} alt="A sand-coloured staircase with a skull resting on its top step." width={941} height={1280} className="absolute left-0 top-80 h-auto w-[clamp(21rem,52vw,51rem)] max-w-none -translate-y-[23%]" />
        </div>}
        <div className="rise absolute left-[var(--mx,1rem)] top-0">
          <div ref={mock} className="origin-top-left scale-[var(--ms,0.6)]"><Mockup /></div>
        </div>
      </div>
    </section>
  )
}
