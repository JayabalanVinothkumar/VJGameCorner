"""Draws the game covers in art/ from Microsoft's Fluent 3D emoji (MIT).

    npm i --ignore-scripts @lobehub/fluent-emoji-3d      (in any folder)
    python3 tools/make_covers.py <that folder>/node_modules/@lobehub/fluent-emoji-3d/assets [cover …]

Each scene is: background, two colours, then objects as (emoji, x%, y%, width%, tilt°). Later objects are in front.
Text such as T('2048', …) draws a glossy tile instead. Needs Playwright with Chromium.
"""
import asyncio, base64, json, os, sys
from playwright.async_api import async_playwright

ASSETS = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), '..', 'art')
W, H = 540, 405

def image(e):
    cps = [f'{ord(c):x}' for c in e]
    for name in ('-'.join(cps), '-'.join(c for c in cps if c != 'fe0f'), '-'.join(cps + ['fe0f'])):
        p = os.path.join(ASSETS, name + '.webp')
        if os.path.exists(p):
            return 'data:image/webp;base64,' + base64.b64encode(open(p, 'rb').read()).decode()
    raise SystemExit(f'no artwork for {e} {cps}')

def T(text, x, y, w, tilt=0, bg='#fff', ink='#1e1b4b', size=.62, round=.24, h=None):
    """a glossy tile with text on it"""
    return ('tile', text, x, y, w, tilt, bg, ink, size, round, h or w)
def X(html):
    """free-form drawing, inside a 540 x 405 svg"""
    return ('svg', html)

def scene(bg, a, b, items):
    white = 'rgba(255,255,255,%s)'
    back = {
        'sun': f'repeating-conic-gradient(from 0deg at 50% 58%, {white % .20} 0 9deg, transparent 9deg 18deg), radial-gradient(circle at 50% 58%, {white % .55}, transparent 60%), linear-gradient(160deg,{a},{b})',
        'spot': f'radial-gradient(circle at 50% 45%, {white % .6}, transparent 58%), linear-gradient(160deg,{a},{b})',
        'dots': f'radial-gradient({white % .28} 22%, transparent 24%) 0 0/46px 46px, radial-gradient({white % .28} 22%, transparent 24%) 23px 23px/46px 46px, linear-gradient(160deg,{a},{b})',
        'grid': f'linear-gradient({white % .16} 2px, transparent 2px) 0 0/36px 36px, linear-gradient(90deg,{white % .16} 2px, transparent 2px) 0 0/36px 36px, radial-gradient(circle at 50% 45%, {white % .3}, transparent 60%), linear-gradient(160deg,{a},{b})',
        'stripes': f'repeating-linear-gradient(-45deg, {white % .15} 0 26px, transparent 26px 52px), linear-gradient(160deg,{a},{b})',
        'night': 'radial-gradient(#fff 1.4px, transparent 2px) 10px 14px/74px 66px, radial-gradient(rgba(255,255,255,.7) 1px, transparent 1.6px) 40px 44px/52px 58px, ' + f'radial-gradient(circle at 50% 60%, {white % .22}, transparent 60%), linear-gradient(170deg,{a},{b})',
        'sky': f'radial-gradient(circle at 80% 14%, {white % .75}, transparent 30%), linear-gradient(180deg,{a},{b})',
    }[bg]
    out = [f'<div class="s" style="background:{back}">']
    for it in items:
        if it[0] == 'svg':
            out.append(f'<svg viewBox="0 0 {W} {H}">{it[1]}</svg>')
        elif it[0] == 'tile':
            _, t, x, y, w, r, c, ink, size, rd, h = it
            px, ph = w * W / 100, h * W / 100
            out.append(f'<div class="t" style="left:{x}%;top:{y}%;width:{px}px;height:{ph}px;margin:{-ph/2}px 0 0 {-px/2}px;transform:rotate({r}deg);background:{c};color:{ink};font-size:{min(px,ph)*size}px;border-radius:{min(px,ph)*rd}px">{t}</div>')
        else:
            e, x, y, w = it[:4]; r = it[4] if len(it) > 4 else 0
            px = w * W / 100
            out.append(f'<img src="{image(e)}" style="left:{x}%;top:{y}%;width:{px}px;margin:{-px/2}px 0 0 {-px/2}px;transform:rotate({r}deg)">')
    return ''.join(out) + '</div>'

def hills(*c):
    d = ['M0 300 Q90 230 200 285 T400 270 T540 290 V405 H0z', 'M0 345 Q130 290 270 335 T540 325 V405 H0z']
    return X(''.join(f'<path d="{p}" fill="{k}"/>' for p, k in zip(d, c)))
def ground(c):
    return X(f'<ellipse cx="270" cy="352" rx="205" ry="30" fill="{c}"/>')

BOARD = X('<g transform="translate(270 262) scale(1 .62) rotate(45) translate(-150 -150)"><rect x="-12" y="-12" width="324" height="324" rx="14" fill="#3a2415"/>' +
          ''.join(f'<rect x="{x*50}" y="{y*50}" width="50" height="50" fill="{"#f0d3a0" if (x+y)%2==0 else "#93592f"}"/>' for x in range(6) for y in range(6)) + '</g>')
def cells(n, x0, y0, s, fill, gap=4, r=6):
    return ''.join(f'<rect x="{x0+i*(s+gap)}" y="{y0+j*(s+gap)}" width="{s}" height="{s}" rx="{r}" fill="{fill(i,j)}"/>' for i in range(n) for j in range(n))
SUDO = {(0,0):5,(1,0):3,(4,0):7,(0,1):6,(3,1):1,(5,1):5,(1,2):9,(2,2):8,(0,3):8,(4,3):6,(5,4):3,(2,5):6,(3,4):8,(1,4):4,(4,5):2}

SCENES = {
  # profiles
  'p-aara': ('sun', '#f9a8d4', '#a855f7', [('🌈', 50, 40, 92), ('🦄', 50, 56, 66)]),
  'p-aathvik': ('night', '#0f172a', '#0f766e', [('🪐', 80, 24, 30, 12), ('🚀', 48, 52, 70)]),
  'p-vinoth': ('spot', '#6366f1', '#1e1b4b', [('👑', 50, 20, 34), ('♟️', 50, 60, 62)]),
  # Aaradhana
  'coloring': ('dots', '#fde68a', '#fb7185', [('🖼️', 33, 45, 48, -8), ('🎨', 66, 56, 54, 8), ('🖌️', 34, 74, 34, -14)]),
  'memory': ('stripes', '#c4b5fd', '#7c3aed', [T('', 24, 52, 27, -12, '#fff'), T('', 50, 50, 27, 0, '#fff'), T('?', 77, 52, 27, 12, '#f472b6', '#fff'), ('🐼', 24, 52, 21, -12), ('🐼', 50, 50, 21)]),
  'trace': ('grid', '#93c5fd', '#2563eb', [X('<text x="195" y="318" font-size="350" font-weight="700" text-anchor="middle" fill="#fff" stroke="#1d4ed8" stroke-width="7" stroke-dasharray="16 13" font-family="Fredoka">A</text>'), ('✏️', 72, 50, 52, 0)]),
  'maze': ('sky', '#7dd3fc', '#86efac', [X('<g stroke="#15803d" stroke-width="20" stroke-linecap="round" fill="none"><path d="M60 110H300M60 110V350H210M210 350V230M300 110V170M130 180H230M480 110V350H280M380 110H480M380 110V260M300 260H380"/></g>'), ('🐇', 24, 66, 34), ('🥕', 80, 38, 27, 20)]),
  'dots': ('night', '#312e81', '#7c3aed', [X('<path d="M270 40L322 160L452 172L354 258L384 386L270 318L156 386L186 258L88 172L218 160Z" fill="rgba(253,224,71,.35)" stroke="#fde047" stroke-width="7" stroke-dasharray="4 16" stroke-linecap="round"/>' + ''.join(f'<circle cx="{x}" cy="{y}" r="19" fill="#ec4899" stroke="#fff" stroke-width="4"/><text x="{x}" y="{y+8}" font-size="22" font-weight="700" fill="#fff" text-anchor="middle" font-family="Fredoka">{i}</text>' for i, (x, y) in enumerate([(270,40),(452,172),(384,380),(156,380),(88,172)], 1))), ('⭐', 50, 57, 32)]),
  'music': ('stripes', '#fda4af', '#7c3aed', [('🎹', 48, 58, 66, -6), ('🎵', 80, 26, 24, 10), ('🎶', 20, 25, 26, -10)]),
  'addfun': ('dots', '#86efac', '#0d9488', [('🍎', 17, 36, 26), ('🍎', 28, 60, 26), ('➕', 50, 49, 21), ('🍎', 72, 34, 26), ('🍎', 85, 58, 26), ('🍎', 65, 66, 26)]),
  'takeaway': ('sky', '#7dd3fc', '#bbf7d0', [hills('#4ade80', '#22c55e'), ('🐦', 22, 72, 28), ('🐦', 45, 74, 28), ('🕊️', 76, 28, 36, -12), ('➖', 62, 52, 17)]),
  'missingnum': ('sun', '#fdba74', '#e11d48', [T('3', 18, 55, 23, -8, '#fff', '#e11d48'), T('4', 40, 47, 23, -3, '#fff', '#e11d48'), T('?', 62, 47, 25, 5, '#facc15', '#7c2d12'), T('6', 84, 56, 23, 9, '#fff', '#e11d48')]),
  'skipcount': ('sky', '#a7f3d0', '#0891b2', [X('<ellipse cx="95" cy="335" rx="80" ry="26" fill="#16a34a"/><ellipse cx="270" cy="350" rx="80" ry="26" fill="#16a34a"/><ellipse cx="445" cy="335" rx="80" ry="26" fill="#16a34a"/><path d="M95 300Q180 90 270 300Q360 90 445 300" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="3 16" stroke-linecap="round"/>' + ''.join(f'<text x="{x}" y="{y}" font-size="38" font-weight="700" fill="#fff" text-anchor="middle" font-family="Fredoka">{n}</text>' for x, y, n in [(95,348,2),(270,363,4),(445,348,6)])), ('🐸', 50, 42, 38)]),
  'tenframe': ('spot', '#fde047', '#f97316', [X('<g fill="#fff" stroke="#c2410c" stroke-width="6">' + ''.join(f'<rect x="{50+i*88}" y="{115+j*88}" width="88" height="88" rx="10"/>' for i in range(5) for j in range(2)) + '</g>')] + [('🔴', 17.4+16.3*i, 39.3, 12.5) for i in range(5)] + [('🔴', 17.4+16.3*i, 61, 12.5) for i in range(2)]),
  'dressup': ('dots', '#fbcfe8', '#c026d3', [('👗', 50, 56, 56), ('👒', 20, 34, 33, -14), ('👠', 81, 72, 31), ('🎀', 80, 28, 25, 12)]),
  'stickers': ('sky', '#60a5fa', '#fbcfe8', [('🌈', 50, 42, 82), hills('#4ade80', '#22c55e'), ('🏰', 50, 62, 42), ('🦋', 82, 40, 22, 12), ('🌼', 18, 80, 20)]),
  'pizza': ('sun', '#fcd34d', '#dc2626', [('🍕', 48, 52, 68, -8), ('🍅', 17, 76, 25), ('🍄', 84, 74, 25), ('🧀', 83, 26, 26, 10)]),
  'icecream': ('stripes', '#fbcfe8', '#38bdf8', [('🍦', 50, 53, 62), ('🍓', 18, 70, 27, -10), ('🍫', 83, 68, 28, 12)]),
  'garden': ('sky', '#7dd3fc', '#d9f99d', [hills('#65a30d', '#4d7c0f'), ('🌻', 26, 54, 42), ('🌷', 52, 60, 36), ('🌹', 78, 58, 36), ('🐝', 78, 18, 20, -10)]),
  'petcare': ('spot', '#fdba74', '#f43f5e', [('🐶', 47, 55, 60), ('🛁', 82, 75, 32), ('💖', 78, 22, 25, 12), ('🦴', 17, 76, 27, -12)]),
  'catcher': ('sky', '#7dd3fc', '#fef08a', [hills('#4ade80', '#16a34a'), ('🧺', 50, 72, 48), ('🍎', 26, 24, 23, -14), ('🍌', 52, 32, 25, 10), ('🍇', 78, 22, 25, 8)]),
  'fairy': ('night', '#4c1d95', '#ec4899', [('🧚', 45, 55, 64), ('⭐', 82, 26, 24, 14), ('✨', 16, 24, 24), ('🌙', 82, 74, 25)]),
  'drive': ('sky', '#7dd3fc', '#fbcfe8', [('🌈', 50, 34, 90), X('<path d="M210 210H330L540 405H0Z" fill="#475569"/><path d="M270 225V405" stroke="#fde047" stroke-width="12" stroke-dasharray="30 24"/>'), ('🚗', 50, 67, 48)]),
  'dance': ('sun', '#f0abfc', '#4f46e5', [('🪩', 20, 25, 33), ('💃', 52, 54, 64), ('🎵', 84, 30, 22, 12), ('🎶', 82, 72, 22)]),
  'beetrail': ('sky', '#bae6fd', '#fde68a', [X('<path d="M80 300C150 90 260 380 440 150" fill="none" stroke="#fff" stroke-width="54" stroke-linecap="round" opacity=".75"/><path d="M80 300C150 90 260 380 440 150" fill="none" stroke="#f59e0b" stroke-width="6" stroke-dasharray="4 18" stroke-linecap="round"/>'), ('🐝', 20, 66, 38), ('🌻', 81, 36, 42)]),
  'beads': ('spot', '#a5f3fc', '#db2777', [X('<path d="M30 130Q270 440 510 130" fill="none" stroke="#7c2d12" stroke-width="8"/>'), ('🟣', 11, 47, 19), ('🔵', 26, 64, 20), ('🟢', 42, 72, 21), ('🟡', 58, 72, 21), ('🟠', 74, 64, 20), ('🔴', 89, 47, 19), ('💎', 50, 32, 28)]),
  'sortbuttons': ('dots', '#fde68a', '#0ea5e9', [X(''.join(f'<path d="M{x} 235h140q0 120-70 120t-70-120z" fill="{c}" stroke="#fff" stroke-width="7"/>' for x, c in ((30,'#ef4444'),(200,'#3b82f6'),(370,'#eab308')))), ('🔴', 18.5, 50, 17), ('🔴', 26, 30, 17), ('🔵', 50, 46, 17), ('🔵', 45, 20, 17), ('🟡', 81, 46, 17), ('🟡', 74, 22, 17)]),
  'pour': ('stripes', '#fdba74', '#f43f5e', [('🥤', 62, 56, 52), ('🍊', 24, 72, 34), ('🧃', 24, 30, 32, -12), ('⭐', 87, 25, 19)]),
  'puppypuzzle': ('grid', '#c4b5fd', '#4f46e5', [('🐕', 44, 52, 56), ('🧩', 80, 34, 33, 10), ('🧩', 18, 80, 25, -20)]),
  'puppymemory': ('dots', '#fca5a5', '#be123c', [T('', 29, 52, 36, -8, '#fff'), T('', 71, 52, 36, 8, '#fff'), ('🐶', 29, 52, 30, -8), ('🐶', 71, 52, 30, 8), ('❤️', 50, 24, 18)]),
  'puppystudio': ('sun', '#a5f3fc', '#7c3aed', [('🐩', 42, 56, 58), ('📸', 80, 66, 38, 8), ('👑', 40, 17, 24, -8)]),
  # on both kids' profiles
  'tictactoe': ('spot', '#fde68a', '#f97316', [X('<g stroke="#fff" stroke-width="16" stroke-linecap="round"><path d="M200 50V355M340 50V355M80 150H460M80 255H460"/></g>'), ('❌', 24, 24, 19), ('⭕', 50, 50, 20), ('❌', 77, 77, 19), ('⭕', 77, 24, 20), ('❌', 50, 78, 19)]),
  'hillclimb': ('sky', '#38bdf8', '#fef9c3', [('⛰️', 25, 44, 52), X('<path d="M0 330Q120 330 220 270T400 250T540 170V405H0Z" fill="#65a30d"/><path d="M0 352Q120 352 220 292T400 272T540 192V405H0Z" fill="#92400e"/>'), ('🚙', 58, 49, 46, -12), ('🪙', 86, 22, 17), ('⛽', 14, 71, 17)]),
  'arsketch': ('night', '#0f172a', '#be185d', [('📱', 42, 52, 68), X('<path d="M60 300C140 120 220 330 300 180S440 120 480 60" fill="none" stroke="#22d3ee" stroke-width="13" stroke-linecap="round" style="filter:drop-shadow(0 0 12px #22d3ee)"/>'), ('🖍️', 82, 36, 32, 20), ('✨', 17, 24, 22)]),
  'asmrcolor': ('spot', '#ddd6fe', '#f472b6', [X('<g transform="translate(270 205)">' + ''.join(f'<path d="M0 0Q{34} -92 0 -170Q-34 -92 0 0" transform="rotate({i*30})" fill="{["#f9a8d4","#c4b5fd","#7dd3fc","#86efac"][i%4]}" stroke="#fff" stroke-width="5"/>' for i in range(12)) + ''.join(f'<path d="M0 0Q20 -52 0 -96Q-20 -52 0 0" transform="rotate({15+i*30})" fill="{["#fde68a","#fdba74"][i%2]}" stroke="#fff" stroke-width="4"/>' for i in range(12)) + '</g>'), ('🌸', 50, 50, 22)]),
  'flashcards': ('stripes', '#fcd34d', '#ea580c', [T('', 30, 52, 36, -14, '#fecdd3'), T('', 70, 52, 36, 14, '#bfdbfe'), T('', 50, 50, 40, 0, '#fff'), ('🦁', 50, 50, 33)]),
  'flashswipe': ('stripes', '#a78bfa', '#5b21b6', [T('', 50, 52, 36, 13, '#fff', '#fff', .5, .16, 48), ('🐸', 51, 50, 29, 13), ('👈', 15, 54, 25), ('👉', 86, 54, 25)]),
  'flashsnap': ('sun', '#fb7185', '#9f1239', [T('', 29, 44, 32, -10, '#fff', '#fff', .5, .16, 43), T('', 71, 44, 32, 10, '#fff', '#fff', .5, .16, 43), ('🐼', 29, 44, 25, -10), ('🐼', 71, 44, 25, 10), T('SNAP!', 50, 84, 52, -3, '#fde047', '#9f1239', .6, .3, 18)]),
  'flashmissing': ('dots', '#5eead4', '#0f766e', [T('', 21, 50, 27, -5, '#fff', '#fff', .5, .16, 36), T('?', 50, 50, 27, 0, '#fde047', '#9a3412', .7, .16, 36), T('', 79, 50, 27, 5, '#fff', '#fff', .5, .16, 36), ('🦊', 21, 50, 21, -5), ('🚀', 79, 50, 21, 5), ('🔍', 62, 78, 32, 8)]),
  'flashbattle': ('sun', '#fbbf24', '#b91c1c', [T('', 26, 50, 36, -8, '#fff', '#fff', .5, .14, 48), T('', 74, 50, 36, 8, '#e0e7ff', '#fff', .5, .14, 48), ('🦁', 26, 48, 30, -8), ('🐘', 74, 48, 31, 8), ('⚔️', 50, 56, 30)]),
  'flashmaker': ('spot', '#fde68a', '#db2777', [T('', 38, 52, 40, -7, '#fff', '#fff', .5, .16, 52), ('🌻', 38, 45, 31, -7), ('📸', 78, 34, 31, 8), ('🖍️', 78, 74, 31, -12), ('🎙️', 40, 83, 20, -6)]),
  'languages': ('sky', '#60a5fa', '#c7d2fe', [('🌍', 50, 56, 62), T('Hallo!', 21, 24, 35, -8, '#fff', '#1d4ed8', .56, .4, 16), T('¡Hola!', 80, 25, 34, 8, '#fde047', '#7c2d12', .56, .4, 16), T('வணக்கம்', 24, 85, 40, 4, '#ec4899', '#fff', .5, .4, 16), T('Bonjour', 80, 84, 36, -5, '#22c55e', '#fff', .54, .4, 16)]),
  'tamil': ('sun', '#fb923c', '#be123c', [T('அ', 25, 40, 34, -9, '#fff', '#be123c', .58), T('ஆ', 72, 38, 36, 8, '#fde047', '#9a3412', .52), ('🪔', 50, 78, 36)]),
  'tamilpop': ('sky', '#38bdf8', '#e0f2fe', [X('<defs><radialGradient id="b" cx=".32" cy=".28" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".22" stop-color="#ffffff" stop-opacity=".35"/><stop offset="1" stop-color="#f472b6" stop-opacity=".62"/></radialGradient><radialGradient id="d" cx=".32" cy=".28" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".22" stop-color="#ffffff" stop-opacity=".35"/><stop offset="1" stop-color="#8b5cf6" stop-opacity=".6"/></radialGradient><radialGradient id="e" cx=".32" cy=".28" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".22" stop-color="#ffffff" stop-opacity=".35"/><stop offset="1" stop-color="#10b981" stop-opacity=".6"/></radialGradient></defs><g stroke="#fff" stroke-width="4" font-family="Noto Sans Tamil" font-weight="700" text-anchor="middle"><circle cx="150" cy="165" r="104" fill="url(#b)"/><circle cx="350" cy="130" r="82" fill="url(#d)"/><circle cx="330" cy="318" r="66" fill="url(#e)"/><circle cx="66" cy="330" r="38" fill="url(#d)"/><g stroke="none" fill="#1e1b4b"><text x="150" y="200" font-size="98">அ</text><text x="350" y="156" font-size="74">ஊ</text><text x="330" y="340" font-size="60">க்</text></g></g>'), ('👆', 83, 78, 36, -14)]),
  'tamiltrain': ('sky', '#7dd3fc', '#dcfce7', [hills('#4ade80', '#16a34a'), X('<rect y="352" width="540" height="12" fill="#475569"/><g fill="#92400e">' + ''.join(f'<rect x="{i*36}" y="364" width="18" height="13"/>' for i in range(15)) + '</g>'), ('🚂', 20, 70, 38), T('பூ', 53, 68, 25, 0, '#fbbf24', '#7c2d12', .56, .16), T('னை', 82, 68, 25, 0, '#fb923c', '#431407', .5, .16), ('🐱', 66, 27, 32)]),
  'tamilpairs': ('sun', '#f472b6', '#7c3aed', [T('யானை', 29, 52, 42, -9, '#fff', '#be185d', .3, .14), T('', 70, 50, 42, 8, '#fff', '#be185d', .3, .14), ('🐘', 70, 50, 35, 8), ('✨', 50, 14, 20)]),
  'tamilfrog': ('stripes', '#38bdf8', '#0369a1', [X('<g fill="#22c55e" stroke="#15803d" stroke-width="5"><path d="M150 310 L190 262 A120 52 0 1 1 110 262z"/><path d="M400 200 L432 160 A96 42 0 1 1 368 160z"/></g><g font-family="Noto Sans Tamil" font-weight="700" fill="#052e16" text-anchor="middle"><text x="400" y="226" font-size="42">மூன்று</text></g>'), ('🐸', 28, 58, 46, -8), ('🌸', 88, 84, 22), ('🪷', 58, 84, 24)]),
  'tamilshop': ('stripes', '#fde047', '#ea580c', [X('<path d="M40 60 h460 v64 ' + ''.join(f'q-28.75 44 -57.5 0 ' for _ in range(8)) + 'z" fill="#ef4444" stroke="#fff" stroke-width="5"/><rect x="40" y="290" width="460" height="92" rx="14" fill="#92400e"/>'), ('🍌', 24, 62, 30, -10), ('🥭', 48, 62, 27), ('🍅', 70, 63, 25), ('🥥', 88, 64, 22), ('🧺', 50, 86, 26)]),
  'tamilmachine': ('grid', '#94a3b8', '#334155', [('⚙️', 82, 26, 44, 12), ('⚙️', 14, 80, 32, -8), T('க்', 24, 40, 27, -5, '#fff', '#0f766e', .56), T('ஆ', 53, 40, 27, 4, '#fde047', '#9a3412', .52), T('கா', 57, 78, 36, 0, '#0f172a', '#a7f3d0', .54, .2)]),
  'tamilsearch': ('dots', '#a3e635', '#047857', [X('<g font-family="Noto Sans Tamil" font-weight="700" font-size="50" text-anchor="middle" fill="#064e3b">' + ''.join(f'<rect x="{42+x*92}" y="{26+y*92}" width="84" height="84" rx="16" fill="{"#fde047" if y==1 and 1<=x<=3 else "#ffffff"}"/><text x="{84+x*92}" y="{86+y*92}">{t}</text>' for y, r in enumerate(["ம பூ கா லை வி".split(), "நா பு த் த க".split(), "மே சி மா டு யா".split(), "வா னை கு தை ரு".split()]) for x, t in enumerate(r)) + '</g>'), ('🔎', 74, 60, 50, 6)]),
  'tamiltrace': ('grid', '#5eead4', '#0f766e', [X('<text x="215" y="290" font-size="235" font-weight="700" text-anchor="middle" fill="#fff" stroke="#0f766e" stroke-width="7" stroke-dasharray="14 11" font-family="Noto Sans Tamil">இ</text>'), ('🖍️', 80, 45, 42, 10)]),
  # Aathvik
  'maths': ('grid', '#34d399', '#065f46', [T('7×8', 33, 40, 44, -8, '#fff', '#065f46', .62, .25, 28), T('=56', 63, 68, 40, 6, '#fde047', '#713f12', .62, .25, 26), ('⏱️', 82, 27, 29)]),
  'scramble': ('stripes', '#a5b4fc', '#4338ca', [T(l, x, y, 21, r, c, '#fff') for l, x, y, r, c in (('W',17,54,-12,'#f43f5e'),('R',38,38,10,'#f59e0b'),('O',61,56,-6,'#22c55e'),('D',83,40,12,'#0ea5e9'))] + [('🔀', 50, 84, 19)]),
  'capitals': ('sky', '#7dd3fc', '#e0f2fe', [('🗺️', 50, 66, 78), ('🗼', 26, 40, 40), ('🗽', 74, 40, 40), ('📍', 50, 38, 24)]),
  'rocket': ('night', '#020617', '#4338ca', [('🌍', 18, 82, 42), ('🚀', 54, 46, 58), ('🛸', 84, 76, 28), ('⭐', 86, 20, 16)]),
  'snake': ('grid', '#a3e635', '#15803d', [('🐍', 42, 54, 66), ('🍎', 80, 36, 32)]),
  'n2048': ('spot', '#fde68a', '#b45309', [T('2', 24, 32, 26, 0, '#fff7ed', '#7c2d12'), T('4', 53, 32, 26, 0, '#fed7aa', '#7c2d12'), T('8', 82, 32, 26, 0, '#fb923c', '#fff'), T('16', 24, 70, 26, 0, '#f97316', '#fff', .52), T('2048', 67.5, 70, 55, 0, '#facc15', '#7c2d12', .72, .24, 26)]),
  'simon': ('spot', '#1e293b', '#020617', [X('<g transform="translate(270 202)"><path d="M-10-10H-165A165 165 0 0 1-10-165z" fill="#22c55e"/><path d="M10-10V-165A165 165 0 0 1 165-10z" fill="#fca5a5" style="filter:drop-shadow(0 0 26px #f87171)"/><path d="M-10 10V165A165 165 0 0 1-165 10z" fill="#facc15"/><path d="M10 10H165A165 165 0 0 1 10 165z" fill="#3b82f6"/><circle r="52" fill="#0f172a"/></g>'), ('💡', 50, 50, 21)]),
  'four': ('sky', '#93c5fd', '#e0e7ff', [X('<rect x="70" y="60" width="400" height="300" rx="28" fill="#1d4ed8"/>' + ''.join(f'<circle cx="{125+i*97}" cy="{120+j*90}" r="36" fill="#dbeafe"/>' for i in range(4) for j in range(3)))] + [('🔴', 23.2+18*i, 29.6+22.2*i, 14.5) for i in range(3)] + [('🟡', 23.2, 74, 14.5), ('🟡', 41.2, 74, 14.5), ('🟡', 77.2, 74, 14.5), ('🟡', 23.2, 51.8, 14.5), ('🔴', 77.2, 51.8, 14.5)]),
  'breakout': ('night', '#1e1b4b', '#7e22ce', [X(''.join(f'<rect x="{26+i*83+(j%2)*0}" y="{40+j*44}" width="75" height="35" rx="9" fill="{c}"/>' for j, c in enumerate(['#f43f5e','#f59e0b','#22c55e']) for i in range(6) if (i, j) not in ((3, 2), (2, 2))) + '<rect x="185" y="345" width="160" height="24" rx="12" fill="#e0f2fe"/><path d="M230 330L300 190" stroke="#fff" stroke-width="5" stroke-dasharray="3 14" stroke-linecap="round"/>'), ('🔵', 56, 45, 13), ('💥', 44, 31, 22)]),
  'codebreaker': ('grid', '#64748b', '#0f172a', [('🔐', 50, 44, 58), ('🔴', 20, 84, 15), ('🟢', 40, 84, 15), ('🟡', 60, 84, 15), ('🔵', 80, 84, 15)]),
  'clock': ('sun', '#fda4af', '#f59e0b', [('⏰', 50, 54, 70)]),
  'sequence': ('grid', '#38bdf8', '#1e3a8a', [T('2', 15, 70, 20, -4, '#fff', '#1e3a8a'), T('4', 37, 58, 22, -4, '#fff', '#1e3a8a'), T('8', 60, 44, 24, -4, '#fff', '#1e3a8a'), T('?', 84, 28, 26, 8, '#facc15', '#713f12'), ('📈', 82, 78, 26)]),
  'buzzwire': ('night', '#0f172a', '#0e7490', [X('<path d="M20 290C110 60 190 380 280 200S440 60 530 230" fill="none" stroke="#f59e0b" stroke-width="15" stroke-linecap="round"/><circle cx="280" cy="200" r="52" fill="none" stroke="#e2e8f0" stroke-width="15"/>'), ('⚡', 53, 48, 40), ('💥', 85, 80, 23)]),
  'aim': ('sun', '#fca5a5', '#b91c1c', [('🎯', 48, 54, 72), ('🏹', 82, 74, 30)]),
  'tower': ('sky', '#38bdf8', '#fde68a', [X(''.join(f'<rect x="{x}" y="{y}" width="{w}" height="46" rx="9" fill="hsl({h} 85% 58%)" stroke="rgba(255,255,255,.6)" stroke-width="4"/>' for x, y, w, h in ((150,359,240,210),(162,311,222,180),(170,263,206,140),(166,215,196,50),(176,167,180,25),(172,119,170,345)))), ('🏗️', 84, 60, 36), ('☁️', 16, 26, 28), ('⭐', 48, 15, 18)]),
  'beat': ('night', '#312e81', '#db2777', [('🥁', 48, 60, 62), ('🎧', 80, 30, 32, 10), ('🎵', 20, 28, 24, -10)]),
  'slicer': ('sun', '#fde047', '#16a34a', [('🍉', 38, 48, 48, -10), ('🍍', 74, 40, 40, 12), ('🍓', 60, 80, 26), X('<path d="M30 372Q262 200 525 42Q288 224 30 372z" fill="#fff" style="filter:drop-shadow(0 0 9px #fff)"/>'), ('💣', 14, 22, 21)]),
  'codequest': ('grid', '#818cf8', '#1e1b4b', [T('repeat 3', 26, 78, 42, -4, '#facc15', '#713f12', .55, .3, 15), T('forward', 27, 60, 34, -4, '#38bdf8', '#082f49', .55, .3, 15), ('🤖', 64, 48, 58), ('💎', 19, 26, 25), ('🏁', 89, 80, 20)]),
  'chesspuzzles': ('spot', '#a16207', '#3b2212', [BOARD, ('♟️', 34, 48, 46), ('💡', 74, 32, 36, 10)]),
  'flagquest': ('sun', '#bfdbfe', '#2563eb', [('🚩', 50, 52, 62), ('🌍', 18, 74, 32), ('⭐', 82, 26, 22)]),
  'science': ('grid', '#6ee7b7', '#0369a1', [('🔬', 36, 52, 58), ('🧪', 74, 58, 42, 8), ('⚛️', 78, 22, 23)]),
  'animals': ('sky', '#fcd34d', '#f97316', [hills('#a16207', '#854d0e'), ('🦒', 27, 48, 50), ('🦁', 60, 62, 42), ('🐘', 85, 56, 36)]),
  'geography': ('sky', '#7dd3fc', '#bfdbfe', [('🌋', 26, 60, 48), ('🧭', 74, 62, 46), ('✈️', 62, 24, 30)]),
  'sports': ('spot', '#4ade80', '#166534', [('🏏', 32, 48, 50), ('⚽', 70, 66, 42), ('🏆', 72, 26, 32)]),
  'computers': ('grid', '#94a3b8', '#1e3a8a', [('💻', 46, 56, 68), ('🕹️', 82, 72, 31), ('💾', 82, 25, 25, 10)]),
  'flagpairs': ('stripes', '#f9a8d4', '#9333ea', [('🎌', 50, 52, 62), ('❓', 84, 26, 22, 10)]),
  'breeds': ('dots', '#fdba74', '#92400e', [('🕵️', 34, 50, 58), ('🐕‍🦺', 73, 64, 46), ('🔍', 80, 26, 26)]),
  # Vinoth
  'chess': ('spot', '#7c4a2a', '#22130b', [BOARD, ('♟️', 28, 54, 42), ('♟️', 72, 54, 42), ('👑', 50, 34, 40)]),
  'sudoku': ('spot', '#a5b4fc', '#3730a3', [X('<g transform="rotate(-5 270 202)"><rect x="112" y="44" width="316" height="316" rx="18" fill="#1e1b4b"/>' + cells(6, 121, 53, 46, lambda i, j: '#fde047' if (i, j) == (3, 3) else ('#fff' if (i//3+j//3) % 2 == 0 else '#e0e7ff'), 4, 5) + ''.join(f'<text x="{144+i*50}" y="{87+j*50}" font-size="31" font-weight="700" text-anchor="middle" fill="#312e81" font-family="Fredoka">{n}</text>' for (i, j), n in SUDO.items()) + '</g>'), ('✏️', 80, 72, 36)]),
  'mines': ('grid', '#cbd5e1', '#475569', [('💣', 40, 54, 62), ('🚩', 78, 44, 40), ('💥', 80, 82, 22)]),
  'wordguess': ('spot', '#334155', '#020617', [T(l, 14+18*i, 38, 16.5, 0, c, '#fff', .62, .16) for i, (l, c) in enumerate(zip('GAMES', ['#16a34a','#ca8a04','#64748b','#ca8a04','#64748b']))] + [T(l, 14+18*i, 63, 16.5, 0, '#16a34a', '#fff', .62, .16) for i, l in enumerate('GREAT')]),
  'nonogram': ('grid', '#67e8f9', '#155e75', [X('<g transform="translate(96 26)">' + cells(8, 0, 0, 40, lambda i, j: '#0f172a' if ['01100110','11111111','11111111','11111111','01111110','00111100','00011000','00000000'][j][i] == '1' else '#f0fdff', 4, 7) + '</g>'), ('🧩', 85, 77, 30, 10)]),
  'fifteen': ('spot', '#93c5fd', '#1e40af', [T(str(n), 26+24*(i % 3), 22+29*(i//3), 21, 0, '#1d4ed8' if n % 2 else '#0ea5e9', '#fff', .55, .2) for i, n in enumerate([1, 2, 3, 4, 5, 6, 7, 8])] + [('👆', 74, 84, 25)]),
  'myvoice': ('sun', '#818cf8', '#312e81', [('🎙️', 40, 52, 62, -10), T('அ', 80, 34, 25, 9, '#fde047', '#7c2d12', .58), T('ஃ', 84, 76, 20, -8, '#fff', '#3730a3', .56), X('<g fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"><path d="M52 150Q24 205 52 260M88 172Q70 205 88 238"/></g>')]),
  'tamil-expert': ('sun', '#fbbf24', '#7f1d1d', [('📜', 50, 52, 70), T('குறள்', 50, 48, 38, -4, '#fff7ed', '#7f1d1d', .52, .3, 19), ('🪔', 82, 80, 27), ('🏆', 17, 78, 27)]),
  'flagmaster': ('sun', '#fde68a', '#b45309', [('🌐', 40, 50, 56), ('🚩', 62, 34, 36, 8), ('🏆', 78, 68, 40)]),
  'general': ('night', '#4c1d95', '#0891b2', [('🧠', 48, 54, 62), ('💡', 82, 28, 30, 10), ('❓', 17, 28, 23, -10)]),
  'history': ('sky', '#fdba74', '#fef3c7', [('🏛️', 50, 56, 72), ('🏺', 16, 74, 28), ('⚔️', 84, 74, 27)]),
}

CSS = """@font-face{font-family:Fredoka;src:url(data:font/woff2;base64,%s)}
*{margin:0;box-sizing:border-box}.s{position:relative;width:540px;height:405px;overflow:hidden;font-family:Fredoka,'Noto Sans Tamil',sans-serif}
.s img,.s svg,.t{position:absolute}.s svg{inset:0;width:540px;height:405px;filter:drop-shadow(0 6px 7px rgba(20,10,50,.25))}
.s img{filter:drop-shadow(0 12px 10px rgba(20,10,50,.35))}
.t{display:grid;place-items:center;font-weight:700;line-height:1;white-space:nowrap;box-shadow:inset 0 6px 0 rgba(255,255,255,.45),inset 0 -9px 0 rgba(0,0,0,.14),0 12px 16px rgba(20,10,50,.32)}"""

async def main():
    font = base64.b64encode(open(os.path.join(os.path.dirname(__file__), '..', 'css', 'fredoka.woff2'), 'rb').read()).decode()
    names = sys.argv[2:] or list(SCENES)
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': W, 'height': H})
        for n in names:
            await pg.set_content(f'<style>{CSS % font}</style>' + scene(*SCENES[n]))
            await pg.evaluate('document.fonts.ready')
            await pg.evaluate('Promise.all([...document.images].map(i => i.decode()))')
            png = await pg.screenshot(type='png')
            path = os.path.join(OUT, n + '.png'); open(path, 'wb').write(png)
            os.system(f'ffmpeg -y -loglevel error -i "{path}" -c:v libwebp -quality 80 "{path[:-4]}.webp" && rm "{path}"')
        await b.close()
    json.dump(sorted(f[:-5] for f in os.listdir(OUT) if f.endswith('.webp')), open(os.path.join(OUT, 'index.json'), 'w'))

asyncio.run(main())
