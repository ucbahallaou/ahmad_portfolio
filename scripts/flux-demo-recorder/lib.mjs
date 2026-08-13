// Shared recording toolkit for the Flux portfolio demo clips.
import { chromium } from "playwright";

export const BASE = "http://localhost:3000";

// Injected fake cursor so headless recordings show pointer motion.
const CURSOR_JS = `
(() => {
  if (window.__pwCursorInstalled) return;
  window.__pwCursorInstalled = true;
  const style = document.createElement('style');
  style.textContent = \`
    #pw-cursor {
      position: fixed; top: 0; left: 0; width: 22px; height: 22px;
      pointer-events: none; z-index: 2147483647;
      transform: translate(-4px, -3px);
      transition: opacity .2s ease;
      opacity: 0;
    }
    #pw-cursor svg { display:block; filter: drop-shadow(0 1px 2px rgba(0,0,0,.35)); }
    #pw-cursor.down svg { transform: scale(.86); transform-origin: 6px 4px; }
    nextjs-portal { display: none !important; }
  \`;
  const install = () => {
    (document.head || document.documentElement).appendChild(style);
    const el = document.createElement('div');
    el.id = 'pw-cursor';
    el.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M5.5 3.2 18.6 15.1l-6.2.6 3.4 5.3-2.6 1.5-3.3-5.5-4.4 4.2z" fill="#111" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>';
    document.documentElement.appendChild(el);
    let shown = false;
    document.addEventListener('mousemove', (e) => {
      if (!shown) { el.style.opacity = '1'; shown = true; }
      el.style.left = e.clientX + 'px';
      el.style.top = e.clientY + 'px';
    }, true);
    document.addEventListener('mousedown', () => el.classList.add('down'), true);
    document.addEventListener('mouseup', () => el.classList.remove('down'), true);
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', install);
  } else { install(); }
})();
`;

export async function startSession({ video = null, storageState = undefined } = {}) {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 2,
    storageState,
    ...(video
      ? { recordVideo: { dir: video, size: { width: 1280, height: 800 } } }
      : {}),
  });
  await context.addInitScript(CURSOR_JS);
  const page = await context.newPage();
  return { browser, context, page };
}

export async function endSession({ browser, context, page }) {
  const v = page.video?.();
  await context.close();
  const path = v ? await v.path() : null;
  await browser.close();
  return path;
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Glide the pointer to the element, then click — reads as human on video.
export async function glideClick(page, locator, { pause = 350, after = 600 } = {}) {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  if (!box) throw new Error("no box for locator");
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y, { steps: 22 });
  await sleep(pause);
  await page.mouse.down();
  await sleep(70);
  await page.mouse.up();
  await sleep(after);
}

export async function glideTo(page, locator, { pause = 300 } = {}) {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  if (!box) return;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 20 });
  await sleep(pause);
}

// Click then type with per-key delay (types into the focused element).
// `clear` empties any pre-filled value first (select-all, so it reads natural).
export async function typeInto(page, locator, text, { delay = 55, after = 400, clear = false } = {}) {
  await glideClick(page, locator, { pause: 250, after: 200 });
  if (clear) {
    await page.keyboard.press("ControlOrMeta+A");
    await sleep(120);
  }
  await page.keyboard.type(text, { delay });
  await sleep(after);
}

export async function smoothScroll(page, dy, { steps = 14, stepDelay = 26 } = {}) {
  const per = dy / steps;
  for (let i = 0; i < steps; i++) {
    await page.mouse.wheel(0, per);
    await sleep(stepDelay);
  }
}

export async function login(page, email, password) {
  await page.goto(`${BASE}/login`);
  await page.waitForLoadState("networkidle");
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
  await Promise.all([
    page.waitForURL("**/dashboard**", { timeout: 20000 }),
    page.locator("form").getByRole("button", { name: "Sign in" }).click(),
  ]);
  await page.waitForLoadState("networkidle");
}
