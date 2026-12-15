# paints every movable part of the 6 people once, as a transparent WebP -> parts.json
import json,io,base64,os,re
from PIL import Image
from playwright.sync_api import sync_playwright
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'cast.py')).read()
exec(src[:src.index('NAMES=')])
def grab(fn):  # collect the drawing of a person piece by piece: split top-level painted groups
    return re.findall(r'(?:<clipPath id="(?:hc|c\d+)">.*?</clipPath>)?(?:<g filter="url\(#r\d\)">|<g clip-path="url\(#hc\)">)(?:(?!</?g).|<g.*?</g>)*?</g>',fn)
def mk(sk,sh,sl,cuff,pt):
    # forearm coming up from below the frame, hand centre at 400,400
    f=R(P('M430 1500 C440 1100 412 820 400 590',s=sl,w=128)+P('M334 560 L468 552',s=cuff,w=26)+P('M366 1500 C376 1100 348 820 337 596',s='#140a1e',w=9,x='opacity=".3"'))
    if not pt: return f+hand(400,450,sk,sh,0,1)
    g=P('M382 400 L376 268',s=sk,w=36)+P('M354 416 C346 470 356 520 370 552 L434 552 C452 510 458 450 450 408 C426 384 376 386 354 416Z',sk)+P('M418 404 L420 434',s=sk,w=34)+P('M444 418 L444 446',s=sk,w=30)+P('M348 470 C378 482 402 474 418 458',s=sh,w=7)+P('M402 410 L404 440',s=sh,w=6)+P('M432 414 L434 442',s=sh,w=6)
    return f+R(g,3)
SK={'hijab':('#eebd98','#c9855f'),'beard':('#d99a6c','#a8663f'),'teta':('#f0c7a6','#c98e6b'),'mustache':('#b9764d','#844c2e'),'coffee':('#f3cfb4','#cd9474'),'hoodie':('#8a5336','#5d3220')}
L={}
def pats(c): # body patterns copied from cast.py drawings
    return c
sk,sh=SK['hijab']; h,hd='#fbf6ea','#d9ccb4'; bl='#ea7f7a'
L['hijab']=dict(
 body=body('#e8663f',CL+G(''.join(P(f'M{x} 1280 C{x-30} 1500 {x+20} 1760 {x-10} 2000',s='#f6b08c',w=16) for x in range(110,1000,92)),'clip-path="url(#bd)"')+arms('#b84420')),
 head=R(P('M540 690 C350 686 300 830 312 1010 C318 1180 290 1290 250 1392 C360 1500 720 1500 830 1392 C790 1290 762 1180 768 1010 C780 830 730 686 540 690Z',h))+R(P('M392 950 C388 830 450 790 540 790 C630 790 692 830 688 950 L684 1050 C680 1140 620 1190 540 1190 C460 1190 400 1140 396 1050 Z',sk),4)+blush('M404 950 C400 840 450 802 540 802 C630 802 680 840 676 950 L672 1050 C668 1130 620 1178 540 1178 C460 1178 412 1130 408 1050 Z',bl,8,440,640),
 nose=nose(sh,.92),
 front=R(P('M396 1180 C470 1270 640 1270 720 1150 C760 1260 700 1380 560 1400 C440 1410 330 1370 300 1300 C350 1280 380 1240 396 1180Z',h)+P('M420 1230 C500 1310 640 1300 712 1216',s=hd,w=10)+P('M352 1310 C460 1380 620 1372 714 1290',s=hd,w=10)+P('M400 800 C450 742 630 742 682 800',s=hd,w=9)),
 arm=mk(sk,sh,'#e8663f','#f6b08c',0),point=mk(sk,sh,'#e8663f','#f6b08c',1))
sk,sh=SK['beard']; bl='#d8593f'; H='#2b1c22'
cur=lambda pts:''.join(EL(x,y,r,r,H) for x,y,r in pts)
ch=''.join(f'<rect x="{x}" y="{y}" width="70" height="70" fill="#fbf6ea"/>' for i,x in enumerate(range(50,1050,70)) for j,y in enumerate(range(1280,1960,70)) if (i+j)%2)
up=''
for q in ('','translate(1080 0) scale(-1 1)'):
    up+=R(G(P('M262 1462 C190 1380 120 1290 104 1216 C140 1130 200 1050 262 972',s='#3f6fd1',w=122)+P('M206 944 L306 1018',s='#fbf6ea',w=24)+P('M214 1290 C190 1268 176 1248 168 1222',s='#24479a',w=9),f'transform="{q}"'))
L['beard']=dict(
 back=R(P('M350 900 C330 700 420 620 540 620 C660 620 750 700 730 900Z',H)+cur([(350,850,74),(330,760,66),(392,690,78),(480,644,80),(580,640,82),(676,684,80),(744,756,68),(730,850,74)]),2),
 neck=neck(sk,sh),head=ears(sk,sh)+head(sk,bl),
 beard=R(P('M366 1000 C372 1180 440 1296 540 1300 C640 1296 708 1180 714 1000 C690 1060 650 1052 540 1050 C430 1052 390 1060 366 1000Z',H)+cur([(400,1130,44),(440,1210,50),(510,1264,52),(590,1260,52),(648,1204,50),(684,1126,42)])),
 nose=nose(sh,.95),up=up+hand(318,880,sk,sh,30,1)+hand(762,880,sk,sh,-30,-1),
 body=body('#3f6fd1',CL+G(ch,'clip-path="url(#bd)" opacity=".92"')),
 arm=mk(sk,sh,'#3f6fd1','#fbf6ea',0),point=mk(sk,sh,'#3f6fd1','#fbf6ea',1))
sk,sh=SK['teta']; bl='#e88a86'; H='#eeeaf2'
fl=''.join(G(''.join(EL(0,-19,12,17,'#f6d77a',f'transform="rotate({a})"') for a in range(0,360,72))+EL(0,0,9,9,'#e8663f'),f'transform="translate({x} {y})"') for x,y in((170,1600),(300,1440),(360,1640),(240,1790),(440,1500),(520,1680),(400,1850),(650,1490),(700,1660),(610,1830),(820,1470),(860,1640),(780,1810),(930,1790),(130,1850)))
L['teta']=dict(
 back=R(EL(540,650,104,88,H)+P('M348 1010 C316 800 400 706 540 706 C680 706 764 800 732 1010 Z',H),2),neck=neck(sk,sh),
 body=body('#2f7d68',CL+G(fl,'clip-path="url(#bd)"')+arms('#1d5446'))+R(''.join(EL(x,y,20,20,'#fbf6ea') for x,y in((436,1300),(470,1336),(512,1358),(558,1360),(602,1342),(640,1306))),3),
 head=ears(sk,sh)+head(sk,bl)+R(P('M368 900 C360 770 440 716 540 716 C640 716 720 770 712 900 C690 830 640 776 540 768 C440 776 390 830 368 900Z',H)+P('M366 930 C372 800 450 760 548 764 C500 830 440 880 366 930Z',H)+P('M714 930 C708 800 630 760 532 764 C580 830 640 880 714 930Z',H)+P('M400 856 C440 820 480 800 520 780',s='#c9c2d4',w=8)+P('M680 856 C640 820 600 800 560 780',s='#c9c2d4',w=8)),
 nose=nose(sh,1.05,-1),
 glasses=R('<rect x="386" y="944" width="136" height="112" rx="34" fill="none" stroke="#b5322f" stroke-width="13"/><rect x="558" y="944" width="136" height="112" rx="34" fill="none" stroke="#b5322f" stroke-width="13"/>'+P('M522 986 Q540 974 558 986',s='#b5322f',w=13),3),
 arm=mk(sk,sh,'#2f7d68','#f6d77a',0),point=mk(sk,sh,'#2f7d68','#f6d77a',1))
sk,sh=SK['mustache']; bl='#b8402f'; H='#231a20'
L['mustache']=dict(neck=neck(sk,sh),
 body=body('#f2a24c',CL+G(''.join(P(f'M40 {y} C300 {y-50} 780 {y-50} 1040 {y}',s='#8a2f3c',w=34) for y in range(1400,2050,92)),'clip-path="url(#bd)"')+arms('#c9772a')),
 head=ears(sk,sh)+R(P('M378 1000 C340 980 350 880 372 860 L392 1000Z',H)+P('M702 1000 C740 980 730 880 708 860 L688 1000Z',H),2)+head(sk,bl)+R(P('M470 800 C500 782 550 780 580 790',s='#e0a37a',w=16),3),
 nose=nose(sh,1.1),stache=R(P('M540 1074 C500 1050 440 1070 396 1130 C440 1140 500 1136 540 1112 C580 1136 640 1140 684 1126 C640 1066 580 1050 540 1074Z',H),2),
 arm=mk(sk,sh,'#f2a24c','#8a2f3c',0),point=mk(sk,sh,'#f2a24c','#8a2f3c',1))
sk,sh=SK['coffee']; bl='#e58f93'; H='#6b2c2a'
fing=lambda x,d:''.join(P(f'M{x} {y} l{d*74} 8',s=sk,w=36) for y in(1570,1608,1646,1684))
L['coffee']=dict(
 back=R(P('M330 1290 C270 1020 290 690 540 682 C790 690 810 1020 750 1290 C690 1330 640 1300 620 1240 L460 1240 C440 1300 390 1330 330 1290Z',H),2),neck=neck(sk,sh),
 body=body('#8673d6',CL+G(''.join(EL(x+(40 if (y//110)%2 else 0),y,19,19,'#f4c95d') for y in range(1350,1980,110) for x in range(100,1020,118)),'clip-path="url(#bd)"')),
 head=head(sk,bl)+G(EL(456,1034,52,24,'#9a7bb0')+EL(624,1034,52,24,'#9a7bb0'),'filter="url(#soft)" opacity=".9"')+R(P('M410 1048 q46 26 92 4',s='#9a6f8c',w=8)+P('M578 1052 q46 22 92 -4',s='#9a6f8c',w=8),3),
 nose=nose(sh,.9),
 front=R(P('M358 1010 C340 810 420 734 540 734 C660 734 740 810 722 1010 C706 960 700 930 690 906 C640 926 440 930 392 902 C380 930 374 960 358 1010Z',H)+''.join(P(f'M{x} 780 C{x-8} 820 {x-6} 860 {x} 900',s='#8c4139',w=8) for x in(440,490,545,600,645))),
 mugline=R(P('M240 1640 C280 1600 330 1580 392 1572',s='#5b48a8',w=10)+P('M840 1640 C800 1600 750 1580 688 1572',s='#5b48a8',w=10)+P('M274 1990 C290 1860 350 1750 436 1708',s='#5b48a8',w=10)+P('M806 1990 C790 1860 730 1750 644 1708',s='#5b48a8',w=10)),cap=R(EL(540,1478,119,32,'#e8663f'),3),
 mug=R(P('M196 2340 C196 1850 280 1700 420 1640',s='#8673d6',w=136)+P('M884 2340 C884 1850 800 1700 660 1640',s='#8673d6',w=136))
  +R(P('M650 1540 C740 1530 740 1660 650 1660',s='#e8663f',w=28)+P('M424 1480 L656 1480 L640 1716 C600 1736 480 1736 440 1716Z','#e8663f')+EL(540,1480,116,26,'#fbf6ea')+EL(540,1484,98,18,'#4a2a22'),3)
  +R(EL(410,1634,52,76,sk)+EL(670,1634,52,76,sk)+fing(414,1)+fing(666,-1)+''.join(P(f'M{x} {y} l{d*56} 6',s=sh,w=6) for x,d in((430,1),(650,-1)) for y in(1590,1628,1666)),3),
 arm=mk(sk,sh,'#8673d6','#f4c95d',0),point=mk(sk,sh,'#8673d6','#f4c95d',1))
sk,sh=SK['hoodie']; bl='#a53a2c'; H='#17121a'; ho='#f0899f'
L['hoodie']=dict(
 back=R(P('M540 650 C320 650 270 860 300 1060 C316 1200 330 1290 400 1350 L680 1350 C750 1290 764 1200 780 1060 C810 860 760 650 540 650Z',ho)+P('M352 960 C340 780 430 712 540 712 C650 712 740 780 728 960 L720 1070 C710 1210 630 1262 540 1262 C450 1262 370 1210 360 1070Z','#9c3f58')),
 neck=neck(sk,sh),body=body(ho,arms('#c65a74')+P('M330 1990 L370 1740 L710 1740 L750 1990',s='#c65a74',w=10))+R(P('M474 1330 C470 1420 462 1480 470 1560',s='#fbf6ea',w=15)+P('M606 1330 C612 1410 616 1440 608 1520',s='#fbf6ea',w=15)+P('M400 1330 C480 1400 600 1400 680 1330',s='#c65a74',w=11),3),
 head=head(sk,bl)+R(''.join(EL(x,y,r,r,H) for x,y,r in((404,836,40),(450,796,46),(510,776,48),(572,776,48),(632,796,46),(678,838,40),(480,832,34),(545,822,36),(606,832,34))),2),
 nose=nose(sh,.95,-1),arm=mk(sk,sh,ho,'#c65a74',0),point=mk(sk,sh,ho,'#c65a74',1))
out={}
with sync_playwright() as p:
    br=p.chromium.launch(); pg=br.new_page(viewport={'width':1080,'height':1990})
    for w,ls in L.items():
        out[w]={}
        for n,s in ls.items():
            H_=2340 if n=='mug' else 1990
            pg.set_viewport_size({'width':1080,'height':H_})
            pg.set_content(f'<body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 {H_}" width="1080" height="{H_}">{defs().replace(chr(34)+"2040"+chr(34),chr(34)+"2460"+chr(34))}{s}</svg>')
            im=Image.open(io.BytesIO(pg.screenshot(omit_background=True))).convert('RGBA'); b=im.getbbox(); im=im.crop(b); f=io.BytesIO(); im.save(f,'WEBP',quality=80,alpha_quality=85,method=6)
            out[w][n]=[b[0],b[1],im.width,im.height,base64.b64encode(f.getvalue()).decode()]
    br.close()
json.dump(out,open('parts.json','w'),separators=(',',':'))
for w in out: print(w,{n:(v[:4],len(v[4])//1024) for n,v in out[w].items()})
