import gen,re,os,shutil
from gen import *
K='#000000'
CROSS={'04-think':(0,1),'03-walk':(0,),'09-laptop':(0,),'10-run':(0,),'11-carry':(0,),'12-tired':(0,)}
def pivot(t):return re.search(r'id="arm-."\s+data-pivot="([^,]+),([^"]+)"',t).groups()
def openings(arms,c):return ''.join('<circle cx="%s" cy="%s" r="28" fill="%s"/>'%(*pivot(t),c) for t in arms)
def build(p,ink):
    # every shape in one flat colour; a transparent gap separates whatever sits in front
    old=gen.C.copy(),gen.INK
    s=person({**p,'mid':None,'prop':None} if 0 else {k:v for k,v in p.items() if k not in('mid','prop')},'color','purple')
    parts=dict(re.findall(r'(<g id="([^"]+)".*?</g>)',s,re.S) and [(b,a) for a,b in re.findall(r'(<g id="([^"]+)".*?</g>)',s,re.S)])
    col=lambda t,c:re.sub(r'#[0-9a-f]{6}',c,t)
    def halo(t,g=12):
        t=col(t,'#000000'); t=re.sub(r' (id|data-pivot)="[^"]*"','',t)
        t=re.sub(r'stroke-width="(\d+)"',lambda m:f'stroke-width="{int(m[1])+g}"',t)
        return re.sub(r'(<(?:circle|ellipse)[^>]*?)fill="#000000"',rf'\1fill="#000000" stroke="#000000" stroke-width="{g}"',t)
    ft=p['x'];near=[parts['arm-'+'ab'[i]] for i in ft];far=[parts['arm-'+'ab'[i]] for i in(0,1) if i not in ft]
    body=[parts['leg-a'],parts['leg-b'],parts['torso'],parts['head']]
    ol=lambda x,y,w,h,r:f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="none" stroke="{K}" stroke-width="10"/>'
    prop='';seat_=''
    if 'prop' in p:
        nm=p['prop'].__name__
        prop={'card':lambda:ol(300,122,92,120,16)+ln('M322 154H370M322 182H370M322 210H350',K),
              'crate':lambda:ol(234,246,112,102,14)+ln('M290 250V282',K,10)}.get(nm,lambda:p['prop']('line','purple'))()
    if 'mid' in p: seat_=ol(110,470,108,86,16)
    defs=[];n=[0]
    def cut(inner,over,joint=False):
        if not over or not inner:return inner
        n[0]+=1;i=f'gap{n[0]}'
        defs.append(f'<mask id="{i}" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="580"><rect width="400" height="580" fill="#ffffff"/>{"".join(halo(t) for t in over)}{openings([t for t in over if 'id="arm' in t],"#ffffff") if joint else ""}</mask>')
        return f'<g mask="url(#{i})">{inner}</g>'
    isbox='prop' in p and p['prop'].__name__=='crate'
    out=cut(seat_,body)+cut(''.join(far),[parts['torso']]+near)
    if not near: out=cut(seat_,body)+''.join(far)
    out+=cut(''.join(body),near,True)+(f'<g id="prop">{cut(prop,near)}</g>' if prop else '')+''.join(near)
    return '<defs>'+''.join(defs)+'</defs>\n<g id="character">\n'+col(out,ink).replace('mask="url(#'+ink[1:],'mask="url(#')+'\n</g>'
def line(p,inv):
    q={k:v for k,v in p.items() if k not in('mid','prop')}
    s=person(q,'line','purple')
    parts={b:a for a,b in re.findall(r'(<g id="([^"]+)".*?</g>)',s,re.S)}
    near=[parts['arm-'+'ab'[i]] for i in p['x']];far=[parts['arm-'+'ab'[i]] for i in(0,1) if i not in p['x']]
    layers=lambda t:re.findall(r'<path[^>]*/>',t)
    defs='<defs><mask id="fold" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="580"><rect width="400" height="580" fill="#ffffff"/>'+openings(near,'#000000')+'</mask></defs>' if near else ''
    legs=parts['leg-a']+parts['leg-b']; tor=parts['torso']
    pr=p['prop']('line','purple') if 'prop' in p else ''
    crate=pr and p['prop'].__name__ in('crate','lap')
    side=len(near)==1
    o=(p['mid']('line','purple') if 'mid' in p else '')
    if side:o+=''.join(far)+legs
    else:
        o+=legs
        # front view: arms and torso share one outline, like a single shape
    if near:
        g=[layers(tor)]+[layers(a) for a in near]
        tl=''.join(x[0] for x in g)+''.join(x[1] for x in g)
        o+=f'<g id="torso">{tl}</g>'+parts['head']+(f'<g id="prop">{pr}</g>' if pr else '')
        o+=''.join(f'<g mask="url(#fold)">{a}</g>' for a in near)
    else:
        g=[layers(tor)]+[layers(a) for a in far]
        o+='<g id="upper-body">'+''.join(x[0] for x in g)+''.join(x[1] for x in g)+'</g>'+parts['head']+(f'<g id="prop">{pr}</g>' if pr else '')
    a,b=('#ffffff','#000000') if inv else ('#000000','#ffffff')
    return defs+'<g id="character">'+o.replace(INK,'@').replace(PAPER,b).replace('@',a)+'</g>'
for k,n,c,p in POSES:p['x']=CROSS.get(k,())
shutil.rmtree('mono',ignore_errors=True)
SETS=[('1-black',lambda p:build(p,'#000000'),0),('2-white',lambda p:build(p,'#ffffff'),1),('3-outline-black',lambda p:line(p,0),0),('4-outline-white',lambda p:line(p,1),1)]
sheet=[]
for r,(d,fn,dark) in enumerate(SETS):
    os.makedirs('mono/'+d);y0=r*860
    sheet.append(f'<rect y="{y0}" width="1800" height="860" fill="{"#000000" if dark else "#ffffff"}"/>')
    for i,(k,n,c,p) in enumerate(POSES):
        g=fn(p);open(f'mono/{d}/{k}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 580"><title>{n}</title>\n{g}\n</svg>\n')
        g=re.sub(r'id="(gap\d+|fold)"',rf'ID="{d}{k}\1"',g);g=re.sub(r' id="[^"]*"','',g).replace('ID=','id=').replace('url(#gap',f'url(#{d}{k}gap').replace('url(#fold',f'url(#{d}{k}fold')
        sheet.append(f'<g transform="translate({40+i%6*290} {y0+30+i//6*415}) scale(.68)">{g}</g>')
open('mono/all-poses.svg','w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1800 3440">'+''.join(sheet)+'</svg>')
