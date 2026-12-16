"""python3 png.py ../static ../still-bg "#f6ead8"  او بلا لون للخلفية الشفافة (بدو cairosvg)"""
import sys,cairosvg,glob,os
src,dst,bg=sys.argv[1],sys.argv[2],sys.argv[3] if len(sys.argv)>3 else None
os.makedirs(dst,exist_ok=True)
for p in sorted(glob.glob(src+'/*.svg')):
    s=open(p).read()
    if bg: s=s.replace('<title>','<rect width="600" height="440" fill="%s"/><title>'%bg,1)
    cairosvg.svg2png(bytestring=s.encode(),write_to=dst+'/'+os.path.basename(p)[:-4]+'.png',output_width=600)
