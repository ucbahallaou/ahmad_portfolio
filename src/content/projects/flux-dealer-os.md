---
title: "Flux: Dealer Operations"
summary: "A multi-tenant operations system for car dealerships covering inventory, financial reconciliation, auction integrations, and its first agentic AI feature, from auction purchase to wire received."
category: software
tags: [SaaS, multi-tenant, finance, automotive, AI agents]
stack: [Next.js, React 19, TypeScript, Tailwind, Drizzle ORM, Neon Postgres, Auth.js, Claude + OpenAI APIs]
date: 2026-07-18
featured: true
order: 5
coverArt: grid
cover: "/images/flux/flow.svg"
hero: "/images/flux/flow.svg"
glance:
  what: "An operations system for dealerships running two business lines, local retail and international export."
  who: "Owners and staff across three dealerships: every car, every dollar, both lanes."
  why: "Spreadsheets could not say what was owed or earned, so cars sold at a loss without anyone noticing. Flux computes profit from the transactions themselves."
adoption: "3 dealerships · 30+ staff"
---

## The business problem

A dealership's entire margin lives in the gap between what a car cost and what it sold for, and that cost is not one number. It accumulates: the auction buy price, buyer fees, transport, and every repair the car needs before it can be sold. If nobody tracks those against the specific vehicle, the dealership finds out whether a car was profitable only in aggregate at the end of the month, long after it could have priced or bought differently.

This dealership ran two business lines with very different money shapes. Local retail sells the car and collects immediately. International export ships through a partner who sells overseas and settles months later, so at any moment a large share of the company's working capital is cars already gone but not yet paid for. Both lines were tracked in spreadsheets. The owners could not answer three questions that determine whether the business is healthy: what is actually in stock right now, what did we truly make on each car, and how much money is owed to us and by whom.

## What I built

A full operations system both business lines live in:

- **KPI dashboard:** net profit, active inventory, and receivables, computed live rather than assembled monthly.
- **Inventory:** drag-and-drop kanban plus detail pages with per-vehicle financials and VIN decoding via the NHTSA API.
- **Sold-car workflows:** tabbed browse for all, unpaid, and needs-review, closeout queues, and partner settlement tracking so export receivables stop disappearing.
- **Excel bulk import:** onboarding years of historical records without manual entry.

## The AI layer

Flux's first agent is live: agentic parts sourcing. Describe the problem, such as "driver door won't open from the outside," and the agent returns a diagnosis summary, plain-language part explanations, and a quality-aware best-value sourcing plan rather than just the cheapest listing. Reconditioning is where retail margin quietly disappears, so buying the right part at the right price is a margin decision, not an errand. It shipped hardened like a production feature rather than a demo, with prompt-injection defenses and cost-abuse limits included.

## Plugged into the auction ecosystem

Inventory now flows in on its own. An OpenLane connector syncs buys and sells on a provider-generic integration engine, EdgePipeline purchases auto-sync, and Manheim purchase reports import with buy prices and fees auto-mapped. Every one of those removes a manual data-entry step where cost basis used to get lost.

## Running the whole dealership

Recent waves turned Flux from tracking into operating: retail, wholesale, and export divisions with per-division workflows, printable Buyer's Orders and Texas VIT tax forms, IRS Form 8300 for large cash sales, a customers CRM, feature entitlements with honest team roles, and a platform console for administering every dealership. All of it sits under the "Warm & Effortless" rebrand it shares with [the marketing site](/work/flux-website).

## Architecture notes

The rule that keeps the books honest: financials are always computed from the underlying transactions, payments, and expenses, never read from display columns. The app is server-first Next.js with the App Router and server actions carrying per-action permission checks, multi-tenant by dealership throughout, on Neon Postgres with Drizzle ORM.

## Status

In production at three dealerships with more than 30 staff on it. The first AI feature is live, auction integrations are landing, and new phases ship weekly.
