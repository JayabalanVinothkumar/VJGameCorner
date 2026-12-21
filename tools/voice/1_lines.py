"""Step 1: collects every phrase the app says into lines.json (in the current folder)."""
import asyncio, json, os, subprocess, time
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
from playwright.async_api import async_playwright
async def main():
    s=subprocess.Popen(['python3','-m','http.server','8791','-d',REPO],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(); pg=await (await b.new_context(service_workers='block')).new_page(); pg.on('pageerror',lambda e:print('ERR',e))
            await pg.route(lambda u:'localhost' not in u, lambda r:r.abort()); await pg.goto('http://localhost:8791/index.html'); await pg.wait_for_timeout(500)
            d=await pg.evaluate(open(REPO + '/tools/voice/lines.js').read().split('*/',1)[1].strip()); json.dump(d,open('lines.json','w'),ensure_ascii=False,indent=0)
            print({k:len(v) for k,v in d.items()}); print(d['en'][:12],d['ta'][:6])
    finally: s.terminate()
asyncio.run(main())
