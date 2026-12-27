"""Original latched spring, oak impacts and a breathy, irregular vocal tract."""
import numpy as np
from scipy.signal import butter,sosfilt
import subprocess
rng=np.random.default_rng(170)
sr=48000
def band(x,a,b):
 return sosfilt(butter(2,[a,b],fs=sr,btype='band',output='sos'),x)
def normal(x):
 return x/(np.std(x)+1e-8)
def wood(t,at,root,decay):
 u=np.maximum(0,t-at)
 knock=sum(1/(i+1)**.75*np.sin(2*np.pi*root*(u+.004*(1-np.exp(-u*170)))*k)*np.exp(-u*decay*(1+.22*i)) for i,k in enumerate([1,1.62,2.65,4.14,6.9]))
 return (knock+.54*normal(band(rng.normal(size=t.size),600,5200))*np.exp(-u*150))*np.minimum(1,1800*u)
def write(name,s):
 s=np.tanh(s*1.25)
 s=s/max(abs(s))*.86
 subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-b:a','160k','public/audio/'+name+'.mp3'],input=s.astype('float32').tobytes(),check=True)
t=np.arange(0,.21,1/sr)
latch=.56*wood(t,0,615,56)+.32*wood(t,.038,846,42)+.45*wood(t,.072,313,54)
quiver=np.sin(2*np.pi*(630*t+2310*t**2)+2*np.sin(116*t))*np.exp(-22*t)
write('trava',latch+.29*quiver+.14*np.sin(2*np.pi*3210*t)*np.exp(-40*t))
t=np.arange(0,.86,1/sr)
u=np.maximum(t-.012,0)
wind=rng.normal(size=t.size)
pitch=56+52*np.exp(-((u-.086)/.143)**2)-12*u+5*np.sin(122*u)+5*normal(band(wind,5,36))
p=2*np.pi*np.cumsum(pitch)/sr
fold=np.tanh(1.9*(np.sin(p)+.43*np.sin(.51*p)+.31*np.sin(2*p)+.14*wind))
voice=sum(g*normal(band(fold,a,b)) for g,a,b in [(.26,72,230),(.21,280,460),(.14,580,820),(.053,1050,1600)])
voice+=.1*normal(band(wind,180,1400))
envelope=(1-np.exp(-u*32))*np.exp(-u*4.4)*np.clip((.65-u)*10,0,1)*(.87+.13*np.sin(142*u)+.08*np.sin(56*u))
s=.79*wood(t,0,143,28)+.42*wood(t,.032,230,36)+.3*wood(t,.056,485,42)+1.28*voice*envelope
s+=.46*np.sin(2*np.pi*(62*t+.94*(1-np.exp(-50*t))))*np.exp(-16*t)
for delay,freq,gain in [(.202,390,.17),(.284,256,.22),(.36,315,.2),(.46,480,.23),(.61,666,.25),(.695,230,.33)]:
 s+=gain*wood(t,delay,freq,43)
s+=.1*np.roll(s,1946)+.065*np.roll(s,3823)
write('rugido',s)
