import { asset, mailHref, MAIL } from '@/lib/site'

/* Source: Tailark "veil" call-to-action/one, restyled; photo print matches the score card. */
export function Offer({ again, total }: { again?: () => void; total?: number }) {
  return (
    <section id="neff" aria-labelledby="neff-h" className="mx-auto grid max-w-[80rem] items-center gap-12 px-5 pt-24 md:grid-cols-12 md:px-12 md:pt-40">
      <div className="md:col-span-7">
        <h2 id="neff-h" className="max-w-[14ch] text-[clamp(2.5rem,5.6vw,4.75rem)]">Start with a free fix.</h2>
        <p className="text-fg-muted mt-6 max-w-[46ch]">Neff makes content for founders building real products: short videos, carousels, images and posts. First he remakes your weakest post as a short video or carousel, free. If it helps, he makes content for your launch or every month.</p>
        {total == null ? (
          <>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href="#scan" className="btn btn-solid min-w-[15rem]">Score your posts first</a>
            </div>
            <p className="text-fg-muted mt-4 text-sm">Your score shows which post is weakest. Want to talk first? <a href={mailHref()} className="text-fg underline underline-offset-4">Email Neff</a> at {MAIL}.</p>
          </>
        ) : (
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="#freefix" className="btn btn-solid min-w-[15rem]">Get your free fix</a>
            {again && <button type="button" onClick={again} className="btn">Score another feed</button>}
          </div>
        )}
      </div>
      <div className="relative w-[min(19rem,80%)] md:col-span-5 md:justify-self-center">
        <img aria-hidden alt="" src={asset('img/sky-card.jpg')} width={640} height={800} loading="lazy" className="bg-ink absolute inset-0 size-full translate-x-3 translate-y-1 rotate-[4deg] object-cover" />
        <div className="bg-bg border-line relative -rotate-2 border p-3 pb-4">
          <div className="bg-ink relative aspect-square overflow-hidden">
            <img aria-hidden alt="" src={asset('img/sky-card.jpg')} width={640} height={800} loading="lazy" className="absolute inset-0 size-full object-cover" />
            <img src={asset('img/neff.webp')} alt="Neff, drawn as a cartoon, pointing a camera at you." width={900} height={991} loading="lazy" className="absolute inset-0 size-full origin-[30%_55%] scale-[1.3] object-cover object-[50%_30%]" />
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-3 font-mono text-xs font-medium"><span className="font-sig text-lg leading-none">neff.</span><span>Content production</span></div>
        </div>
      </div>
    </section>
  )
}
