import math,re,os,subprocess
import mono
from gen import *
N=30;T=2*math.pi;sm=lambda t:t*t*(3-2*t)
def foot(t):
    t%=1
    key=[(0,-18),(.08,0),(.3,0),(.5,38),(.62,42),(.82,5),(1,-18)]
    for (a,x),(b,y) in zip(key,key[1:]):
        if t<=b: ang=x+(y-x)*sm((t-a)/(b-a));break
    if t<.5: x=52-104*t/.5;y=0
    else:
        q=(t-.5)/.5;x=-52+104*sm(q);y=-30*math.sin(math.pi*q)
    r=math.radians(ang);lift=24*math.sin(r) if r>0 else 0
    return (200+x,G+y-lift*(1 if t<.5 else max(0,1-(t-.5)*4))),(24*math.cos(r),24*math.sin(r))
def walk(i):
    t=i;b=5*math.cos(2*T*t);hy=349+b;S=(206,hy-137);H=(200,hy)
    def arm(x,ph):
        th=math.radians(2+23*math.cos(T*ph));fl=math.radians(15+11*math.cos(T*ph));y=S[1]+4
        e=(x+70*math.sin(th),y+70*math.cos(th));return (e[0]+64*math.sin(th+fl),e[1]+64*math.cos(th+fl)),e
    legs=[]
    for ph in(t+.5,t): a,v=foot(ph);legs.append((a,-1,v))
    return dict(s=S,h=H,w=.6,hd=(5,0),x=(0,),arms=[arm(S[0]-21,t+.5),arm(S[0]+21,t)],legs=legs)
def wave(i):
    t=i;a=math.radians(8+24*math.sin(T*t));e=(298+3*math.sin(T*t),218)
    return dict(B,tilt=6,hd=(4,0),x=(),arms=[((133,345),1),((e[0]+84*math.sin(a),e[1]-84*math.cos(a)),e)],legs=L0)

import shutil,sys
sn=lambda t:math.sin(T*t)
def ramp(t,a,b):return sm(max(0,min(1,(t-a)/(b-a))))
def hold(t,a,b,c,d):return ramp(t,a,b)-ramp(t,c,d)
pol=lambda a,l,deg:(a[0]+l*math.sin(math.radians(deg)),a[1]+l*math.cos(math.radians(deg)))
def armp(a,u,f,l=72):e=pol(a,70,u);return (pol(e,l,f),e)
KK='#000000'
def dot(x,y,r,o=1):return f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(max(r,0))}" opacity="{f(o)}" fill="{KK}"/>'
def seg(d,w=8,o=1):return f'<path d="{d}" fill="none" stroke="{KK}" stroke-width="{w}" opacity="{f(o)}" stroke-linecap="round" stroke-linejoin="round"/>'
def prop(s):
    def moving(*a):return s
    return moving
def stand(t):
    y=-2.5*sn(t);return dict(s=(200,208+y),h=(200,345),tilt=2*sn(t),x=(),arms=[((133,345+y),1),((267,345+y),-1)],legs=L0)
def think(t):
    k=4*sn(5*t)*hold(t,.05,.15,.6,.7)
    d=''.join(dot(x,y,r*hold(t,a,a+.12,.88,.98)) for x,y,r,a in((272,82,7,.1),(296,58,10,.25),(328,30,14,.4)))
    return dict(B,tilt=8+3*sn(t),hd=(2,0),x=(0,1),arms=[((238,290),(156,284)),((246+k*.6,128+k),(300+k*.3,204))],legs=L0,prop=prop(d))
def idea(t):
    u=hold(t,.08,.24,.84,.98);a=(235,204);k=hold(t,.2,.3,.8,.88)*(1+.25*math.exp(-((t-.31)/.04)**2)+.06*sn(4*t))
    x,y=312,60;p=lambda q,r:f(x+q*k)+' '+f(y+r*k)
    star=f'<path d="M{p(0,-32)} Q{p(5,-5)} {p(32,0)} Q{p(5,5)} {p(0,32)} Q{p(-5,5)} {p(-32,0)} Q{p(-5,-5)} {p(0,-32)} Z" fill="{KK}"/>'
    star+=''.join(dot(x+q*k,y+r*k,6*k) for q,r in((45,-26),(-43,-30),(43,30)))
    return dict(B,s=(200,208-4*u),tilt=6*u,x=(),arms=[((133,345),1),armp((a[0],a[1]-4*u),30+75*u,-6+178*u)],legs=L0,prop=prop(star))
def point(t):
    g=''.join(seg(f'M322 {y} H{f(322+w*hold(t,a,a+.16,.9,.97))}',8,hold(t,a,a+.02,.95,.98)) for y,w,a in((154,48,.08),(182,48,.3),(210,28,.52)))
    c=f'<rect x="300" y="122" width="92" height="120" rx="16" fill="none" stroke="{KK}" stroke-width="10"/>'
    v=154+28*ramp(t,.24,.32)+28*ramp(t,.46,.54)-56*ramp(t,.88,1)
    return dict(s=(160,208),h=(160,345),tilt=5+(v-182)*.1,hd=(4,0),x=(),arms=[((93,345),1),((272,v+8),(238,226+(v-182)*.35))],legs=[((141,G),1,(-14,0)),((179,G),-1,(14,0))],prop=prop(c+g))
def confused(t):
    u=hold(t,.1,.25,.65,.85);o=5*sn(t);w=4*sn(2*t)
    p=lambda x,y:f(x+w*(120-y)/90)+' '+f(y-o)
    qm=seg(f'M{p(276,62)} Q{p(276,34)} {p(302,34)} Q{p(328,34)} {p(328,58)} Q{p(328,74)} {p(312,82)} Q{p(302,88)} {p(302,100)}',11)+dot(302,122-o,7.5)
    return dict(B,s=(200,208-5*u),tilt=-9*u+3,hd=(-6*u,2),x=(),arms=[((86-14*u,254-30*u),(122-4*u,284-12*u)),((314+14*u,254-30*u),(278+4*u,284-12*u))],legs=L0,prop=prop(qm))
def celebrate(t):
    a,b=.26,.84
    if a<t<b:q=(t-a)/(b-a);h=58*4*q*(1-q);c=0;tk=math.sin(math.pi*q)
    else:
        h=tk=0;c=24*math.sin(math.pi*((t-b)%1)/(1-b+a))
    H=(200,348-h+c);S=(200,H[1]-136)
    j=6*sn(2*t)
    arms=[((98+j,S[1]-108+c),(104,S[1]-32+c*.6)),((302-j,S[1]-108+c),(296,S[1]-32+c*.6))]
    legs=[((181-34*tk,G-h-34*tk),1,(-14+4*tk,12*tk)),((219+22*tk,G-h-4*tk),-1,(14-4*tk,12*tk))]
    cf=''
    for i,(x,y) in enumerate([(22,60),(50,120),(66,24),(336,20),(352,110),(380,64)]):
        q=(t+i*.37)%1;xx=x+8*sn(q+i*.2);yy=y+170*q;an=i+q*5;dx,dy=6*math.cos(an),6*math.sin(an)
        cf+=seg(f'M{f(xx-dx)} {f(yy-dy)} L{f(xx+dx)} {f(yy+dy)}',11,hold(q,0,.12,.75,1))
    return dict(s=S,h=H,sh=16,x=(),arms=arms,legs=legs,prop=prop(cf))
def laptop(t):
    a=5*max(0,sn(3*t));b=5*max(0,-sn(3*t))
    return dict(s=(176,300+1.5*sn(t)),h=(164,436),w=.6,tilt=10+2*sn(t),hd=(8,4),mid=seat,x=(0,),arms=[((262,402-a),(194,370)),((280,402-b),(214,372))],legs=[((246,G),-1,(24,0)),((262,G),-1,(24,0))],prop=prop('<path d="M236 420H310L334 350" fill="none" stroke="#000000" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>'))
RK=[(0,54,540,-10),(.15,0,546,0),(.35,-72,530,42),(.5,-98,456,95),(.68,-12,446,62),(.85,62,490,8)]
def cyc(t,j):
    t%=1;K=[(a-1,)+tuple(r) for a,*r in RK]+RK+[(a+1,)+tuple(r) for a,*r in RK]
    i=max(i for i in range(len(K)) if K[i][0]<=t);p=K[i-1:i+3];(t0,t1,t2,t3),(a,b,c,d)=zip(*[(k[0],k[j]) for k in p])
    u=(t-t1)/(t2-t1);m1=(c-a)/(t2-t0)*(t2-t1);m2=(d-b)/(t3-t1)*(t2-t1)
    return b*(2*u**3-3*u*u+1)+m1*(u**3-2*u*u+u)+c*(3*u*u-2*u**3)+m2*(u**3-u*u)
def run(t):
    H=(200,349+8*math.cos(2*T*(t-.15)));S=(H[0]+30,H[1]-133)
    legs=[]
    for ph in(t+.5,t):
        r=math.radians(cyc(ph,3));legs.append(((H[0]+cyc(ph,1),min(G,cyc(ph,2))),-1,(24*math.cos(r),24*math.sin(r) if cyc(ph,2)<540 or r<0 else 0)))
    ar=[armp((S[0]+o,S[1]+q),-8+46*math.cos(T*ph),-8+46*math.cos(T*ph)+82,62) for ph,o,q in((t+.5,-20,0),(t,20,8))]
    sp=''
    for i,(y,l) in enumerate(((220,56),(270,60),(320,44))):
        q=(t+i/3)%1;x=90-70*q;sp+=seg(f'M{f(x)} {y} H{f(x+l*(1-q)*.8)}',8,hold(q,0,.15,.7,1))
    return dict(s=S,h=H,w=.6,hd=(8,2),x=(0,),arms=ar,legs=legs,prop=prop(sp))
def carry(t):
    p=walk(t);b=p['h'][1]-345;H=(196,p['h'][1]);S=(188,H[1]-134);z=b*1.3
    bx=f'<rect x="234" y="{f(246+z)}" width="112" height="102" rx="14" fill="none" stroke="{KK}" stroke-width="10"/>'+seg(f'M290 {f(250+z)} V{f(282+z)}',10)
    return dict(s=S,h=H,w=.6,tilt=-2,x=(0,),arms=[((264,334+z),(186,300+b)),((250,340+z),(210,300+b))],legs=[((196+(a[0]-200)*.8,a[1]),q,v) for a,q,v in p['legs']],prop=prop(bx))
def tired(t):
    u=.5-.5*math.cos(T*t);return dict(s=(172-2*u,398-6*u),h=(150,518),w=.6,tilt=28-9*u,hd=(27-5*u,20-6*u),x=(0,),arms=[((262,480),(190,467-3*u)),((270,486),(206,469-3*u))],legs=[((268,G),-1,(24,0)),((284,G),-1,(24,0))])
M=[('01-stand','واقف',stand,2),('02-wave','بيسلّم',wave,1),('03-walk','ماشي',walk,1),('04-think','بيفكّر',think,2.4),('05-idea','إجتو فكرة',idea,2.4),('06-point','بيشرح',point,3),('07-confused','محتار',confused,2),('08-celebrate','فرحان',celebrate,1),('09-laptop','عم يشتغل',laptop,1),('10-run','عم يركض',run,2/3),('11-carry','حامل صندوق',carry,1),('12-tired','تعبان',tired,3)]
def frames(fn,ink,n):
    out=[]
    for i in range(n):
        g=mono.build(fn(i/n),ink);g=re.sub(r' data-pivot="[^"]*"','',g);g=re.sub(r'rotate\(0 ','rotate(0.0 ',g);out.append(g)
    return out
tag=re.compile(r'<(path|circle|ellipse|rect)([^>]*)/>');att=re.compile(r'([\w-]+)="([^"]*)"')
def animate(fr,dur,title):
    L=[[dict(att.findall(m[2])) for m in tag.finditer(g)] for g in fr]
    assert len({len(x) for x in L})==1,title
    k=[-1]
    def rep(m):
        k[0]+=1;an=''
        for a in L[0][k[0]]:
            v=[x[k[0]][a] for x in L]
            if len(set(v))>1:
                if a=='d':assert len({re.sub(r'[-\d.]+','',q) for q in v})==1,(title,v[:2])
                w=';'.join(v+v[:1]);c=f'dur="{dur:.4g}s" repeatCount="indefinite"'
                an+=f'<animateTransform attributeName="transform" type="rotate" {c} values="{w.replace("rotate(","").replace(")","")}"/>' if a=='transform' else f'<animate attributeName="{a}" {c} values="{w}"/>'
        return f'<{m[1]}{m[2]}>{an}</{m[1]}>' if an else m[0]
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 580"><title>{title}</title>\n{tag.sub(rep,fr[0])}\n</svg>\n'
if __name__=='__main__':
    shutil.rmtree('moving',ignore_errors=True);shutil.rmtree('fr',ignore_errors=True);os.makedirs('fr')
    BF={}
    for d,ink in(('black','#000000'),('white','#ffffff')):
        os.makedirs('moving/'+d)
        for k,n,fn,D in M:
            fr=frames(fn,ink,round(30*D));open(f'moving/{d}/{k}.svg','w').write(animate(fr,D,n))
            if d=='black':BF[k]=fr
    for k,*_ in M:
        fr=BF[k];n=len(fr);b=''.join(f'<g transform="translate({i*300} 0) scale(.75)">{re.sub("gap",f"g{i}p",fr[i*n//8])}</g>' for i in range(8))
        open('fr/t.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2400 440"><rect width="2400" height="440" fill="#fff"/>{b}</svg>');subprocess.run(['rsvg-convert','-w','1200','fr/t.svg','-o',f'fr/strip-{k}.png'],check=True)
