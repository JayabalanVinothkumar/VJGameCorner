# Tamil recordings: letters are spoken inside a sentence and cut out by the model's own timing, words close a short sentence
import json, hashlib, os, sys, numpy as np, torch, soundfile as sf
from tamil_tts import *
M=load(); cfg,m,vc,v=M; plain=m.format_durations
def take(text,cut,stretch=1.0,slow=1.1,pad0=.02,pad1=.05,fall=.05):
    ids=m.tokenizer.text_to_ids(text); keep={}
    def fd(o,mask):
        d=plain(o,mask); 
        if stretch!=1.0: d=d.clone(); d[...,cut[0]:cut[1]]=torch.round(d[...,cut[0]:cut[1]]*stretch)
        keep['d']=d; return d
    m.format_durations=fd
    with torch.no_grad():
        m.length_scale=slow; o=m.inference(torch.LongTensor(ids)[None],aux_input={'d_vectors':None,'speaker_ids':torch.LongTensor([0])})
        w=v.model_g.inference(o['model_outputs'][0].T[None]).squeeze().numpy()
    d=keep['d'].squeeze().numpy(); sr=vc.audio.sample_rate; e=np.concatenate([[0],np.cumsum(d)])*len(w)/d.sum()
    a,b=int(max(0,e[cut[0]]-pad0*sr)),int(min(len(w),e[cut[1]]+pad1*sr)); w=w[a:b].copy(); n=int(.015*sr); k=int(fall*sr); w[:n]*=np.linspace(0,1,n); w[-k:]*=np.linspace(1,0,k)**1.5
    return w,sr
PRE='இது '
def letter(ch):
    vowel_long=any(s in ch for s in 'ாீூேைோௌ') or ch in 'ஆஈஊஏஐஓஔ'
    return take(f'{PRE}{ch}, எழுத்து.',(len(PRE),len(PRE)+len(ch)),1.9 if vowel_long else 2.1,1.15)
def word(x): return take(f'{PRE}{x}.',(len(PRE),len(PRE)+len(x)),1.0,1.32)
def alone(x): return take(f'{x}.',(0,len(x)),1.0,1.12 if len(x)<16 else 1.05)
if __name__=='__main__':
    L=json.load(open('lines.json'))['ta']; os.makedirs('rawA',exist_ok=True); os.makedirs('rawB',exist_ok=True)
    COMBO=set('ாிீுூெேைொோௌ')
    for k,x in L:
        h=hashlib.md5(k.encode()).hexdigest()[:12]; f=f'ta-{h}.wav'
        if len(x)==1 or (len(x)==2 and x[1] in COMBO): w,sr=letter(x); sf.write('raw/'+f,w,sr)
        elif ' ' in x: w,sr=alone(x); sf.write('raw/'+f,w,sr)
        else:
            w,sr=alone(x); sf.write('rawA/'+f,w,sr); w,sr=word(x); sf.write('rawB/'+f,w,sr)
    print('done')
