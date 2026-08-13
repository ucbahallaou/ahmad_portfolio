// Inventory take, probe-faithful: plain clicks (with cursor glides between),
// then the exact drag sequence that lands headless.
import { startSession, endSession, sleep, glideTo, BASE, login } from "./lib.mjs";
import fs from "node:fs";
import path from "node:path";

const RAW = new URL("./raw/", import.meta.url).pathname;
const STATE = new URL("./state-owner.json", import.meta.url).pathname;

{
  const { browser, context, page } = await startSession({});
  await login(page, "maria@bluebonnetauto.com", "BluebonnetDemo!26");
  await context.storageState({ path: STATE });
  await browser.close();
}

const { browser, context, page } = await startSession({ video: RAW, storageState: STATE });
try {
  await page.goto(`${BASE}/dashboard/inventory`);
  await page.waitForLoadState("networkidle");
  await sleep(1500);

  const softClick = async (locator, after = 900) => {
    await glideTo(page, locator, { pause: 240 });
    await locator.click();
    await sleep(after);
  };

  await softClick(page.getByRole("button", { name: /^Retail/ }).first(), 950);
  await softClick(page.getByRole("button", { name: /^Export/ }).first(), 950);
  await softClick(page.getByRole("button", { name: /^Wholesale/ }).first(), 950);

  const search = page.locator('input[placeholder*="Search make"]').first();
  await glideTo(page, search, { pause: 200 });
  await search.click();
  await page.keyboard.type("ram", { delay: 110 });
  await sleep(900);
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.press("Backspace");
  await search.blur().catch(() => {});
  await sleep(500);

  await softClick(page.locator('button[aria-label="Board view"]'), 800);
  // Let every queued RSC refresh from the section/search URL updates finish —
  // a board remount mid-drag silently kills the drag.
  await page.waitForLoadState("networkidle").catch(() => {});
  await sleep(2400);

  const rectOf = (matchText) =>
    page.evaluate((matchText) => {
      const el = [...document.querySelectorAll("main *")].find((e) => {
        const t = e.textContent?.trim() || "";
        if (!t.includes(matchText)) return false;
        const r = e.getBoundingClientRect();
        return r.height > 60 && r.height < 200 && r.width > 150 && r.width < 340;
      });
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.x, y: r.y, w: r.width, h: r.height };
    }, matchText);

  const acc = await rectOf("2014 Honda Accord");
  const yuk = await rectOf("2017 GMC Yukon");
  if (acc && yuk) {
    const fx = acc.x + acc.w / 2, fy = acc.y + acc.h - 18;
    await page.mouse.move(fx, fy, { steps: 14 });
    await page.mouse.down();
    await sleep(300);
    // Single discrete jumps: screencast coalesces rapid tiny moves, and the
    // sensor needs a clean >5px pointermove to activate.
    await page.mouse.move(fx, fy + 30);
    await sleep(350);
    const tx = yuk.x + yuk.w / 2, ty = yuk.y + yuk.h / 2;
    for (let i = 1; i <= 10; i++) {
      await page.mouse.move(fx + ((tx - fx) * i) / 10, fy + 30 + ((ty - fy - 30) * i) / 10);
      await sleep(90);
    }
    await sleep(600);
    await page.mouse.up();
    await sleep(2200);
  }
  const landed = await page.evaluate(() =>
    [...document.querySelectorAll("main *")].some((el) => {
      const t = el.textContent?.trim() || "";
      return t.startsWith("Ready") && el.getBoundingClientRect().width > 200 && t.includes("2014 Honda Accord");
    })
  );
  console.log("LANDED:", landed);
} finally {
  const p = await endSession({ browser, context, page });
  if (p) {
    fs.renameSync(p, path.join(RAW, "inventory.webm"));
    console.log("saved");
  }
}
