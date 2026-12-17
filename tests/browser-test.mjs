// Real-browser check of the running stack: every page loads without console errors and with its content, links and images work,
// the builder reacts, search finds Thai text, the phone layout does not scroll sideways. Screenshots go to /shots.
// Run: sh tests/run-browser.sh   (Playwright in a throwaway container, against `docker compose up`)
import { chromium } from 'playwright';

const BASE = process.env.BASE ?? 'http://host.docker.internal:8650';
const problems = [];
const bad = (m) => { problems.push(m); console.log('FAIL', m); };

const browser = await chromium.launch();

const L = {
  th: { dark: 'โหมดมืด', menu: 'เมนู', anchor: 'งานค้างอยู่ใน-pending', gpuWarn: 'ขอ GPU ต้องใช้พาร์ติชัน gpu', q: 'โควตา', hero: 'KKU' },
  en: { dark: 'Dark mode', menu: 'Menu', anchor: 'job-stuck-in-pending', gpuWarn: 'Requesting a GPU requires the gpu partition', q: 'quota', hero: 'KKU' },
};
const errors = [];
const watch = (page) => {
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
};
const open = async (lang, viewport) => {
  const ctx = await browser.newContext({ viewport });
  await ctx.addInitScript((l) => { try { localStorage.setItem('kku.docs.lang', l); } catch {} }, lang);
  const page = await ctx.newPage();
  watch(page);
  return page;
};

for (const lang of ['th', 'en']) {
const T = L[lang];
const page = await open(lang, { width: 1280, height: 900 });
console.log(`== ${lang} ==`);
const nav = await (await fetch(`${BASE}/api/nav`)).json();
const slugs = nav.flatMap((g) => g.items.map((i) => i.slug));

for (const path of ['/', ...slugs.map((s) => '/' + s)]) {
  errors.length = 0;
  await page.goto(BASE + path, { waitUntil: 'networkidle' });
  const h1 = path === '/' ? '.hero h1' : 'article h1';
  if (!(await page.$(h1))) { bad(`${path}: no heading`); continue; }
  if (errors.length) bad(`${path} console errors: ${errors.join(' | ')}`);
  for (const i of await page.$$eval('img', (is) => is.map((i) => ({ src: i.currentSrc, ok: i.complete && i.naturalWidth > 0 })))) if (!i.ok) bad(`${path} broken image ${i.src}`);
  if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) bad(`${path} scrolls sideways on desktop`);
}
console.log(`checked ${slugs.length + 1} pages`);
await page.goto(BASE + '/', { waitUntil: 'networkidle' });
if (!(await page.$('.home svg'))) bad(`${lang}: home has no system diagram`);
if ((await page.$$('.home .sf .lane')).length !== 2) bad(`${lang}: home has no /scratch comparison diagram`);
if (!(await page.$('.home a[href="/slurm/scratch"]'))) bad(`${lang}: home has no link to the /scratch page`);
await page.waitForTimeout(2500);
await (await page.$('.home .sf')).screenshot({ path: `/shots/${lang}-scratch.png` });
const homeText = await page.textContent('.home');
if (lang === 'en' && /[\u0E00-\u0E7F]/.test(homeText)) bad('en home still contains Thai');
if (lang === 'th' && !/[\u0E00-\u0E7F]/.test(homeText)) bad('th home has no Thai');
// the Slurm animation: it moves on its own, the steps can be picked, and the job token really changes place
const posOf = () => page.evaluate(() => document.querySelector('.tok.mine').style.transform);
await page.click('.anim .dots button:nth-child(1)');
const p0 = await posOf();
await page.click('.anim .dots button:nth-child(4)');
if ((await posOf()) === p0) bad(`${lang}: animation token did not move`);
if (!(await page.textContent('.anim .chip')).includes('RUNNING')) bad(`${lang}: step 4 is not RUNNING`);
await page.click('.anim .play');
const s1 = await page.textContent('.anim .num');
await page.waitForTimeout(4500);
if ((await page.textContent('.anim .num')) === s1) bad(`${lang}: animation does not advance by itself`);
if (lang === 'en' && /[฀-๿]/.test(await page.textContent('.anim'))) bad('en animation still contains Thai');
await page.click('.anim .dots button:nth-child(4)');
await page.waitForTimeout(1500);
await (await page.$('.anim')).screenshot({ path: `/shots/${lang}-anim-run.png` });
await page.click('.anim .dots button:nth-child(6)');
await page.waitForTimeout(1500);
await (await page.$('.anim')).screenshot({ path: `/shots/${lang}-anim-end.png` });
if (/jupyter/i.test(await page.textContent('body'))) bad(`${lang}: Jupyter mentioned on home`);


// a link inside the content navigates without a reload, and a hash link lands on its heading
await page.goto(BASE + '/slurm/concepts', { waitUntil: 'networkidle' });
await page.click('.prose a[href^="/help/troubleshooting"]');
await page.waitForURL(/troubleshooting#/);
await page.waitForTimeout(300);
const top = await page.evaluate((a) => document.getElementById(a)?.getBoundingClientRect().top ?? -1, T.anchor);
if (top < 0 || top > 200) bad(`hash link did not scroll to its heading (top=${top})`);

// what-is-hpc: the job-flow diagram is drawn, /scratch links to its explanation, the portal link opens a new tab without https://
await page.goto(BASE + '/start/what-is-hpc', { waitUntil: 'networkidle' });
if (!(await page.$('article svg'))) bad(`${lang}: what-is-hpc has no job-flow diagram`);
if ((await page.$$('article a[href="/slurm/scratch"]')).length < 2) bad(`${lang}: what-is-hpc should invite readers to the /scratch page`);
await page.click('article table a[href="/slurm/scratch"]');
await page.waitForURL(/slurm\/scratch/);
await page.goto(BASE + '/start/access', { waitUntil: 'networkidle' });
const pl = await page.$eval('article table a[target="_blank"]', (a) => ({ text: a.textContent, rel: a.rel }));
if (/^https?:/.test(pl.text) || !pl.rel.includes('noopener')) bad(`${lang}: portal link on access page is ${JSON.stringify(pl)}`);

// copy button
await page.goto(BASE + '/start/first-job', { waitUntil: 'networkidle' });
// the test address is plain HTTP, so the browser hides the real clipboard: stand in for it and read what the page wrote
await page.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => { window.__clip = t; }, readText: async () => window.__clip ?? '' }, configurable: true }); });
await page.click('.code .copy');
const clip = await page.evaluate(() => window.__clip ?? '');
if (!clip.includes('mkdir -p ~/hpc-lab')) bad(`copy button copied: ${clip}`);
await page.screenshot({ path: `/shots/${lang}-first-job.png`, fullPage: true });

// job states diagram
await page.goto(BASE + '/slurm/concepts', { waitUntil: 'networkidle' });
if ((await page.$$('.js .end')).length !== 5) bad(`${lang}: concepts page has no job-states diagram`);
await (await page.$('.js')).screenshot({ path: `/shots/${lang}-states.png` });
// job array and MPI diagrams
await page.goto(BASE + '/slurm/arrays', { waitUntil: 'networkidle' });
if ((await page.$$('.af .row')).length !== 4) bad(`${lang}: arrays page has no array diagram`);
await (await page.$('.af')).screenshot({ path: `/shots/${lang}-array.png` });
await page.goto(BASE + '/guide/mpi', { waitUntil: 'networkidle' });
if ((await page.$$('.mf .rank')).length !== 8) bad(`${lang}: MPI page has no process diagram`);
await (await page.$('.mf')).screenshot({ path: `/shots/${lang}-mpi.png` });
// every in-page link on the software catalogue points at a heading that exists
for (const path of ['/software/installed', '/software/modules']) {
  await page.goto(BASE + path, { waitUntil: 'networkidle' });
  const lost = await page.$$eval('article a[href^="#"]', (as) => as.map((a) => decodeURIComponent(a.getAttribute('href').slice(1))).filter((id) => !document.getElementById(id)));
  if (lost.length) bad(`${lang}: ${path} links to missing headings: ${lost.join(', ')}`);
}
await page.screenshot({ path: `/shots/${lang}-catalog.png`, fullPage: true });
// the labs page: a plain link at the top of the side menu and a banner on the home page
await page.goto(BASE + '/', { waitUntil: 'networkidle' });
if (!(await page.$('aside .req.lab'))) bad(`${lang}: no labs link in the side menu`);
if (!(await page.$('a.labs-banner'))) bad(`${lang}: no labs banner on the home page`);
if (!(await page.isVisible('aside .pinned a[href="/help/troubleshooting"]'))) bad(`${lang}: the help links are not visible under the labs link`);
await page.click('a.labs-banner');
await page.waitForSelector('article h2');
if (!page.url().endsWith('/labs')) bad(`${lang}: the labs banner does not open /labs`);
// the ready-made AI prompt: linked under the request links, one copy button, and it holds nothing private
await page.goto(BASE + '/', { waitUntil: 'networkidle' });
if (!(await page.$('aside .req.ai'))) bad(`${lang}: no AI prompt link under the request links`);
if ((await page.$$('aside .group-head[aria-expanded="true"]')).length) bad(`${lang}: a menu group starts open`);
await page.click('aside .req.ai');
await page.waitForSelector('article .code button.copy');
const prompt = await page.textContent('article pre code');
if (prompt.length < 3000) bad(`${lang}: AI prompt looks too short`);
if (/password\s*[:=]|10\.\d+\.\d+\.\d+|192\.168\.|@kku\.ac\.th/i.test(prompt)) bad(`${lang}: AI prompt contains something private`);
await page.screenshot({ path: `/shots/${lang}-ai-prompt.png` });
// home page: "start in 3 steps"; code blocks: "copy commands only" removes the # comments, the plain copy keeps them
await page.goto(BASE + '/', { waitUntil: 'networkidle' });
if ((await page.$$('.steps .step')).length !== 3) bad(`${lang}: home page has no 3 start steps`);
if (!(await page.textContent('.steps .cmd')).startsWith('ssh ')) bad(`${lang}: step 2 does not show the ssh command`);
await (await page.$('.steps')).screenshot({ path: `/shots/${lang}-steps.png` });
await page.goto(BASE + '/basics/terminal', { waitUntil: 'networkidle' });
await page.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => { window.__clip = t; }, readText: async () => window.__clip ?? '' }, configurable: true }); });
const cleanBtn = await page.$('.code button[data-clean="1"]');
if (!cleanBtn) bad(`${lang}: no "copy commands only" button on /basics/terminal`);
else {
  const block = await cleanBtn.evaluateHandle((b) => b.closest('.code'));
  await block.asElement().screenshot({ path: `/shots/${lang}-copy-buttons.png` });
  await cleanBtn.click();
  await page.waitForTimeout(200);
  const clean = await page.evaluate(() => navigator.clipboard.readText());
  if (/(^|\s)#(\s|$)/m.test(clean)) bad(`${lang}: "copy commands only" still holds comments:\n${clean}`);
  if (clean.trim().length < 3) bad(`${lang}: "copy commands only" copied nothing`);
  await (await block.asElement().$('button.copy:not([data-clean])')).click();
  await page.waitForTimeout(200);
  const full = await page.evaluate(() => navigator.clipboard.readText());
  if (!/(^|\s)#\s/m.test(full) || full.length <= clean.length) bad(`${lang}: the plain copy lost its comments`);
}
// builder
await page.goto(BASE + '/start/builder', { waitUntil: 'networkidle' });
await page.selectOption('.builder select', 'gpu');
await page.fill('.builder label:nth-of-type(6) input', '1');
let out = await page.textContent('.builder pre');
if (!out.includes('--gres=gpu:1')) bad(`builder output wrong:\n${out}`);
await page.selectOption('.builder select', 'short');
if (!(await page.textContent('.builder')).includes(T.gpuWarn)) bad('builder did not warn about GPU on short');
await page.screenshot({ path: `/shots/${lang}-builder.png` });

// search
await page.goto(BASE + '/', { waitUntil: 'networkidle' });
await page.keyboard.press('Control+k');
await page.fill('.box input', T.q);
await page.waitForSelector('.box li button');
const n = await page.$$eval('.box li button', (b) => b.length);
if (n < 1) bad(`search found nothing for ${T.q}`);
await page.screenshot({ path: `/shots/${lang}-search.png` });
await page.keyboard.press('Enter');
await page.waitForURL((u) => u.pathname !== '/');

// screenshots: light, dark, phone
for (const [name, path] of [['home', '/'], ['job-script', '/slurm/job-script'], ['troubleshooting', '/help/troubleshooting'], ['what-is-hpc', '/start/what-is-hpc'], ['access', '/start/access']]) {
  await page.goto(BASE + path, { waitUntil: 'networkidle' });
  await page.screenshot({ path: `/shots/${lang}-${name}.png`, fullPage: ['home', 'what-is-hpc'].includes(name) });
}
await page.click(`button[aria-label="${T.dark}"]`);
await page.goto(BASE + '/start/first-job', { waitUntil: 'networkidle' });
await page.screenshot({ path: `/shots/${lang}-first-job-dark.png` });
await page.goto(BASE + '/', { waitUntil: 'networkidle' });
await page.screenshot({ path: `/shots/${lang}-home-dark.png` });

const phone = await open(lang, { width: 390, height: 800 });
for (const path of ['/', '/slurm/job-script', '/help/troubleshooting', '/start/first-job', '/start/builder']) {
  await phone.goto(BASE + path, { waitUntil: 'networkidle' });
  if (await phone.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) bad(`${path} scrolls sideways on a phone`);
}
await phone.goto(BASE + '/', { waitUntil: 'networkidle' });
await phone.screenshot({ path: `/shots/${lang}-home-phone.png` });
await phone.click(`button[aria-label="${T.menu}"]`);
await phone.waitForTimeout(300);
await phone.screenshot({ path: `/shots/${lang}-menu-phone.png` });

await page.context().close();
}

// the toggle switches language in place and remembers it
{
  const page = await open('th', { width: 1280, height: 900 });
  await page.goto(BASE + '/start/first-job', { waitUntil: 'networkidle' });
  await page.click('.seg button:has-text("EN")');
  await page.waitForFunction(() => /[A-Za-z]/.test(document.querySelector('article h1')?.textContent ?? '') && !/[\u0E00-\u0E7F]/.test(document.querySelector('article h1').textContent));
  if (await page.evaluate(() => localStorage.getItem('kku.docs.lang')) !== 'en') bad('language choice not remembered');
}

await browser.close();
if (problems.length) { console.log(`\n${problems.length} problem(s)`); process.exit(1); }
console.log('browser test passed');
