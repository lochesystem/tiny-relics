"""Scarf snap, breath, wolf roar and silver clasp. Mono FX."""
from pathlib import Path
import numpy as np
from scipy.signal import butter,sosfilt
import subprocess
sr=48000
rng=np.random.default_rng(342)
t=np.arange(sr)/sr
def noise(l,h):
 y=sosfilt(butter(3,[l,h],fs=sr,btype="bandpass",output="sos"),rng.standard_normal(sr))
 return y/y.std()
def pulse(c,w):
 return np.exp(-((t-c)/w)**2)
def render(name,y,d):
 y=y[:int(sr*d)]
 y*=np.minimum(1,t[:len(y)]/.007)*np.clip((d-t[:len(y)])/.032,0,1)
 y=np.tanh(y*1.3)*.78
 subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar','48000','-ac','1','-i','-','-b:a','128k','public/audio/'+name+'.mp3'],input=y.astype('float32').tobytes(),check=True)
render('bainha',noise(450,3300)*(.39*pulse(.064,.033)+.18*pulse(.119,.021))+noise(3600,7400)*.105*pulse(.05,.03),.17)
render('folego',noise(210,1000)*.39*pulse(.092,.057)+noise(1360,3800)*.14*pulse(.135,.03),.173)
phase=2*np.pi*np.cumsum((99+56*pulse(.093,.08)-45*t+4*np.sin(t*85))*(1+.14*noise(30,130)))/sr
grain=.53+.21*np.sin(phase*.49)+.14*noise(55,210)
throat=sum(np.sin(phase*j+.58*j) / j**.67 for j in range(1,14))
render('uivo',(.71*grain*throat+.27*noise(260,590)+.13*noise(950,2040))*(pulse(.12,.112)+.64*pulse(.29,.134))+.17*noise(1300,3900)*pulse(.043,.027),.565)
render('fivela',.31*noise(1500,7100)*(pulse(.018,.006)+.75*pulse(.059,.008))+.22*sum(np.sin(t*f*6.283) for f in [1191,2440,3733])*np.exp(-t*23),.21)
# Shouted vowel with a falling throat resonance and a dry attack.
p=2*np.pi*np.cumsum((165-76*t+29*np.sin(31*t)*np.exp(-4*t)+7*noise(22,80)))/sr
voice=sum(np.sin(p*j+.1*j)*(np.exp(-((j*138-680)/246)**2)+.5*np.exp(-((j*138-1240)/340)**2)+.25)/j**.48 for j in range(1,19))
render('uivo',(.56*voice+.22*np.sin(p/2)+.17*noise(340,2200)+.14*noise(70,190))*(pulse(.09,.14)+.73*pulse(.32,.18)+.27*pulse(.51,.18)),.84)
render('punho',.37*noise(240,2000)*pulse(.05,.049)+.52*np.sin(2*np.pi*(430*t-1100*t*t))*pulse(.086,.046)+.15*noise(1350,5000)*pulse(.096,.056),.23)
render('estalo',.38*noise(200,900)*pulse(.035,.035)+.3*noise(2000,6700)*pulse(.01,.012)+.58*np.sin(2*np.pi*(166*t-390*t*t))*pulse(.047,.054),.22)
