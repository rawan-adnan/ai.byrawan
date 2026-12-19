/*! ريل الـADHD: فقاعة الرسالة، نسخة 2 (حركة أطرى، وجه بيعبّر، ومراجعة). اتجاه A، مبني بطريقة Video Director: صور ثابتة انوافق عليها، وبعدين حركة).
 *  كل مشهد سطر من السكربت بالحرف (data.js). الرسومات بخط الإيد (Rough.js) وبترجف 8 مرات بالثانية متل الرسم المتحرك.
 *  الشي يلي بيتكرر بكل الريل: فقاعة الرسالة. فاضية بالأول، بتتعبى بالأفكار، بتنفتح تاسكات، وبترجع بالآخر.
 */
(function (root) {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const gen = rough.generator();
  /* Rawan's identity: the package palette 'rawan' (بنفسجي روان) and her account font Beiruti. Only her colours:
     ground #e7e2fa, ink #171720, accent #776bb5, soft #cfc6f5, paper #fcfbf8, plus the deep purple and green of the same family. */
  const BG='#f4f1fd', PAPER='#ffffff', INK='#2b2640', GOLD='#e5ad45', RED='#776bb5', BLUE='#776bb5', GREEN='#5d5677', SOFT='#d6cff0', BLUSH='#f2c97a', AMBER='#e5ad45';
let seed = 7;
function P(d, o={}) { // drawable -> svg paths
  return gen.toPaths(d).map(p => `<path d="${p.d}" stroke="${p.stroke==='none'?'none':p.stroke}" stroke-width="${p.strokeWidth}" fill="${p.fill||'none'}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
}
const st = (o={}) => ({ stroke: INK, strokeWidth: 8, roughness: 1.1, bowing: 0.8, seed: seed++, ...o });
const line=(x1,y1,x2,y2,o)=>P(gen.line(x1,y1,x2,y2,st(o)));
const circ=(x,y,d,o)=>P(gen.circle(x,y,d,st(o)));
const ell=(x,y,w,h,o)=>P(gen.ellipse(x,y,w,h,st(o)));
const rect=(x,y,w,h,o)=>P(gen.rectangle(x,y,w,h,st(o)));
const curve=(pts,o)=>P(gen.curve(pts,st(o)));
const poly=(pts,o)=>P(gen.polygon(pts,st(o)));
const lpath=(pts,o)=>P(gen.linearPath(pts,st(o)));
const g=(inner,tr='')=>`<g transform="${tr}">${inner}</g>`;

/* doodles: each drawn around 0,0 at size ~1 = 100px */
const D = {
  bulb:(c)=>circ(0,-10,90,{stroke:c})+line(-18,42,18,42,{stroke:c})+line(-12,56,12,56,{stroke:c})+curve([[-8,-20],[0,-2],[8,-20]],{stroke:c,strokeWidth:6}),
  phone:(c)=>rect(-32,-56,64,112,{stroke:c})+line(-10,40,10,40,{stroke:c}),
  clock:(c)=>circ(0,0,100,{stroke:c})+line(0,0,0,-30,{stroke:c})+line(0,0,24,10,{stroke:c}),
  mail:(c)=>rect(-48,-32,96,64,{stroke:c})+lpath([[-48,-32],[0,6],[48,-32]],{stroke:c}),
  heart:(c)=>curve([[0,32],[-42,-2],[-28,-36],[0,-14],[28,-36],[42,-2],[0,32]],{stroke:c,fill:c,fillStyle:'hachure',hachureGap:9}),
  q:(c)=>curve([[-22,-22],[-10,-46],[16,-44],[22,-18],[4,4],[0,22]],{stroke:c})+circ(0,46,14,{stroke:c,fill:c,fillStyle:'solid'}),
  cart:(c)=>lpath([[-46,-32],[-30,-32],[-16,18],[40,18],[48,-14],[-22,-14]],{stroke:c})+circ(-6,38,16,{stroke:c})+circ(30,38,16,{stroke:c}),
  scribble:(c)=>curve([[-62,0],[-30,-32],[0,10],[30,-32],[62,0],[20,22],[-20,-10],[-52,12]],{stroke:c}),
  cake:(c)=>rect(-40,-6,80,46,{stroke:c})+line(-40,12,40,12,{stroke:c,strokeWidth:5})+line(0,-6,0,-30,{stroke:c})+curve([[0,-30],[-6,-40],[0,-50],[6,-40],[0,-30]],{stroke:RED,strokeWidth:5}),
};
const doodle=(k,x,y,s=1,c=INK,r=0)=>g(D[k](c),`translate(${x} ${y}) rotate(${r}) scale(${s})`);

/* a drawn person, front facing, marker style, hoodie filled with hatching; mood: calm|busy|sad; arms: down|phone|head */
/* the character: a rig with a face that acts. face = one of FACES; take = seconds since the mood changed
   (a blink, a small squash, then the new face lands with a little overshoot and settles). Parts are offset:
   the head leads, the arms follow, the two arms never move together. */
const FACES={
  calm:{eyes:'dot',r:17,brow:[0,0,0],mouth:'smile',c:8,blush:.6},
  excited:{eyes:'dot',r:22,shine:1,brow:[-14,-8,-8],mouth:'open',c:26,blush:1,spark:1},
  tired:{eyes:'lid',r:17,brow:[0,10,10],mouth:'flat',c:-3,blush:.3,sweat:1},
  cry:{eyes:'squeeze',brow:[-8,-16,-16],mouth:'wobble',c:-10,blush:.8,tears:1},
  think:{eyes:'dot',r:16,lookX:.5,lookY:-.6,brow:[-4,-16,4],mouth:'side',c:0,blush:.4},
  shy:{eyes:'dot',r:14,lookY:.7,lookX:-.3,brow:[2,-6,-6],mouth:'small',c:5,blush:1.6},
  happy:{eyes:'arc',brow:[-6,-4,-4],mouth:'smile',c:18,blush:.9},
  sleepy:{eyes:'closed',brow:[4,4,4],mouth:'o',c:0,blush:.4},
  love:{eyes:'heart',brow:[-8,-6,-6],mouth:'open',c:20,blush:1.2},
  laugh:{eyes:'arc',brow:[-10,-8,-8],mouth:'laugh',c:30,blush:1,shake:1},
  wave:{eyes:'wink',r:18,brow:[-6,-4,-4],mouth:'smile',c:16,blush:.9},
};
function face(f,ex,ey,lt,blinkNow){
  let o=''; const E=[[-30+ex,-48+ey],[30+ex,-48+ey]], lx=(f.lookX||0)*9, ly=(f.lookY||0)*7;
  const kind = blinkNow && ['dot','lid','heart','wink'].includes(f.eyes) ? 'closed' : f.eyes;
  E.forEach(([x,y],i)=>{
    const k = kind==='wink' ? (i?'arc':'dot') : kind;
    if(k==='dot'||k==='lid'){ o+=circ(x+lx,y+ly,(f.r||17)*2,{fill:INK,fillStyle:'solid',strokeWidth:3}); if(f.shine) o+=circ(x+lx-6,y+ly-7,10,{stroke:'#fff',fill:'#fff',fillStyle:'solid',strokeWidth:1});
      if(k==='lid') o+=P(gen.path(`M ${x-22} ${y-2} Q ${x} ${y-26} ${x+22} ${y-2} Z`,st({fill:PAPER,fillStyle:'solid',strokeWidth:6}))); }
    if(k==='closed') o+=curve([[x-16,y-2],[x,y+8],[x+16,y-2]],{strokeWidth:6});
    if(k==='arc') o+=curve([[x-16,y+6],[x,y-10],[x+16,y+6]],{strokeWidth:7});
    if(k==='squeeze') o+=lpath(i?[[x+16,y-12],[x-4,y],[x+16,y+12]]:[[x-16,y-12],[x+4,y],[x-16,y+12]],{strokeWidth:7});
    if(k==='heart') o+=g(curve([[0,14],[-18,0],[-12,-14],[0,-6],[12,-14],[18,0],[0,14]],{stroke:RED,fill:RED,fillStyle:'solid',strokeWidth:4}),`translate(${x} ${y}) scale(${1.25+Math.sin(lt*9)*.12})`);
  });
  // brows: [lift, inner angle left, inner angle right] (negative inner = worried / raised)
  const [bl,al,ar]=f.brow; E.forEach(([x,y],i)=>{ const a=(i?ar:al), dir=i?-1:1, by=y-30+bl;
    o+=line(x-15,by+(dir>0?-a*.4:a*.6),x+15,by+(dir>0?a*.6:-a*.4),{strokeWidth:6}); });
  const mx=ex+lx*.5, my=8+ey, c=f.c;
  if(f.mouth==='smile') o+=curve([[mx-26,my-c*.2],[mx,my+c*.6],[mx+26,my-c*.2]],{strokeWidth:6});
  if(f.mouth==='flat') o+=curve([[mx-20,my],[mx,my-c],[mx+20,my+2]],{strokeWidth:6});
  if(f.mouth==='side') o+=line(mx-10,my+4,mx+16,my-4,{strokeWidth:6});
  if(f.mouth==='small') o+=curve([[mx-10,my],[mx,my+c],[mx+10,my]],{strokeWidth:6});
  if(f.mouth==='o') o+=ell(mx,my+2,14+Math.sin(lt*3)*3,16,{strokeWidth:5});
  if(f.mouth==='open'||f.mouth==='laugh'){ const h=c*(f.mouth==='laugh'?1+.15*Math.abs(Math.sin(lt*14)):1);
    o+=P(gen.path(`M ${mx-30} ${my-4} Q ${mx} ${my-4+h*.25} ${mx+30} ${my-4} Q ${mx} ${my+h*1.6} ${mx-30} ${my-4} Z`,st({fill:INK,fillStyle:'solid',strokeWidth:5})));
    o+=P(gen.path(`M ${mx-12} ${my+h*.9} Q ${mx} ${my+h*.55} ${mx+12} ${my+h*.9} Q ${mx} ${my+h*1.15} ${mx-12} ${my+h*.9} Z`,st({fill:RED,fillStyle:'solid',stroke:RED,strokeWidth:2}))); }
  if(f.mouth==='wobble') o+=curve([[mx-26,my+10],[mx-13,my+Math.sin(lt*20)*3],[mx,my+6],[mx+13,my+Math.sin(lt*20+1)*3],[mx+26,my+10]],{strokeWidth:6});
  if(f.blush) [[-56,-8],[56,-8]].forEach(([x,y])=>{ for(let k=0;k<Math.round(f.blush*2)+1;k++) o+=line(x+ex-10+k*8,y+ey+6,x+ex-2+k*8,y+ey-6,{stroke:BLUSH,strokeWidth:5}); });
  if(f.tears) [[-30,-30],[30,-30]].forEach(([x,y],i)=>{ const d=((lt*1.4+i*.5)%1); o+=g(curve([[0,-10],[-8,4],[0,12],[8,4],[0,-10]],{stroke:BLUE,fill:SOFT,fillStyle:'solid',strokeWidth:3}),`translate(${x+ex+(i?16:-16)} ${y+ey+10+d*60}) scale(${1-d*.3})`); });
  if(f.sweat) o+=g(curve([[0,-14],[-10,6],[0,16],[10,6],[0,-14]],{stroke:BLUE,fill:SOFT,fillStyle:'solid',strokeWidth:3}),`translate(${78+ex} ${-80+ey+Math.sin(lt*2)*4})`);
  if(f.spark) [[-110,-110],[110,-120],[0,-170]].forEach(([x,y],i)=>{ const k=.6+.4*Math.abs(Math.sin(lt*5+i)); o+=g(line(-14,0,14,0,{stroke:GOLD,strokeWidth:5})+line(0,-14,0,14,{stroke:GOLD,strokeWidth:5}),`translate(${x} ${y}) scale(${k})`); });
  return o;
}
function person(x,y,s=1,{mood='calm',arms='down',hood=AMBER,look=0,lt=0,take=9,wave=0}={}){
  if(mood==='busy') mood='cry'; if(mood==='sleep') mood='sleepy';
  const f=FACES[mood]||FACES.calm;
  /* the take: blink 0–0.08 s, squash, then the new face with a small overshoot, settled by 0.4 s */
  const sq = take<.1 ? take/.1*.06 : take<.4 ? .06*(1-(take-.1)/.3)*Math.cos((take-.1)*18) : 0;
  const blinkNow = take<.09 || [1.6,3.0].some(b=>lt>b&&lt<b+.09);
  const br=Math.sin(lt*Math.PI), headLag=Math.sin((lt-.12)*Math.PI);
  const shake = f.shake ? Math.sin(lt*16)*4 : 0;
  const tilt = look*6 + shake + (take<.45? Math.sin(take*14)*4*(1-take/.45):0);
  let o='';
  o+=lpath([[-26,250],[-34,390],[-60,396]],{strokeWidth:9})+lpath([[26,250],[34,390],[60,396]],{strokeWidth:9});
  o+=P(gen.path('M -70 120 Q -78 70 -30 52 L 30 52 Q 78 70 70 120 L 64 262 L -64 262 Z',st({fill:hood,fillStyle:'hachure',hachureGap:11,hachureAngle:-50,strokeWidth:8})));
  const sw=(ph)=>Math.sin(lt*1.7+ph)*6;
  const armL=[[-62,80],[-92+sw(0),170],[-86+sw(.3)*1.4,250]];
  let armR=[[62,80],[92-sw(1.9),170],[86-sw(2.3)*1.4,250]];
  if(arms==='phone') armR=[[62,80],[112,150+sw(1)*.5],[72,118+sw(1.4)],[32,42+sw(1.6)*.6]];
  if(arms==='wave'){ const w=Math.sin(lt*9)*22*wave; armR=[[62,80],[140,20],[150+w*.4,-80],[130+w,-150]]; }
  if(arms==='chin') armR=[[62,80],[120,160],[60,120],[22,30]];
  o+=curve(armL,{strokeWidth:9})+curve(armR,{strokeWidth:9});
  if(arms==='phone') o+=g(rect(-30,-50,60,100,{fill:'#fff',fillStyle:'solid'})+line(-10,34,10,34),`translate(${36} ${10+sw(1.6)*.6}) rotate(-12)`);
  if(arms==='wave') o+=circ(armR[3][0],armR[3][1],34,{fill:PAPER,fillStyle:'solid',strokeWidth:7});
  o+=line(0,52,0,30,{strokeWidth:9});
  let h=circ(0,-44,176,{fill:PAPER,fillStyle:'solid'});
  h+=curve([[-82,-64],[-60,-126],[0,-140],[60,-126],[84,-64]],{strokeWidth:10})+curve([[-70,-102],[-24,-88],[10,-116],[58,-94]],{strokeWidth:7})+curve([[-34,-128],[-46,-150],[-12,-146]],{strokeWidth:6})+curve([[34,-130],[52,-154],[68,-136]],{strokeWidth:6});
  h+=face(f,look*14,0,lt,blinkNow);
  o+=g(h,`translate(${look*6} ${headLag*-4}) rotate(${tilt.toFixed(2)} 0 30)`);
  return g(o,`translate(${x} ${y+396*s}) scale(${(s*(1+sq*.6)).toFixed(4)} ${(s*(1-sq)).toFixed(4)}) translate(0 ${-396 - br*3})`);
}
const floor=(y=1560)=>line(140,y,940,y,{strokeWidth:6,roughness:0.7});
const motion=(x,y,a=0,n=3)=>g(Array.from({length:n},(_,i)=>line(0,i*22,40,i*22-8,{strokeWidth:5})).join(''),`translate(${x} ${y}) rotate(${a})`);
const dashTo=(pts,c=INK,k=1)=>`<g stroke-dasharray="14 16" opacity="${k}">${curve(pts,{stroke:c,strokeWidth:5})}</g>`;


const bubble=(x,y,w,h,o={})=>g(P(gen.path(`M ${-w/2+40} ${-h/2} L ${w/2-40} ${-h/2} Q ${w/2} ${-h/2} ${w/2} ${-h/2+40} L ${w/2} ${h/2-40} Q ${w/2} ${h/2} ${w/2-40} ${h/2} L -40 ${h/2} L -100 ${h/2+70} L -90 ${h/2} L ${-w/2+40} ${h/2} Q ${-w/2} ${h/2} ${-w/2} ${h/2-40} L ${-w/2} ${-h/2+40} Q ${-w/2} ${-h/2} ${-w/2+40} ${-h/2} Z`,st({strokeWidth:8,fill:'#fff',fillStyle:'solid',...o}))),`translate(${x} ${y})`);
const card=(x,y,icon,c,{checked=false,loop=false,faded=false,hot=false}={})=>{
  const ink=faded?'#c9c1b2':INK, ic=faded?'#c9c1b2':c;
  let o=rect(-300,-62,600,124,{stroke:hot?GOLD:ink,strokeWidth:hot?10:7,fill:'#fff',fillStyle:'solid'});
  o+=rect(200,-26,52,52,{stroke:ink,strokeWidth:6});
  if(checked) o+=lpath([[208,0],[224,18],[250,-24]],{stroke:GREEN,strokeWidth:9});
  o+=g(D[icon](ic),'translate(120 0) scale(.5)');
  o+=line(-240,-14,40,-14,{stroke:ink,strokeWidth:6,roughness:.6})+line(-240,18,-60,18,{stroke:ink==INK?SOFT:ink,strokeWidth:6,roughness:.6});
  if(loop) o+=curve([[-290,-70],[-330,-110],[-260,-130],[-230,-90]],{stroke:BLUE,strokeWidth:7})+lpath([[-244,-104],[-230,-90],[-214,-104]],{stroke:BLUE,strokeWidth:7});
  return g(o,`translate(${x} ${y})`);
};
const bell=(x,y)=>g(P(gen.path('M -40 30 Q -40 -40 0 -44 Q 40 -40 40 30 L 52 44 L -52 44 Z',st({stroke:RED,fill:'#fff',fillStyle:'solid'})))+circ(0,60,18,{stroke:RED,fill:RED,fillStyle:'solid'})+line(-70,-40,-90,-60,{stroke:RED,strokeWidth:6})+line(70,-40,90,-60,{stroke:RED,strokeWidth:6}),`translate(${x} ${y})`);
const zz=(x,y)=>g(lpath([[0,0],[40,0],[0,40],[40,40]],{strokeWidth:6})+lpath([[56,-46],[80,-46],[56,-22],[80,-22]],{strokeWidth:5}),`translate(${x} ${y})`);

  /* ── timing ── */
  const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,u)=>a+(b-a)*u;
  const io=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2, out=u=>1-Math.pow(1-u,3);
  const back=u=>{const c=1.7;return 1+(c+1)*Math.pow(u-1,3)+c*Math.pow(u-1,2);};
  const pop=(lt,at,d=.35)=>back(clamp((lt-at)/d));            // 0→1 with a small overshoot
  const LINES = root.REEL.lines.map(l=>l.say);
  const plain = s => s.replace(/[*\[\]]/g,'');
  const NL = LINES.length;
  let DURS = LINES.map((s,i)=> i===NL-2 ? 2.0 : i===NL-1 ? 3.4 : Math.min(3.4, Math.max(2.1, 1.2 + plain(s).length*0.048)));
  let STARTS = DURS.reduce((a,d,i)=>(a.push(i?a[i-1]+DURS[i-1]:0),a),[]);
  /* with her voice: every line starts when she says its first word, and every word shows on its own time.
     words is the list from tools/captions.py ({word,start,end}); a line marked silent (the closing card) isn't said. */
  const SAID = Array.isArray(root.REEL.words) ? root.REEL.words : (root.REEL.words && root.REEL.words.words) || null;
  const WT = [];
  if (SAID && SAID.length && root.CaptionLayout) {
    let q = 0, end = 0;
    root.REEL.lines.forEach((l,i)=>{ if(l.silent) return; const k=CaptionLayout.tokens(l.say).length;
      WT[i] = SAID.slice(q,q+k).map(w=>+w.start); end = Math.max(end, ...SAID.slice(q,q+k).map(w=>+w.end)); q += k; });
    const st = LINES.map((_,i)=> WT[i] ? (i ? Math.max(0, WT[i][0]-.12) : 0) : null);
    st.forEach((v,i)=>{ if(v===null) st[i] = end + .35; if(i && st[i] < st[i-1] + .3) st[i] = st[i-1] + .3; });
    STARTS = st; DURS = st.map((v,i)=> i<NL-1 ? st[i+1]-v : Math.max(3.4, end+.9-v));   // the closing card stays until her last word and a beat more
  }
  /* one drawn scene can carry several lines of the script: REEL.scenes says which scene each line plays over (13 scenes) */
  const SCENE_OF = root.REEL.scenes || LINES.map((_,i)=>i);
  const SC_START = [], SC_DUR = [];
  SCENE_OF.forEach((k,i)=>{ if(SC_START[k]===undefined) SC_START[k]=STARTS[i]; SC_DUR[k]=(SC_DUR[k]||0)+DURS[i]; });
  const DUR = STARTS[NL-1]+DURS[NL-1];
  root.TEMPLATE = { id:'adhd-bubble-rawan', name:'ريل الـADHD: فقاعة الرسالة بهوية روان', duration: DUR, identity:{ palette:{bg:PAPER,accent:GOLD}, font:'beiruti', caption:'beiruti' } };
  const T = say => say.replace(/\*([^*]+)\*/g,'$1').replace(/\[([^\]]+)\]/g,'<b class=k>$1</b>').replace(/ADHD/g,'<span class=en>ADHD</span>').replace(/Claude Duet/g,'<span class=en>Claude Duet</span>').replace(/schedule/g,'<span class=en>schedule</span>').replace(/\bAI\b/g,'<span class=en>AI</span>');

  /* ── the people move: breathing, a small bob, eyes follow ── */
  const breathe = lt => Math.sin(lt*Math.PI*2*.5)*5;
  const fade=(k,inner)=>`<g opacity="${clamp(k).toFixed(3)}">${inner}</g>`;
  const at=(x,y,s,r,inner)=>g(inner,`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(r||0).toFixed(2)}) scale(${Math.max(.001,s).toFixed(3)})`);
  const D2=(k,x,y,s,c,r,lt,i=0)=>at(x,y+Math.sin(lt*2.4+i)*7,s,(r||0)+Math.sin(lt*1.9+i)*4,D[k](c));   // a doodle that floats
  const phoneUp=(lt,mood='calm',look=0)=>person(560,1220,1,{mood,arms:'phone',look,lt,take:lt})+floor(1620);
  const IDEAS=[['bulb',300,820,GOLD,-8],['clock',790,780,RED,6],['q',540,700,INK,0],['cart',220,1080,BLUE,-6],['mail',860,1060,GREEN,8],['heart',700,660,RED,10],['cake',380,670,GOLD,-6]];
  const INB=[[360,780,-10],[500,860,8],[440,900,0],[650,760,-6],[760,880,10],[620,900,0],[780,760,-8]];  // where each idea sits inside the full bubble
  const cardY=[700,860,1020,1180,1340], CARDS=[['bulb',GOLD],['clock',RED],['cart',BLUE],['mail',GREEN],['cake',GOLD]];

  const SCENES = [
    /* 1 the phone and the empty bubble */
    (lt,u)=> person(560,1220,1,{mood:'excited',arms:'phone',lt,take:9})+floor(1620) + at(560,820,.9+.1*pop(lt,0,.4),0,bubble(0,0,460,220)) + (Math.floor(lt*2.2)%2? '' : line(400,820,430,820,{strokeWidth:6})) + fade((lt-.6)*3, motion(820,640,-20)),
    /* 2 thoughts start popping out of her head, she looks at each */
    (lt,u)=> person(560,1220,1,{mood:'tired',look:lt<.9?-.5:lt<1.5?.5:0,lt,take:lt})+floor(1620) + [0,1,2].map(i=>{const [k,x,y,c,r]=IDEAS[i]; const p=pop(lt,.2+i*.55); return p>0?D2(k,lerp(540,x,out(clamp((lt-.2-i*.55)/.4))),lerp(1080,y,out(clamp((lt-.2-i*.55)/.4))),p,c,r,lt,i):'';}).join(''),
    /* 3 more and more, faster; one drops away */
    (lt,u)=> person(560,1220,1,{mood:'cry',look:Math.sin(lt*5)*.6,lt,take:lt})+floor(1620) + IDEAS.map(([k,x,y,c,r],i)=>{ const p=i<3?1:pop(lt,(i-3)*.28); return p>0?D2(k,x,y,p,c,r,lt*1.6,i):'';}).join('')
      + (()=>{const f=clamp((lt-1.3)/1.1); return f>0? at(lerp(860,890,f),lerp(1060,1470,f*f),.9,30*f,D.scribble(INK))+dashTo([[880,1140],[910,1300],[890,1420]],INK,f*.8) : '';})(),
    /* 4 she writes them all into the bubble: thoughts fly in */
    (lt,u)=> phoneUp(lt,'think',.3) + at(560,780,lerp(.9,1,out(clamp(lt/.4))),0,bubble(0,0,520+80*u,260+60*u))
      + IDEAS.map(([k,x,y,c,r],i)=>{ const f=io(clamp((lt-.15-i*.22)/.6)); const [tx,ty,tr]=INB[i]; return D2(k,lerp(x,tx,f),lerp(y,ty-40,f),lerp(1,.6,f),c,lerp(r,tr,f),lt*(1-f),i); }).join(''),
    /* 5 all of it in one message, messy, it jiggles */
    (lt,u)=> phoneUp(lt,'shy') + at(560,820,1+Math.sin(lt*6)*.008,0,bubble(0,0,640,360)) + IDEAS.map(([k],i)=>{const [x,y,r]=INB[i]; return D2(k,x,y,.65,IDEAS[i][3],r,lt*2,i);}).join(''),
    /* 6 the bubble opens: each thought becomes its own task card */
    (lt,u)=> fade(1-lt*4, at(560,820,1-.5*clamp(lt*2),0,bubble(0,0,640,360)))
      + CARDS.map(([k,c],i)=>{ const f=io(clamp((lt-.1-i*.18)/.55)); return f<=0?'' : fade(f*2, at(540,lerp(820,cardY[i],f),lerp(.3,1,f),0,card(0,0,k,c))); }).join(''),
    /* 7 the dated one stays clear, the rest fade back */
    (lt,u)=> CARDS.map(([k,c],i)=> i===1 ? at(540,cardY[i],1+.06*out(clamp(lt/.5)),0,card(0,0,k,c,{hot:true})) : fade(1-.75*io(clamp(lt/.6)), card(540,cardY[i],k,c))).join(''),
    /* 8 it rings before it's due; she turns to it */
    (lt,u)=> phoneUp(lt,'happy',lt>.5?.4:0) + at(500,lerp(cardY[1],800,io(clamp(lt/.5))),1.06,0,card(0,0,'clock',RED,{hot:true}))
      + (lt>.45? at(890,700,pop(lt,.45),Math.sin(lt*22)*14*Math.max(0,1-(lt-.45)/1.6),bell(0,0)) + fade((lt-.6)*4,motion(950,640,20)) : ''),
    /* 9 a repeating chore: the arrow turns, the calendar fills */
    (lt,u)=> at(540,780,pop(lt,.05),0,card(0,0,'cake',GOLD,{loop:true})) + at(540,1080,pop(lt,.35),0, rect(-90,-80,180,160,{strokeWidth:6})+line(-90,-40,90,-40,{strokeWidth:5})+line(-30,-110,-30,-70,{strokeWidth:6})+line(30,-110,30,-70,{strokeWidth:6})
      + [[-40,10],[10,40],[55,10],[-40,55]].map(([x,y],i)=> lt>.7+i*.35 ? circ(x,y,20*pop(lt,.7+i*.35,.25),{stroke:BLUE,fill:BLUE,fillStyle:'solid'}) : '').join('')),
    /* 10 it ticks itself while she rests */
    (lt,u)=> card(540,780,'cake',GOLD,{loop:true,checked:lt>.9}) + person(540,1260,.9,{mood:'sleepy',lt:lt*.6,take:lt}) + floor(1640) + at(680,1040-((lt*40)%60),1,0,fade(.4+.6*Math.abs(Math.sin(lt*2)),zz(0,0))),
    /* 11 she thinks, it sorts and follows up */
    (lt,u)=> at(190,1330,.62,0,person(0,0,1,{mood:'love',look:.6,lt,take:lt})) + at(190,1050-out(clamp(lt/.5))*20,pop(lt,0),0,D.bulb(GOLD))
      + (lt>.5? dashTo([[270,1040],[330,980],[400,960]],INK,clamp((lt-.5)*3)) :'')
      + [0,1,2].map(i=> lt>.8+i*.3 ? at(690,900+i*131,.82*pop(lt,.8+i*.3),0,card(0,0,CARDS[[0,1,3][i]][0],CARDS[[0,1,3][i]][1],{checked:lt>1.6+i*.3})) : '').join(''),
    /* 12 quiet: phone down, she's happy, hold */
    (lt,u)=> person(540,1200,1,{mood:'laugh',lt,take:lt})+floor(1600) + at(lerp(700,800,io(clamp(lt/.6))),lerp(1450,1570,io(clamp(lt/.6))),1,lerp(20,90,io(clamp(lt/.6))), rect(-30,-50,60,100,{fill:'#fff',fillStyle:'solid'})+line(-10,34,10,34)),
    /* 13 the closing card: her photo, her handle, the follow button (drawn in HTML below); the thoughts float calmly around it */
    (lt,u)=> [['bulb',200,760,AMBER,-10],['heart',880,800,RED,8],['clock',190,1240,GREEN,6],['mail',890,1260,AMBER,-8]].map(([k,x,y,c,r],i)=>{ const p=pop(lt,.35+i*.12); return p>0? at(x,y+Math.sin(lt*2+i)*8,.8*p,r+Math.sin(lt*1.6+i)*4,D[k](c)) : ''; }).join(''),
  ];

  const css=document.createElement('style');
  css.textContent=`#stage{background:${BG} !important}
#dots{position:absolute;inset:0;background-image:radial-gradient(rgba(23,23,32,.13) 2.2px,transparent 2.6px);background-size:34px 34px}
#art{position:absolute;inset:0;width:1080px;height:1920px;z-index:2}
.cap{position:absolute;right:70px;left:70px;top:280px;font-family:'beiruti',sans-serif;font-weight:800;color:${INK};font-size:72px;line-height:1.18;z-index:5}
.cap .k{color:${INK};background:linear-gradient(transparent 58%, rgba(229,173,69,.75) 58%, rgba(229,173,69,.75) 90%, transparent 90%);padding:0 .08em}
#duet{position:absolute;z-index:3;pointer-events:none;background:center/contain no-repeat url(../../identity/claude-duet-logo.png)}
#outro{position:absolute;left:0;right:0;top:0;height:1920px;z-index:4;pointer-events:none}
#outro .ph{position:absolute;left:50%;top:640px;width:380px;height:380px;margin-left:-190px;border-radius:50%;background:center/cover url(../../identity/rawan-avatar.png);box-shadow:0 0 0 12px ${AMBER},0 0 0 18px ${INK}}
#outro .hd{position:absolute;left:0;right:0;top:1080px;text-align:center;direction:ltr;font-family:'beiruti',sans-serif;font-weight:800;font-size:76px;color:${INK}}
#outro .bt{position:absolute;left:50%;top:1210px;height:120px;min-width:340px;translate:-50% 0;display:flex;align-items:center;justify-content:center;gap:22px;direction:rtl;border-radius:60px;background:${AMBER};color:${INK};font-family:'beiruti',sans-serif;font-weight:800;font-size:60px;box-shadow:0 8px 0 ${INK}}
#outro .ic{position:relative;width:52px;height:52px;border-radius:14px;background:${INK}}
#outro .ic i{position:absolute;left:12px;right:12px;top:24px;height:5px;border-radius:3px;background:${AMBER}}
#outro .ic svg{position:absolute;inset:10px;overflow:visible}`;
  document.head.append(css);

  TV2.boot(()=>{
    const stage=document.getElementById('stage');
    const dots=document.createElement('div'); dots.id='dots'; stage.append(dots);
    const svg=document.createElementNS(NS,'svg'); svg.id='art'; svg.setAttribute('viewBox','0 0 1080 1920'); stage.append(svg);
    const words = say => say.replace(/Claude Duet/g,'CLAUDEDUET').split(/ +/).map(w=>`<span class="w">${T(w).replace(/CLAUDEDUET/,'<span class=en>Claude Duet</span>')}</span>`).join(' ');
    /* video-style lines from the package's caption-layout.js: short, centred, broken where the meaning breaks */
    const caps=LINES.map((s,i)=>{ const c=document.createElement('div'); c.className='cap'; CaptionLayout.render(c,s); stage.append(c); return c; });
    /* the closing card: her official photo (identity/rawan-avatar.png), the handle and «تابعني» that gets pressed */
    const oc=document.createElement('div'); oc.id='outro'; oc.innerHTML=`<div class="ph"></div><div class="hd">${root.REEL.handle||'ai.byrawan'}</div><div class="bt"><span class="ic"><i></i><i style="rotate:90deg"></i><svg viewBox="0 0 100 80"><path d="M6 42 L36 72 L94 8" fill="none" stroke="${AMBER}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg></span><span>${root.REEL.follow||'تابعني'}</span></div>`; stage.append(oc);
    const duet=document.createElement('div'); duet.id='duet'; stage.append(duet);
    const ph=oc.querySelector('.ph'), hd=oc.querySelector('.hd'), bt=oc.querySelector('.bt'), plus=[...oc.querySelectorAll('.ic i')], tick=oc.querySelector('.ic path');
    const PRESS=[1.35,1.62];
    TV2.onTime(t=>{ const lt=t-SC_START[12]; oc.style.display=lt>=0?'':'none'; if(lt<0) return;
      const a=pop(lt,.05,.5); ph.style.transform=`scale(${a.toFixed(3)})`; ph.style.opacity=clamp(lt/.15).toFixed(2);
      const h=out(clamp((lt-.35)/.4)); hd.style.opacity=h.toFixed(2); hd.style.transform=`translateY(${((1-h)*30).toFixed(1)}px)`;
      const b=pop(lt,.6,.45), dip=PRESS.reduce((m,p)=>m+(lt>p&&lt<p+.18?Math.sin((lt-p)/.18*Math.PI)*.08:0),0);
      bt.style.transform=`scale(${(b*(1-dip)).toFixed(3)})`; bt.style.opacity=clamp((lt-.6)/.12).toFixed(2);
      const on=clamp((lt-1.72)/.25); plus.forEach(x=>x.style.opacity=(1-on).toFixed(2)); tick.style.strokeDashoffset=(1-on).toFixed(3); });
    let lastKey='';
    TV2.onTime(t=>{
      let i=STARTS.findIndex((s,j)=>t>=s && t<s+DURS[j]); if(i<0) i=t<0?0:NL-1;
      const ll=t-STARTS[i], si=SCENE_OF[i], lt=t-SC_START[si], u=clamp(lt/SC_DUR[si]);
      caps.forEach((c,j)=>{ const on=j===i; c.style.display=on?'':'none'; if(!on) return;
        const ws=c.querySelectorAll('.w'), left=DURS[j]-ll;
        ws.forEach((w,n)=>{ const k = WT[j] && WT[j][n]!==undefined ? clamp((t-WT[j][n]+.08)/.16) : clamp((ll-.05-n*.085)/.16), x=j<NL-1? clamp((.16-left)/.16) : 0;
          w.style.opacity=(k*(1-x)).toFixed(3); w.style.filter=`blur(${((1-k)*6+x*8).toFixed(2)}px)`; }); });
      /* scene seams: the drawing blurs out in the last 0.15 s and sharpens in the first 0.13 s; the paper never cuts */
      { const left=SC_DUR[si]-lt, bo=si<12?clamp((.15-left)/.15):0, bi=si>0?clamp(1-lt/.13):0, b=Math.max(bo,bi);
        svg.style.filter = b? `blur(${(b*8).toFixed(2)}px)` : ''; svg.style.opacity = (1-Math.max(bo*.9,bi*.6)).toFixed(3); }
      /* the Claude Duet logo (identity/claude-duet-logo.png): inside the empty bubble on the hook, then a badge on the bubble when she says «فبـClaude Duet» */
      { const L = si===0 ? {x:560,y:822,s:220,at:.3} : si===3 ? {x:822,y:640,s:150,at:.15} : si===4 ? {x:850,y:650,s:150,at:-1} : null;
        duet.style.display = L ? '' : 'none';
        if (L) { const a=pop(lt,L.at,.45); Object.assign(duet.style,{ left:(L.x-L.s/2)+'px', top:(L.y-L.s/2+Math.sin(lt*2.4)*6).toFixed(1)+'px', width:L.s+'px', height:L.s+'px',
          transform:`scale(${a.toFixed(3)}) rotate(${(Math.sin(lt*1.9)*3).toFixed(2)}deg)`, opacity:(clamp((lt-L.at)/.12)*(svg.style.opacity===''?1:+svg.style.opacity)).toFixed(2), filter:svg.style.filter||'' }); } }
      const key=si+':'+Math.round(t*30); if(key===lastKey) return; lastKey=key;
      seed = 11 + si*101 + Math.floor(t*12)*7;          /* the lines boil 12 times a second, like hand-drawn animation */
      svg.innerHTML = SCENES[si](lt,u);
    });
    /* her voice follows the reel's clock while it plays (not when rendering or on a still; export.mjs mixes it in) */
    const q=location.search;
    if (root.REEL.voice && !/[?&]render\b/.test(q) && !/[?&]t=/.test(q)) {
      const a=new Audio(root.REEL.voice); a.preload='auto'; let last=-1, idle;
      root.addEventListener('hf-seek', e=>{ const t=e.detail.time, dt=t-last; last=t;
        clearTimeout(idle); idle=setTimeout(()=>a.pause(),250);
        if(!(dt>0 && dt<.25) || t>=DUR){ a.pause(); return; }
        if(a.paused){ a.currentTime=t; a.play().catch(()=>{}); } else if(Math.abs(a.currentTime-t)>.2) a.currentTime=t; });
    }
    /* sounds, all from the package's sound map */
    /* the words arrive silently, per the package's rule that ordinary words make no sound */
    const S=(at,sound,label,why)=>TV2.cues.push({motion:'pop-in',start:at,impact:at+.06,end:at+.3,label,sound,strength:'soft',why});
    S(SC_START[0]+.15,89,'الفقاعة بتطلع','فقاعة رسالة بتنفتح'); S(SC_START[0]+.32,111,'لوغو Claude Duet بيطلع جوا الفقاعة','لمعة صغيرة');
    [0,1,2].forEach(i=>S(SC_START[1]+.2+i*.55,4,'فكرة بتطلع','فكرة صغيرة'));
    [0,1,2,3].forEach(i=>S(SC_START[2]+i*.28,4,'فكرة بتطلع','فكرة صغيرة'));
    S(SC_START[2]+1.3,28,'فكرة بتضيع','الفكرة بتوقع');
    S(SC_START[3]+.15,110,'الأفكار بتطير للفقاعة','حركة سريعة');
    S(SC_START[5],90,'الفقاعة بتنفتح تاسكات','شي بينفتح');
    S(SC_START[7]+.45,97,'التذكير بيرن','تذكير');
    S(SC_START[9]+.9,20,'صح لحالها','تاسك خلص');
    S(SC_START[10]+1.6,20,'صح','تاسك خلص');
    S(SC_START[12]+.08,89,'صورتك بتطلع','بطاقة الختام'); S(SC_START[12]+1.35,20,'زر تابعني بينكبس','كبسة زر مرتين');
  });
})(window);
