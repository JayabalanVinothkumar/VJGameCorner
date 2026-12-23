"""Step 2 for Tamil phrases that nobody recorded (Kurals, proverbs, names, a few flashcards): Indic-TTS by AI4Bharat (MIT), male speaker.
Several takes per phrase; UTMOS (a model that predicts how natural people find a voice) picks the best one.
    git clone --depth 1 https://github.com/tarepan/SpeechMOS     (MIT)
    python3 2_speak_ta.py <folder of SpeechMOS>
Compared on eight Kurals, UTMOS gave the female speaker 2.5 and the male speaker 3.1 out of 5, so everything uses the male one."""
import hashlib, json, os, sys, numpy as np, torch, librosa, soundfile as sf
from tamil_tts import load, make
L = json.load(open('lines.json')); human = {k for k, _ in L['human']}; os.makedirs('raw', exist_ok=True)
mos = torch.hub.load(sys.argv[1], 'utmos22_strong', source='local', trust_repo=True); M = load(); total = []
def score(w, sr):
    x = librosa.resample(w.astype('float32'), orig_sr=sr, target_sr=16000); x *= .1 / max(1e-6, float(np.sqrt((x ** 2).mean())))
    with torch.no_grad(): return float(mos(torch.from_numpy(x)[None], 16000))
for k, x in L['ta']:
    if k in human: continue
    best = None
    for slow in ((1.0, 1.08, 1.16) if ' ' in x else (1.0, 1.1, 1.2, 1.32)):
        for text in ([x + '.'] if ' ' in x else [x + '.', x + ',', x + '!']):
            w, sr = make(*M, text, 1, slow); s = score(w, sr)
            if best is None or s > best[0]: best = (s, w, sr, slow, text[-1])
    sf.write(f"raw/ta-{hashlib.md5(k.encode()).hexdigest()[:12]}.wav", best[1], best[2]); total.append(best[0]); print(k[:30], round(best[0], 2), best[3], best[4], flush=True)
print(len(total), 'phrases, mean', round(float(np.mean(total)), 2))
