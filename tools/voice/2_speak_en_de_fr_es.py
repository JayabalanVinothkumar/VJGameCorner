"""Step 2: records English with Kokoro (python3 … en) and German, French, Spanish with Supertonic 3 (python3 … xx 1). See README."""
import sherpa_onnx as s, soundfile as sf, json, os, sys, numpy as np, hashlib
L=json.load(open('lines.json')); os.makedirs('raw',exist_ok=True)
def fn(l,k): return f"raw/{l}-{hashlib.md5(k.encode()).hexdigest()[:12]}.wav"
import re
from num2words import num2words
def words(x):
    x=re.sub(r'\d+',lambda m:num2words(int(m.group())).replace('-',' '),x)
    x=re.sub(r'(?<=[a-z,] )a (?=[a-z])','artica ',x)
    x=x if x[-1] in '.!?,' else x+'.'
    return x[0].upper()+x[1:]
def kokoro(lang):
    # the English lexicon needs a few extra words: letter names ("lettera"), a weak "a" ("artica") and what it skipped
    extra={'lettera':'ˈ A', 'letterb':'b ˈ i', 'letterc':'s ˈ i', 'letterd':'d ˈ i', 'lettere':'ˈ i', 'letterf':'ˈ ɛ f', 'letterg':'ʤ ˈ i', 'letterh':'ˈ A ʧ', 'letteri':'ˈ I', 'letterj':'ʤ ˈ A', 'letterk':'k ˈ A', 'letterl':'ˈ ɛ l', 'letterm':'ˈ ɛ m', 'lettern':'ˈ ɛ n', 'lettero':'ˈ O', 'letterp':'p ˈ i', 'letterq':'k j ˈ u', 'letterr':'ˈ ɑ ɹ', 'letters':'ˈ ɛ s', 'lettert':'t ˈ i', 'letteru':'j ˈ u', 'letterv':'v ˈ i', 'letterw':'d ˈ ʌ b ə l j ˌ u', 'letterx':'ˈ ɛ k s', 'lettery':'w ˈ I', 'letterz':'z ˈ ɛ d', 'animals':'ˈ æ n ə m ᵊ l z', 'gets':'ɡ ˈ ɛ t s', 'puts':'p ˈ ʊ t s', 'robots':'ɹ ˈ O b ˌ ɑ t s', 'pancakes':'p ˈ æ n k ˌ A k s', 'clownfish':'k l ˈ W n f ˌ ɪ ʃ', 'broccoli':'b ɹ ˈ ɑ k ə l i',
        'beethoven':'b ˈ A t ˌ O v ə n', 'benz':'b ˈ ɛ n z', 'berners':'b ˈ ɜ ɹ n ə ɹ z', 'gutenberg':'ɡ ˈ u t ə n b ˌ ɜ ɹ ɡ', 'johannes':'j O h ˈ ɑ n ə s', 'lovelace':'l ˈ ʌ v l ˌ A s', 'zugspitze':'z ˈ u ɡ ʃ p ˌ ɪ t s ə'}
    have=open('lex2.txt',encoding='utf8').read()
    with open('lex2.txt','a',encoding='utf8') as f: f.writelines(f'{w} {p}\n' for w,p in extra.items() if f'\n{w} ' not in have)
    k=s.OfflineTtsKokoroModelConfig(model='kokoro/model.onnx',voices='kokoro/voices.bin',tokens='kokoro/tokens.txt',data_dir='kokoro/espeak-ng-data',lexicon='lex2.txt,kokoro/lexicon-zh.txt',dict_dir='kokoro/dict')
    return s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(kokoro=k,num_threads=1),max_num_sentences=1))
def supertonic():
    c=s.OfflineTtsSupertonicModelConfig(duration_predictor='super/duration_predictor.int8.onnx',text_encoder='super/text_encoder.int8.onnx',vector_estimator='super/vector_estimator.int8.onnx',vocoder='super/vocoder.int8.onnx',tts_json='super/tts.json',unicode_indexer='super/unicode_indexer.bin',voice_style='super/voice.bin')
    return s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(supertonic=c,num_threads=1)))
if __name__=='__main__':
    if sys.argv[1]=='en':
        t=kokoro('en-us')
        for k,x in L['en']:
            f=fn('en',k)
            if os.path.exists(f): continue
            g=t.generate(words(x),sid=3,speed=0.9); sf.write(f,g.samples,g.sample_rate)
    else:
        t=supertonic()
        for l in ['de','fr','es']:
            for k,x in L[l]:
                f=fn(l,k)
                if os.path.exists(f): continue
                c=s.GenerationConfig(); c.sid=int(sys.argv[2]); c.num_steps=16; c.speed=0.95; c.extra['lang']=l
                g=t.generate(x+'.',c); sf.write(f,np.array(g.samples),g.sample_rate)
    print('done',sys.argv[1])
