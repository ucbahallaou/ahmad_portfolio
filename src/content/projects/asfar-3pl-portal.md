---
title: "Full-Stack Webapp for a 3PL Company"
summary: "A B2B portal where warehouse clients submit and track orders, with a billing engine that turns pallet-days and services into invoices automatically."
category: software
tags: [B2B, logistics, billing, SaaS]
stack: [Next.js, React, TypeScript, Drizzle ORM, Neon Postgres, Auth.js, Vercel]
date: 2026-07-16
featured: true
order: 4
cover: "/media/asfar-3pl-portal/asfar-portal-landing-poster.jpg"
coverVideo: "/media/asfar-3pl-portal/asfar-portal-landing.mp4"
heroVideo:
  src: "/media/asfar-3pl-portal/asfar-portal-landing.mp4"
  poster: "/media/asfar-3pl-portal/asfar-portal-landing-poster.jpg"
  loop: true
gallery:
  - video: "/media/asfar-3pl-portal/order-tracking-16x9.mp4"
    poster: "/media/asfar-3pl-portal/order-tracking-poster.jpg"
    caption: "The portal's launch film: the order-tracking flow, animated in code rather than screen-recorded"
  - { src: "/images/asfar-3pl-portal/signin.png", caption: "Portal sign-in. Clients land here from the marketing site" }
glance:
  what: "A B2B portal where warehouse clients submit, track, and discuss work orders, with billing computed automatically."
  who: "The 3PL's clients and the admin team running the warehouse floor."
  why: "Billing was reconstructed by hand every month from chat logs, so revenue leaked and invoices were slow. Now invoices are a byproduct of the work itself."
links:
  live: "https://app.asfardistribution.com"
---

## The business problem

A Houston third-party logistics warehouse was running its entire client business out of SuiteDash and WhatsApp threads. Orders arrived as chat messages, order status lived in people's heads, and nobody outside the warehouse could see where anything stood.

The real damage was in billing. Storage is charged by pallet per day and handling is charged per event, so an accurate invoice depends on knowing exactly when every pallet arrived, moved, and left. That record only existed in message history, which meant month-end billing was a reconstruction exercise: slow to produce, impossible to audit, and lossy in the warehouse's favor only by accident. Work that was never written down was never billed. Meanwhile clients called to ask for status, because there was nowhere to look it up, and every one of those calls cost the admin team time it did not have.

## What I built

The portal that replaced all of it:

- **Client side:** create inbound and outbound work orders with file attachments, track status in real time, and comment in-thread, which removed the status phone calls.
- **Admin side:** manage order workflows with statuses defined in the database rather than hardcoded, along with pallet counts and services per order.
- **Billing engine:** the deep end of the project. Per-service billing types (`per_event`, `storage_daily`, `pallet_handling`, `passthrough`), per-client rate overrides, daily storage rollups, and invoice generation. Because every billable event is captured as it happens, the invoice is a byproduct rather than a monthly reconstruction.
- **Operational comforts:** notifications, search, and pagination throughout.

## Since launch

The portal keeps compounding. Recent waves shipped:

- **An inventory module:** clients manage their own SKU catalog with bulk import, see live on-hand counts, and every movement lands in a ledger with adjustments and one-tap dock confirms for receiving.
- **FBA prep workflows:** orders are workflow-aware by line of business, with per-SKU prep services, grouped prep lines, and per-item label files and done-states for the warehouse floor. This opened a higher-margin service line to e-commerce clients.
- **Billing statements:** day-by-day statements with CSV and PDF exports, per-order totals, and effective-date logic that bills from movement dates rather than entry dates, so a late data entry never shifts a client's charges.
- **Self-serve teams:** clients invite their own teammates, and notification emails go to up to three admin-picked contacts per client instead of everyone.

## Architecture notes

Mutations emit events through a lightweight in-process event layer, with no queues in v1 by decision rather than accident. Billing summaries rebuild on a twin-table-then-rename pattern so clients never see an empty state mid-refresh. Files ride Vercel Blob and email rides Resend.

## Status

Live in production at app.asfardistribution.com, serving the warehouse's B2B clients daily. The loop at the top is the portal's own front door running locally against demo data. The film below it is the launch video, animated entirely in code, with the method written up in [Product Motion Graphics](/work/product-motion-graphics).
