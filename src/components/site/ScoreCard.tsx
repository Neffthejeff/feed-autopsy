import { asset, token, type Result } from '@/lib/site'

/* The card people share: a print of the statue their score earned, set against the painted sky from the hero. */
export function ScoreCard({ r, className = '' }: { r: Result; className?: string }) {
  return (
    <div className={'relative ' + className}>
      <img aria-hidden alt="" src={asset('img/sky-card.jpg')} width={640} height={800} loading="lazy" className="bg-ink absolute inset-0 size-full translate-x-3 translate-y-1 rotate-[4deg] object-cover" />
      <div className="bg-bg text-fg border-line relative -rotate-2 border p-3 pb-4">
        <div className="bg-ink relative aspect-[4/5] overflow-hidden">
          <img aria-hidden alt="" src={asset('img/sky-card.jpg')} width={640} height={800} loading="lazy" className="absolute inset-0 size-full object-cover" />
          <img src={asset(`img/bust-${r.verdict.stage}.webp`)} alt={r.verdict.alt} width={592} height={957} loading="lazy" className="absolute bottom-0 left-1/2 h-[90%] w-auto max-w-none -translate-x-1/2" />
          {r.handle && <span className="text-on-ink absolute right-3 top-3 font-mono text-xs font-medium">@{r.handle}</span>}
        </div>
        <div className="mt-3 grid grid-cols-[auto_1fr] items-center gap-4">
          <span className="tnum font-serif text-[4.5rem] font-light leading-[0.9] tracking-[-0.04em]">{r.total}</span>
          <p className="font-serif text-lg leading-[1.1] tracking-[-0.02em]">
            <span className="text-fg-muted mb-1 block font-mono text-xs tracking-normal">out of 100</span>
            {r.verdict.card}
          </p>
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-3 font-mono text-xs font-medium">
          <span className="font-sig text-lg leading-none">neff.</span>
          <span>feed-autopsy.vercel.app</span>
        </div>
      </div>
    </div>
  )
}

/* Draws the same card to a canvas and downloads it as a PNG. */
export function saveCard(r: Result, done: () => void) {
  const W = 1200, H = 675, c = document.createElement('canvas'), x = c.getContext('2d')!
  c.width = W; c.height = H
  const ink = token('--ink'), paper = token('--bg'), ink2 = token('--ink-raised'), onInk = token('--on-ink'), onInkMuted = token('--on-ink-muted')
  const serif = 'Gambetta, Georgia, serif', mono = '"Chivo Mono", monospace'
  const photo = new Image(), sky = new Image()
  const cover = (im: HTMLImageElement, dx: number, dy: number, dw: number, dh: number) => { const k = Math.max(dw / im.width, dh / im.height), sw = dw / k, sh = dh / k; x.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, dx, dy, dw, dh) }
  const draw = (hasPhoto: boolean, hasSky: boolean) => {
    x.fillStyle = ink; x.fillRect(0, 0, W, H)
    x.save(); x.translate(330, 338); x.rotate((5 * Math.PI) / 180); x.fillStyle = ink2; x.fillRect(-195, -262, 420, 540); if (hasSky) cover(sky, -195, -262, 420, 540); x.restore()
    x.save(); x.translate(330, 338); x.rotate((-2.5 * Math.PI) / 180)
    x.fillStyle = paper; x.fillRect(-210, -270, 420, 540)
    x.fillStyle = ink2; x.fillRect(-194, -254, 388, 400)
    if (hasSky) cover(sky, -194, -254, 388, 400)
    if (hasPhoto) { const ph = 360, pw = (ph * photo.width) / photo.height; x.drawImage(photo, -pw / 2, 146 - ph, pw, ph) }
    x.fillStyle = ink; x.textBaseline = 'top'
    x.font = `300 96px ${serif}`; x.fillText(String(r.total), -194, 156)
    x.font = `500 17px ${mono}`; x.textAlign = 'right'; x.fillText('out of 100', 194, 172)
    x.font = '26px Oughter, "Arial Black", sans-serif'; x.fillText('neff.', 194, 212); x.textAlign = 'left'
    x.restore()
    x.fillStyle = onInkMuted; x.font = `500 22px ${mono}`
    x.fillText('Feed Autopsy score' + (r.handle ? '  @' + r.handle : ''), 640, 128)
    x.fillStyle = onInk; x.font = `300 72px ${serif}`
    let line = '', y = 200
    r.verdict.card.split(' ').forEach((w: string) => {
      if (x.measureText(line + w).width > 500 && line) { x.fillText(line.trim(), 640, y); y += 76; line = '' }
      line += w + ' '
    })
    x.fillText(line.trim(), 640, y)
    x.fillStyle = onInkMuted; x.font = `500 22px ${mono}`
    x.fillText(r.verdict.stageName + '. Stage ' + r.verdict.stage + ' of 4.', 640, y + 110)
    x.fillStyle = onInk; x.fillText('Score yours, free. By @neffthejeff', 640, 500)
    x.font = `500 26px ${mono}`; x.fillText('feed-autopsy.vercel.app', 640, 544)
    c.toBlob((blob) => {
      if (!blob) return done()
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'feed-autopsy-' + r.total + '.png'
      document.body.appendChild(a); a.click(); document.body.removeChild(a)
      setTimeout(() => URL.revokeObjectURL(a.href), 2000)
      done()
    }, 'image/png')
  }
  const fonts = document.fonts?.load ? Promise.all([document.fonts.load('300 72px Gambetta'), document.fonts.load('500 17px "Chivo Mono"'), document.fonts.load('26px Oughter')]) : Promise.resolve([])
  fonts.then(() => {
    const load = (im: HTMLImageElement, src: string) => new Promise<boolean>((ok) => { im.onload = () => ok(true); im.onerror = () => ok(false); im.src = src })
    Promise.all([load(photo, asset(`img/bust-${r.verdict.stage}.webp`)), load(sky, asset('img/sky-card.jpg'))]).then(([p, k]) => draw(p, k))
  }, () => draw(false, false))
}
