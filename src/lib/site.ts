import { useEffect, useRef } from 'react'
import { score, EXAMPLE } from '@/lib/score'

/* public files, resolved against the build's base path */
/* Enquiries go to Neff's email, with the score already written in. His X profile stays linked in the menu and footer. */
export const MAIL = 'jeffreynwaokolo@gmail.com'
export const mailHref = (total?: number) => 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Feed Autopsy enquiry') + '&body=' + encodeURIComponent((total == null ? 'Hi Neff. I found your Feed Autopsy tool.' : `Hi Neff. My Feed Autopsy score is ${total}/100.`) + ' I would like to start the free trial plan.\n\nMy X handle: \nWhat I am building: ')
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

