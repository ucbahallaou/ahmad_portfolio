---
title: "CLS Stream"
summary: "The internal operations hub for a multispecialty group: payments, infusion scheduling, worklists, and analytics scorecards, one login away."
category: software
tags: [healthcare, operations hub, payments, microservices]
stack: [React, Flask, SQL Server, Cosmos DB, MSAL, Stax, Recharts]
date: 2025-06-01
order: 9
coverArt: line
cover: "/images/cls-stream/login.png"
hero: "/images/cls-stream/login.png"
glance:
  what: "One internal hub aggregating the operation's mini-apps: transactions, payments, infusion, worklists, and analytics scorecards."
  who: "Staff across billing, clinical, and admin teams at CLS Health."
  why: "Staff were losing hours a day to context-switching between a dozen systems, and patients waited on hold while they did it."
confidential: true
---

## The business problem

Running a multispecialty group is a series of small lookups performed hundreds of times a day: check a patient's transactions, take a payment, confirm an infusion slot, pull an operational number. Each of those lived in a different system with its own login and its own idea of who a patient is.

The cost was paid in two currencies. Staff time, because every task began with finding the right system and signing into it, and a few minutes lost per lookup across a whole clinical and billing organization is a meaningful share of payroll. And patient experience, because a patient on the phone waits through all of it, and a payment that is awkward to take is a payment that gets deferred. Nobody had one place to stand, so nobody could see the operation as a whole either.

## What I built

Stream is the hub: a React single-page app where each operational domain is its own tile, backed by its own Flask microservice, with auth, patients, infusion, research, admin, and payments each running as an independent service.

- **Service scorecards.** The home screen surfaces each domain as a card with its status and key numbers, so the hub doubles as an operational overview for leadership.
- **Patient data aggregation** across heterogeneous stores, with transactional data on SQL Server and documents on Cosmos DB, so staff stop reconciling by hand.
- **Payment intake** through the Stax processor, wired into the same patient context staff already have open, which is what makes collecting at the point of contact realistic.
- **Infusion scheduling** views for clinical staff, and analytics dashboards on Recharts for operational KPIs.

## Architecture notes

Authentication flows through Microsoft Entra with MSAL and JWT handling across service boundaries. Each microservice owns its port, its data access, and its slice of the domain, which is what lets new tiles join the hub without touching the others.

## Status

A production system at CLS Health. Later platform work, such as the [eCW Automation Engine](/work/ecw-automation-engine), now feeds it cleaner data.
