"""python3 preview.py . /tmp/fr 6 "#f6ead8"  بعدين ffmpeg -framerate 30 -i /tmp/fr/%04d.png preview.mp4"""
import sys,os,cairosvg
sys.path.insert(0,sys.argv[1]); import driver
out=sys.argv[2]; os.makedirs(out,exist_ok=True)
secs=float(sys.argv[3]); bg=sys.argv[4]
n=int(secs*30)
for i in range(n):
    T=i/30; cells=[]
    for k,(pid,ar,dur,ts,fn,use) in enumerate(driver.POSES):
        t=(T/dur)%1
        x,y=(k%4)*600,(k//4)*440
        cells.append(f'<g transform="translate({x} {y})">'+''.join(fn(t))+'</g>')
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2400 1320" width="1200" height="660"><rect width="2400" height="1320" fill="{bg}"/>'+''.join(cells)+'</svg>'
    cairosvg.svg2png(bytestring=svg.encode(),write_to=f'{out}/{i:04d}.png')
