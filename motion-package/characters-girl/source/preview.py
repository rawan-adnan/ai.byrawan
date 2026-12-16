"""python3 preview.py . /tmp/fr 6 "#f7d9cf"  بعدين ffmpeg -framerate 30 -i /tmp/fr/%04d.png preview.mp4"""
import sys,os,cairosvg
sys.path.insert(0,sys.argv[1]); import girl
out=sys.argv[2]; os.makedirs(out,exist_ok=True)
secs=float(sys.argv[3]); bg=sys.argv[4]
n=int(secs*30)
for i in range(n):
    T=i/30; cells=[]
    for k,(pid,ar,dur,ts,fn,use) in enumerate(girl.POSES):
        t=(T/dur)%1
        x,y=(k%6)*400,(k//6)*560
        cells.append(f'<g transform="translate({x} {y})">'+''.join(fn(t))+'</g>')
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2400 1120" width="1200" height="560"><rect width="2400" height="1120" fill="{bg}"/>'+''.join(cells)+'</svg>'
    cairosvg.svg2png(bytestring=svg.encode(),write_to=f'{out}/{i:04d}.png')
