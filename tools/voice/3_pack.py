"""Step 3: trims, levels and packs raw/*.wav into <repo>/audio (python3 … <repo>/audio)."""
import json, os, sys, hashlib, subprocess, numpy as np, soundfile as sf
L=json.load(open('lines.json')); OUT=sys.argv[1]
def tidy(w,sr):
    w=w-w.mean(); fr=int(sr*.01); n=len(w)//fr; e=np.sqrt((w[:n*fr].reshape(n,fr)**2).mean(1)); on=np.where(e>max(e.max()*.02,1e-4))[0]
    a=max(0,on[0]*fr-int(sr*.04)); b=min(len(w),(on[-1]+1)*fr+int(sr*.09)); w=w[a:b].copy()
    loud=np.sqrt((e[e>e.max()*.15]**2).mean()); w*=min(.125/loud,.95/np.abs(w).max()); w=np.tanh(w*1.0)
    f=int(sr*.012); w[:f]*=np.linspace(0,1,f); w[-f*3:]*=np.linspace(1,0,f*3); return w
index={}
for l in [k for k in L if k!='human']:
    blob=bytearray(); clips={}; dur=0
    for k,_ in L[l]:
        f=f"raw/{l}-{hashlib.md5(k.encode()).hexdigest()[:12]}.wav"
        w,sr=sf.read(f); w=tidy(w,sr); dur+=len(w)/sr
        p=subprocess.run(['ffmpeg','-loglevel','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-ar','24000','-c:a','libmp3lame','-b:a','48k','-write_xing','0','-id3v2_version','0','-f','mp3','-'],input=w.astype('float32').tobytes(),capture_output=True,check=True).stdout
        clips[k]=[len(blob),len(p)]; blob+=p
    name=f"{l}-{hashlib.md5(blob).hexdigest()[:8]}.pack"
    for old in os.listdir(OUT):
        if old.startswith(l+'-') and old!=name: os.remove(os.path.join(OUT,old))
    open(os.path.join(OUT,name),'wb').write(blob); index[l]={'file':name,'clips':clips}; print(l,len(clips),round(dur),'s',len(blob)//1024,'KB')
json.dump(index,open(os.path.join(OUT,'index.json'),'w'),ensure_ascii=False,separators=(',',':'))
