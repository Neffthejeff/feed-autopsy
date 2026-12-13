import { Opener } from './Opener'

/* What the tool is for, in the visitor's terms: one box, one headline, one short paragraph. */
export function Pitch() {
  return (
    <section id="why" aria-labelledby="why-h" className="mx-auto max-w-[80rem] px-5 pt-16 md:px-12 md:pt-24">
      <div className="border-line rounded-[var(--radius-card)] border p-6 md:p-12">
        <Opener id="why-h" title={<>People follow founders, <span className="text-fg-muted block">not release notes.</span></>}>
          Most founder feeds say what shipped and nothing about who built it. Feed Autopsy scores how much of you is in your posts, marks the words that cost you, and lets you fix your weakest post on the page. Free, no login, about 20 seconds.
        </Opener>
      </div>
    </section>
  )
}
