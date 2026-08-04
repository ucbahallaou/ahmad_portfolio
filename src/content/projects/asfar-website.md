---
title: "Marketing Website for a 3PL Company"
summary: "The public face of a Houston 3PL warehouse: services, fulfillment offering, and the lead-capture funnel that feeds the business."
category: software
tags: [marketing site, logistics, lead capture]
stack: [Next.js, React, TypeScript, Tailwind, shadcn/ui]
date: 2026-02-01
order: 11
cover: "/images/asfar-website/home.png"
hero: "/images/asfar-website/home.png"
gallery:
  - { src: "/images/asfar-website/home-tall.png", caption: "Homepage: services, trust signals, and the quote funnel" }
glance:
  what: "The marketing site for a Houston 3PL warehouse, built around a quote-first funnel."
  who: "E-commerce brands evaluating fulfillment partners."
  why: "It is the top of the funnel. Every client in the portal started as a quote request here."
links:
  live: "https://asfardistribution.com"
---

## The business problem

A third-party logistics warehouse grows by signing e-commerce brands, and those brands shop for a fulfillment partner the same way they shop for anything else: they search, they compare three or four options, and they ask for a quote. A 3PL with no credible web presence never enters that comparison, no matter how good the warehouse operation is.

This warehouse had capacity to sell and no front door to sell it through. New business arrived by referral only, which is unpredictable and caps how fast the business can grow. The site had one job: convert a brand that is actively evaluating fulfillment partners into a quote request, which is the only step that starts a sales conversation.

## What I built

- **Service pages** for the full warehouse offering: container services, FBA prep, custom packaging, pick-pack-ship, warehouse management, and shipping. Brands search for the specific service they need, so each one needed its own page to be found and evaluated.
- **A quote-first conversion flow.** The request-a-quote form is the hero of the homepage, backed by a chat widget, because everything else on the page exists to support that single action.
- **Content surfaces:** blog, about, and a customer-portal landing page that hands authenticated clients off to the [portal app](/work/asfar-3pl-portal).

## Notes

Built fast and kept lean: Next.js with shadcn/ui components, responsive throughout, and easy for non-engineers to extend. Live at asfardistribution.com.
