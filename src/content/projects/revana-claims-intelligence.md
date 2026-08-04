---
title: "Revana: Claims Intelligence"
summary: "A claims analytics and workflow platform for the billing team: denial intelligence, revenue-at-risk dashboards, and AI-assisted analysis over millions of claim rows."
category: business-intelligence
tags: [healthcare, claims, dashboards, AI]
stack: [Next.js, React, TypeScript, SQL Server, OpenAI, Recharts, Azure AD]
date: 2026-05-01
featured: true
order: 3
coverArt: bars
cover: "/media/revana/revana-dashboard-poster.jpg"
coverVideo: "/media/revana/revana-dashboard.mp4"
heroVideo:
  src: "/media/revana/revana-dashboard.mp4"
  poster: "/media/revana/revana-dashboard-poster.jpg"
  loop: true
gallery:
  - video: "/media/revana/revana-charts.mp4"
    poster: "/media/revana/revana-charts-poster.jpg"
    loop: true
    caption: "The four analytics panels: payer mix, monthly collection trend, AR aging by days from date of service, and the ranked denial reasons a biller works from."
  - { src: "/images/revana/architecture.svg", caption: "The nightly rollup: raw claims are pre-aggregated and swapped in atomically, so dashboard filters stay sub-second and nobody reads a half-built table" }
glance:
  what: "A claims intelligence platform with search, dashboards, and AI analysis over millions of claim rows."
  who: "CLS Health's billing and AR team, every working day."
  why: "Denied claims are earned revenue sitting unclaimed. Revana shows which ones are actually worth working and what they are worth."
metrics:
  - { value: "2", label: "SQL Servers queried as one" }
  - { value: "<1s", label: "dashboard filters, pre-aggregated" }
  - { value: "0", label: "downtime during nightly rebuilds" }
confidential: true
---

## The business problem

In a physician group, a denied claim is revenue the practice already earned by seeing the patient. Whether it gets collected comes down to whether a biller works it before the payer's appeal window closes. Billers have limited hours, so the entire economics of the department rest on one question: which claims should be worked first?

That question was nearly impossible to answer. The signal was buried in remittance advice and claim rows spread across two SQL Servers of different vintages and several source systems. Finding it meant manual queries and tribal knowledge, so prioritization defaulted to whatever was most recent or most visible. Genuinely workable denials aged out unworked, while billers spent hours on claims that were contractual write-offs or patient responsibility and were never going to pay. The practice was leaking collectible revenue and could not quantify how much.

## What I built

A claims intelligence platform the billing and AR team works from daily:

- **Search and filter** across denial codes, service types, AR categories, providers, and dates, with multi-select, saved searches, and sub-second responses.
- **Dashboards** for denial breakdowns, denial rates, and revenue at risk, built on Recharts.
- **A denial classification engine.** Rules applied during the nightly refresh decide what is a write-off, what is patient responsibility, and what is a true denial worth working. This is the part that turns a claim list into a work queue, because it separates recoverable money from noise.
- **AI analysis** for benefits and denial explanations, plus conversational chat over a claim's context, so a biller does not need to decode payer language by hand.

## Architecture notes

The interesting work is underneath. Dashboard queries never touch raw claims: a nightly job builds a denormalized rollup table, then swaps it in atomically, so users keep reading yesterday's data until the moment the new table takes its place and there is zero downtime. Queries span a 2011-era and a 2016-era SQL Server through linked-server patterns chosen specifically to avoid timeout-prone execution plans, and code aggregates are stored pipe-delimited for fast, index-friendly filtering. What runs nightly is itself data-driven: a stored procedure iterates a config table, so changing the pipeline is an INSERT rather than a deploy.

## Status

In production at CLS Health, with advanced filtering shipped most recently.

### About the figures on this page

Every number in the captures above is invented. The app was run against a dead database connection and fed synthetic responses, so what you are seeing is the real interface, the real charts, and the real interactions, with fabricated money. The only genuine reference data is public: the CARC denial codes (CO-97, CO-45, PR-1) and the names of national payers.
