// Take: signup → onboarding wizard (address verify, defaults, TX tax autofill,
// statuses) → dashboard. Creates the real demo tenant while recording.
import {
  startSession, endSession, sleep, glideClick, glideTo, typeInto, BASE,
} from "./lib.mjs";
import fs from "node:fs";

const OUT = new URL("./raw/", import.meta.url).pathname;
fs.mkdirSync(OUT, { recursive: true });

const EMAIL = "maria@bluebonnetauto.com";
const PASSWORD = "BluebonnetDemo!26";

const { browser, context, page } = await startSession({ video: OUT });
try {
  await page.goto(`${BASE}/login`);
  await page.waitForLoadState("networkidle");
  await sleep(900);

  // ── Create account ──
  await glideClick(page, page.getByRole("button", { name: "Create account" }).first());
  await typeInto(page, page.locator("#email"), EMAIL, { delay: 42 });
  await typeInto(page, page.locator("#password"), PASSWORD, { delay: 46, after: 700 });
  await glideClick(page, page.getByRole("button", { name: /^Create account$/ }).last(), { after: 0 });
  await page.waitForURL(/onboarding/, { timeout: 30000 });
  await page.waitForLoadState("networkidle");
  await sleep(1500);

  // ── Welcome → Let's go ──
  await glideClick(page, page.getByRole("button", { name: /Let's go/i }), { after: 1000 });

  // ── Step 1 · Your dealership ──
  const nameInput = page.locator('input[placeholder="e.g. Lone Star Auto Group"]').first();
  await typeInto(page, nameInput, "Bluebonnet Auto Group", { delay: 40, clear: true });
  const phoneInput = page.locator('input[placeholder="(713) 555-0142"]').first();
  await typeInto(page, phoneInput, "(832) 555-0114", { delay: 34 }).catch(() => {});

  // Street with live lookup: type slowly, then pick the Houston suggestion.
  const street = page.locator('input[placeholder="8800 Main St"]').first();
  await typeInto(page, street, "2500 Telephone Rd", { delay: 78, after: 400 });
  const suggestion = page.locator("button", { hasText: /Houston/ }).first();
  await suggestion.waitFor({ state: "visible", timeout: 15000 });
  await sleep(900); // let the viewer read the suggestion list
  await glideClick(page, suggestion, { after: 1400 }); // autofill + Verified tag
  await sleep(900);

  await glideClick(page, page.getByRole("button", { name: /^Continue$/ }), { after: 1300 });

  // ── Step 2 · How you operate ── (keep defaults, set doc fee)
  const docFee = page.locator("label:has-text('Documentation fee')").locator("xpath=following::input[1]");
  await typeInto(page, docFee, "150", { delay: 60 }).catch(() => {});
  await glideClick(page, page.getByRole("button", { name: /^Continue$/ }), { after: 1300 });

  // ── Step 3 · Tax details ── (EIN, then the Texas auto-fill moment)
  const ein = page.locator("label:has-text('EIN')").locator("xpath=following::input[1]");
  await typeInto(page, ein, "82-3456789", { delay: 46 }).catch(() => {});
  const nature = page.locator("label:has-text('Nature of business')").locator("xpath=following::input[1]");
  await typeInto(page, nature, "Used vehicle dealer", { delay: 34 }).catch(() => {});
  const autofill = page.getByRole("button", { name: /Auto-fill from your address/i });
  if (await autofill.isVisible().catch(() => false)) {
    await glideTo(page, autofill);
    await glideClick(page, autofill, { after: 600 });
    // County/appraisal-district fields populate from the Comptroller data.
    await sleep(3500);
    // Scroll so the filled Texas panel is in frame for a beat.
    await page.mouse.wheel(0, 220);
    await sleep(1400);
  }
  await glideClick(page, page.getByRole("button", { name: /^Continue$/ }), { after: 1300 });

  // ── Step 4 · Statuses ── open Retail, add one custom status.
  const retailLane = page.getByRole("button", { name: /retail/i }).first();
  if (await retailLane.isVisible().catch(() => false)) {
    await glideClick(page, retailLane, { after: 900 });
    const addInput = page.locator('input[placeholder*="status" i], input[placeholder*="Add" i]').last();
    if (await addInput.isVisible().catch(() => false)) {
      await typeInto(page, addInput, "At mechanic", { delay: 46 });
      const addBtn = page.getByRole("button", { name: /^Add$/ }).last();
      if (await addBtn.isVisible().catch(() => false)) await glideClick(page, addBtn, { after: 900 });
      else { await page.keyboard.press("Enter"); await sleep(900); }
    }
  }
  const finish = page.getByRole("button", { name: /finish|done|continue/i }).last();
  await glideClick(page, finish, { after: 1500 });

  // Done screen → into the app.
  const enter = page.getByRole("button", { name: /go to|open|start|dashboard|take me/i }).first();
  if (await enter.isVisible().catch(() => false)) {
    await glideClick(page, enter, { after: 0 });
  }
  await page.waitForURL(/dashboard/, { timeout: 20000 }).catch(() => {});
  await page.waitForLoadState("networkidle");
  await sleep(2500);

  await context.storageState({ path: new URL("./state-owner.json", import.meta.url).pathname });
} finally {
  const path = await endSession({ browser, context, page });
  console.log("VIDEO:", path);
}
