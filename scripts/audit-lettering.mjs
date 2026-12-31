// Lettering audit: finds type that leaves its box, sits on other type, or sits on a picture.
//
//   1. start the dev server            (npm run dev)
//   2. node scripts/audit-lettering.mjs [http://localhost:3000] [--quick] [--pages=/about,/products]
//
// It opens every public page in the Chrome already on this machine, at every width from a
// small phone to a wide monitor, and measures each run of text against the box around it and
// against every other run of text. Exit code 1 if anything is found. $0 LOCAL, no dependency.
//
// Why this exists: the display type is sized off the width of the WINDOW, and most of it sits
// in a column that is narrower than the window. That is invisible at the two or three widths
// anyone checks by eye and wrong in between, and a shop with a long name breaks a layout that
// was fine the day before. Run it after adding a retailer or changing a heading size.
//
// What it cannot see: a word a full-page screenshot paints at the wrong size (CLAUDE.md
// § FIELDS), and anything inside the map.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const quick = args.includes('--quick');
const only = args.find((a) => a.startsWith('--pages='))?.slice(8).split(',');
const base = (args.find((a) => a.startsWith('http')) ?? 'http://localhost:3000').replace(/\/$/, '');

const PHONE = quick ? [360, 390] : [320, 360, 375, 390, 414, 430, 540, 640];
const WIDE = quick ? [1024, 1280, 1440] : [768, 820, 1024, 1100, 1180, 1280, 1366, 1440, 1536, 1680, 1920];

// ---- what runs in the page ---------------------------------------------------------------
function audit(opts) {
  return (async () => {
    const pause = (ms) => new Promise((r) => setTimeout(r, ms));
    // The real typeface or nothing. When the dev server cannot reach Google Fonts it quietly
    // serves a fallback with different letter widths, and every measurement below is then of
    // a page nobody will ever see.
    await document.fonts.ready;
    if (![...document.fonts].some((f) => f.family.replace(/"/g, '') === 'Archivo' && f.status === 'loaded')) return { nofont: true };
    // The phone menu opens OVER the page, so it is only opened when it is the thing being measured.
    document.querySelectorAll('details').forEach((d) => (d.open = opts.root === 'header' || !d.closest('header')));
    if (!opts.settled) {
      const H = document.documentElement.scrollHeight;
      for (let y = 0; y < H; y += 700) { scrollTo(0, y); await pause(40); }
    }
    scrollTo(0, 0);
    await pause(250);

    const W = document.documentElement.clientWidth;
    const root = opts.root ? document.querySelector(opts.root) : document.body;
    if (!root) return { overflow: [], overlap: [], image: [], page: 0 };

    const cut = (cs) => /hidden|clip/.test(cs.overflowX);
    const skip = (el) => {
      // A closed <details> keeps its contents laid out but unpainted, so they still measure.
      if (el.checkVisibility && !el.checkVisibility()) return true;
      for (let p = el; p && p !== document.documentElement; p = p.parentElement) {
        const cs = getComputedStyle(p);
        if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return true;
        if (cs.position === 'fixed' && opts.root !== '#age-gate') return true; // pinned bars: audited by hand
        if (cs.textOverflow === 'ellipsis') return true; // cut short on purpose
        if (p.classList.contains('sr-only') || p.tagName === 'NEXTJS-PORTAL') return true;
        if (opts.root !== '#age-gate' && p.id === 'age-gate') return true;
        if (p.namespaceURI === 'http://www.w3.org/2000/svg') return true;
        if (p.classList.contains('maplibregl-map') || p.classList.contains('marquee-track')) return true;
        // A strip that is meant to be swiped runs off the screen by design.
        if (/auto|scroll/.test(cs.overflowX) && p.scrollWidth > p.clientWidth + 2) return true;
        if (cs.clip === 'rect(0px, 0px, 0px, 0px)' || cs.clipPath === 'inset(50%)') return true;
      }
      return false;
    };
    const decor = (el) => Boolean(el.closest('[aria-hidden="true"]'));
    const label = (el) => (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 36);
    const tag = (a) => `<${a.tagName.toLowerCase()}${a.id ? '#' + a.id : ''}.${String(a.className).split(/\s+/).slice(0, 2).join('.')}>`;
    const where = (el) => {
      const s = el.closest('section,footer,header,nav,form,article,[id]');
      return s ? s.id || s.getAttribute('aria-labelledby') || s.tagName.toLowerCase() : '';
    };

    const items = [];
    const byEl = new Map();
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.nodeValue.trim()) continue;
      const el = n.parentElement;
      if (!el || skip(el)) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) {
        if (r.width < 2 || r.height < 2) continue;
        // The rect is the font's whole line box. Capitals occupy roughly the middle 60% of it,
        // and that is the part that reads as touching.
        const ink = { l: r.left, r: r.right, t: r.top + r.height * 0.2 + scrollY, b: r.bottom - r.height * 0.21 + scrollY };
        if (!byEl.has(el)) byEl.set(el, []);
        byEl.get(el).push(ink);
        items.push({ el, ink });
      }
    }

    const out = { overflow: [], overlap: [], image: [], page: Math.max(0, document.documentElement.scrollWidth - W) };

    // 1. Out of its box. Walk up from the text to the first thing that draws an edge.
    for (const [el, rects] of byEl) {
      const L = Math.min(...rects.map((r) => r.l)), R = Math.max(...rects.map((r) => r.r));
      const T = Math.min(...rects.map((r) => r.t)), B = Math.max(...rects.map((r) => r.b));
      if (R > W + 1 || L < -1) {
        out.overflow.push(`SCREEN  "${label(el)}" runs ${Math.round(Math.max(R - W, -L))}px off the screen  [${where(el)}]`);
        continue;
      }
      for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
        const cs = getComputedStyle(a);
        const ar = a.getBoundingClientRect();
        if (cs.display === 'inline' || cs.display === 'contents' || ar.width === 0) continue;
        const edged = cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || cs.backgroundImage !== 'none' ||
          parseFloat(cs.borderTopWidth) + parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth) + parseFloat(cs.borderBottomWidth) > 0 || cut(cs);
        const dx = Math.max(R - ar.right, ar.left - L);
        const dy = Math.max(B - (ar.bottom + scrollY), ar.top + scrollY - T);
        if (dx > 2 || dy > 3) {
          const by = `${Math.round(Math.max(dx, dy))}px ${dx > 2 ? 'sideways' : 'up or down'}`;
          out.overflow.push(`${edged ? 'BOX' : 'COLUMN'}  "${label(el)}" leaves ${tag(a)} by ${by}${cut(cs) ? ' and is CUT OFF' : ''}  [${where(el)}]`);
          break;
        }
        if (edged) break;
      }
    }

    // 2. On top of other lettering.
    const seen = new Set();
    items.sort((a, b) => a.ink.t - b.ink.t);
    for (let i = 0; i < items.length; i++) {
      const A = items[i];
      for (let j = i + 1; j < items.length; j++) {
        const Bm = items[j];
        if (Bm.ink.t > A.ink.b) break;
        if (A.el === Bm.el || A.el.contains(Bm.el) || Bm.el.contains(A.el)) continue;
        const ox = Math.min(A.ink.r, Bm.ink.r) - Math.max(A.ink.l, Bm.ink.l);
        const oy = Math.min(A.ink.b, Bm.ink.b) - Math.max(A.ink.t, Bm.ink.t);
        if (ox > 3 && oy > 2) {
          const key = label(A.el) + '|' + label(Bm.el);
          if (seen.has(key)) continue;
          seen.add(key);
          const kind = decor(A.el) || decor(Bm.el) ? 'DECOR' : 'TYPE';
          out.overlap.push(`${kind}  "${label(A.el)}" sits on "${label(Bm.el)}" (${Math.round(ox)}x${Math.round(oy)}px)  [${where(A.el)}]`);
        }
      }
    }

    // 3. On top of a picture that is not its backdrop.
    const seenI = new Set();
    for (const im of root.querySelectorAll('img')) {
      if (skip(im)) continue;
      let backdrop = false;
      for (let p = im; p && p !== document.body; p = p.parentElement) {
        const pos = getComputedStyle(p).position;
        if (pos === 'absolute' || pos === 'fixed') { backdrop = true; break; }
      }
      const r = im.getBoundingClientRect();
      if (backdrop || r.width < 30) continue;
      const ir = { l: r.left, r: r.right, t: r.top + scrollY, b: r.bottom + scrollY };
      for (const it of items) {
        const ox = Math.min(ir.r, it.ink.r) - Math.max(ir.l, it.ink.l);
        const oy = Math.min(ir.b, it.ink.b) - Math.max(ir.t, it.ink.t);
        if (ox > 4 && oy > 4) {
          const key = label(it.el) + (im.getAttribute('src') || '').slice(-24);
          if (seenI.has(key)) continue;
          seenI.add(key);
          out.image.push(`"${label(it.el)}" sits on picture …${(im.getAttribute('src') || '').slice(-28)} (${Math.round(ox)}x${Math.round(oy)}px)  [${where(it.el)}]`);
        }
      }
    }
    return out;
  })();
}

// ---- Chrome -------------------------------------------------------------------------------
const chromePath = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((p) => p && existsSync(p));
if (!chromePath) throw new Error('Chrome not found. Set CHROME_PATH.');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const probe = await fetch(base).catch(() => null);
if (!probe?.ok) throw new Error(`${base} did not answer. Is the dev server running?`);

const dir = mkdtempSync(join(tmpdir(), 'slappz-audit-'));
const chrome = spawn(chromePath, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${join(dir, 'profile')}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const port = await new Promise((resolve, reject) => {
  let err = '';
  chrome.stderr.on('data', (c) => {
    err += c;
    const m = err.match(/DevTools listening on ws:\/\/[^:]+:(\d+)\//);
    if (m) resolve(m[1]);
  });
  chrome.on('exit', () => reject(new Error('Chrome exited before it was ready.')));
  setTimeout(() => reject(new Error('Chrome did not start in 20s.')), 20_000);
});

async function tab() {
  const t = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0;
  const waiting = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); }
  };
  const send = (method, params = {}) => new Promise((r) => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  return { send, close: () => fetch(`http://127.0.0.1:${port}/json/close/${t.id}`).catch(() => {}) };
}

const AGE_OK = `try{localStorage.setItem('slappz:age-verified', String(Date.now() + 864e5))}catch(e){}`;

async function run(path, { gate = false, menu = false } = {}) {
  const found = new Map(); // finding -> widths
  const t = await tab();
  if (!gate) await t.send('Page.addScriptToEvaluateOnNewDocument', { source: AGE_OK });
  for (const group of [PHONE, WIDE]) {
    const mobile = group === PHONE;
    await t.send('Emulation.setDeviceMetricsOverride', { width: group[0], height: mobile ? 800 : 900, deviceScaleFactor: 1, mobile });
    await t.send('Page.navigate', { url: base + path });
    await sleep(2600);
    let settled = false;
    for (const w of group) {
      await t.send('Emulation.setDeviceMetricsOverride', { width: w, height: mobile ? 800 : 900, deviceScaleFactor: 1, mobile });
      await sleep(260);
      const r = await t.send('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression: `(${audit.toString()})(${JSON.stringify({ root: gate ? '#age-gate' : menu ? 'header' : null, settled })})` });
      settled = true;
      const v = r.result?.result?.value;
      if (v?.nofont) throw new Error('The page is not using the real Archivo typeface. Restart the dev server (it could not reach Google Fonts) and run this again.');
      if (!v) { found.set(`AUDIT FAILED  ${JSON.stringify(r.result ?? r).slice(0, 160)}`, [w]); continue; }
      const lines = [...v.overflow, ...v.overlap.filter((l) => !l.startsWith('DECOR')), ...v.image];
      if (v.page > 0) lines.push(`PAGE scrolls sideways`);
      for (const l of lines) {
        const key = l.replace(/\d+px/g, 'Npx').replace(/\(\d+x\d+px\)/, '');
        if (!found.has(key)) found.set(key, []);
        found.get(key).push(w);
      }
    }
  }
  await t.close();
  return found;
}

let total = 0;
try {
  // The directory lists every shop and its ZIP, so the audit follows the data: every store
  // page, and a search from every shop's own ZIP, which puts that shop in the big nearest card.
  const directory = await (await fetch(`${base}/where-to-buy-slappz`)).text();
  const stores = [...new Set([...directory.matchAll(/href="(\/stores\/[a-z0-9-]+)"/g)].map((m) => m[1]))];
  const zips = [...new Set([...directory.replace(/<!-- -->/g, '').matchAll(/, NY\s+(\d{5})/g)].map((m) => m[1]))];

  const pages = [
    ['/', {}], ['/', { gate: true }], ['/', { menu: true }],
    ['/products', {}], ['/about', {}], ['/wholesale', {}], ['/where-to-buy-slappz', {}],
    ['/?q=90210', {}], ['/?q=zzqqzz', {}],
    ...(quick ? [['/?q=11414', {}], [stores[0], {}]] : [...zips.map((z) => [`/?q=${z}`, {}]), ...stores.map((s) => [s, {}])]),
  ].filter(([p]) => p && (!only || only.includes(p)));

  console.log(`${pages.length} pages x ${PHONE.length + WIDE.length} widths (${stores.length} shops, ${zips.length} ZIPs)\n`);
  for (const [path, o] of pages) {
    const found = await run(path, o);
    if (!found.size) continue;
    console.log(`## ${path}${o.gate ? '  (age gate)' : o.menu ? '  (phone menu open)' : ''}`);
    for (const [k, widths] of found) { total++; console.log(`  ${k}\n      at ${widths.join(' ')}`); }
    console.log();
  }
  console.log(total ? `${total} findings` : 'Clean: no lettering leaves its box or sits on other lettering.');
} finally {
  chrome.kill();
  await sleep(400);
  try { rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); } catch {}
}
process.exit(total ? 1 : 0);
