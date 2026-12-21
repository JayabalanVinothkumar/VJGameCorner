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
                f=fn(l,k); c=s.GenerationConfig(); c.sid=int(sys.argv[2]); c.num_steps=16; c.speed=0.95; c.extra['lang']=l
                g=t.generate(x+'.',c); sf.write(f,np.array(g.samples),g.sample_rate)
    print('done',sys.argv[1])
