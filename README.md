# Feed Autopsy

A free tool that scores a founder's posts from X, LinkedIn, Threads or Facebook out of 100 and shows how much of a person comes through in them.

**Live:** https://feed-autopsy.vercel.app

Most founder feeds say what shipped and nothing about who built it. Feed Autopsy reads three or more posts, marks the exact words that cost points, ranks the fixes worth the most, and lets you rewrite your weakest post on the page while the score updates as you type.

## What it does

- **Scores 3 to 10 posts** against eight fixed rules: changelog-speak, beliefs and opinions, hook strength, specifics over buzzwords, story and first person, variety, conversation starters, and clutter (links, hashtags, emoji).
- **Shows its working.** Every point traces to a named rule and to the words in your own posts.
- **Gives a score card** you can save as an image or post. A marble statue gets carved in four stages as the score rises.
- **Lets you fix one post** in a live editor that re-scores on every keystroke.
- **Accepts plain text from any platform, or links for X.** For X links, the visitor's browser asks X's public embed service for the post text. Threads, LinkedIn and Facebook do not offer that without a login, so those posts are pasted as text.

## How it is built

- React 19, TypeScript, Vite 8, Tailwind CSS 4
- shadcn/ui components on Base UI, lucide icons, Recharts for one chart
- No backend, no database, no login, no AI calls. The scoring is a rule-based engine in [`src/lib/score.ts`](src/lib/score.ts) that runs in the browser, so the same posts always get the same score.
- Hosted on Vercel as a static site. Pushes to `main` publish automatically.

## Run it locally

```bash
npm install
npm run dev
```

```bash
npm run build
```

## Project layout

| Path | What is in it |
|---|---|
| `src/lib/score.ts` | The scoring engine, the rules and the example feeds |
| `src/components/site/` | Page sections: hero, scanner, results, rules, offer |
| `src/components/ui/` | shadcn/ui components |
| `src/index.css` | Design tokens (colour, type, radius) as CSS variables |
| `public/img/` | Hero artwork and the four statue stages |

## Known limits

- The rules count patterns. They cannot tell a real opinion from one written to hit the trigger words.
- It reads only the posts you paste, not a whole profile.

## Made by

[Neff](https://x.com/neffthejeff) makes content for founders: short videos, carousels, images and posts.
