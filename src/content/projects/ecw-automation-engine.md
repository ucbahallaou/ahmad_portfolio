---
title: "eCW Automation Engine"
summary: "A HIPAA-aware automation platform that turns eClinicalWorks into clean, versioned, observable APIs, consumed by internal apps, durable workflows, and LLM agents."
category: software
tags: [healthcare, platform, integrations, AI agents, MCP]
stack: [Python, FastAPI, Temporal, Playwright, AWS CDK, ECS Fargate, Aurora PostgreSQL, GitHub Actions]
date: 2026-07-31
featured: true
order: 2
coverArt: flow
cover: "/images/ecw-automation-engine/aws-architecture.png"
hero: "/images/ecw-automation-engine/aws-architecture.png"
gallery:
  - { src: "/images/ecw-automation-engine/api-docs.png", caption: "The versioned API surface: read routes, PHI-flagged endpoints, and engine observability routes" }
  - { src: "/images/ecw-automation-engine/console.png", caption: "Operator console sign-in. Routes, live logs, and user admin live behind it" }
  - { src: "/images/ecw-automation-engine/architecture.svg", caption: "The platform concept: session healing, primitives, and the three consumer surfaces" }
glance:
  what: "A platform that turns eClinicalWorks into clean, versioned APIs with auditing and PHI safety built in."
  who: "Internal apps, durable workflows, LLM agents, and the engineers who build on them."
  why: "Every EHR automation used to re-solve login, retries, and audit from scratch. Consolidating that into one surface turned months of integration work into days."
metrics:
  - { value: "43", label: "versioned /v1 routes" }
  - { value: "17", label: "agent tools on the production MCP server" }
  - { value: "7", label: "AWS stacks, fully codified" }
confidential: true
---

## The business problem

eClinicalWorks runs the clinic, but it offers no clean automation surface. That turned every operational improvement into its own integration project. A team that wanted claim status, appointment data, or a bulk chart update had to script against a brittle UI and re-solve login, session expiry, retries, and audit logging from scratch, with patient data in the blast radius each time.

The cost showed up three ways. Projects that should have taken days took months. Each one-off script became a maintenance liability that broke whenever the vendor changed a screen. And every additional script multiplied compliance exposure, because each one handled PHI its own way. The organization was paying the same integration tax over and over and getting less safety each time.

## What I built

A platform layer that treats every eCW operation as a replayable, auditable primitive and exposes it three ways: a versioned REST API, an MCP server so Claude-based agents can use the same primitives as our apps, and a Python SDK.

- **Session auto-healing:** expired sessions are detected mid-call, re-captured with Playwright, and the original request retried transparently. Callers never see the seam.
- **PHI-safe contracts:** patient search is POST-as-read so identifiers never land in URLs, and request logging redacts PHI before it is written anywhere.
- **Multi-tenancy:** row-level security on Aurora PostgreSQL isolates tenants at the database rather than in application code.
- **Durable workflows:** multi-step operations compose through Temporal, so long-running automations survive restarts and are replayable end to end.
- **Write operations, verified byte for byte:** create a patient and attach insurance, create referrals against ICD-10 and specialty catalogs, write telephone encounters, update demographics. Every write is byte-compared against what eCW's own UI produces, then production-verified end to end with a test patient before release.
- **A deep read surface:** encounter history and billing notes, patient documents with download, progress-note PDFs rendered by in-API Chromium, e-prescription queues, referrals, and a Kyruus-backed provider directory refreshed by a nightly sync.
- **Platform hygiene:** per-project API keys with per-user attribution in the logs, eCW catalogs cached and served from Aurora, a bot pool with permission preflight before a bot joins, and honest 429s when eCW's edge rate-limits.

## The agent door

The same primitives ship as an MCP server. In production it exposes 17 read-only, non-PHI tools covering availability search, the provider directory, insurance catalogs, schedules, and working hours, and it is what [Kairos](/work/kairos-scheduling)'s scheduling assistant runs on. Documentation is public-grade: `/docs`, an OpenAPI spec, and an `llms.txt`, so the manual is readable by engineers and by models.

## Architecture notes

Seven AWS CDK stacks deploy the platform to ECS Fargate with Aurora Serverless v2, Temporal Cloud for orchestration, OIDC-based GitHub Actions for CI/CD, and CloudWatch plus X-Ray for observability. An operator console exposes routes, live logs, and user administration.

## Status

Deployed and live in production. [Kairos](/work/kairos-scheduling), the AI-native scheduling product, runs entirely on it, with automated refill handling and care-gap outreach on the same foundation.
