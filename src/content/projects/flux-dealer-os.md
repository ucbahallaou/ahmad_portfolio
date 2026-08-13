---
title: "Flux: Dealer Operations"
summary: "A multi-tenant operating system for car dealerships: inventory in sections with custom workflows, five auction platforms feeding it automatically, a titles operation with real deadlines, arbitration case tracking, tax paperwork that fills itself, and an agentic AI parts sourcer."
category: software
tags: [SaaS, multi-tenant, finance, automotive, AI agents]
stack: [Next.js, React 19, TypeScript, Tailwind, Drizzle ORM, Neon Postgres, Auth.js, Claude + OpenAI APIs]
date: 2026-08-12
featured: true
order: 5
coverArt: grid
cover: "/images/flux/dashboard.jpg"
coverVideo: "/media/flux-dealer-os/flux-today.mp4"
heroVideo:
  src: "/media/flux-dealer-os/flux-today.mp4"
  poster: "/media/flux-dealer-os/flux-today-poster.jpg"
  loop: true
gallery:
  - video: "/media/flux-dealer-os/flux-titles.mp4"
    poster: "/media/flux-dealer-os/flux-titles-poster.jpg"
    loop: true
    caption: "The titles hub: every title owed to us, every title we owe, ranked by how late it is. The dispute queue catches an auction still reporting a title as missing after it shipped, with the FedEx tracking number and their claim side by side. Marking one received updates every counter live."
  - video: "/media/flux-dealer-os/flux-sales-close.mp4"
    poster: "/media/flux-dealer-os/flux-sales-close-poster.jpg"
    loop: true
    caption: "Unfinished sales spell out what is left in dealer language: get paid, send the title, mark the deal done. Recording the $13,400 still owed flips the stepper on camera and queues the title, 8 days late, as the next action."
  - video: "/media/flux-dealer-os/flux-auction-import.mp4"
    poster: "/media/flux-dealer-os/flux-auction-import-poster.jpg"
    loop: true
    caption: "⌘K, type Manheim, drop the export file. Rows match on VIN plus purchase date: new cars and a true re-buy arrive pre-checked, an exact duplicate is skipped, and the unpaid balance books as $44,255 owed to the auction."
  - video: "/media/flux-dealer-os/flux-inventory-board.mp4"
    poster: "/media/flux-dealer-os/flux-inventory-board-poster.jpg"
    loop: true
    caption: "Inventory lives in Retail, Wholesale, and Export sections, each with statuses the dealership defines. Search narrows as you type, any filter combination saves as a named view, and dragging a car across the board persists the move."
  - video: "/media/flux-dealer-os/flux-money.mp4"
    poster: "/media/flux-dealer-os/flux-money-poster.jpg"
    loop: true
    caption: "Money is computed from the transactions themselves, never from display columns: revenue, gross profit, and per-car averages over any period, then who owes you and who you owe, one tap from recording the payment."
  - video: "/media/flux-dealer-os/flux-onboarding.mp4"
    poster: "/media/flux-dealer-os/flux-onboarding-poster.jpg"
    loop: true
    caption: "A new dealership's first three minutes: the wizard verifies the street address against the federal database as it is typed, fills the Texas county tax offices from Comptroller data, and lets the dealer name their own workflow statuses before the first car exists."
glance:
  what: "An operations system for dealerships running retail, wholesale, and export lanes: every car, every dollar, every title."
  who: "Owners and staff across three dealerships, from the auction buy to the wire hitting the bank."
  why: "Spreadsheets could not say what was owed or earned, so cars sold at a loss without anyone noticing. Flux computes profit from the transactions themselves."
adoption: "3 dealerships · 30+ staff"
---

## The business problem

A dealership's entire margin lives in the gap between what a car cost and what it sold for, and that cost is not one number. It accumulates: the auction buy price, buyer fees, transport, and every repair before the car can be sold. If nobody tracks those against the specific vehicle, the dealership finds out whether a car was profitable only in aggregate at the end of the month, long after it could have priced or bought differently.

This dealership ran two business lines with very different money shapes. Local retail sells the car and collects immediately. International export ships through a partner who sells overseas and settles months later, so at any moment a large share of working capital is cars already gone but not yet paid for. Both lines were tracked in spreadsheets. The owners could not answer the questions that determine whether the business is healthy: what is actually in stock, what did we truly make on each car, how much money is owed to us and by whom, and where is the physical title for every one of those cars.

## What I built

A full operations system all three lanes live in:

- **A "Today" home that leads with what needs you:** sales waiting to finish, money owed to sellers, money due to you, and titles that are overdue or disputed, each one tap from the work itself.
- **Inventory in sections:** Retail, Wholesale, and Export, each with its own dealer-defined workflow statuses, a filter builder whose combinations save as named views ("aging over 60 days", "owed to auction"), live search, and a board view where dragging a car between columns persists.
- **Sales that talk like a dealer:** every unfinished deal spells out what is left with the real numbers in it, "Get paid: $13,400 still owed by Baytown Motors", "Send the title: 8 days late", and the buttons do what they say.
- **Money computed from the ledger:** revenue, gross profit, cars sold, and per-car averages over any period, receivables and payables with one-tap payment recording, and an expenses view where every cost carries its vendor and invoice.

![How a car and its money flow through Flux](/images/flux/flow.svg)

## Titles became an operation

Titles are where dealer money quietly gets stuck: an auction holds payment over paper they claim they never received, a county filing slips past its deadline into penalties, a ship sails without the document it legally needs. Flux gives titles their own hub built around four questions: do we have it, who owes it to us, who are we late to, and where did we send it.

Every incoming title carries the correct clock. A car announced "title present" is owed in 3 business days, "title absent" in 30 calendar days, and every connected platform feeds these statuses automatically, including tracking numbers that were sitting unread in auction reports. Retail deals walk the Texas 130-U county filing to its 30-day deadline with the actual penalty amounts shown, export cars count back 72 hours from the sail date because U.S. Customs requires the title with the carrier, and when a platform still reports "not received" days after a title shipped, a dispute queue puts your tracking number and their claim side by side. Every title keeps a full history of who received it, who sent it, and what each auction reported along the way.

## Plugged into the auction ecosystem

Inventory flows in on its own from five platforms. An OpenLane connector syncs purchases and sales live, EdgePipeline purchases auto-sync twice a day and bring each car's auction photo with them, and Manheim, ADESA, and ACV purchase and sales reports import with buy prices, fees, transport, and title status mapped automatically. Imports preview before anything saves: rows match on VIN plus purchase date, so a true re-buy is distinguished from a duplicate, cars already in stock are skipped, and every row has a checkbox so you approve exactly what comes in.

Re-uploading a report is not just safe, it reconciles: a payable flips to paid when the sheet says the auction was paid, titles advance when the auction releases them, and nothing ever moves backwards or double-records. Each car is stamped with the platform it was bought and sold on, so the inventory and sales lists can answer which platforms bring the best margins. Credentials for live connectors are envelope-encrypted, and a failed sync emails the owner instead of failing silently.

## The arbitration desk

When something is wrong with a car you bought, the claim is a case with a deadline, not a note in a spreadsheet. Flux tracks each arbitration from filing to outcome: the relief sought, the auction's short deadline with one-tap day chips, the filing fee booked as an expense on the car win or lose, and a running case log anyone can pick up. While a case is open nothing changes financially. A won price reduction applies the credit to the car's cost automatically, a won return reverses the purchase and archives the car, and the inventory list carries an arbitration column so disputed cars are visible at a glance.

## The AI layer

Flux's first agent is live: agentic parts sourcing. Describe the problem, such as "driver door won't open from the outside", or type an OBD-II code, and the agent decodes the VIN for fitment, diagnoses the likely parts, and searches eBay, RockAuto, salvage networks, and Amazon for correctly-fitting options. It judges each listing's quality as reliable, fair, or risky and recommends the best value rather than the cheapest junk, with a plain-language note on what each part does. One click logs the chosen part straight onto the car's costs. It shipped hardened like a production feature: prompt-injection defenses, per-user and per-dealership rate limits, and every returned link validated before it renders.

## Paperwork that fills itself

Flux generates the documents a Texas dealer actually owes people, from data already in the system. A retail sale prints a Buyer's Order with the itemized settlement. The monthly and annual Vehicle Inventory Tax filings draw only from the retail entity, so wholesale and export cars never leak onto the wrong company's government forms. A cash sale over $10,000 triggers the IRS Form 8300 helper, which fills the official form from the customer record, applies the "what counts as cash" rules correctly, and produces the customer acknowledgment letter afterward. A customers CRM stores the identity details that make all of this automatic, and SSNs are never stored by design.

## A product, not an internal tool

Flux onboards a stranger. Signup opens a setup wizard that verifies the dealership's address against the federal geocoder as it is typed, pre-fills the Texas 6.25% vehicle sales tax and the county appraisal district from Comptroller data, and lets the dealer define their own board statuses before the first car exists. A searchable in-app Guide explains every workflow in dealer language, four of its how-tos animated. Help & Support rides along on every page with the user's context attached, and the answer arrives by email from a person. The platform operator runs every tenant from an admin console: feature entitlements per dealership (export, integrations, AI), impersonation with an always-visible banner, user provisioning with secure setup links, and tenant deletion double-gated behind typing the dealership's exact name.

## Architecture notes

The rule that keeps the books honest: financials are always computed from the underlying transactions, payments, and expenses, never read from display columns. Title state follows a one-way custody ladder, so a nightly sync can advance what a human recorded but never walk it backwards. The app is server-first Next.js with the App Router and server actions carrying per-action permission checks against the live database, multi-tenant by dealership throughout with defense-in-depth tenant filters on every query, on Neon Postgres with Drizzle ORM. All of it wears the "Warm & Effortless" brand it shares with [the marketing site](/work/flux-website).

## Status

In production at three dealerships with more than 30 staff on it. Five auction platforms feed it, the first AI agent is live, and new phases ship weekly.
