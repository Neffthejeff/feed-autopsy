import { useEffect, useRef } from 'react'
import { score, EXAMPLE } from '@/lib/score'

/* public files, resolved against the build's base path */
/* Enquiries go to Neff's email, with the score already written in. His X profile stays linked in the menu and footer. */
export const MAIL = 'jeffreynwaokolo@gmail.com'
export const mailHref = (total?: number) => 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Feed Autopsy enquiry') + '&body=' + encodeURIComponent((total == null ? 'Hi Neff. I found your Feed Autopsy tool.' : `Hi Neff. My Feed Autopsy score is ${total}/100.`) + " I would like to talk about content for what I'm building.\n\nMy X handle: \nWhat I am building: ")
/* Free fix request: opens the visitor's own mail app. The site sends nothing. The post is trimmed so the whole link stays under about 1,800 characters, which every mail app opens. */
export const FIX_MAX = 1800
export const fixHref = (total: number, post: { no: number; score: number; text: string }, max = FIX_MAX) => {
  const subject = encodeURIComponent(`Free fix request: Feed Autopsy ${total}/100`)
  const build = (text: string) => 'mailto:' + MAIL + '?subject=' + subject + '&body=' + encodeURIComponent(
    `Hi Neff. I would like the free fix for my weakest post.\n\nMy Feed Autopsy score: ${total}/100\n\nMy weakest post (post ${post.no}, scored ${post.score}/100):\n${text}\n\nMy X handle: \nWhat I am building: \nIs a launch coming? \n\nSent from feed-autopsy.vercel.app`)
  const full = post.text.trim()
  if (build(full).length <= max) return build(full)
  /* cut by whole characters (an emoji split in half would break the link), at the last space, then add "..." */
  const chars = Array.from(full)
  const end = (n: number) => { const cut = chars.slice(0, n).join(''), sp = cut.lastIndexOf(' '); return (sp > cut.length * 0.6 ? cut.slice(0, sp) : cut).replace(/[\s.,;:!?]+$/, '') + '...' }
  let lo = 0, hi = chars.length
  while (lo < hi) { const mid = Math.ceil((lo + hi) / 2); if (build(end(mid)).length <= max) lo = mid; else hi = mid - 1 }
  return build(end(lo))
}
export const asset = (path: string) => import.meta.env.BASE_URL + path

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Result = any

/* The sample on the page is the real scorer run on the made-up Quillmoth posts. */
export const sample: Result = (() => {
  const r = score(EXAMPLE)
  r.handle = 'quillmoth'
  return r
})()

/* Marks an element data-reveal="in" the first time it scrolls into view. */
export function useReveal<T extends HTMLElement>(threshold = 0.3) {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window)) { el.dataset.reveal = 'in'; return }
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { el.dataset.reveal = 'in'; io.disconnect() } })
    }, { threshold })
    io.observe(el)
    return () => io.disconnect()
  }, [threshold])
  return ref
}

export const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()

