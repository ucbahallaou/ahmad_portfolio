---
title: "Kairos: AI-Native Scheduling"
summary: "CLS Health's scheduling product. Zocdoc-style provider search with a reason-for-visit engine, insurance-aware booking rules, and a Claude-powered assistant, built as a pure client of the eCW Automation Engine."
category: data-science
tags: [healthcare, scheduling, AI agents, MCP]
stack: [JavaScript, Vite, Leaflet, Claude on AWS Bedrock, MCP, AWS Lambda, CloudFront, Entra ID]
date: 2026-07-15
featured: true
order: 1
coverArt: network
cover: "/media/kairos-scheduling/kairos-book-poster.jpg"
coverVideo: "/media/kairos-scheduling/kairos-book.mp4"
heroVideo:
  src: "/media/kairos-scheduling/kairos-find.mp4"
  poster: "/media/kairos-scheduling/kairos-find-poster.jpg"
  loop: true
gallery:
  - video: "/media/kairos-scheduling/kairos-assistant.mp4"
    poster: "/media/kairos-scheduling/kairos-assistant-poster.jpg"
    loop: true
    caption: "The scheduling assistant. Claude calls the engine's MCP tools (directory, availability, scheduling rules) and answers with real openings, distances, and each provider's standing instructions."
  - video: "/media/kairos-scheduling/kairos-book.mp4"
    poster: "/media/kairos-scheduling/kairos-book-poster.jpg"
    loop: true
    caption: "A day tile opens the slot sheet: visit types carry their own rules, and URGENT needs physician approval before booking."
glance:
  what: "A scheduling product where staff find the right provider by reason for visit, insurance, and proximity, then book in a couple of clicks."
  who: "CLS Health's scheduling and front-desk teams, every day."
  why: "A misbooked appointment costs a visit slot, a denied claim, and often the patient. Kairos encodes the booking rules so the right appointment is the easy one."
confidential: true
---

## The business problem

At a multi-specialty medical group, booking an appointment is a knowledge problem wearing a calendar costume. Getting it wrong is expensive in four ways at once: the visit slot is wasted, the claim is denied because the insurance was not accepted for that visit type, the patient waits weeks for a re-book, and the scheduler burns ten minutes on the phone finding out.

The EHR does not help. It shows a week grid. It cannot tell you which provider actually treats this condition, accepts this plan, practices near this patient, and has an opening soon. That knowledge lived with a handful of senior schedulers, which made booking quality depend on who picked up the phone, and made every new hire a months-long ramp.

## What I built

Kairos is the product form of that knowledge. Staff identify the patient by name and date of birth, confirmed by address, then pick a reason for the visit and get a ranked list of providers who genuinely treat it, ordered by proximity and then availability, with slot tiles, a map, and booking in a couple of clicks. The patient's ZIP, insurance, and ID autofill.

- **Reason-for-visit engine:** a clinical taxonomy generated from each provider's Kyruus condition data, so "knee pain" surfaces the people who actually treat knees rather than a specialty dropdown.
- **Scheduling rules engine:** per-insurance-class rules scoped to new or established patients, per-visit-type requirements, and standing notes per specialty and per provider. Rules are data in an admin tab, not code, so the operations team changes them without a deploy.
- **Guardrails that protect revenue:** upcoming-appointment checks warn before a duplicate booking, inactive charts are refused, and addresses are verified at chart creation.
- **Chart operations:** creating and editing patient demographics happens through the engine's audited APIs, never in raw eCW screens.
- **Staff surfaces:** an eCW-style week calendar, an in-network provider reference synced from the operations sheet, and a dashboard with team and department metrics.

## The scheduling assistant

The part I care most about is a Claude-powered copilot docked in the app. It runs on AWS Bedrock behind a streaming Lambda fronted by CloudFront, with the organization's Entra SSO carried end to end. The agent works the same MCP tool surface the engine exposes to any agent, covering availability, directory, insurance, and working hours, plus app-side tools like a provider-notes search that reads standing scheduling instructions and is prompted never to answer from absence. It is read-only by design: the agent answers, staff book. Prompt caching and parallel tool calls keep it conversationally fast.

## Architecture notes

Kairos holds no eCW session logic at all. It is a pure client of the [eCW Automation Engine](/work/ecw-automation-engine)'s versioned API, so auth-healing, multi-tenancy, and audit live below it. It honors the engine's 429 backpressure signals, and all reference data (specialties, the reason taxonomy, ZIP centroids) is compiled at build time, so nothing sensitive is assembled in the browser.

## Status

Live for CLS Health's scheduling teams, with owner-requested feature waves shipping weekly.

The captures on this page were recorded against the app's stubbed-preview mode, so every patient is a fixture. The scheduling logic, provider directory, and assistant are the real thing.
