# ahmad-portfolio

Personal portfolio covering software, data engineering, agentic AI, analytics, and business intelligence work. Built with [Astro](https://astro.build), styled by hand ("gallery minimal" design system: paper & ink palette, Newsreader display serif, Inter UI sans).

**House style: no em dashes.** Use a colon, a comma, or a second sentence instead. This applies to project copy, page text, and the SVG diagrams in `public/images/`.

## Commands

```sh
npm install        # once
npm run dev        # local dev server at http://localhost:4321
npm run build      # production build to ./dist
npm run preview    # serve the production build locally
```

## Adding a project (the whole point)

One markdown file = one project. Drop a file into `src/content/projects/` and the site does the rest: work grid, filters, homepage (if featured), and the project page are all generated.

Every project should open with a `## The business problem` section that states the operational or financial pain in business terms (money, time, risk, scale) before any technology is mentioned.

```md
---
title: "My Project"
summary: "One sentence shown on the card and at the top of the page."
category: software   # software | data-engineering | data-science | analytics | business-intelligence
tags: [healthcare, pipelines]
stack: [Python, FastAPI, SQL Server]
date: 2026-05-01     # year is displayed; full date used for sorting
featured: true       # appears on the homepage (max 6 shown)
order: 3             # lower = earlier in lists
coverArt: flow       # line | bars | scatter | network | flow | grid (used when no cover image)
cover: "/images/my-project/cover.png"        # optional real screenshot
coverVideo: "/media/my-project/loop.mp4"     # optional: card plays it muted on hover; `cover` is its poster
heroVideo:           # optional: a video instead of the hero image at the top of the page
  src: "/media/my-project/film.mp4"
  poster: "/media/my-project/film-poster.jpg"   # optional
  loop: true         # true = ambient loop (autoplay, no controls); false/omit = film with controls
gallery:
  - { src: "/images/my-project/shot-1.png", caption: "The dashboard" }
  - { video: "/media/my-project/film-9x16.mp4", caption: "Vertical cut" }
  - { video: "/media/my-project/feature.mp4", poster: "...jpg", loop: true, caption: "Silent feature loop" }
glance:                # the five-second version, shown as a strip up top
  what: "What the project is, in one line."
  who: "Who uses it."
  why: "Why it matters."
adoption: "3 dealerships · 30+ staff"   # live usage, shown on the card (green dot) and meta row
metrics:
  - { value: "78%", label: "fewer manual touches" }
links:
  github: "https://github.com/..."
  live: "https://..."
embed: "https://app.powerbi.com/view?r=..."  # optional iframe (e.g. Power BI publish-to-web)
confidential: true   # shows a "details abstracted" note
draft: false         # true = hidden from the site
---

## The problem

Write the story: problem → what I built → how it works → outcome.
```

Notes:

- **Images** go in `public/images/<project-slug>/` and are referenced by absolute path (`/images/<slug>/file.png`). Until a project has real screenshots, it gets a generated line-art cover (`coverArt`).
- **Videos** go in `public/media/<project-slug>/` as mp4 (keep them a few MB, since they ship with the repo). Hero videos autoplay muted, with controls unless `loop` is set; card hover-play and autoplay are disabled under `prefers-reduced-motion`.
- **Every video needs a poster frame**, and the build enforces it. A video without one renders as a black rectangle until it buffers, which makes a finished page look broken. `heroVideo` requires `poster`, gallery video items require `poster`, and `coverVideo` requires `cover` (the card uses it as the poster). Grab one with `npx remotion ffmpeg -ss <seconds> -i clip.mp4 -frames:v 1 -q:v 3 clip-poster.jpg`.
- **Give a project a real `cover`** whenever it has a `hero` diagram or screenshot. Without `cover` the card falls back to generated line art, so the card and the page look like two different projects.
- **Filename = URL.** `my-project.md` → `/work/my-project`. Files starting with `_` are ignored (drafts/templates).
- **Power BI**: use `embed` only with publish-to-web reports containing non-sensitive or demo data, because publish-to-web is public. For work dashboards, use anonymized screenshots in `gallery` instead.
- The schema is enforced at build time (`src/content.config.ts`), so a typo in frontmatter fails the build with a clear message rather than silently breaking the page.

## Where things live

```
src/
  content/projects/   ← the projects (markdown)
  components/         ← Nav, Footer, ProjectCard, CoverArt
  layouts/Base.astro  ← head, fonts, nav/footer, page transitions
  pages/              ← index, work (filterable grid), work/[slug], about, 404
  styles/global.css   ← the design system (tokens, type, cards, prose)
  lib/categories.ts   ← discipline labels + colors
```

## Deploying

Static output, so host anywhere. Easiest paths:

- **Vercel/Netlify**: import the repo, framework auto-detected, done.
- **GitHub Pages**: set `site` (and `base` if using a project page) in `astro.config.mjs`, deploy `dist/` via Actions.

Update `site` in `astro.config.mjs` when the final domain is chosen.
