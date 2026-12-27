"""Original metal, stone and leather effects. Run from project root."""
import subprocess
import numpy as np
from scipy.signal import butter, sosfilt
sr=48000
for seed,(name,duration,freq,weight) in enumerate([('ferrolho',.145,1041,.18),('cravar',.45,141,.99),('encaixe',.31,347,.61),('frear',.37,195,.76),('fecho',.185,753,.24)]):
 rng=np.random.default_rng(seed+71)
 t=np.arange(int(sr*duration))/sr
 out=np.zeros_like(t)
 def strike(at,base,gain,decay):
  global out
  s=np.maximum(t-at,0)
  env=(1-np.exp(-s*4100))*np.exp(-s/decay)
  for n,r in enumerate([1,1.59,2.17,3.84,5.31,7.12,9.28]):
   out+=gain*env*np.exp(-n*s*2.2)*np.sin(2*np.pi*base*r*s+0.7*n)/(1+n*.57)
  out+=env*gain*rng.normal(0,.6,len(t))*np.exp(-s*95)
 strike(0,freq,.52,duration*.14)
 strike(.015,freq*1.23,.33,duration*.16)
 strike(.037,841+110*seed,.17,duration*.27)
 if seed in (0,2,4):strike(.063,freq*1.73,.34,.026)
 s=t
 out+=weight*np.sin(2*np.pi*(69*s+.8*(1-np.exp(-s*80))))*np.exp(-s*15)*.86
 if seed in (1,3):
  grind=sosfilt(butter(2,[300,3360],fs=sr,btype='band',output='sos'),rng.normal(size=len(t)))
  out+=grind*(.4+.22*np.sin(t*125))*np.exp(-t*(9 if seed==3 else 18))
  for a in [.045,.068,.087,.105,.157]:strike(a,rng.uniform(315,990),.082,.017)
 out*=np.minimum(1,(duration-t)*100)
 out=np.tanh(out*1.35)*.89
 subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-b:a','128k',f'public/audio/{name}.mp3'],input=out.astype('<f4').tobytes(),check=True)
