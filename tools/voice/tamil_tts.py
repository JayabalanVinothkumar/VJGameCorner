# Indic-TTS (AI4Bharat, MIT): weights are read with weights_only=True, nothing in the file is executed
import json, torch, numpy as np
torch.set_num_threads(2)
from TTS.tts.configs.fast_pitch_config import FastPitchConfig
from TTS.tts.models.forward_tts import ForwardTTS
from TTS.vocoder.configs import HifiganConfig
from TTS.vocoder.models.gan import GAN
b='ta/'
def load():
    c=json.load(open(b+'fastpitch/config.json'))
    ma=c['model_args']; ma['speakers_file']=b+'fastpitch/speakers.pth'; c['speakers_file']=b+'fastpitch/speakers.pth'
    json.dump(c,open('fp.json','w'))
    cfg=FastPitchConfig(); cfg.load_json('fp.json')
    m=ForwardTTS.init_from_config(cfg)
    sd=torch.load(b+'fastpitch/best_model.pth',weights_only=True,map_location='cpu')['model']
    print('fp',m.load_state_dict(sd,strict=False)); m.eval()
    vc=HifiganConfig(); vc.load_json(b+'hifigan/config.json')
    v=GAN.init_from_config(vc); vd=torch.load(b+'hifigan/best_model.pth',weights_only=True,map_location='cpu')['model']
    print('voc',v.load_state_dict(vd,strict=False)); v.model_g.eval(); v.model_g.remove_weight_norm()
    return cfg,m,vc,v
def make(cfg,m,vc,v,text,sid=0,slow=1.0):
    ids=m.tokenizer.text_to_ids(text if text[-1] in '.,' else text+'.')
    with torch.no_grad():
        m.length_scale=slow
        o=m.inference(torch.LongTensor(ids)[None],aux_input={'d_vectors':None,'speaker_ids':torch.LongTensor([sid])})
        mel=o['model_outputs'][0].T
        if m.ap is not None:
            mel=m.ap.denormalize(mel.numpy()) if False else mel
        w=v.model_g.inference(mel[None]) if hasattr(v.model_g,'inference') else v.model_g(mel[None])
    return w.squeeze().numpy(), vc.audio.sample_rate
if __name__=='__main__':
    import soundfile as sf
    M=load()
    for sp in (0,1):
        for i,x in enumerate(['வணக்கம்','அ','யானை','கற்க கசடறக் கற்பவை கற்றபின், நிற்க அதற்குத் தக.']):
            w,sr=make(*M,x,sp); sf.write(f't{sp}{i}.wav',w,sr); print(sp,x,round(len(w)/sr,2),'s peak',round(float(abs(w).max()),2))
