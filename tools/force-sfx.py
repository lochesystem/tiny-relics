import numpy as np,subprocess as sp
from scipy.signal import butter,sosfilt
sr=48000
t=np.arange(int(sr*.62))/sr
rng=np.random.default_rng(24)
noise=rng.normal(0,1,len(t))
def filt(lo,hi):
 return sosfilt(butter(2,[lo,hi],fs=sr,btype='band',output='sos'),noise)
s=(1-np.exp(-t*110))*np.exp(-t*7)
gust=np.sin(np.pi*t/.62)**1.7*(1-.45*np.sin(33*t))
low=np.sin(2*np.pi*(46*t+2.1*(1-np.exp(-t*7))))
y=.69*s*low+.88*gust*filt(120,1920)+.32*s*filt(550,4900)+.21*filt(2100,6100)*gust**2
sp.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-b:a','128k','public/audio/impulso.mp3'],input=np.tanh(y).astype('<f4').tobytes(),check=True)
