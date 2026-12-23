"""Turns every letter and word of the tracing games into a finished outline (js/tamil-shapes.js).
The device then only paints a shape. It never lays out or measures Tamil text, which is where Safari on the iPad went wrong:
letters were pushed to the side and cut off.
    pip install fonttools brotli uharfbuzz skia-pathops
    npm i @fontsource/baloo-thambi-2      (SIL Open Font License)
    python3 tools/make_tamil_shapes.py <folder of @fontsource/baloo-thambi-2>/files/baloo-thambi-2-tamil-500-normal.woff2
Board: 1000 x 1000, the ink is centred and stays at least 100 away from every edge."""
import json, os, subprocess, sys, tempfile
import pathops, uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.transformPen import TransformPen
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
items = json.loads(subprocess.run(['node', '-e', '''global.App={voiced:[]};eval(require('fs').readFileSync(process.argv[1],'utf8'));const A=App.TA;
console.log(JSON.stringify([...new Set([...A.VOWELS,{ch:'ஃ'},...A.CONS,...A.FAM,...A.TRACEWORDS,...Object.values(A.NAMES)].map(x=>x.ch))]))''', root + '/js/tamil-data.js'], capture_output=True, text=True, check=True).stdout)
font = TTFont(sys.argv[1]); font.flavor = None
tmp = tempfile.NamedTemporaryFile(suffix='.ttf', delete=False).name; font.save(tmp)
face = hb.Face(hb.Blob.from_file_path(tmp)); shaper = hb.Font(face); glyphs = font.getGlyphSet(); names = font.getGlyphOrder()
SIZE, W, H = 1000, 800, 760

def outline(text):
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(shaper, buf)
    path = pathops.Path(); pen = path.getPen(glyphSet=glyphs); x = y = 0
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        assert info.codepoint, f'{text}: the font has no glyph'
        glyphs[names[info.codepoint]].draw(TransformPen(pen, (1, 0, 0, 1, x + pos.x_offset, y + pos.y_offset))); x += pos.x_advance; y += pos.y_advance
    path.simplify(fix_winding=True); a, b, c, d = path.bounds; k = min(W / (c - a), H / (d - b)); out = []
    def p(q): return f'{round((q[0] - (a + c) / 2) * k + SIZE / 2)} {round(SIZE / 2 - (q[1] - (b + d) / 2) * k)}'
    for verb, pts in path.segments:
        if verb == 'moveTo': out.append('M' + p(pts[0]))
        elif verb == 'lineTo': out.append('L' + p(pts[0]))
        elif verb == 'curveTo': out.append('C' + ' '.join(map(p, pts)))
        elif verb == 'qCurveTo':
            for i, q in enumerate(pts[:-1]):
                end = pts[-1] if i == len(pts) - 2 else ((q[0] + pts[i + 1][0]) / 2, (q[1] + pts[i + 1][1]) / 2); out.append('Q' + p(q) + ' ' + p(end))
        elif verb in ('closePath', 'endPath'): out.append('Z')
    return ''.join(out)

shapes = {t: outline(t) for t in items}
with open(root + '/js/tamil-shapes.js', 'w', encoding='utf-8') as f:
    f.write('/* Made by tools/make_tamil_shapes.py from the font Baloo Thambi 2 (SIL Open Font License). Do not edit by hand. */\nApp.taShapes = ' + json.dumps(shapes, ensure_ascii=False, indent=0) + ';\n')
print(len(shapes), 'shapes', os.path.getsize(root + '/js/tamil-shapes.js') // 1024, 'KB')
