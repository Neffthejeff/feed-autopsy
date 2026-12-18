import { inject, pageview } from '@vercel/analytics'

/* Counts only: visits and a few button presses, through Vercel Web Analytics (no cookies, nothing personal).
   The free plan counts page views but not named events, so each press is recorded as a view of a made-up
   address such as /did/scored. Nothing a visitor pastes is ever part of what is sent. */
const live = /^https?:/.test(location.protocol) && !/^(localhost|127\.|\[::1\])/.test(location.host)

export function startCount() {
  if (!live) return
  /* never send the query string: keep only the plain address */
  inject({ beforeSend: (e) => ({ ...e, url: e.url.split('?')[0].split('#')[0] }) })
  /* share links carry ?from=x and so on, so a visit that came from a shared score can be told apart */
  const from = new URLSearchParams(location.search).get('from')
  if (from && /^[a-z]{1,12}$/.test(from)) count('from-' + from)
}

export function count(what: string) {
  if (!live) return
  try { pageview({ path: '/did/' + what }) } catch { /* counting must never break the page */ }
}
