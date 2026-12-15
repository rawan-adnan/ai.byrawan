"""Approved count and word-morph sounds at any motion length. Original work, no samples.
   python3 generate.py count-up 2.0 out.wav     (motion length 1.3 s by default)
   python3 generate.py morph-word 1.2 out.wav   (motion length 0.8 s by default)
   The shipped .wav files are the exact takes Rawan approved; use them at the default length."""
import sys
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
SR=48000; rng=np.random.default_rng(7)
T=lambda d:np.arange(int(SR*d))/SR
def fade(x,a=.0004,r=.006):
    x=x.copy();na=max(1,int(a*SR));nr=int(r*SR);x[:na]*=np.linspace(0,1,na);x[-nr:]*=np.linspace(1,0,nr);return x
def flt(x,f,k): return sosfilt(butter(2,f,k,fs=SR,output='sos'),x)
def env(d,lo,hi,tau): return flt(flt(rng.standard_normal(int(SR*d)),hi,'low'),lo,'high')*np.exp(-T(d)/tau)
def tap(f=520,d=.07,hard=1.): t=T(d);return fade(np.sin(2*np.pi*f*(1-.18*(t/d))*t)*np.exp(-t/.012)*.9+env(d,1500,6000,.003)*.7*hard)
def click(f=2600,d=.03,g=1.): t=T(d);return fade((np.sin(2*np.pi*f*t)*np.exp(-t/.004)*.5+env(d,2500,9000,.0022)*.9)*g,.0003,.004)
class Tl:
    def __init__(s,d): s.y=np.zeros(int(SR*d))
    def at(s,t,x,g=1.):
        i=int(round(t*SR));n=min(len(x),len(s.y)-i);s.y[i:i+n]+=x[:n]*g
def press(tl,t,f=430,g=1.): tl.at(t,tap(f,.08,1.1),g); tl.at(t+.07,click(3000,.025,.45),g)
j=lambda p=.03:1+rng.uniform(-p,p)
def count(d):
    q=d/1.3; n=max(6,round(14*q**.6)); tl=Tl(max(d,1.05*q+.2))
    for i in range(n): tl.at(1.05*q*(i/n)**(1/1.8),click((2300+350*i/n)*j(),.03),.34+.31*i/n)
    press(tl,1.05*q,470,1.25); return tl.y
def morph(d):
    q=d/.8; tl=Tl(max(d+.05,.56*q+.2)); tl.at(0,click(2100,.03),.75); n=round(13*q)
    for i in range(n): tl.at(.1*q+i*.39*q/n,click((1700+910*i/n)*j(),.018),.16+.156*i/n)
    tl.at(.56*q-.06,click(2500,.03),.7); tl.at(.56*q,tap(430,.08,1.2),1.15); return tl.y
if __name__=='__main__':
    kind,d,out=sys.argv[1],float(sys.argv[2]),sys.argv[3]
    y=flt({'count-up':count,'morph-word':morph}[kind](d),120,'high'); y*=.6/np.abs(y).max(); y[-192:]*=np.linspace(1,0,192)
    wavfile.write(out,SR,(y*32767).astype(np.int16))
