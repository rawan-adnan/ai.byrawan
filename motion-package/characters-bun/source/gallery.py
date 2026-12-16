"""بيضيف بنت الكعكة لـ characters-gallery.html: python3 gallery.py ../../characters-gallery.html
بيمشي فوق أي نسخة فيها البلوبة، وإذا كانت مضافة قبل بيبدّل داتاها بس."""
import sys, os, re, json
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
g = sys.argv[1]; s = open(g, encoding='utf-8').read()
meta = json.load(open(f'{root}/characters-bun.json', encoding='utf-8'))
SK = {a['id']: open(f'{root}/moving/{a["id"]}.svg', encoding='utf-8').read() for a in meta['actions']}
SKL = [[a['id'], a['name_ar'], a['use'], a['duration']] for a in meta['actions']]
data = 'const SK=' + json.dumps(SK, ensure_ascii=False).replace('</', '<\\/') + ',SKL=' + json.dumps(SKL, ensure_ascii=False) + ",KL='بنت الكعكة';\n"
if 'const SK=' in s:  # مضافة قبل: بدّل الداتا بس
    a = s.index('const SK='); b = s.index(";\n", s.index(",KL='بنت الكعكة'", a)) + 2
    s = s[:a] + data + s[b:]
else:
    def ins(after_pat, text, before=False):
        global s
        i = s.index(after_pat)
        j = i if before else i + len(after_pat)
        s = s[:j] + text + s[j:]
    a = s.index('SBL=[['); b = s.index(']];\n', a) + 4
    s = s[:b] + data + s[b:]
    ins("...SBL.map(([id,name,use,len])=>({id:'b:'+id,name,who:BL,fam:'',use,len})),",
        "...SKL.map(([id,name,use,len])=>({id:'k:'+id,name,who:KL,fam:'',use,len})),")
    ins("if(it.who==BL){",
        "if(it.who==KL){if(bigger)$('hr').hidden=$('bw').hidden=true;st.style.background=['#e2f0e9','#fbe9b0','#e7e2fa','#f7d9c4','#e1edf4'][ix%5];d.innerHTML=SK[it.id.slice(2)].replace(/bun-/g,'k'+(++un)+'-');const s=d.firstElementChild;d.style.cssText='position:absolute;bottom:0;left:50%;transform:translateX(-50%)';d.style.width=Math.min(st.clientWidth*.9,st.clientHeight*(bigger?.86:.94)*400/540)+'px';s.setAttribute('width','100%');s.removeAttribute('height');st.replaceChildren(d);s.pauseAnimations();return{seek:t=>s.setCurrentTime(t),len:it.len,rest:it.len*.3}}\n", before=True)
    i = s.index('const faces=['); j = s.index('];', i)
    s = s[:j] + ",[KL,'mint','01-smug']" + s[j:]
    ins("if(n==BL){",
        "if(n==KL){st.style.background='#e2f0e9';d.innerHTML=SK[a].replace(/bun-/g,'q'+(++un)+'-');const s=d.firstElementChild;d.style.cssText='position:absolute;bottom:0;left:50%;transform:translateX(-50%)';d.style.width=Math.min(W*.9,H*.94*400/540)+'px';s.setAttribute('width','100%');s.removeAttribute('height');st.replaceChildren(d);s.pauseAnimations();return{seek:t=>s.setCurrentTime(t),len:3,rest:.6}}\n", before=True)
    # بادئة الـid بالشاشة الكبيرة
    s, n = re.subn(r"m\.id\.replace\(/\^\[([a-z]+)\]:/", lambda m: m.group(0) if 'k' in m.group(1) else f"m.id.replace(/^[{m.group(1)}k]:/", s)
    s = s.replace('والمرسومين بالفرشاة، والبلوبة.', 'والمرسومين بالفرشاة، والبلوبة، وبنت الكعكة.', 1)
open(g, 'w', encoding='utf-8').write(s)
print('ok', len(SK))
