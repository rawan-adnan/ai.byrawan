s=open('engine.js').read(); p=open('parts.json').read()
open('portraits.js','w').write(s.replace('/*PARTS*/',p))
