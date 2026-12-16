"""python3 preview.py . /tmp/fr 6 "#e2f0e9"  بعدين ffmpeg -framerate 30 -i /tmp/fr/%04d.png preview.mp4"""
import sys,os,cairosvg
sys.path.insert(0,sys.argv[1]); import bun
out=sys.argv[2]; os.makedirs(out,exist_ok=True)
secs=float(sys.argv[3]); bg=sys.argv[4]
n=int(secs*30)
for i in range(n):
    T=i/30; cells=[]
    for k,(pid,ar,dur,ts,fn,use) in enumerate(bun.POSES):
        t=(T/dur)%1
        x,y=(k%5)*400,(k//5)*540
        cells.append(f'<g transform="translate({x} {y})"><svg width="400" height="540" viewBox="0 0 400 540" overflow="hidden">'+''.join(fn(t))+'</svg></g>')
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2000 1080" width="1000" height="540"><rect width="2000" height="1080" fill="{bg}"/>'+''.join(cells)+'</svg>'
    cairosvg.svg2png(bytestring=svg.encode(),write_to=f'{out}/{i:04d}.png')
