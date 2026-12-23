"""Step 2 for the kids' Tamil: takes the recordings of real people instead of a computer voice.
    git clone --depth 1 https://github.com/rajeswarandhandapani/kid-Learning-games <folder>
    python3 2_human_ta.py <folder>/assets/audio/tamil <repo>/audio
Reads lines.json (step 1), writes raw/ta-*.wav and <repo>/audio/CREDITS.md. File names there are the code points of the word."""
import hashlib, json, os, re, subprocess, sys, urllib.parse
SRC, OUT = sys.argv[1:3]; L = [k for k, _ in json.load(open('lines.json'))['human']]; os.makedirs('raw', exist_ok=True)
who, credit = None, {}
for line in open(SRC + '/CREDITS.md', encoding='utf-8'):
    if line.startswith('## '): who = re.sub(r'\s*\(\d+ files?\)', '', line[3:].strip())
    elif line.startswith('Licence:') and who: credit.setdefault(who, [line.split('<')[1].split('>')[0], []])
    elif line.startswith('- [') and who: credit.setdefault(who, ['', []])[1].append((line[3:line.index('](')], line[line.index('](') + 2:].strip().rstrip(')')))
used, missing = {}, []
for w in L:
    f = f"{SRC}/{'-'.join('%04x' % ord(c) for c in w)}.mp3"
    if not os.path.exists(f): missing.append(w); continue
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f, '-ar', '24000', '-ac', '1', f"raw/ta-{hashlib.md5(w.encode()).hexdigest()[:12]}.wav"], check=True)
    for a, (lic, files) in credit.items():
        for name, url in files:
            if re.search(r'(^|[-/ ])' + re.escape(w) + r'(\s*\(.*\))?\.\w+$', name): used.setdefault(a, [lic, []])[1].append((w, url)); break
        else: continue
        break
    else: print('no credit found for', w)
with open(OUT + '/CREDITS.md', 'w', encoding='utf-8') as f:
    f.write('# Tamil recordings\n\nThe Tamil letters and words in the kids\' games are spoken by real people. The recordings come from Wikimedia Commons and Lingua Libre, '
            'collected by the project [kid-Learning-games](https://github.com/rajeswarandhandapani/kid-Learning-games). They were trimmed, evened out in loudness and joined into `ta-*.pack`. '
            'They keep their licence: whoever passes them on must name the speakers and share them under the same terms.\n')
    for a, (lic, files) in used.items():
        f.write(f'\n## {a}\n\n' + (f'<{lic}>\n\n' if lic else '') + ', '.join(f'[{w}]({u})' for w, u in files) + '\n')
print(len(L), 'phrases,', sum(len(v[1]) for v in used.values()), 'credited, missing:', missing); sys.exit(bool(missing))
