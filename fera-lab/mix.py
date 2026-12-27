import json,numpy as np, subprocess as sp
from pathlib import Path
sr=48000
for name in ('Amaldicoado',):
 info=json.load(open('../Pacto-Incandescente-'+name+'.json'))
 y=np.zeros(round(info["time"]*sr/60))
 cache={}
 for frame,id,repsVol,slow in info['sound']:
  if id not in cache:
   cache[id]=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i','public/audio/'+id+'.mp3','-ac','1','-ar',str(sr),'-f','f32le','-']),np.float32)
  clip=cache[id]
  offset=round(sr*frame/60)
  if slow==2:clip=np.interp(np.arange(0,len(clip),.78),np.arange(len(clip)),clip)
  region=y[offset:offset+len(clip)];region+=clip[:len(region)]*repsVol
 y[-4800:]*=np.linspace(1,0,4800)
 y=np.tanh(y*1.34)
 print(name,len(y)/sr,max(abs(y)),np.sqrt(np.mean(y*y)))
 sp.run(['ffmpeg','-y','-v','error','-i','../Pacto-Incandescente-'+name+'-silent.mp4','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-c:v','copy','-c:a','aac','-b:a','128k','-movflags','+faststart','../Pacto-Incandescente-'+name+'.mp4'],input=y.astype('float32').tobytes(),check=True)
