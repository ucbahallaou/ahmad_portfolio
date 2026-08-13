# Flux demo recorder

The toolkit that produced `public/media/flux-dealer-os/*`. It records the real
Flux app (../flux_app) running against a **throwaway local Postgres seeded with
fake data**, so no production or customer data ever appears in the videos.

## One-time setup

```bash
# 1. Local Postgres (any 17.x) on port 54329, TCP only
initdb -D /tmp/fluxpg -U flux --auth=trust
pg_ctl -D /tmp/fluxpg -o "-p 54329 -c unix_socket_directories=''" start
createdb -h 127.0.0.1 -p 54329 -U flux flux_demo

# 2. Push the app schema (from flux_app; needs `npm i --no-save pg` there)
npx drizzle-kit push --config <a config pointing schema at src/lib/schema.ts \
  and url at postgresql://flux@127.0.0.1:54329/flux_demo> --force

# 3. Point flux_app at it: .env.local with
#    DATABASE_URL=postgresql://flux@127.0.0.1:54329/flux_demo
#    plus empty RESEND_API_KEY / MS_GRAPH_* / ADMIN_NOTIFY_EMAIL (no real email).
#    flux_app's db.ts speaks neon-http only; recording used a temporary
#    node-postgres shim there (see the session that produced these videos).

# 4. In this directory
npm init -y && npm i playwright pg && npx playwright install chromium
```

## Produce the tenant + data

1. `node record-onboarding.mjs` — signs up maria@bluebonnetauto.com
   (BluebonnetDemo!26) through the real wizard and records it. Creates the
   "Bluebonnet Auto Group" tenant.
2. `node seed.mjs` — fills the tenant with the fake fleet: 28 cars, six months
   of sales, titles in every queue state, arbitration cases, customers, an
   export shipment, and an EdgePipeline connection.

## Record + encode

- `node record-suite.mjs [clip]` and `node retakes.mjs [clip]` — today, money,
  inventory, import, titles, sales.
- `node retake-inventory2.mjs` — inventory with the board drag (cards' links
  stopPropagation on pointerdown, so drags must start on the card's bottom row;
  fresh page load before the drag, extra URL-state navigation kills it).
- `node record-parts.mjs` — AI parts sourcing (needs OpenAI credits on the key
  in flux_app/.env; skipped in the shipped set because the account had none).
- `bash encode.sh` — webm → 1280x800 h264 mp4 + poster jpgs straight into
  `public/media/flux-dealer-os/`.

`manheim-purchases.csv` is the fabricated import fixture (3 new, 1 re-buy,
1 duplicate) used by the import clip.
