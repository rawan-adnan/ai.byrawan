/*! ريل الـADHD: فقاعة الرسالة (اتجاه A، مبني بطريقة Video Director: صور ثابتة انوافق عليها، وبعدين حركة).
 *  كل مشهد سطر من السكربت بالحرف (data.js). الرسومات بخط الإيد (Rough.js) وبترجف 8 مرات بالثانية متل الرسم المتحرك.
 *  الشي يلي بيتكرر بكل الريل: فقاعة الرسالة. فاضية بالأول، بتتعبى بالأفكار، بتنفتح تاسكات، وبترجع بالآخر.
 */
(function (root) {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const gen = rough.generator();
  const PAPER='#f4efe6', INK='#1f2a44', GOLD='#b8892b', RED='#c4473b', BLUE='#3f6f9f', GREEN='#5f8a6a', SOFT='#e7dfd0';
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
function person(x,y,s=1,{mood='calm',arms='down',hood=BLUE,look=0}={}){
  let o='';
  // legs
  o+=lpath([[-26,250],[-34,390],[-60,396]],{strokeWidth:9})+lpath([[26,250],[34,390],[60,396]],{strokeWidth:9});
  // body: hoodie
  o+=P(gen.path('M -70 120 Q -78 70 -30 52 L 30 52 Q 78 70 70 120 L 64 262 L -64 262 Z',st({fill:hood,fillStyle:'hachure',hachureGap:11,hachureAngle:-50,strokeWidth:8})));
  // arms
  const arm = (side,pts)=>curve(pts.map(([a,b])=>[a*side,b]),{strokeWidth:9});
  if(arms==='down'){ o+=arm(-1,[[62,80],[92,170],[86,250]])+arm(1,[[62,80],[92,170],[86,250]]); }
  if(arms==='phone'){ o+=arm(-1,[[62,80],[92,170],[86,250]])+curve([[62,80],[110,150],[70,120],[30,40]],{strokeWidth:9})+g(rect(-30,-50,60,100,{fill:'#fff',fillStyle:'solid'})+line(-10,34,10,34),`translate(36 10) rotate(-12)`); }
  if(arms==='head'){ o+=curve([[-62,80],[-120,10],[-86,-60],[-60,-80]],{strokeWidth:9})+curve([[62,80],[120,10],[86,-60],[60,-80]],{strokeWidth:9}); }
  // neck + head
  o+=line(0,52,0,30,{strokeWidth:9});
  o+=circ(look*6,-40,150,{fill:PAPER,fillStyle:'solid'});
  // hair: messy scribbles
  o+=curve([[-70,-60],[-50,-112],[0,-122],[50,-112],[72,-60]],{strokeWidth:10})+curve([[-60,-92],[-20,-80],[10,-104],[50,-84]],{strokeWidth:7})+curve([[-30,-112],[-40,-130],[-10,-128]],{strokeWidth:6})+curve([[30,-114],[46,-136],[60,-120]],{strokeWidth:6});
  // face
  const ex=look*16;
  if(mood==='sleep'){ o+=curve([[-36+ex,-44],[-24+ex,-36],[-12+ex,-44]],{strokeWidth:6})+curve([[12+ex,-44],[24+ex,-36],[36+ex,-44]],{strokeWidth:6})+curve([[-14+ex,0],[0+ex,8],[14+ex,0]],{strokeWidth:6}); }
  else if(mood==='busy'){ o+=lpath([[-34+ex,-50],[-20+ex,-42],[-34+ex,-34]],{strokeWidth:6})+lpath([[34+ex,-50],[20+ex,-42],[34+ex,-34]],{strokeWidth:6})+curve([[-20+ex,0],[-10+ex,-8],[0+ex,0],[10+ex,-8],[20+ex,0]],{strokeWidth:6}); }
  else { o+=circ(-24+ex,-44,16,{fill:INK,fillStyle:'solid',strokeWidth:3})+circ(24+ex,-44,16,{fill:INK,fillStyle:'solid',strokeWidth:3});
    o+= mood==='sad' ? curve([[-18+ex,4],[0+ex,-8],[18+ex,4]],{strokeWidth:6}) : curve([[-20+ex,-6],[0+ex,8],[20+ex,-6]],{strokeWidth:6}); }
  o+=curve([[-46+ex,-14],[-40+ex,-10]],{stroke:RED,strokeWidth:6})+curve([[40+ex,-14],[46+ex,-10]],{stroke:RED,strokeWidth:6});
  return g(o,`translate(${x} ${y}) scale(${s})`);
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
  o+=line(-240,-14,40,-14,{stroke:ink,strokeWidth:6,roughness:.6})+line(-240,18,-60,18,{stroke:ink==INK?'#b9b0a0':ink,strokeWidth:6,roughness:.6});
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
  const DURS = LINES.map((s,i)=> i===11 ? 2.0 : i===12 ? 2.8 : Math.min(3.4, Math.max(2.1, 1.2 + plain(s).length*0.048)));
  const STARTS = DURS.reduce((a,d,i)=>(a.push(i?a[i-1]+DURS[i-1]:0),a),[]);
  const DUR = STARTS[12]+DURS[12];
  root.TEMPLATE = { id:'adhd-bubble', name:'ريل الـADHD: فقاعة الرسالة', duration: DUR, identity:{ palette:{bg:PAPER,accent:GOLD}, font:'ibm-plex-sans-arabic', caption:'ibm-plex-sans-arabic' } };
  const T = say => say.replace(/\*([^*]+)\*/g,'$1').replace(/\[([^\]]+)\]/g,'<b class=k>$1</b>').replace(/ADHD/g,'<span class=en>ADHD</span>').replace(/Claude Duet/g,'<span class=en>Claude Duet</span>').replace(/schedule/g,'<span class=en>schedule</span>');

  /* ── the people move: breathing, a small bob, eyes follow ── */
  const breathe = lt => Math.sin(lt*Math.PI*2*.5)*5;
  const fade=(k,inner)=>`<g opacity="${clamp(k).toFixed(3)}">${inner}</g>`;
  const at=(x,y,s,r,inner)=>g(inner,`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(r||0).toFixed(2)}) scale(${Math.max(.001,s).toFixed(3)})`);
  const D2=(k,x,y,s,c,r,lt,i=0)=>at(x,y+Math.sin(lt*2.4+i)*7,s,(r||0)+Math.sin(lt*1.9+i)*4,D[k](c));   // a doodle that floats
  const phoneUp=(lt,mood='calm',look=0)=>person(560,1220+breathe(lt),1,{mood,arms:'phone',look})+floor(1620);
  const IDEAS=[['bulb',300,820,GOLD,-8],['clock',790,780,RED,6],['q',540,700,INK,0],['cart',220,1080,BLUE,-6],['mail',860,1060,GREEN,8],['heart',700,660,RED,10],['cake',380,670,GOLD,-6]];
  const INB=[[360,780,-10],[500,860,8],[440,900,0],[650,760,-6],[760,880,10],[620,900,0],[780,760,-8]];  // where each idea sits inside the full bubble
  const cardY=[700,860,1020,1180,1340], CARDS=[['bulb',GOLD],['clock',RED],['cart',BLUE],['mail',GREEN],['cake',GOLD]];

  const SCENES = [
    /* 1 the phone and the empty bubble */
    (lt,u)=> phoneUp(lt) + at(560,820,.9+.1*pop(lt,0,.4),0,bubble(0,0,460,220)) + (Math.floor(lt*2.2)%2? '' : line(400,820,430,820,{strokeWidth:6})) + fade((lt-.6)*3, motion(820,640,-20)),
    /* 2 thoughts start popping out of her head, she looks at each */
    (lt,u)=> person(540,1240+breathe(lt),1,{mood:'busy',look:lt<.9?-.5:lt<1.5?.5:0})+floor(1640) + [0,1,2].map(i=>{const [k,x,y,c,r]=IDEAS[i]; const p=pop(lt,.2+i*.55); return p>0?D2(k,lerp(540,x,out(clamp((lt-.2-i*.55)/.4))),lerp(1080,y,out(clamp((lt-.2-i*.55)/.4))),p,c,r,lt,i):'';}).join(''),
    /* 3 more and more, faster; one drops away */
    (lt,u)=> person(540,1240+breathe(lt)*1.5,1,{mood:'busy',look:Math.sin(lt*5)*.6})+floor(1640) + IDEAS.map(([k,x,y,c,r],i)=>{ const p=i<3?1:pop(lt,(i-3)*.28); return p>0?D2(k,x,y,p,c,r,lt*1.6,i):'';}).join('')
      + (()=>{const f=clamp((lt-1.3)/1.1); return f>0? at(lerp(860,890,f),lerp(1060,1470,f*f),.9,30*f,D.scribble(INK))+dashTo([[880,1140],[910,1300],[890,1420]],INK,f*.8) : '';})(),
    /* 4 she writes them all into the bubble: thoughts fly in */
    (lt,u)=> phoneUp(lt,'calm',.3) + at(560,780,lerp(.9,1,out(clamp(lt/.4))),0,bubble(0,0,520+80*u,260+60*u))
      + IDEAS.map(([k,x,y,c,r],i)=>{ const f=io(clamp((lt-.15-i*.22)/.6)); const [tx,ty,tr]=INB[i]; return D2(k,lerp(x,tx,f),lerp(y,ty-40,f),lerp(1,.6,f),c,lerp(r,tr,f),lt*(1-f),i); }).join(''),
    /* 5 all of it in one message, messy, it jiggles */
    (lt,u)=> phoneUp(lt) + at(560,820,1+Math.sin(lt*6)*.008,0,bubble(0,0,640,360)) + IDEAS.map(([k],i)=>{const [x,y,r]=INB[i]; return D2(k,x,y,.65,IDEAS[i][3],r,lt*2,i);}).join(''),
    /* 6 the bubble opens: each thought becomes its own task card */
    (lt,u)=> fade(1-lt*4, at(560,820,1-.5*clamp(lt*2),0,bubble(0,0,640,360)))
      + CARDS.map(([k,c],i)=>{ const f=io(clamp((lt-.1-i*.18)/.55)); return f<=0?'' : fade(f*2, at(540,lerp(820,cardY[i],f),lerp(.3,1,f),0,card(0,0,k,c))); }).join(''),
    /* 7 the dated one stays clear, the rest fade back */
    (lt,u)=> CARDS.map(([k,c],i)=> i===1 ? at(540,cardY[i],1+.06*out(clamp(lt/.5)),0,card(0,0,k,c,{hot:true})) : fade(1-.75*io(clamp(lt/.6)), card(540,cardY[i],k,c))).join(''),
    /* 8 it rings before it's due; she turns to it */
    (lt,u)=> phoneUp(lt,'calm',lt>.5?.4:0) + at(500,lerp(cardY[1],800,io(clamp(lt/.5))),1.06,0,card(0,0,'clock',RED,{hot:true}))
      + (lt>.45? at(890,700,pop(lt,.45),Math.sin(lt*22)*14*Math.max(0,1-(lt-.45)/1.6),bell(0,0)) + fade((lt-.6)*4,motion(950,640,20)) : ''),
    /* 9 a repeating chore: the arrow turns, the calendar fills */
    (lt,u)=> at(540,780,pop(lt,.05),0,card(0,0,'cake',GOLD,{loop:true})) + at(540,1080,pop(lt,.35),0, rect(-90,-80,180,160,{strokeWidth:6})+line(-90,-40,90,-40,{strokeWidth:5})+line(-30,-110,-30,-70,{strokeWidth:6})+line(30,-110,30,-70,{strokeWidth:6})
      + [[-40,10],[10,40],[55,10],[-40,55]].map(([x,y],i)=> lt>.7+i*.35 ? circ(x,y,20*pop(lt,.7+i*.35,.25),{stroke:BLUE,fill:BLUE,fillStyle:'solid'}) : '').join('')),
    /* 10 it ticks itself while she rests */
    (lt,u)=> card(540,780,'cake',GOLD,{loop:true,checked:lt>.9}) + person(540,1260+breathe(lt*.6)*1.6,.9,{mood:'sleep'}) + floor(1640) + at(680,1040-((lt*40)%60),1,0,fade(.4+.6*Math.abs(Math.sin(lt*2)),zz(0,0))),
    /* 11 she thinks, it sorts and follows up */
    (lt,u)=> at(190,1330+breathe(lt)*.6,.62,0,person(0,0,1,{mood:'calm',look:.6})) + at(190,1050-out(clamp(lt/.5))*20,pop(lt,0),0,D.bulb(GOLD))
      + (lt>.5? dashTo([[270,1040],[330,980],[400,960]],INK,clamp((lt-.5)*3)) :'')
      + [0,1,2].map(i=> lt>.8+i*.3 ? at(690,900+i*131,.82*pop(lt,.8+i*.3),0,card(0,0,CARDS[[0,1,3][i]][0],CARDS[[0,1,3][i]][1],{checked:lt>1.6+i*.3})) : '').join(''),
    /* 12 quiet: phone down, she's happy, hold */
    (lt,u)=> person(540,1200+breathe(lt),1,{mood:'calm'})+floor(1600) + at(lerp(700,800,io(clamp(lt/.6))),lerp(1450,1570,io(clamp(lt/.6))),1,lerp(20,90,io(clamp(lt/.6))), rect(-30,-50,60,100,{fill:'#fff',fillStyle:'solid'})+line(-10,34,10,34)),
    /* 13 the bubble comes back, with a heart */
    (lt,u)=> at(540,860,pop(lt,.05,.45),0,bubble(0,0,620,300)) + (lt>.45? at(540,840,1.4*pop(lt,.45)*(1+Math.max(0,Math.sin((lt-.9)*7))*.08),0,curve([[0,32],[-42,-2],[-28,-36],[0,-14],[28,-36],[42,-2],[0,32]],{stroke:RED,fill:RED,fillStyle:'solid'})) : ''),
  ];

  const css=document.createElement('style');
  css.textContent=`#stage{background:${PAPER} !important}
#dots{position:absolute;inset:0;background-image:radial-gradient(rgba(31,42,68,.18) 2.2px,transparent 2.6px);background-size:34px 34px}
#art{position:absolute;inset:0;width:1080px;height:1920px;z-index:2}
.cap{position:absolute;right:90px;left:90px;top:300px;direction:rtl;text-align:right;font-family:'ibm-plex-sans-arabic',sans-serif;font-weight:700;color:${INK};font-size:68px;line-height:1.35;z-index:5}
.cap .k{color:${GOLD}} .cap .en{direction:ltr;unicode-bidi:isolate}`;
  document.head.append(css);

  TV2.boot(()=>{
    const stage=document.getElementById('stage');
    const dots=document.createElement('div'); dots.id='dots'; stage.append(dots);
    const svg=document.createElementNS(NS,'svg'); svg.id='art'; svg.setAttribute('viewBox','0 0 1080 1920'); stage.append(svg);
    const caps=LINES.map((s,i)=>{ const c=document.createElement('div'); c.className='cap'; c.innerHTML=T(s); stage.append(c); return c; });
    let lastKey='';
    TV2.onTime(t=>{
      let i=STARTS.findIndex((s,j)=>t>=s && t<s+DURS[j]); if(i<0) i=t<0?0:12;
      const lt=t-STARTS[i], u=clamp(lt/DURS[i]);
      caps.forEach((c,j)=>{ const on=j===i; c.style.display=on?'':'none'; if(on){ const k=clamp(lt/(.25+plain(LINES[j]).length*.018)); c.style.clipPath=`inset(-20% 0 -20% ${(100-k*100).toFixed(1)}%)`; } });
      const key=i+':'+Math.round(t*30); if(key===lastKey) return; lastKey=key;
      seed = 11 + i*101 + Math.floor(t*8)*7;          /* the lines boil 8 times a second */
      svg.innerHTML = SCENES[i](lt,u);
    });
    /* sounds, all from the package's sound map */
    LINES.forEach((s,i)=>{ const d=.25+plain(s).length*.018; TV2.cues.push({motion:'type-in',start:STARTS[i],impact:STARTS[i]+.05,end:STARTS[i]+d,label:'كتابة: '+plain(s),sound:9,strength:'soft',len:d,why:'كلام عم ينكتب'}); });
    const S=(at,sound,label,why)=>TV2.cues.push({motion:'pop-in',start:at,impact:at+.06,end:at+.3,label,sound,strength:'soft',why});
    S(STARTS[0]+.15,89,'الفقاعة بتطلع','فقاعة رسالة بتنفتح');
    [0,1,2].forEach(i=>S(STARTS[1]+.2+i*.55,4,'فكرة بتطلع','فكرة صغيرة'));
    [0,1,2,3].forEach(i=>S(STARTS[2]+i*.28,4,'فكرة بتطلع','فكرة صغيرة'));
    S(STARTS[2]+1.3,28,'فكرة بتضيع','الفكرة بتوقع');
    S(STARTS[3]+.15,110,'الأفكار بتطير للفقاعة','حركة سريعة');
    S(STARTS[5],90,'الفقاعة بتنفتح تاسكات','شي بينفتح');
    S(STARTS[7]+.45,97,'التذكير بيرن','تذكير');
    S(STARTS[9]+.9,20,'صح لحالها','تاسك خلص');
    S(STARTS[10]+1.6,20,'صح','تاسك خلص');
    S(STARTS[12]+.45,111,'القلب','نهاية حلوة');
  });
})(window);
