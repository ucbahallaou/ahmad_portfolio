---
title: "Healthcare Data Automation"
summary: "The ETL backbone of a healthcare operation: 50+ pipelines, bots, and integrations that pull answers out of systems with APIs, without APIs, and over the phone."
category: data-engineering
tags: [ETL, RPA, EDI, voice agents, healthcare]
stack: [Python, Pandas, SQLAlchemy, Playwright, Stedi, Bland AI, OpenAI, Streamlit, Azure]
date: 2025-11-01
featured: true
order: 10
coverArt: line
cover: "/images/health-automation/ecosystem.svg"
hero: "/images/health-automation/ecosystem.svg"
glance:
  what: "50+ pipelines, bots, and voice agents that pull operational answers out of healthcare systems."
  who: "Operations, billing, and analytics teams at CLS Health."
  why: "Staff were spending their days on hold and inside portals to retrieve facts. Automating each channel turned a labor cost into a scheduled job."
metrics:
  - { value: "50+", label: "tools and pipelines in one monorepo" }
  - { value: "3", label: "channels: API, browser, voice" }
confidential: true
---

## The business problem

A healthcare operation generates questions all day. Is this patient eligible and for what. Where is that claim stuck. Which patients are due for outreach. Do the books match the claims.

Every one of those answers already exists somewhere. The problem is what it costs to retrieve. Some systems have an API. Many have only a login page, so getting the answer means a person clicking through a portal. And some payers only answer by phone, which means a staff member sits on hold to ask three routine questions. That is expensive labor spent on retrieval rather than judgment, it does not scale with patient volume, and it is slow enough that answers arrive after the decision needed them. Eligibility not checked before a visit becomes a denied claim later, so the cost compounds.

## The ecosystem

The diagram above is the honest map. One Python monorepo, three kinds of plumbing:

- **Where an API exists, use it.** Stedi clearinghouse integration runs 270/271 eligibility checks programmatically, QuickBooks sync keeps the accounting side consistent, and Azure storage plus OpenAI handle documents and analysis along the way.
- **Where there is no API, drive the browser.** Playwright bots log into payer portals and extract claim status and progress notes on schedule, with retries and structured logging.
- **Where there is only a phone number, call it.** Bland AI voice agents dial payers, navigate the menus, ask the benefits questions, and capture structured answers. It is the strangest pipeline I have built and one of the most valuable, because it converts hold time into a scheduled job.

Everything lands in curated SQL Server and Cosmos stores, then surfaces as Streamlit dashboards covering population health cohorts, non-affiliated provider detection, and operational reporting, and as alerts and worklists that operations teams actually work from.

## Engineering notes

Each tool is small and boring on purpose: idempotent jobs, structured logs, secrets out of code, and its own dependencies and runbook. The monorepo pattern means a broken bot never takes down a working pipeline, and modules graduate into standalone products when they earn it.

## Status

In daily internal use. The eligibility work seeded a standalone benefits product.
