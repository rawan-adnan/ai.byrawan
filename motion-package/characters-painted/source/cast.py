import sys,os
INK='#1b1822'
def P(d,f='none',s=None,w=0,x=''):
    return f'<path d="{d}" fill="{f}"'+(f' stroke="{s}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"' if s else '')+f' {x}/>'
def EL(cx,cy,rx,ry,f,x=''): return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{f}" {x}/>'
def G(c,x=''): return f'<g {x}>{c}</g>'
def R(c,n=1): return f'<g filter="url(#r{n})">{c}</g>'   # rough painted layer
def R4(c): return R(c,4)
def defs():
    f=''
    for n,seed,sc in((1,3,13),(2,11,20),(3,7,7),(4,3,11)):
        f+=f'''<filter id="r{n}" filterUnits="userSpaceOnUse" x="-60" y="-60" width="1200" height="2040" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="{seed}" result="a"/>
<feTurbulence type="fractalNoise" baseFrequency=".16" numOctaves="2" seed="{seed+1}" result="b"/>
<feDisplacementMap in="SourceGraphic" in2="a" scale="{sc}" xChannelSelector="R" yChannelSelector="G" result="d"/>
<feDisplacementMap in="d" in2="b" scale="{sc*.8}" xChannelSelector="G" yChannelSelector="R" result="e"/>
<feTurbulence type="fractalNoise" baseFrequency=".012 .11" numOctaves="3" seed="{seed+5}" result="t"/>
<feColorMatrix in="t" type="matrix" values="0 0 0 0 .1  0 0 0 0 .05  0 0 0 0 .12  2.6 0 0 0 -1.22" result="tk"/>
<feComponentTransfer in="tk" result="tk2"><feFuncA type="linear" slope="{.08 if n==4 else .2}"/></feComponentTransfer>
<feComposite in="tk2" in2="e" operator="atop" result="o1"/>
<feColorMatrix in="t" type="matrix" values="0 0 0 0 1  0 0 0 0 .97  0 0 0 0 .92  0 2.6 0 0 -1.25" result="lt"/>
<feComponentTransfer in="lt" result="lt2"><feFuncA type="linear" slope="{.1 if n==4 else .18}"/></feComponentTransfer>
<feComposite in="lt2" in2="o1" operator="atop"/></filter>'''
    f+='<filter id="soft" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="20"/></filter>'
    return f'<defs>{f}</defs>'
HEAD='M372 930 C366 800 440 748 540 748 C640 748 714 800 708 930 L704 1050 C700 1150 628 1204 540 1204 C452 1204 380 1150 376 1050 Z'
def neck(sk,sh): return R4(P('M468 1130 L612 1130 L622 1330 C580 1370 500 1370 458 1330 Z',sk)+P('M468 1170 C500 1232 580 1232 612 1170 L614 1222 C570 1268 510 1268 466 1222 Z',sh))
def blush(clip,bl,dy=0,x1=424,x2=656): return f'<clipPath id="hc"><path d="{clip}"/></clipPath>'+G(G(EL(x1,1050+dy,56,38,bl)+EL(x2,1050+dy,56,38,bl),'filter="url(#soft)" opacity=".75"'),'clip-path="url(#hc)"')
HIN='M384 930 C378 800 440 760 540 760 C640 760 702 800 696 930 L692 1050 C688 1140 628 1192 540 1192 C452 1192 392 1140 388 1050 Z'
def head(sk,bl): return R(P(HEAD,sk),4)+blush(HIN,bl)
def ears(sk,sh): return R(EL(368,990,34,50,sk)+EL(712,990,34,50,sk)+P('M360 974 q-12 18 2 36',s=sh,w=8)+P('M720 974 q12 18 -2 36',s=sh,w=8),3)
def eye(cx,cy,rx,ry,px,py,pr,lid=0,sk='#000',tilt=0):
    i=f'c{int(cx)}{int(cy)}{int(rx)}'
    o=f'<clipPath id="{i}"><ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}"/></clipPath>'
    o+=EL(cx,cy,rx,ry,'#fffdf6')+G(EL(cx+px,cy+py,pr,pr*1.12,INK)+EL(cx+px-pr*.3,cy+py-pr*.4,pr*.26,pr*.26,'#fffdf6'),f'clip-path="url(#{i})"')
    if lid:
        y=cy-ry+2*ry*lid
        o+=G(f'<rect x="{cx-rx-14}" y="{cy-ry-20}" width="{2*rx+28}" height="{y-cy+ry+20}" fill="{sk}" transform="rotate({tilt} {cx} {y})"/>',f'clip-path="url(#{i})"')
        o+=P(f'M{cx-rx} {y} L{cx+rx} {y}',s=INK,w=10,x=f'transform="rotate({tilt} {cx} {y})"')
    return R(o,3)
def nose(sh,k=1,flip=1):  # long levantine nose = the family trait
    return R(G(P('M-14 -70 C-6 -30 -34 4 -44 30 C-50 58 -10 66 12 56 C34 50 34 28 22 14',s=sh,w=13),f'transform="translate(540 1010) scale({flip*k} {k})"'),3)
def body(c,extra=''):
    return R(P('M452 1292 C380 1330 250 1350 186 1440 C120 1540 84 1740 70 1990 L1010 1990 C996 1740 960 1540 894 1440 C830 1350 700 1330 628 1292 C590 1340 490 1340 452 1292 Z',c)+extra)
CL='<clipPath id="bd"><path d="M452 1292 C380 1330 250 1350 186 1440 C120 1540 84 1740 70 1990 L1010 1990 C996 1740 960 1540 894 1440 C830 1350 700 1330 628 1292 C590 1340 490 1340 452 1292 Z"/></clipPath>'
def arms(c): return P('M286 1600 C270 1720 268 1830 276 1990',s=c,w=10)+P('M794 1600 C810 1720 812 1830 804 1990',s=c,w=10)
def hand(x,y,sk,sh,rot=0,fl=1,spread=1):
    # forearm + palm + four fingers + thumb
    f=''
    for a,l in((-27*spread,92),(-9*spread,112),(9*spread,108),(27*spread,86)):
        f+=G(P(f'M0 -20 L0 {-l}',s=sk,w=31),f'transform="rotate({a})"')
    f+=P('M30 22 C62 10 76 -14 84 -44',s=sk,w=31)
    f+=P('M-46 -34 C-52 20 -40 60 -30 90 L34 90 C46 50 52 10 44 -34 C20 -52 -24 -52 -46 -34Z',sk)
    f+=P('M-20 14 C0 26 20 20 30 2',s=sh,w=7)
    return R(G(f,f'transform="translate({x} {y}) rotate({rot}) scale({fl} 1)"'),3)

def c1(): # hijab, side-eye, one brow up
    sk,sh,bl='#eebd98','#c9855f','#ea7f7a'; h,hd='#fbf6ea','#d9ccb4'
    b=body('#e8663f',CL+G(''.join(P(f'M{x} 1280 C{x-30} 1500 {x+20} 1760 {x-10} 2000',s='#f6b08c',w=16) for x in range(110,1000,92)),'clip-path="url(#bd)"')+arms('#b84420'))
    o=R(P('M540 690 C350 686 300 830 312 1010 C318 1180 290 1290 250 1392 C360 1500 720 1500 830 1392 C790 1290 762 1180 768 1010 C780 830 730 686 540 690Z',h),1)
    o=b+o+R(P('M392 950 C388 830 450 790 540 790 C630 790 692 830 688 950 L684 1050 C680 1140 620 1190 540 1190 C460 1190 400 1140 396 1050 Z',sk),4)+blush('M404 950 C400 840 450 802 540 802 C630 802 680 840 676 950 L672 1050 C668 1130 620 1178 540 1178 C460 1178 412 1130 408 1050 Z',bl,8,440,640)
    o+=eye(464,972,46,40,22,4,21,.36,sk,0)+eye(616,972,46,46,22,0,21)
    o+=R(P('M412 912 C440 900 480 902 508 914',s=INK,w=21)+P('M572 872 C600 838 650 842 672 874',s=INK,w=21),3)
    o+=nose(sh,.92)+R(P('M494 1128 C530 1136 570 1126 598 1102',s='#a53a3f',w=16),3)
    o+=R(P('M396 1180 C470 1270 640 1270 720 1150 C760 1260 700 1380 560 1400 C440 1410 330 1370 300 1300 C350 1280 380 1240 396 1180Z',h)+P('M420 1230 C500 1310 640 1300 712 1216',s=hd,w=10)+P('M352 1310 C460 1380 620 1372 714 1290',s=hd,w=10)+P('M400 800 C450 742 630 742 682 800',s=hd,w=9))
    return '#a99ce8',o
def c2(): # curly beard, shocked, hands on head
    sk,sh,bl='#d99a6c','#a8663f','#d8593f'; H='#2b1c22'
    cur=lambda pts:''.join(EL(x,y,r,r,H) for x,y,r in pts)
    o=R(P('M350 900 C330 700 420 620 540 620 C660 620 750 700 730 900Z',H)+cur([(350,850,74),(330,760,66),(392,690,78),(480,644,80),(580,640,82),(676,684,80),(744,756,68),(730,850,74)]),2)
    ch=''.join(f'<rect x="{x}" y="{y}" width="70" height="70" fill="#fbf6ea"/>' for i,x in enumerate(range(50,1050,70)) for j,y in enumerate(range(1280,1960,70)) if (i+j)%2)
    for q in ('','translate(1080 0) scale(-1 1)'):
        o+=R(G(P('M262 1462 C190 1380 120 1290 104 1216 C140 1130 200 1050 262 972',s='#3f6fd1',w=122)+P('M206 944 L306 1018',s='#fbf6ea',w=24)+P('M214 1290 C190 1268 176 1248 168 1222',s='#24479a',w=9),f'transform="{q}"'))
    o+=neck(sk,sh)+body('#3f6fd1',CL+G(ch,'clip-path="url(#bd)" opacity=".92"'))+ears(sk,sh)+head(sk,bl)
    o+=R(P('M366 1000 C372 1180 440 1296 540 1300 C640 1296 708 1180 714 1000 C690 1060 650 1052 540 1050 C430 1052 390 1060 366 1000Z',H)+cur([(400,1130,44),(440,1210,50),(510,1264,52),(590,1260,52),(648,1204,50),(684,1126,42)]),1)
    o+=eye(458,936,56,62,0,2,15)+eye(622,936,56,62,0,2,15)+nose(sh,.95)
    o+=R(P('M400 846 C424 808 470 800 504 822',s=INK,w=28)+P('M576 822 C610 800 656 808 680 846',s=INK,w=28),3)
    o+=R(EL(540,1156,66,74,'#4a1119')+P('M492 1112 C520 1094 560 1094 588 1112 L582 1128 L498 1128Z','#fffdf6')+EL(540,1204,42,24,'#e8737b'),3)
    o+=hand(318,880,sk,sh,30,1)+hand(762,880,sk,sh,-30,-1)
    return '#f4c95d',o
def c3(): # teta, suspicious
    sk,sh,bl='#f0c7a6','#c98e6b','#e88a86'; H='#eeeaf2'
    o=R(EL(540,650,104,88,H)+P('M348 1010 C316 800 400 706 540 706 C680 706 764 800 732 1010 Z',H),2)
    fl=''.join(G(''.join(EL(0,-19,12,17,'#f6d77a',f'transform="rotate({a})"') for a in range(0,360,72))+EL(0,0,9,9,'#e8663f'),f'transform="translate({x} {y})"') for x,y in((170,1600),(300,1440),(360,1640),(240,1790),(440,1500),(520,1680),(400,1850),(650,1490),(700,1660),(610,1830),(820,1470),(860,1640),(780,1810),(930,1790),(130,1850)))
    o+=neck(sk,sh)+body('#2f7d68',CL+G(fl,'clip-path="url(#bd)"')+arms('#1d5446'))+ears(sk,sh)+head(sk,bl)
    o+=R(P('M368 900 C360 770 440 716 540 716 C640 716 720 770 712 900 C690 830 640 776 540 768 C440 776 390 830 368 900Z',H)+P('M366 930 C372 800 450 760 548 764 C500 830 440 880 366 930Z',H)+P('M714 930 C708 800 630 760 532 764 C580 830 640 880 714 930Z',H)+P('M400 856 C440 820 480 800 520 780',s='#c9c2d4',w=8)+P('M680 856 C640 820 600 800 560 780',s='#c9c2d4',w=8),1)
    o+=eye(456,1000,48,42,-14,4,17,.46,sk,9)+eye(624,1000,48,42,-14,4,17,.46,sk,-9)
    o+=R(P('M400 918 C440 922 480 936 510 956',s='#b9b0c6',w=22)+P('M680 918 C640 922 600 936 570 956',s='#b9b0c6',w=22),3)
    o+=nose(sh,1.05,-1)
    o+=R(f'<rect x="386" y="944" width="136" height="112" rx="34" fill="none" stroke="#b5322f" stroke-width="13"/><rect x="558" y="944" width="136" height="112" rx="34" fill="none" stroke="#b5322f" stroke-width="13"/>'+P('M522 986 Q540 974 558 986',s='#b5322f',w=13),3)
    o+=R(P('M482 1138 C510 1118 570 1118 600 1142',s='#a53a3f',w=17)+P('M452 1112 q-14 20 -4 42',s=sh,w=8)+P('M628 1112 q14 20 4 42',s=sh,w=8),3)
    o+=R(''.join(EL(x,y,20,20,'#fbf6ea') for x,y in((436,1300),(470,1336),(512,1358),(558,1360),(602,1342),(640,1306))),3)
    return '#eda3bd',o
def c4(): # bald, moustache, smug
    sk,sh,bl='#b9764d','#844c2e','#b8402f'; H='#231a20'
    o=neck(sk,sh)+body('#f2a24c',CL+G(''.join(P(f'M40 {y} C300 {y-50} 780 {y-50} 1040 {y}',s='#8a2f3c',w=34) for y in range(1400,2050,92)),'clip-path="url(#bd)"')+arms('#c9772a'))+ears(sk,sh)
    o+=R(P('M378 1000 C340 980 350 880 372 860 L392 1000Z',H)+P('M702 1000 C740 980 730 880 708 860 L688 1000Z',H),2)+head(sk,bl)
    o+=R(P('M470 800 C500 782 550 780 580 790',s='#e0a37a',w=16),3)
    o+=eye(458,960,50,40,8,2,20,.5,sk,-4)+eye(622,960,50,40,8,2,20,.5,sk,4)
    o+=R(P('M396 880 C430 846 480 852 510 880',s=INK,w=30)+P('M570 862 C604 822 656 826 686 862',s=INK,w=30),3)+nose(sh,1.1)
    o+=R(P('M440 1124 C480 1190 620 1196 668 1100 C640 1124 480 1136 440 1124Z','#fffdf6')+P('M440 1124 C480 1190 620 1196 668 1100',s='#5b1d1d',w=11),3)
    o+=R(P('M540 1074 C500 1050 440 1070 396 1130 C440 1140 500 1136 540 1112 C580 1136 640 1140 684 1126 C640 1066 580 1050 540 1074Z',H),2)
    return '#8fc4e6',o
def c5(): # fringe, exhausted, mug
    sk,sh,bl='#f3cfb4','#cd9474','#e58f93'; H='#6b2c2a'
    o=R(P('M330 1290 C270 1020 290 690 540 682 C790 690 810 1020 750 1290 C690 1330 640 1300 620 1240 L460 1240 C440 1300 390 1330 330 1290Z',H),2)
    o+=neck(sk,sh)+body('#8673d6',CL+G(''.join(EL(x+(40 if (y//110)%2 else 0),y,19,19,'#f4c95d') for y in range(1350,1980,110) for x in range(100,1020,118)),'clip-path="url(#bd)"')+'')+head(sk,bl)
    o+=G(EL(456,1034,52,24,'#9a7bb0')+EL(624,1034,52,24,'#9a7bb0'),'filter="url(#soft)" opacity=".9"')
    o+=eye(456,984,52,44,4,16,20,.56,sk,-7)+eye(624,984,52,44,-4,16,20,.5,sk,7)
    o+=R(P('M410 1048 q46 26 92 4',s='#9a6f8c',w=8)+P('M578 1052 q46 22 92 -4',s='#9a6f8c',w=8),3)
    o+=nose(sh,.9)+R(P('M480 1140 C506 1122 526 1152 548 1138 C566 1124 586 1146 606 1134',s='#a53a3f',w=15),3)
    o+=R(P('M358 1010 C340 810 420 734 540 734 C660 734 740 810 722 1010 C706 960 700 930 690 906 C640 926 440 930 392 902 C380 930 374 960 358 1010Z',H)+''.join(P(f'M{x} 780 C{x-8} 820 {x-6} 860 {x} 900',s='#8c4139',w=8) for x in(440,490,545,600,645)),1)
    o+=R(P('M196 2010 C206 1850 280 1700 420 1640',s='#8673d6',w=136)+P('M884 2010 C874 1850 800 1700 660 1640',s='#8673d6',w=136)+P('M240 1640 C280 1600 330 1580 392 1572',s='#5b48a8',w=10)+P('M840 1640 C800 1600 750 1580 688 1572',s='#5b48a8',w=10)+P('M274 1990 C290 1860 350 1750 436 1708',s='#5b48a8',w=10)+P('M806 1990 C790 1860 730 1750 644 1708',s='#5b48a8',w=10))
    o+=R(P('M650 1540 C740 1530 740 1660 650 1660',s='#e8663f',w=28)+P('M424 1480 L656 1480 L640 1716 C600 1736 480 1736 440 1716Z','#e8663f')+EL(540,1480,116,26,'#fbf6ea')+EL(540,1484,98,18,'#4a2a22'),3)
    fing=lambda x,d:''.join(P(f'M{x} {y} l{d*74} 8',s=sk,w=36) for y in(1570,1608,1646,1684))
    o+=R(EL(410,1634,52,76,sk)+EL(670,1634,52,76,sk)+fing(414,1)+fing(666,-1)+''.join(P(f'M{x} {y} l{d*56} 6',s=sh,w=6) for x,d in((430,1),(650,-1)) for y in(1590,1628,1666)),3)
    return '#9fd3ba',o
def c6(): # hoodie, nervous grin
    sk,sh,bl='#8a5336','#5d3220','#a53a2c'; H='#17121a'; ho='#f0899f'
    o=R(P('M540 650 C320 650 270 860 300 1060 C316 1200 330 1290 400 1350 L680 1350 C750 1290 764 1200 780 1060 C810 860 760 650 540 650Z',ho),1)
    o+=neck(sk,sh)+body(ho,arms('#c65a74')+P('M330 1990 L370 1740 L710 1740 L750 1990',s='#c65a74',w=10))
    o+=R(P('M352 960 C340 780 430 712 540 712 C650 712 740 780 728 960 L720 1070 C710 1210 630 1262 540 1262 C450 1262 370 1210 360 1070Z','#9c3f58'))
    o+=head(sk,bl)+R(''.join(EL(x,y,r,r,H) for x,y,r in((404,836,40),(450,796,46),(510,776,48),(572,776,48),(632,796,46),(678,838,40),(480,832,34),(545,822,36),(606,832,34))),2)
    o+=eye(458,974,52,54,-24,6,17)+eye(622,974,52,54,-24,6,17)
    o+=R(P('M396 918 C424 880 470 868 506 880',s=INK,w=24)+P('M574 880 C610 868 656 880 684 918',s=INK,w=24),3)+nose(sh,.95,-1)
    o+=R(f'<rect x="446" y="1098" width="188" height="70" rx="32" fill="#fffdf6" stroke="#2c1210" stroke-width="10"/>'+P('M450 1133 L630 1133',s='#2c1210',w=6)+''.join(P(f'M{x} 1102 L{x} 1164',s='#2c1210',w=6) for x in(482,516,550,584,612)),3)
    o+=R(P('M684 872 C708 914 704 934 686 936 C666 934 664 910 684 872Z','#8fd0f0')+P('M396 1010 C412 1040 410 1056 396 1058 C382 1056 380 1038 396 1010Z','#8fd0f0'),3)
    o+=R(P('M474 1330 C470 1420 462 1480 470 1560',s='#fbf6ea',w=15)+P('M606 1330 C612 1410 616 1440 608 1520',s='#fbf6ea',w=15)+P('M400 1330 C480 1400 600 1400 680 1330',s='#c65a74',w=11),3)
    return '#262238',o
NAMES=['side-eye','shocked','suspicious','smug','exhausted','nervous']
from playwright.sync_api import sync_playwright
def svg(bg,o,withbg=True): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">{defs()}'+(f'<rect width="1080" height="1920" fill="{bg}"/>' if withbg else '')+o+'</svg>'
with sync_playwright() as p:
    br=p.chromium.launch(); pg=br.new_page(viewport={'width':1080,'height':1920})
    for d in('svg','png-bg','png-clear'): os.makedirs('out/'+d,exist_ok=True)
    for i,(n,f) in enumerate(zip(NAMES,(c1,c2,c3,c4,c5,c6)),1):
        bg,o=f()
        open(f'out/svg/{i:02d}-{n}.svg','w').write(svg(bg,o,False))
        for wb,d in((True,'png-bg'),(False,'png-clear')):
            pg.set_content('<body style="margin:0;background:transparent">'+svg(bg,o,wb)); pg.screenshot(path=f'out/{d}/{i:02d}-{n}.png',omit_background=True)
    br.close()
