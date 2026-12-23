"""Checks that need no iPad but would have caught what went wrong on one:  python3 tools/check_ipad.py   (needs Playwright with Chromium)
1. Tracing: every letter is whole, in the middle and clear of the edges, also in a browser that measures text wrongly (as Safari does with Tamil).
2. Nothing makes a page wider than the screen while it opens or while a game starts (iPadOS would shrink everything).
3. The kids' Tamil games only say letters and words that a real person recorded, and nothing is said without a recording."""
import asyncio, os, subprocess, sys, time
from playwright.async_api import async_playwright
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); PORT = 8790; URL = f'http://localhost:{PORT}/index.html'
WRONG = "CanvasRenderingContext2D.prototype.measureText = () => ({ width: 999, actualBoundingBoxLeft: 0, actualBoundingBoxRight: 300, actualBoundingBoxAscent: 20, actualBoundingBoxDescent: 200 });"
WIDE = """window.__wide = []; addEventListener('DOMContentLoaded', () => {
  const s = document.createElement('style'); s.textContent = 'html, body { overflow-x: visible !important }'; document.head.append(s);   // show what the page normally hides
  (function look() { const w = document.documentElement.scrollWidth - innerWidth; if (w > 1) __wide.push(location.hash + ' +' + w); requestAnimationFrame(look); })(); });"""
INK = """() => { const c = document.querySelector('#view canvas'), n = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, n, h).data; let a = n, b = 0, t = h, u = 0;
  for (let y = 0; y < h; y += 2) for (let x = 0; x < n; x += 2) { const p = (y * n + x) * 4; if (d[p + 3] > 60 && d[p] < 245) { a = Math.min(a, x); b = Math.max(b, x); t = Math.min(t, y); u = Math.max(u, y); } }
  return [a / n, 1 - b / n, t / h, 1 - u / h].map(v => Math.round(v * 1000) / 10); }"""
OPEN = "([g, l]) => { location.hash = '#/g/' + g; App.play(App.games.find(x => x.id === g), l); }"

async def main():
    problems = []
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        async def page(script=''):
            c = await b.new_context(viewport={'width': 820, 'height': 1180}, service_workers='block'); await c.route(lambda u: 'localhost' not in u, lambda r: r.abort()); pg = await c.new_page()
            pg.on('pageerror', lambda e: problems.append('error: ' + str(e)[:200]))
            if script: await pg.add_init_script(script)
            await pg.goto(URL); await pg.wait_for_timeout(600); return pg
        n = 0
        for wrong in ('', WRONG):
            pg = await page(wrong)
            for g in ('tamiltrace-aara', 'tamiltrace-aathvik', 'trace'):
                for l in range(await pg.evaluate("g => App.games.find(x => x.id === g).levels", g)):
                    await pg.evaluate(OPEN, [g, l]); await pg.wait_for_timeout(50 if l else 500)
                    count = 1 if g == 'trace' else await pg.evaluate("() => +document.querySelector('#view .status').textContent.match(/of (\\d+)/)[1]")
                    for i in range(count):
                        m = await pg.evaluate(INK); n += 1
                        if min(m) < 7 or (g != 'trace' and max(abs(m[0] - m[1]), abs(m[2] - m[3])) > 1.5): problems.append(f'cut off or not in the middle: {g} level {l + 1} letter {i + 1} {m}')
                        if i < count - 1: await pg.evaluate("() => { const b = [...document.querySelectorAll('#view .row .btn')].find(b => b.textContent === '▶'); b.disabled = false; b.click(); }")
        print(n, 'tracing boards looked at')
        pg = await page(WIDE); games = await pg.evaluate("App.games.filter(g => !g.href).map(g => g.id)")
        for h in ['#/p/aara', '#/', '#/p/aathvik', '#/p/vinoth']: await pg.evaluate("h => { location.hash = h; }", h); await pg.wait_for_timeout(700)
        for g in games: await pg.evaluate("g => { location.hash = '#/g/' + g; }", g); await pg.wait_for_timeout(450)
        wide = await pg.evaluate('[...new Set(__wide)]'); problems += ['wider than the page: ' + w for w in wide[:20]]; print(len(games), 'games opened')
        pg = await page(); spoken = set()
        human = set(await pg.evaluate("App.voiced.flatMap(f => f().human || []).map(Voice.norm)")) | {'ஆராதனா', 'ஆத்விக்'}   # their names are the only exception
        for g in [g for g in games if g.startswith('tamil') and g != 'tamil-expert']:
            for l in range(await pg.evaluate("g => App.games.find(x => x.id === g).levels", g)): await pg.evaluate(OPEN, [g, l]); await pg.wait_for_timeout(180)
            spoken |= set(await pg.evaluate("Voice.log.splice(0).flatMap(x => x.split(' + '))"))
        problems += ['computer voice: ' + s for s in sorted(spoken) if s.startswith('ta|') and await pg.evaluate('Voice.norm', s[3:]) not in human]; problems += ['no recording: ' + s for s in await pg.evaluate('[...new Set(Voice.misses)]')]
        have = await pg.evaluate("fetch('audio/index.json').then(r => r.json()).then(j => Object.fromEntries(Object.entries(j).map(([l, p]) => [l, Object.keys(p.clips)])))")
        need = await pg.evaluate("App.voiced.map(f => f()).flatMap(o => Object.entries(o).filter(([l]) => l !== 'human').flatMap(([l, t]) => t.map(x => [l, Voice.norm(Array.isArray(x) ? x[0] : x)])))")
        problems += [f'not in the voice pack: {l} {t}' for l, t in need if t and t not in have[l]]; print(len(spoken), 'different phrases heard,', len(need), 'listed'); await b.close()
    print('\n'.join(problems) if problems else 'All good'); return bool(problems)

server = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '-d', REPO], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
try: bad = asyncio.run(main())
finally: server.terminate()
sys.exit(bad)
