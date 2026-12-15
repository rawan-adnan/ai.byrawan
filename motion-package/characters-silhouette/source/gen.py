import math,os,shutil,subprocess
INK='#171720';PAPER='#fcfbf8'
C=dict(purple=('#a99ce8','#8f80d6','#7668bd'),pink=('#efb3c8','#dd97b0','#c27c96'),mint=('#9fd3b8','#82bd9f','#68a286'),
 blue=('#9cc9e2','#7fb2ce','#6598b5'),peach=('#f3bd98','#e2a27a','#c88861'),yellow=('#f2d27a','#dfba58','#c49f42'))
def ik(a,b,l1,l2,s):
    dx,dy=b[0]-a[0],b[1]-a[1];d=math.hypot(dx,dy) or 1
    if d>l1+l2-.5:
        k=(l1+l2-.5)/d;b=(a[0]+dx*k,a[1]+dy*k);dx*=k;dy*=k;d=l1+l2-.5
    t=(l1*l1-l2*l2+d*d)/(2*d);h=math.sqrt(max(0,l1*l1-t*t))
    return (a[0]+dx*t/d-s*dy*h/d,a[1]+dy*t/d+s*dx*h/d),b
f=lambda v:('%.1f'%v).rstrip('0').rstrip('.')
P=lambda pts,z='':'M'+' L'.join(f(x)+' '+f(y) for x,y in pts)+z
def bend(pts,rs):
    d='M'+f(pts[0][0])+' '+f(pts[0][1])
    for i in range(1,len(pts)-1):
        a,k,b=pts[i-1],pts[i],pts[i+1];t=[]
        for q in(a,b):
            l=math.hypot(q[0]-k[0],q[1]-k[1]) or 1;m=min(rs[i-1],l*.5)/l
            t.append((k[0]+(q[0]-k[0])*m,k[1]+(q[1]-k[1])*m))
        d+=f' L{f(t[0][0])} {f(t[0][1])} Q{f(k[0])} {f(k[1])} {f(t[1][0])} {f(t[1][1])}'
    return d+f' L{f(pts[-1][0])} {f(pts[-1][1])}'
def stroke(d,w,col,st,fill='none'):
    a='stroke-linecap="round" stroke-linejoin="round"'
    if st=='line':
        return f'<path d="{d}" fill="{INK if fill!="none" else "none"}" stroke="{INK}" stroke-width="{w}" {a}/><path d="{d}" fill="{PAPER if fill!="none" else "none"}" stroke="{PAPER}" stroke-width="{w-12}" {a}/>'
    return f'<path d="{d}" fill="{col if fill!="none" else "none"}" stroke="{col}" stroke-width="{w}" {a}/>'
def person(p,st,col):
    base,near,far=C[col]
    if st=='ink': tor,na,fa,leg,fleg,head,hand='#171720','#34343f','#34343f','#171720','#34343f',base,base
    else: tor,na,fa,leg,fleg,head,hand=base,near,far,INK,'#3b3b49',INK,INK
    S,H=p['s'],p['h'];w=p.get('w',1)
    L=math.hypot(S[0]-H[0],S[1]-H[1]);u=((S[0]-H[0])/L,(S[1]-H[1])/L);n=(-u[1],u[0])
    at=lambda b,k:(b[0]+n[0]*k,b[1]+n[1]*k)
    o=[]
    def arm(i,c,idn):
        a=at(S,(-1 if i==0 else 1)*35*w);a=(a[0]-u[0]*p.get('sh',4),a[1]-u[1]*p.get('sh',4))
        hnd,s=p['arms'][i];e,hh=(s,hnd) if isinstance(s,tuple) else ik(a,hnd,74,70,s)
        r=15
        hc=f'<circle cx="{f(hh[0])}" cy="{f(hh[1])}" r="{r}" fill="{PAPER if st=="line" else hand}"'+(f' stroke="{INK}" stroke-width="6"' if st=='line' else '')+'/>'
        return f'<g id="{idn}" data-pivot="{f(a[0])},{f(a[1])}">{stroke(bend([a,e,hh],[40]),29,c,st)}</g>'
    def leg_(i,c,idn):
        a=at(H,(-1 if i==0 else 1)*17*w);an,s,fd=p['legs'][i];k,an=ik(a,an,100,102,s)
        return f'<g id="{idn}" data-pivot="{f(a[0])},{f(a[1])}">{stroke(bend([a,k,an,(an[0]+fd[0],an[1]+fd[1])],[36,9]),30,c,st)}</g>'
    ft=p.get('front',(0,1)); parts={}
    parts['a0'],parts['a1']=[arm(i,na if i in ft else fa,'arm-'+'ab'[i]) for i in (0,1)]
    q=[at(S,-24*w),at(S,24*w),at(H,14*w),at(H,-14*w)]
    tr=f'<g id="torso">{stroke(P(q,"Z"),46,tor,st,"y")}</g>'
    hx,hy=S[0]+u[0]*78+p.get('hd',(0,0))[0],S[1]+u[1]*78+p.get('hd',(0,0))[1]
    hd=f'<g id="head" data-pivot="{f(S[0])},{f(S[1])}"><ellipse cx="{f(hx)}" cy="{f(hy)}" rx="41" ry="45" transform="rotate({p.get("tilt",0)} {f(hx)} {f(hy)})" fill="{PAPER if st=="line" else head}"'+(f' stroke="{INK}" stroke-width="6"' if st=='line' else '')+'/></g>'
    o+=[parts[f'a{i}'] for i in (0,1) if i not in ft]
    o+=[p['mid'](st,col)] if 'mid' in p else []
    o+=[leg_(0,fleg,'leg-a'),leg_(1,leg,'leg-b'),tr,hd]
    if 'prop' in p:o.append('<g id="prop">'+p['prop'](st,col)+'</g>')
    o+=[parts[f'a{i}'] for i in (0,1) if i in ft]
    return '\n'.join(o)
# props
def box(x,y,w,h,r,st,fill,extra=''):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{PAPER if st=="line" else fill}"'+(f' stroke="{INK}" stroke-width="6"' if st=='line' else '')+'/>'+extra
ln=lambda d,c,w=8:f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
ac=lambda st,c:INK if st=='line' else c
def dots(st,c):return ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{ac(st,C[c][0])}"/>' for x,y,r in((272,82,7),(296,58,10),(328,30,14)))
def spark(st,c):
    k=ac(st,C['yellow'][0]);x,y=305,66
    s=f'<path d="M{x} {y-32}Q{x+5} {y-5} {x+32} {y}Q{x+5} {y+5} {x} {y+32}Q{x-5} {y+5} {x-32} {y}Q{x-5} {y-5} {x} {y-32}Z" fill="{k}"/>'
    return s+''.join(f'<circle cx="{a}" cy="{b}" r="6" fill="{k}"/>' for a,b in((350,40),(262,36),(348,96)))
def q(st,c):
    k=ac(st,C[c][1]);return ln('M276 62Q276 34 302 34Q328 34 328 58Q328 74 312 82Q302 88 302 100',k,11)+f'<circle cx="302" cy="122" r="7.5" fill="{k}"/>'
def card(st,c):
    k=ac(st,C[c][0]);return box(292,120,100,124,16,st,'#e7e2fa',ln('M314 152H368M314 180H368M314 208H346',k if st=='line' else C['purple'][1]))
def conf(st,c):
    cs=['pink','mint','blue','yellow','peach','purple'];pt=[(60,120),(95,52),(150,22),(258,18),(316,60),(350,128)]
    return ''.join(f'<rect x="{x-6}" y="{y-11}" width="12" height="22" rx="4" transform="rotate({i*37-60} {x} {y})" fill="{ac(st,C[cs[i]][0])}"/>' for i,(x,y) in enumerate(pt))
def seat(st,c):return box(106,464,116,97,18,st,C['yellow'][0] if st!='ink' else '#4a4a58')
def lap(st,c):
    b=INK if st=='line' else '#666675'
    return f'<path d="M236 420H310L334 350" fill="none" stroke="{b}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>'
def crate(st,c):return box(226,244,118,104,14,st,C['yellow'][0],ln('M285 247V282',ac(st,C['yellow'][2]),9))
def speed(st,c):return ln('M28 220H84M10 270H70M34 320H78',ac(st,C[c][0]))
G=546
L0=[((181,G),1,(-14,0)),((219,G),-1,(14,0))]
B=dict(s=(200,208),h=(200,345))
POSES=[
('01-stand','واقف','purple',dict(B,arms=[((133,345),1),((267,345),-1)],legs=L0)),
('02-wave','بيسلّم','pink',dict(B,tilt=6,hd=(4,0),arms=[((133,345),1),((312,132),(298,220))],legs=L0)),
('03-walk','ماشي','mint',dict(s=(206,208),h=(200,345),w=.6,front=(0,),hd=(5,0),arms=[((142,326),(164,274)),((274,304),(236,276))],legs=[((136,536),-1,(20,10)),((258,G),-1,(24,-4))])),
('04-think','بيفكّر','blue',dict(B,tilt=8,hd=(2,0),front=(0,1),arms=[((238,290),(156,284)),((246,128),(300,204))],legs=L0,prop=dots)),
('05-idea','إجتو فكرة','yellow',dict(B,tilt=5,hd=(0,0),arms=[((133,345),1),((300,108),(296,184))],legs=L0,prop=spark)),
('06-point','بيشرح','purple',dict(s=(160,208),h=(160,345),tilt=5,hd=(4,0),arms=[((93,345),1),((272,178),(240,240))],legs=[((141,G),1,(-14,0)),((179,G),-1,(14,0))],prop=card)),
('07-confused','محتار','peach',dict(B,tilt=-9,hd=(-6,2),arms=[((72,226),(118,276)),((328,226),(282,276))],legs=L0,prop=q)),
('08-celebrate','فرحان','pink',dict(sh=16,s=(200,200),h=(200,335),arms=[((98,92),(104,168)),((302,92),(296,168))],legs=[((128,462),1,(-10,14)),((232,516),-1,(12,10))],prop=conf)),
('09-laptop','عم يشتغل','blue',dict(s=(176,300),h=(164,436),w=.6,tilt=10,hd=(8,4),front=(0,),mid=seat,arms=[((262,402),(194,370)),((276,402),(214,372))],legs=[((246,G),-1,(24,0)),((262,G),-1,(24,0))],prop=lap)),
('10-run','عم يركض','mint',dict(s=(228,212),h=(194,340),w=.6,front=(0,),hd=(8,2),arms=[((138,306),(146,240)),((306,212),(276,272))],legs=[((92,436),-1,(-8,22)),((276,512),-1,(22,-10))],prop=speed)),
('11-carry','حامل صندوق','peach',dict(s=(184,212),h=(192,345),w=.6,front=(0,),arms=[((264,334),(184,300)),((250,340),(210,300))],legs=[((166,G),-1,(24,0)),((226,G),-1,(24,0))],prop=crate)),
('12-tired','تعبان','purple',dict(s=(172,396),h=(150,518),w=.6,tilt=24,hd=(24,16),front=(0,),arms=[((262,480),(190,466)),((270,486),(206,468))],legs=[((268,G),-1,(24,0)),((284,G),-1,(24,0))])),
]
COL={'ink':['purple','pink','mint','blue','yellow','peach']}
def svg(p,st,c,n):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 580" role="img"><title>{n}</title>\n<g id="character">\n{person(p,st,c)}\n</g>\n</svg>\n'
if __name__=='__main__':
    shutil.rmtree('out',ignore_errors=True)
    for st,d in(('color','1-color'),('ink','2-dark'),('line','3-outline')):
        os.makedirs('out/'+d)
        for k,n,c,p in POSES: open(f'out/{d}/{k}.svg','w').write(svg(p,st,c,n))
    import re
    W,Hh=1800,0;b=[]
    for r,d in enumerate(('1-color','2-dark','3-outline')):
        for i,(k,*_) in enumerate(POSES):
            inner=re.sub(r'(<svg[^>]*>|</svg>|<title>.*?</title>)','',open(f'out/{d}/{k}.svg').read()).replace('id="','data-part="')
            x=40+(i%6)*290;y=40+(r*2+i//6)*430
            b.append(f'<g transform="translate({x} {y}) scale(.68)">{inner}</g>')
    open('out/all-poses.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1800 2640"><rect width="1800" height="2640" fill="#f7f6f3"/>{"".join(b)}</svg>')
