// Precise retakes for money / inventory / sales / titles using verified selectors.
import {
  startSession, endSession, sleep, glideClick, glideTo, typeInto, smoothScroll, BASE, login,
} from "./lib.mjs";
import fs from "node:fs";
import path from "node:path";

const RAW = new URL("./raw/", import.meta.url).pathname;
const STATE = new URL("./state-owner.json", import.meta.url).pathname;
const only = process.argv[2] || null;

async function clip(name, fn) {
  if (only && only !== name) return;
  const { browser, context, page } = await startSession({ video: RAW, storageState: STATE });
  try {
    await fn(page);
    await sleep(1000);
  } catch (e) {
    console.error(`CLIP ${name} FAILED:`, e.message?.split("\n")[0]);
  } finally {
    const p = await endSession({ browser, context, page });
    if (p) {
      const dest = path.join(RAW, `${name}.webm`);
      fs.renameSync(p, dest);
      console.log(`CLIP ${name}: ok`);
    }
  }
}

// Fresh session state.
{
  const { browser, context, page } = await startSession({});
  await login(page, "maria@bluebonnetauto.com", "BluebonnetDemo!26");
  await context.storageState({ path: STATE });
  await browser.close();
}

const visibleButton = (page, name) =>
  page.getByRole("button", { name }).locator("visible=true").last();

await clip("money", async (page) => {
  await page.goto(`${BASE}/dashboard/finances`);
  await page.waitForLoadState("networkidle");
  await sleep(1800);
  await glideClick(page, visibleButton(page, "3 months"), { after: 1300 });
  await glideClick(page, visibleButton(page, "6 months"), { after: 1700 });
  await smoothScroll(page, 520);
  await sleep(1700); // who owes you / who you owe with Record in/out
  await smoothScroll(page, 620);
  await sleep(2200); // sales breakdown: purchase → expenses → cost basis → sold for
});

await clip("inventory", async (page) => {
  await page.goto(`${BASE}/dashboard/inventory`);
  await page.waitForLoadState("networkidle");
  await sleep(1600);
  // Sections with live counts.
  await glideClick(page, page.getByRole("button", { name: /^Retail/ }).first(), { after: 1000 });
  await glideClick(page, page.getByRole("button", { name: /^Export/ }).first(), { after: 1000 });
  await glideClick(page, page.getByRole("button", { name: /^Wholesale/ }).first(), { after: 1000 });
  // Live search narrows with a match count.
  const search = page.locator('input[placeholder*="Search make"]').first();
  await typeInto(page, search, "ram", { delay: 110, after: 900 });
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.press("Backspace");
  await sleep(600);
  // Board view: drag the Accord from "Just purchased" into "Ready".
  await glideClick(page, page.locator('button[aria-label="Board view"]'), { after: 1800 });
  const card = page.locator("main *:visible", { hasText: /2014 Honda Accord/ }).last();
  const readyHeader = page.locator("main *:visible", { hasText: /^Ready/ }).last();
  const cb = await card.boundingBox();
  const rb = await readyHeader.boundingBox();
  if (cb && rb) {
    await page.mouse.move(cb.x + cb.width / 2, cb.y + 30, { steps: 18 });
    await sleep(350);
    await page.mouse.down();
    await page.mouse.move(cb.x + cb.width / 2 + 14, cb.y + 34, { steps: 4 }); // dnd-kit activation
    await sleep(200);
    await page.mouse.move(rb.x + rb.width / 2, rb.y + 150, { steps: 32 });
    await sleep(400);
    await page.mouse.up();
    await sleep(1800);
  }
});

await clip("sales", async (page) => {
  await page.goto(`${BASE}/dashboard/sold`);
  await page.waitForLoadState("networkidle");
  await sleep(1500);
  await glideClick(page, page.getByRole("button", { name: /Not done yet/ }).first(), { after: 1400 });
  await smoothScroll(page, 260);
  await sleep(800);
  // The Explorer card: "Get paid — $13,400 still owed by Baytown Motors LLC · title 8 days late".
  const explorer = page.locator("main *:visible", { hasText: /2016 Ford Explorer/ }).last();
  await glideTo(page, explorer, { pause: 900 });
  // Its Record-the-payment button is the 2nd of the three on this tab (RAV4, Explorer, Outback).
  await glideClick(page, page.getByRole("button", { name: "Record the payment" }).nth(1), { after: 1600 });
  await glideClick(page, visibleButton(page, "Full"), { after: 1100 }).catch(() => {});
  for (const name of [/Record payment/i, /^Record$/i, /Save/i, /Log/i]) {
    const b = page.getByRole("button", { name }).locator("visible=true").last();
    if (await b.isVisible().catch(() => false)) { await glideClick(page, b, { after: 2000 }); break; }
  }
  await sleep(1800); // the card's stepper flips: Get paid ✓ → next: Send the title
});

await clip("titles", async (page) => {
  await page.goto(`${BASE}/dashboard/titles`);
  await page.waitForLoadState("networkidle");
  await sleep(1700);
  for (const t of [/Owed to us/i, /In hand/i, /Owed to others/i, /In transit/i]) {
    await glideTo(page, page.locator("main *:visible", { hasText: t }).last(), { pause: 300 }).catch(() => {});
  }
  // Disputed queue: what you recorded vs what the platform says.
  await glideClick(page, page.getByRole("button", { name: /Disputed/ }).first(), { after: 1500 });
  const dispute = page.locator("main *:visible", { hasText: /Honda Civic/ }).last();
  await glideTo(page, dispute, { pause: 1500 }).catch(() => {});
  // Back to incoming: the export Mercedes is 8 days overdue — mark it received.
  await glideClick(page, page.getByRole("button", { name: /Incoming/ }).first(), { after: 1300 });
  const merc = page.locator("main tr:visible, main [role=row]:visible", { hasText: /Mercedes/ }).last();
  await glideTo(page, merc, { pause: 500 }).catch(() => {});
  const mark = merc.getByRole("button", { name: /Mark received/i }).first();
  if (await mark.isVisible().catch(() => false)) {
    await glideClick(page, mark, { after: 1200 });
  } else {
    await glideClick(page, page.getByRole("button", { name: /Mark received/i }).nth(1), { after: 1200 });
  }
  await glideClick(page, page.getByRole("button", { name: /^(Mark received|Confirm|Save|Received)$/i }).locator("visible=true").last(), { after: 1500 }).catch(() => {});
  await sleep(1400);
});

console.log("retakes done");
