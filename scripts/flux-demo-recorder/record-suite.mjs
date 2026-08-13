// Records the feature clips against the seeded Bluebonnet tenant.
// One browser context per clip → one webm per clip. Mutating beats come last
// inside a clip, and mutating clips run after read-only ones.
import {
  startSession, endSession, sleep, glideClick, glideTo, typeInto, smoothScroll, BASE, login,
} from "./lib.mjs";
import fs from "node:fs";
import path from "node:path";

const RAW = new URL("./raw/", import.meta.url).pathname;
const STATE = new URL("./state-owner.json", import.meta.url).pathname;
fs.mkdirSync(RAW, { recursive: true });

const only = process.argv[2] || null; // run a single clip by name

async function clip(name, fn) {
  if (only && only !== name) return;
  const { browser, context, page } = await startSession({ video: RAW, storageState: STATE });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e.message)));
  try {
    await fn(page);
    await sleep(1200);
  } catch (e) {
    console.error(`CLIP ${name} FAILED:`, e.message?.split("\n")[0]);
  } finally {
    const p = await endSession({ browser, context, page });
    if (p) {
      const dest = path.join(RAW, `${name}.webm`);
      fs.renameSync(p, dest);
      console.log(`CLIP ${name}: ${dest} ${errors.length ? "(pageerrors: " + errors.length + ")" : ""}`);
    }
  }
}

// Refresh the saved session first (cheap, headless, no video).
{
  const { browser, context, page } = await startSession({});
  await login(page, "maria@bluebonnetauto.com", "BluebonnetDemo!26");
  await context.storageState({ path: STATE });
  await browser.close();
}

// ── 1 · Today / Overview ────────────────────────────────────────────────────
await clip("today", async (page) => {
  await page.goto(`${BASE}/dashboard`);
  await page.waitForLoadState("networkidle");
  await sleep(1600);
  // Sweep the four "needs you now" cards.
  const cards = page.locator("main a, main [role=link]").filter({ hasText: /sales|owed to sellers|due to you|titles/i });
  for (const text of [/not done yet/i, /owed to sellers/i, /due to you/i, /overdue or disputed/i]) {
    const c = page.locator("main *:visible", { hasText: text }).last();
    await glideTo(page, c, { pause: 420 }).catch(() => {});
  }
  await smoothScroll(page, 420);
  await sleep(900);
  // Hover a couple of title queue rows, then the profit snapshot below.
  await smoothScroll(page, 500);
  await sleep(1100);
  await smoothScroll(page, 520);
  await sleep(1400);
});

// ── 2 · Money ───────────────────────────────────────────────────────────────
await clip("money", async (page) => {
  await page.goto(`${BASE}/dashboard/finances`);
  await page.waitForLoadState("networkidle");
  await sleep(1500);
  await glideClick(page, page.getByRole("button", { name: /3 months/i }).first(), { after: 1200 }).catch(() => {});
  await glideClick(page, page.getByRole("button", { name: /6 months/i }).first(), { after: 1400 }).catch(() => {});
  await smoothScroll(page, 460);
  await sleep(1200);
  await smoothScroll(page, 460);
  await sleep(1300);
  // Expenses tab: every cost with vendor + invoice.
  await glideClick(page, page.getByRole("button", { name: /^Expenses$/ }).first(), { after: 1600 }).catch(async () => {
    await glideClick(page, page.getByRole("tab", { name: /Expenses/i }).first(), { after: 1600 }).catch(() => {});
  });
  await smoothScroll(page, 400);
  await sleep(1500);
});

// ── 3 · Inventory: sections, live search, board drag ────────────────────────
await clip("inventory", async (page) => {
  await page.goto(`${BASE}/dashboard/inventory`);
  await page.waitForLoadState("networkidle");
  await sleep(1500);
  // Section switcher with counts.
  await glideClick(page, page.getByRole("button", { name: /Retail\s*6/i }).first(), { after: 1100 }).catch(() => {});
  await glideClick(page, page.getByRole("button", { name: /Export\s*2/i }).first(), { after: 1100 }).catch(() => {});
  await glideClick(page, page.getByRole("button", { name: /All sections/i }).first(), { after: 900 }).catch(() => {});
  // Live search narrowing.
  const search = page.locator('input[placeholder*="Search make"]').first();
  await typeInto(page, search, "camry", { delay: 95, after: 1000 });
  await sleep(600);
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.press("Backspace");
  await sleep(700);
  // Board view + drag a card.
  const boardToggle = page.locator("button:has(svg)").filter({ hasNot: page.locator("text=/./") }).last();
  await glideClick(page, boardToggle, { after: 1500 }).catch(() => {});
  const card = page.locator("main [draggable], main [data-dnd-kit-draggable], main div", { hasText: /Camry|Corolla|Silverado/ }).locator("visible=true").last();
  const target = page.locator("main *:visible", { hasText: /^Ready$/ }).last();
  try {
    const cb = await card.boundingBox();
    const tb = await target.boundingBox();
    if (cb && tb) {
      await page.mouse.move(cb.x + cb.width / 2, cb.y + 40, { steps: 16 });
      await sleep(300);
      await page.mouse.down();
      await sleep(250);
      await page.mouse.move(tb.x + tb.width / 2, tb.y + 120, { steps: 30 });
      await sleep(350);
      await page.mouse.up();
      await sleep(1500);
    }
  } catch {}
  await sleep(800);
});

// ── 4 · ⌘K → Manheim import preview (no commit) ─────────────────────────────
await clip("import", async (page) => {
  await page.goto(`${BASE}/dashboard/inventory`);
  await page.waitForLoadState("networkidle");
  await sleep(1400);
  await page.keyboard.press("ControlOrMeta+k");
  await sleep(1100);
  await page.keyboard.type("manheim", { delay: 90 });
  await sleep(1000);
  await page.keyboard.press("Enter");
  await page.waitForLoadState("networkidle");
  await sleep(1800);
  // Feed the exported sheet into the dropzone's file input.
  const fileInput = page.locator('input[type="file"]').first();
  await fileInput.setInputFiles(new URL("./manheim-purchases.csv", import.meta.url).pathname);
  await sleep(2600); // preview builds: new / re-buy / already-in-stock / duplicate
  await smoothScroll(page, 380);
  await sleep(1400);
  await smoothScroll(page, 380);
  await sleep(1800);
});

// ── 5 · Titles: queues, dispute, mark one received ──────────────────────────
await clip("titles", async (page) => {
  await page.goto(`${BASE}/dashboard/titles`);
  await page.waitForLoadState("networkidle");
  await sleep(1600);
  // The four counters.
  for (const t of [/Owed to us/i, /In hand/i, /Owed to others/i, /In transit/i]) {
    await glideTo(page, page.locator("main *:visible", { hasText: t }).last(), { pause: 330 }).catch(() => {});
  }
  // Disputed queue: recorded-vs-platform side by side.
  await glideClick(page, page.getByRole("button", { name: /Disputed/i }).first(), { after: 1600 }).catch(() => {});
  await sleep(900);
  // Back to incoming, mark the overdue Kia received.
  await glideClick(page, page.getByRole("button", { name: /Incoming/i }).first(), { after: 1200 }).catch(() => {});
  const kiaRow = page.locator("main tr, main [role=row], main div", { hasText: /Kia Sorento/i }).last();
  await glideTo(page, kiaRow, { pause: 400 }).catch(() => {});
  const mark = kiaRow.getByRole("button", { name: /Mark received/i }).first();
  await glideClick(page, mark, { after: 1400 }).catch(async () => {
    await glideClick(page, page.getByRole("button", { name: /Mark received/i }).first(), { after: 1400 }).catch(() => {});
  });
  // Confirm dialog if one appears.
  await glideClick(page, page.getByRole("button", { name: /^(Mark received|Confirm|Save|Received)$/i }).last(), { after: 1600 }).catch(() => {});
  await sleep(1200);
});

// ── 6 · Sales: plain-language steppers → record the payment ─────────────────
await clip("sales", async (page) => {
  await page.goto(`${BASE}/dashboard/sold`);
  await page.waitForLoadState("networkidle");
  await sleep(1700);
  // Read the "Not done yet" cards: each spells out what's left.
  await smoothScroll(page, 300);
  await sleep(1000);
  const explorerCard = page.locator("main div, main li", { hasText: /Ford Explorer/i }).last();
  await glideTo(page, explorerCard, { pause: 500 }).catch(() => {});
  const record = page.getByRole("button", { name: /Record the payment/i }).first();
  await glideClick(page, record, { after: 1600 }).catch(() => {});
  // Payment sheet: Money in, amount quick-fill Full, save.
  await glideClick(page, page.getByRole("button", { name: /^Full$/i }).first(), { after: 900 }).catch(() => {});
  const save = page.getByRole("button", { name: /Record|Save payment|Log payment/i }).last();
  await glideClick(page, save, { after: 2200 }).catch(() => {});
  await sleep(1600);
});

console.log("suite done");
