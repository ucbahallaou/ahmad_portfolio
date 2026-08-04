---
title: "Product Motion Graphics, in Code"
summary: "Launch films for two products, animated entirely as React components in Remotion. Every cursor move, easing curve, and caption directed frame by frame, with zero screen recordings."
category: software
tags: [motion design, Remotion, React, brand]
stack: [Remotion, React, TypeScript]
date: 2026-07-03
featured: true
order: 6
cover: "/media/asfar-3pl-portal/order-tracking-poster.jpg"
coverVideo: "/media/asfar-3pl-portal/order-tracking-16x9.mp4"
heroVideo:
  src: "/media/flux-website/flux-car-story-16x9.mp4"
  poster: "/media/flux-website/flux-car-story-poster.jpg"
gallery:
  - { video: "/media/asfar-3pl-portal/order-tracking-16x9.mp4", poster: "/media/asfar-3pl-portal/order-tracking-poster.jpg", caption: "Order Tracking, the 3PL portal's feature film: the UI rebuilt in React and animated, not recorded" }
  - { video: "/media/asfar-3pl-portal/order-tracking-9x16.mp4", poster: "/media/asfar-3pl-portal/order-tracking-9x16-poster.jpg", caption: "The same composition re-rendered 9:16 for social, from one timeline" }
  - { video: "/media/flux-website/flux-car-story-9x16.mp4", poster: "/media/flux-website/flux-car-story-9x16-poster.jpg", caption: "Car Story, vertical cut, with captions baked in for sound-off viewing" }
glance:
  what: "Product launch films animated in code with Remotion and React, using no screen recordings."
  who: "Every product I ship, so far Asfar Distribution's 3PL portal and Flux."
  why: "A five-figure studio engagement becomes a few days of design engineering, and small companies get video that looks like it came from a much larger one."
metrics:
  - { value: "0", label: "screen recordings used" }
  - { value: "3", label: "formats per film: 16:9, 1:1, 9:16" }
  - { value: "$0", label: "studio budget" }
---

## The business problem

Small B2B companies need product video for the same reasons large ones do. It is the highest-converting asset on a landing page, the thing a sales conversation opens with, and often the only chance to explain a complex product before someone loses interest. But the two normal routes are both bad at that scale. Hiring a motion studio runs from five figures for animated UI work into six for a marquee film, which is out of reach when the whole marketing budget is smaller than that. Recording the screen instead is free but looks it: real load times, stale demo data, a jittery cursor, and a bug appearing on camera.

So I looked at how the companies with the best product video actually make it, and built the capability in-house.

## The insight

I researched roughly fifteen top SaaS companies, including Linear, Vercel, Stripe, Notion, Figma, and Framer. The secret behind the "impossibly smooth" look is method, not money. The best ones are not screen recordings at all. The UI is rebuilt and animated so every pixel, cursor move, and transition is directed.

There are two camps: brand studios that hire motion houses, and a small club of in-house design engineers who write the motion as code, the way Linear and Vercel do. If the product is already React, that second camp is an unfair advantage, so that is where I operate.

## The pipeline

- **The UI is rebuilt as React components inside Remotion** and animated frame by frame, which makes every film deterministic, re-renderable, and always on brand.
- **The cursor is an actor.** Eased, intentional movement, a beat of stillness before every click, and it never wanders.
- **Easing is the product's own.** `cubic-bezier(0.16, 1, 0.3, 1)`, the exact ease-out-expo curve the shipping UI uses, so the film feels like the app.
- **Captions are baked in,** because most B2B video plays sound-off. The story works silent, and sound design syncs to state changes for everyone else.
- **One composition, three renders.** Every film exports 16:9, 1:1, and 9:16 from the same timeline for web, feed, and social, so repurposing costs nothing.

The whole method is codified in a written playbook in the repo covering tool stack, shot grammar, and a per-film checklist, so the next film is a template to fill rather than a project to invent.

## The films

**Order Tracking**, for Asfar's 3PL portal, is a feature film that walks a warehouse client from order submission to delivered in the portal's real visual language. It appears on the [portal's write-up](/work/asfar-3pl-portal). **Car Story**, for Flux, is the launch film above, and it runs alongside the site's hero loop on [fluxdms.com](https://www.fluxdms.com).

## Status

Two launch films and a hero loop shipped. The pipeline turns "we need a product video" from a five-figure studio engagement into a focused few days of design engineering.
