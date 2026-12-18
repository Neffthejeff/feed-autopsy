import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Analytics } from '@vercel/analytics/react'
import { score } from '@/lib/score'
import type { Result } from '@/lib/site'
import { Hero } from '@/components/site/Hero'
import { Pitch } from '@/components/site/Pitch'
import { Scanner, type ScannerHandle } from '@/components/site/Scanner'
import { Results } from '@/components/site/Results'
const Bento = lazy(() => import('@/components/site/Bento').then((m) => ({ default: m.Bento })))
import { BigNumber } from '@/components/site/BigNumber'
import { Offer } from '@/components/site/Offer'
import { Footer } from '@/components/site/Footer'

const DEMOS: Record<string, string> = {
  tiny: 'We shipped dark mode.\n\nNow live for all users.',
  good: 'Most founders think distribution is a marketing problem. I think it is a product problem.\n\nLast year I almost quit. A customer told me our tool saved her 6 hours a week, and I stayed. What kept you going?\n\nNobody reads release notes. Stop writing them for your team.',
}

export default function App() {
  const [result, setResult] = useState<{ r: Result; focus: boolean } | null>(null)
  const scanner = useRef<ScannerHandle>(null)

  /* ?demo=tiny | good | anything else: same test hooks as the old page */
  useEffect(() => {
    const demo = /[?&]demo=([a-z0-9]+)/.exec(location.search)
    if (!demo) return
    if (DEMOS[demo[1]]) { const r = score(DEMOS[demo[1]]); r.handle = ''; setResult({ r, focus: false }) }
    else scanner.current?.example()
  }, [])

  return (
    <>
      <a href="#scan" className="btn btn-solid sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50">Skip to the scanner</a>
      <main>
        <Hero onExample={() => scanner.current?.example()} />
        <Pitch />
        <Scanner ref={scanner} onResult={(r, focus) => setResult(r ? { r, focus: !!focus } : null)} />
        {result ? (
          <>
            <Results r={result.r} focus={result.focus} />
            <Offer total={result.r.total} again={() => { scrollTo(0, document.getElementById('scan')!.offsetTop - 16); scanner.current?.focus() }} />
            <BigNumber />
          </>
        ) : (
          <>
            <Suspense fallback={<div className="min-h-[48rem]" />}><Bento /></Suspense>
            <BigNumber />
            <Offer />
          </>
        )}
      </main>
      <Footer />
      <Analytics />
    </>
  )
}
