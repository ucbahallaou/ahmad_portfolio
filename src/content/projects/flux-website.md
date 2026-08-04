---
title: "Flux: Marketing Site & Brand"
summary: "The public front door at fluxdms.com. Product story, an AI-agents showcase, transparent pricing, and a public roadmap, opening on a motion-graphics hero rendered from code."
category: software
tags: [marketing site, brand, motion design, SaaS]
stack: [Next.js 16, React 19, TypeScript, Tailwind v4, Remotion, Neon Postgres, HubSpot, Resend]
date: 2026-07-05
order: 7
cover: "/media/flux-website/flux-hero-loop-poster.jpg"
coverVideo: "/media/flux-website/flux-hero-loop.mp4"
heroVideo:
  src: "/media/flux-website/flux-hero-loop.mp4"
  poster: "/media/flux-website/flux-hero-loop-poster.jpg"
  loop: true
gallery:
  - video: "/media/flux-website/flux-today.mp4"
    poster: "/media/flux-website/flux-today-poster.jpg"
    loop: true
    caption: "The hero carries a working mockup of the product's Today view: sales waiting to finish, money owed in both directions, titles on hold."
  - video: "/media/flux-website/flux-capabilities.mp4"
    poster: "/media/flux-website/flux-capabilities-poster.jpg"
    loop: true
    caption: "The capability grid, showing what Flux replaces: pipeline, profit per car, expenses, titles, money, and the agents."
  - video: "/media/flux-website/flux-agents.mp4"
    poster: "/media/flux-website/flux-agents-poster.jpg"
    loop: true
    caption: "The AI-agents page covering sourcing, import, and parts, the part no legacy DMS can claim."
  - { video: "/media/flux-website/flux-car-story-16x9.mp4", poster: "/media/flux-website/flux-car-story-poster.jpg", caption: "Car Story, the launch film, animated entirely from React components in Remotion" }
glance:
  what: "The marketing site for Flux. It explains the product, spotlights the AI agents, and converts dealers to a free trial."
  who: "US wholesale and retail dealerships evaluating a modern DMS."
  why: "Dealers buy software from vendors they trust. A small company earns that by showing the product working and pricing it in public."
links:
  live: "https://www.fluxdms.com"
---

## The business problem

Flux sells to independent car dealers, who are a skeptical market for good reason. They have been sold expensive dealer software before, usually on annual contracts with opaque pricing and a sales call standing between them and a straight answer. A new entrant has no brand to lean on, so the site has to do the work a sales team would: prove the product is real, make the price plain, and let a dealer start without talking to anyone.

That set three jobs for the site. Explain a full dealer management system without drowning the reader in features. Make the AI agents unmistakably the reason to switch, since that is the one thing incumbents cannot match. And convert directly into a self-serve trial, because a signup that needs a phone call loses most of the people who were curious.

## What I built

- **Nine feature pages from one content model.** Every product page (inventory, profit per car, titles, money, reporting, and the rest) is data in a single content module rendered by one dynamic route, so adding a feature page is an edit rather than a layout project.
- **An AI-agents page as the centerpiece,** giving the sourcing, import, and parts agents their own narrative.
- **Trust surfaces:** transparent pricing with a FAQ, a public roadmap split into shipped, building now, planned, and exploring, and a dated changelog. Small companies win trust by showing their work, so the roadmap is a sales asset rather than an internal document.
- **A real lead pipeline.** The contact form creates a HubSpot CRM contact with a timeline note, fires Resend notification and confirmation emails, and optionally persists to Neon Postgres. It degrades gracefully when secrets are not configured, so the UI never breaks and no lead is ever silently lost.
- **A brand system.** "Warm & Effortless": ivory, persimmon, and ink, with Bricolage Grotesque display over Hanken Grotesk and JetBrains Mono for data. The product app shares the language.

## The motion layer

The hero is not a screenshot. It is a looping film of the product's Today view, animated from React components with Remotion, alongside a Car Story launch film rendered from the same pipeline in three aspect ratios. The method has [its own write-up](/work/product-motion-graphics).

## Status

Live at [fluxdms.com](https://www.fluxdms.com), converting visitors to trials.
