---
title: "Car Finder: Auction Sourcing Engine"
summary: "A continuously running scraper and valuation pipeline that watches wholesale auctions, estimates repair costs and profit, and pings Telegram the moment a deal clears threshold."
category: data-engineering
tags: [scraping, pipelines, automation, side project]
stack: [Python, Playwright, FastAPI, APScheduler, SQLite, Next.js, Telegram API]
date: 2026-06-01
featured: true
order: 8
coverArt: scatter
cover: "/images/car-finder/pipeline.svg"
hero: "/images/car-finder/pipeline.svg"
glance:
  what: "An always-on pipeline that scrapes wholesale auctions, prices repairs, and computes profit per vehicle."
  who: "Buying teams at three dealerships. It started as one buyer's private edge."
  why: "A dealership only makes money on cars it buys right. Good deals are gone in minutes, and a human cannot watch continuously."
adoption: "3 dealerships · 30+ staff"
metrics:
  - { value: "24/7", label: "continuous polling" }
  - { value: "$1k+", label: "configurable profit threshold" }
  - { value: "6", label: "ADRs documenting decisions" }
---

## The business problem

A used-car dealership's profit is mostly decided at purchase, not at sale. Buy the wrong car, or the right car at the wrong price, and no amount of sales effort recovers it. So the buying desk is the highest-leverage seat in the business.

The trouble is that buying well is a full-time watching job. Wholesale auction listings appear continuously, and a genuinely underpriced car is claimed within minutes. Evaluating one means cross-referencing wholesale and retail valuations and estimating what the damage report will cost to repair, which takes long enough that the deal is often gone before the math is done. In practice buyers checked when they had a free moment, evaluated by instinct, and missed most of what they should have caught. Every missed car is margin that went to a competitor.

## What I built

An always-on sourcing engine:

- **Authenticated scraping.** Playwright maintains live sessions to auction platforms, polls saved searches on a configurable cadence, and captures full listing detail including damage reports, announcements, OBD codes, and images. Pagination, session expiry, and failure recovery are handled, and captcha and MFA cases fail safe.
- **Enrichment.** Each listing is matched to wholesale and retail valuations, and damages run through user-tunable repair-cost rules, which is the estimate a buyer would otherwise do in their head.
- **Profit math.** `sale price − purchase − fees − transport − repairs`, scored against a configurable threshold, so the question becomes yes or no rather than maybe.
- **Alerting.** Qualifying finds go straight to Telegram, which is where the buyers already are, so the alert arrives while the car is still available. A Next.js frontend manages searches, browses stored listings, and re-authenticates sessions when needed.

## Architecture notes

Deliberately boring infrastructure: one long-running FastAPI process with APScheduler in-process and no queues, SQLite in WAL mode with a documented migration path to Postgres, and a Cloudflare Tunnel for HTTPS. Six architecture decision records cover the trade-offs, including scraping terms-of-service constraints.

## Status

Grown from a personal tool into the sourcing engine for three dealerships, with valuation-source integration as the current phase.
