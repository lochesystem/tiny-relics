"""Six independent, deterministic foley one-shots. Requires numpy, scipy and FFmpeg."""
import numpy as np
from scipy.signal import butter,sosfilt
from subprocess import run
sr=48000
rng=np.random.default_rng(521)
t=np.arange(sr)/sr
pi=np.pi
def ring(freq,decay,delay=0,bend=0):
    u=np.maximum(0,t-delay)
    return np.sin(2*pi*(freq*u+bend*(1-np.exp(-24*u))))*np.exp(-u*decay)*(1-np.exp(-u*950))
def air(lo,hi,at,width):
    noise=sosfilt(butter(3,[lo,hi],fs=sr,btype='band',output='sos'),rng.normal(size=sr))
    return noise*np.exp(-((t-at)/width)**2)
def save(name,seconds,signal):
    x=signal[:int(seconds*sr)].copy()
    x[:100]*=np.linspace(0,1,100)
    x[-1200:]*=np.linspace(1,0,1200)
    x=.84*np.tanh(x/(np.max(np.abs(x))*.62))
    run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-b:a','144k','public/audio/'+name+'.mp3'],input=x.astype('<f4').tobytes(),check=True)
save("fechos",.22,sum(air(700,7000,d+.003,.005)*.8+ring(1650*m,57,d)*.6+ring(3220*m,75,d)*.33+ring(316,100,d)*.55 for d,m in [(0,1),(.038,.85)]))
save("folhas",.35,sum(air(420,3560,.028+d,.016+d*.07)+air(2100,8000,d+.009,.006)*.37 for d in [0,.052,.100,.137,.165,.192])+air(120,700,.12,.08))
save("invocar",.4,(np.sin(2*pi*(110*t+285*t*t))*.19+air(200,1290,.19,.12)+.13*np.sin(2*pi*(217*t+574*t*t)))*np.sin(pi*t/.40)**2)
save("iris",.35,ring(1128,11,0,-.8)+.29*ring(2731,19,.008)+.35*ring(1137,16,.01)+.16*ring(4213,28))
save("ruptura",.49,ring(58,10,0,4.8)*.97+ring(109,19,.018,3.6)*.51+air(180,2400,.023,.032)*.98+air(500,7300,.013,.011)*.73+air(33,763,.128,.105)*1.35)
save("cristais",.62,sum(ring(f,14,d)*a+ring(f*2.37,25,d)*.3*a for f,d,a in [(2044,0,1),(2970,.036,.8),(1619,.091,.63),(3124,.112,.44),(2425,.202,.38),(1537,.246,.3),(1911,.315,.21)])+air(4600,10000,.115,.12)*.11)
