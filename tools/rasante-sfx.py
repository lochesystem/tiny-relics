"""Sopro, couro e asa. Render individual mono clips for the shared audio engine."""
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
phase=2*np.pi*np.cumsum(1140+820*pulse(.095,.058)+70*np.sin(86*t))/sr
render('assobio',(.4*np.sin(phase)+.055*np.sin(2*phase)+.065*noise(1000,3800))*pulse(.078,.05)+noise(700,1800)*.09*pulse(.018,.022),.21)
render('luva',noise(580,4600)*(.25*pulse(.015,.007)+.14*pulse(.042,.009))+noise(110,400)*.46*pulse(.036,.02)+.17*pulse(.073,.036)*np.sin(1300*t-2700*t*t),.16)
render('asas',noise(65,260)*(.51*pulse(.075,.048)+.35*pulse(.218,.065))+noise(320,1100)*.19*pulse(.082,.054)+noise(1800,6000)*sum(.084*pulse(.026+i*.024,.012) for i in range(6)),.38)
