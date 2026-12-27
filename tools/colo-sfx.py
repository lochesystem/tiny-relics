"""Wet elastic contact effects. Mono 48 kHz."""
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
def drop(delay,f,w):
 u=np.maximum(t-delay,0)
 phase=2*np.pi*f*(u+u*u*6)
 return (np.sin(phase)+.14*np.sin(2*phase))*np.exp(-u/w)*np.minimum(1,u/.004)
render('bolha',.78*drop(0,452,.034)+.28*drop(.042,701,.019),.134)
render('estica',(.35*np.sin(2*np.pi*(174*t+579*t*t)+1.4*np.sin(85*t))+.075*noise(670,1940))*pulse(.106,.066)+.32*drop(.111,302,.045),.22)
render('palmas',.68*noise(83,340)*pulse(.048,.042)+.23*noise(380,2700)*(pulse(.016,.011)+pulse(.037,.013))+.52*drop(.052,108,.06)+.23*drop(.112,425,.028),.32)
render('gotas',.65*drop(0,650,.035)+.69*drop(.137,443,.048),.34)
