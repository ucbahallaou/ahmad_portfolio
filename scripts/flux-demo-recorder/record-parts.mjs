// The AI parts-sourcing clip: one continuous recording; stdout logs cut points.
import { startSession, endSession, sleep, glideClick, glideTo, typeInto, smoothScroll, BASE, login } from "./lib.mjs";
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
const t0 = Date.now();
const mark = (label) => console.log(`MARK ${label}: ${((Date.now() - t0) / 1000).toFixed(1)}s`);
try {
  await page.goto(`${BASE}/dashboard/inventory/21459280-dce8-45a4-9f72-d0317847ed75`);
  await page.waitForLoadState("networkidle");
  await sleep(1800);
  mark("vehicle-page");

  await glideClick(page, page.getByRole("button", { name: /source parts/i }).or(page.getByRole("link", { name: /source parts/i })).first(), { after: 1800 });
  mark("panel-open");

  const problem = page.locator("textarea").first();
  await glideClick(page, problem, { pause: 250, after: 200 });
  await page.keyboard.type("Driver door won't open from the outside, and an intermittent no-start — single click from the starter area.", { delay: 26 });
  await sleep(700);
  mark("typed");

  await glideClick(page, page.getByRole("button", { name: "Find parts" }), { after: 500 });
  mark("find-clicked");

  // Let the running state show, then wait for completion.
  await sleep(6000);
  mark("running-shown");
  for (let i = 0; i < 60; i++) {
    const done = await page.evaluate(() =>
      /best value|view listing|log as expense/i.test(document.body.innerText)
    );
    if (done) break;
    await sleep(4000);
  }
  mark("results-visible");
  await sleep(2500);
  await smoothScroll(page, 480);
  await sleep(1800);
  await smoothScroll(page, 480);
  await sleep(2000);
  const best = page.locator("main *:visible", { hasText: /best value/i }).last();
  await glideTo(page, best, { pause: 900 }).catch(() => {});
  await sleep(1500);
  mark("end");
} finally {
  const p = await endSession({ browser, context, page });
  if (p) {
    fs.renameSync(p, path.join(RAW, "parts.webm"));
    console.log("saved parts.webm");
  }
}
