// Device and browser matrix: every page, both languages, on phones, tablets, laptops and big screens, in Chromium, Firefox and WebKit (Safari's engine).
// Checks per page: it loads without console errors, nothing makes the page scroll sideways (wide tables and code scroll inside their own box),
// the menu is reachable on narrow screens, images load, and text stays readable (no tiny fonts on phones). Screenshots go to /shots/devices.
// Run: sh tests/run-devices.sh   (Playwright in a throwaway container, against `docker compose up`)
import { chromium, firefox, webkit, devices } from 'playwright';

const BASE = process.env.BASE ?? 'http://host.docker.internal:8650';
const problems = [];
const bad = (m) => { problems.push(m); console.log('FAIL', m); };
const engines = { chromium, firefox, webkit };

// [label, engine, context options]. Playwright's device descriptors carry the real screen size, pixel ratio, touch and user agent.
const MATRIX = [
  ['phone-small-iphone-se', 'webkit', devices['iPhone SE']],
  ['phone-iphone-14', 'webkit', devices['iPhone 14']],
  ['phone-iphone-14-landscape', 'webkit', devices['iPhone 14 landscape']],
  ['phone-android-pixel-7', 'chromium', devices['Pixel 7']],
  ['phone-android-small-galaxy', 'chromium', devices['Galaxy S9+']],
  ['tablet-ipad', 'webkit', devices['iPad (gen 7)']],
  ['tablet-ipad-pro-landscape', 'webkit', devices['iPad Pro 11 landscape']],
  ['tablet-android', 'chromium', devices['Galaxy Tab S4']],
  ['laptop-1366', 'chromium', { viewport: { width: 1366, height: 768 } }],
  ['desktop-1920', 'chromium', { viewport: { width: 1920, height: 1080 } }],
  ['desktop-2560', 'chromium', { viewport: { width: 2560, height: 1440 } }],
  ['desktop-firefox-1280', 'firefox', { viewport: { width: 1280, height: 800 } }],
  ['phone-width-firefox-360', 'firefox', { viewport: { width: 360, height: 740 } }],
  ['desktop-safari-1440', 'webkit', { viewport: { width: 1440, height: 900 } }],
];
const SHOT_PAGES = { '/': 'home', '/start/first-job': 'first-job', '/software/installed': 'catalog', '/slurm/arrays': 'array' };
const MENU = { th: 'เมนู', en: 'Menu' };

const nav = await (await fetch(`${BASE}/api/nav`)).json();
const paths = ['/', ...nav.flatMap((g) => g.items.map((i) => '/' + i.slug))];

// the elements that stick out past the right edge of the screen without sitting inside a box that scrolls on its own
const overflowers = () => {
  const vw = window.innerWidth;
  const scrolls = (el) => { for (let p = el.parentElement; p; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden') return true; } return false; };
  const out = [];
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0 || r.right <= vw + 1) continue;
    const cs = getComputedStyle(el);
    if (cs.position === 'fixed' || cs.visibility === 'hidden' || cs.display === 'none') continue;
    if (scrolls(el)) continue;
    out.push(`${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/)[0] : ''} right=${Math.round(r.right)} vw=${vw}`);
    if (out.length >= 3) break;
  }
  return out;
};

for (const [label, engine, opts] of MATRIX) {
  let browser;
  try { browser = await engines[engine].launch(); } catch (e) { bad(`${label}: cannot start ${engine}: ${e.message.split('\n')[0]}`); continue; }
  for (const lang of ['th', 'en']) {
    const ctx = await browser.newContext(opts);
    await ctx.addInitScript((l) => { try { localStorage.setItem('kku.docs.lang', l); } catch {} }, lang);
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(String(e)));
    const vw = page.viewportSize().width;
    let n = 0;
    for (const path of paths) {
      errors.length = 0;
      try { await page.goto(BASE + path, { waitUntil: 'networkidle', timeout: 30000 }); } catch (e) { bad(`${label} ${lang} ${path}: did not load (${e.message.split('\n')[0]})`); continue; }
      n++;
      const h1 = path === '/' ? '.hero h1' : 'article h1';
      if (!(await page.$(h1))) { bad(`${label} ${lang} ${path}: no heading`); continue; }
      if (errors.length) bad(`${label} ${lang} ${path}: console errors: ${errors.slice(0, 2).join(' | ')}`);
      if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) {
        const who = await page.evaluate(overflowers);
        bad(`${label} ${lang} ${path}: scrolls sideways (${who.join('; ') || 'unknown element'})`);
      }
      const broken = await page.$$eval('img', (is) => is.filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src));
      if (broken.length) bad(`${label} ${lang} ${path}: broken images ${broken.join(', ')}`);
      if (vw <= 700) {
        const tiny = await page.evaluate(() => { let c = 0; for (const el of document.querySelectorAll('article p, article li, article td')) { if (parseFloat(getComputedStyle(el).fontSize) < 13) c++; } return c; });
        if (tiny) bad(`${label} ${lang} ${path}: ${tiny} text elements are smaller than 13px`);
      }
      if (SHOT_PAGES[path] && lang === 'th') await page.screenshot({ path: `/shots/devices/${label}-${SHOT_PAGES[path]}.png`, fullPage: false });
    }
    // on a narrow screen the sidebar is behind the menu button, and it opens
    if (vw <= 900) {
      await page.goto(BASE + '/', { waitUntil: 'networkidle' });
      const btn = await page.$(`button[aria-label="${MENU[lang]}"]`);
      if (!btn || !(await btn.isVisible())) bad(`${label} ${lang}: no visible menu button on a ${vw}px screen`);
      else {
        await btn.click();
        await page.waitForTimeout(300);
        await page.click('nav .group-head >> nth=0'); // groups start folded; unfold the first one
        await page.waitForTimeout(200);
        const link = await page.$('nav a[href="/start/first-job"]');
        if (!link || !(await link.isVisible())) bad(`${label} ${lang}: the menu does not show the pages`);
      }
    }
    // search is reachable by keyboard or touch
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    const search = await page.$('input[type="search"], .search input, button[aria-label*="ค้นหา"], button[aria-label*="Search"]');
    if (!search) bad(`${label} ${lang}: no search control`);
    console.log(`${label} / ${lang}: ${n} pages checked`);
    await ctx.close();
  }
  await browser.close();
}
if (problems.length) { console.log(`\n${problems.length} problem(s)`); process.exit(1); }
console.log('\ndevice matrix passed');
