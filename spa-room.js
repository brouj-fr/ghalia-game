/* «السبا» — in-game room (GAME.ROOMS.spa). A walkable spa room (bathtub, jacuzzi, vanity, nail table) with close-up
   stations inside the same room: body scrub, loofah, shampoo, rinse, towel, bath bombs, colourful jacuzzi bubbles,
   face mask, face cream, hair dryer + brush, perfume and nails. Uses the game's stage (1280×720), toolbar, top bar and
   speech bubble. Arabic stays on screen; spoken lines are English via VOICE_EN (each line registered below). */
(function(){
'use strict';
if(!window.GAME||!GAME.ROOMS)return;
var A=GAME.api,ROOMS=GAME.ROOMS,ORDER=GAME.ORDER,IMG='img/spa/',W=1280,H=720,CX=565;
function el(tag,cls,parent,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;if(parent)parent.appendChild(e);return e;}
function img(src,cls,parent){var e=el('img',cls,parent);e.src=src;e.alt='';e.draggable=false;return e;}
function rnd(a,b){return a+Math.random()*(b-a);}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function box(e,x,y,w,h){e._b={x:x,y:y,w:w,h:h};e.style.left=x+'px';e.style.top=y+'px';e.style.width=w+'px';e.style.height=h+'px';}
function rect(e){return e._b||{x:0,y:0,w:0,h:0};}
function norm(e,p){var r=rect(e);return {x:(p.x-r.x)/r.w,y:(p.y-r.y)/r.h};}
function cover(e,nw,nh,ax,ay){var s=Math.max(W/nw,H/nh),w=nw*s,h=nh*s;box(e,(W-w)*(ax==null?.5:ax),(H-h)*(ay==null?.5:ay),w,h);}
var R0=null;function alive(){var r=A.getR();return r&&r===R0&&!r.dead;}
function later(fn,ms){return A.later(function(){if(alive())fn();},ms);}

/* ---------- speech: Arabic bubble, English voice ---------- */
function vkey(s){return String(s).replace(/[^\u0621-\u064A\u0660-\u0669A-Za-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();}
function say(ar,en){try{if(window.VOICE_EN&&VOICE_EN.dict&&en)VOICE_EN.dict[vkey(ar)]=en;}catch(e){}A.say(ar);khalaTalk();}
var lastH={};function thr(k,ms){var n=Date.now();if(lastH[k]&&n-lastH[k]<ms)return false;lastH[k]=n;return true;}
function hint(ar,en,key){if(key&&!thr('h'+key,3500))return;say(ar,en);SFX.boing();}

/* ---------- sound (Web Audio, offline) ---------- */
var AC=null,master=null,nbuf=null;
function ac(){if(!AC){var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C();master=AC.createGain();master.gain.value=.55;master.connect(AC.destination);
  nbuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);var d=nbuf.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
  if(AC.state==='suspended')AC.resume();return AC;}
function tone(f0,f1,dur,vol,type,delay){if(!ac())return;var t=AC.currentTime+(delay||0),o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';
  o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.05);}
function noise(dur,f0,f1,vol,type,delay,q){if(!ac())return;var t=AC.currentTime+(delay||0),s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=nbuf;s.loop=true;
  f.type=type||'bandpass';f.Q.value=q||1;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1||f0,t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+dur+.05);}
var SFX={
  pop:function(){tone(500,900,.09,.25);},pick:function(){tone(700,1100,.07,.18,'triangle');},
  bubble:function(){tone(rnd(500,900),rnd(1200,1800),.08,.12);},
  scrub:function(){if(thr('s-scrub',110))noise(.09,2500,3200,.12,'bandpass',0,2);},
  foam:function(){if(thr('s-foam',120)){noise(.12,1800,900,.1,'bandpass',0,1.5);tone(rnd(600,900),rnd(1300,1700),.07,.07);}},
  splash:function(){noise(.9,1400,300,.35,'lowpass');noise(.5,3000,1200,.12,'bandpass',.1);},
  fizz:function(){for(var i=0;i<14;i++)noise(.06,rnd(3000,6000),null,.08,'highpass',i*.07);noise(1.4,5000,2500,.08,'highpass');},
  blow:function(){if(thr('s-blow',220))noise(.3,900,1100,.14,'bandpass',0,.7);},
  spray:function(){noise(.35,6000,4000,.22,'highpass');},
  sparkle:function(){[1319,1568,1976,2637].forEach(function(f,i){tone(f,null,.18,.12,'sine',i*.06);});},
  chime:function(){[784,988,1175,1568].forEach(function(f,i){tone(f,null,.35,.16,'triangle',i*.09);});},
  tada:function(){[523,659,784,1047,1319].forEach(function(f,i){tone(f,null,.5,.18,'triangle',i*.11);});},
  boing:function(){tone(220,660,.25,.2);}};

/* ---------- state (kept for the whole visit; 🔄 resets) ---------- */
var STEPS=['scrub','sponge','shampoo','rinse','towel','bomb','bubbles','mask','cream','hair','perfume','nails'];
var STATION_STEPS={tub:['scrub','sponge','shampoo','rinse','towel'],jac:['bomb','bubbles'],vanity:['mask','cream','hair','perfume'],nails:['nails']};
var S;function reset(){S={steps:{},bathed:false,hair:'messy',scrubD:0,clean:[0,0,0,0,0],dirtGone:false,water:0,maskP:0,maskOn:false,cream:0,dry:0,brush:0,
  nails:[],color:'#ff5fa2',c2:'#8f7bff',slot:0,design:null,stkSel:null,mani:'soak1',hand:0,scrubP:0,handGlow:0,allPainted:false,
  style:null,acc:null,finale:false,introDone:false};
  for(var i=0;i<10;i++)S.nails.push({dirt:1,cut:1,hang:1,file:0,paint:null,stk:null,cured:false});}
reset();
function isDone(id){return !!S.steps[id];}
function nDone(){return STEPS.filter(isDone).length;}
function stationDone(k){return STATION_STEPS[k].every(isDone);}
var starEl=null;
function done(id){if(S.steps[id])return false;S.steps[id]=1;if(starEl){starEl.textContent='⭐ '+nDone()+'/12';starEl.classList.remove('pulse');void starEl.offsetWidth;starEl.classList.add('pulse');}
  SFX.chime();refreshTray();return true;}

/* ---------- fx ---------- */
function anim(e,cls){e.classList.remove(cls);void e.offsetWidth;e.classList.add(cls);setTimeout(function(){e.classList.remove(cls);},900);}
function emo(fx,x,y,ch){var e=el('div','sp-emo',fx,ch);e.style.left=x+'px';e.style.top=y+'px';setTimeout(function(){e.remove();},1500);}
function particle(fx,x,y,o){var e=el('div','sp-p '+(o.cls||''),fx,o.html||'');var s=o.size||14;e.style.left=x+'px';e.style.top=y+'px';e.style.width=s+'px';e.style.height=s+'px';
  if(o.bg)e.style.background=o.bg;if(o.c)e.style.setProperty('--c',o.c);if(o.css)e.style.cssText+=o.css;
  var a=e.animate([{transform:'translate(-50%,-50%) scale('+(o.s0==null?1:o.s0)+')',opacity:o.o0==null?1:o.o0},{transform:'translate(calc(-50% + '+(o.dx||0)+'px),calc(-50% + '+(o.dy==null?-100:o.dy)+'px)) scale('+(o.s1==null?1:o.s1)+') rotate('+(o.rot||0)+'deg)',opacity:0}],
    {duration:o.dur||900,delay:o.delay||0,easing:o.ease||'ease-out',fill:'both'});a.onfinish=function(){e.remove();};return e;}
function sparkles(fx,x,y,n,spread){for(var i=0;i<(n||12);i++){var a=rnd(0,6.28),r=rnd(40,spread||140);
  particle(fx,x,y,{html:'✦',css:'color:'+['#fff6a8','#ffd1e6','#ffffff','#ffc0dc'][i%4]+';font-size:'+rnd(18,34)+'px;width:auto;height:auto;text-shadow:0 0 8px #fff',dx:Math.cos(a)*r,dy:Math.sin(a)*r,s0:.4,s1:1.2,dur:rnd(700,1100),rot:rnd(-90,90)});}}
function confetti(fx){var C=['#ff6fae','#ffd34f','#7fd6ff','#b48cff','#7be3a3','#fff'];for(var i=0;i<90;i++){
  particle(fx,rnd(0,W),-20,{size:rnd(10,18),bg:C[i%6],css:'border-radius:'+(i%3?'3px':'50%'),dx:rnd(-120,120),dy:H+60,dur:rnd(1800,3200),delay:rnd(0,900),rot:rnd(-540,540),ease:'cubic-bezier(.3,.2,.6,1)'});}}
function bubblesUp(fx,x,y,w,n,colors,big){for(var i=0;i<n;i++){var s=rnd(big?18:10,big?54:30),c=colors?colors[i%colors.length]:'rgba(160,220,255,.35)';
  particle(fx,x+rnd(-w/2,w/2),y+rnd(-10,10),{cls:'sp-bub',size:s,c:c,s0:.3,s1:1.1,dx:rnd(-40,40),dy:-rnd(140,380),dur:rnd(1300,2400),delay:rnd(0,700)});}}

/* ---------- Khala ---------- */
var khalaEls=[];
function khalaEl(parent){var c=el('div','sp-chr idle',parent);var i=el('div','in',c);var a=img(IMG+'k-idle.webp','',i),b=img(IMG+'k-cheer.webp','',i);b.style.opacity=0;c._a=a;c._b2=b;c._in=i;khalaEls.push(c);return c;}
var cheerT=0;function khalaCheer(ms){khalaEls.forEach(function(c){c._a.style.opacity=0;c._b2.style.opacity=1;anim(c._in,'hop');});clearTimeout(cheerT);
  cheerT=setTimeout(function(){khalaEls.forEach(function(c){c._a.style.opacity=1;c._b2.style.opacity=0;});},ms||1800);}
function khalaTalk(){khalaEls.forEach(function(c){if(c.isConnected)anim(c._in,'hop');});}

/* ---------- toolbar (the game's own right-hand toolbar) ---------- */
var tools=[],sel=null,V={},cur=null,root=null;
function stageEl(){return document.getElementById('stage');}
/* Drag ghosts are tracked here. Every ghost always travels back to its own toolbar slot (or fades if the slot is gone),
   and switching views sends every live ghost home, so no tool is ever left lying on the picture. */
var ghosts=[],dragNow=null;
function slotPt(b){if(!b||!b.isConnected)return null;var r=b.getBoundingClientRect();if(!r.width)return null;return A.toStage({clientX:r.left+r.width/2,clientY:r.top+r.height/2});}
function mkGhost(t,sz){var g=el('div','sp-ghost',document.getElementById('dragl')||root);sz=sz||96;g._w=g._h=sz;g.style.width=g.style.height=sz+'px';
  g.innerHTML=t.icon?'<img src="'+IMG+t.icon+'" alt="" draggable="false">':'<i class="sp-em">'+(t.emoji||'')+'</i>';ghosts.push(g);return g;}
function placeGh(g,x,y){g._x=x;g._y=y;g.style.left=(x-g._w/2)+'px';g.style.top=(y-g._h/2)+'px';}
function homeGhost(g,b,delay){if(!g||g._home)return;g._home=1;ghosts=ghosts.filter(function(x){return x!==g;});
  var to=slotPt(b),fx0=g._x||0,fy0=g._y||0;
  if(!to){var a0=g.animate([{opacity:1},{opacity:0}],{duration:200});a0.onfinish=function(){g.remove();};return;}
  var dx=to.x-fx0,dy=to.y-fy0,dist=Math.hypot(dx,dy),dur=Math.min(650,260+dist*.45);
  var an=g.animate([{transform:'translate(0,0) scale(1) rotate(0)'},{transform:'translate('+dx*.5+'px,'+(dy*.5-Math.min(120,dist*.25))+'px) scale(.95) rotate(-12deg)'},{transform:'translate('+dx+'px,'+dy+'px) scale(.62) rotate(0)'}],
    {duration:dur,delay:delay||0,easing:'cubic-bezier(.45,.05,.4,1)',fill:'forwards'});
  an.onfinish=function(){g.remove();if(b&&b.isConnected){b.animate([{transform:'scale(1)'},{transform:'scale(1.18)'},{transform:'scale(.94)'},{transform:'scale(1)'}],{duration:320});}};}
function homeAll(){if(dragNow){dragNow.cancel();}ghosts.slice().forEach(function(g){homeGhost(g,g._btn);});}
function setTools(list){homeAll();tools=list||[];sel=null;var tb=document.getElementById('toolbar');tb.innerHTML='';
  stageEl().classList.toggle('notools',!tools.length);tb.classList.toggle('many',tools.length>6);
  tools.forEach(function(t){var b=el('div','tool',tb);b.dataset.id=t.id;b.innerHTML=(t.icon?'<img src="'+IMG+t.icon+'" alt="" draggable="false">':'<i class="sp-em">'+t.emoji+'</i>')+'<span>'+t.ar+'</span>';t.btn=b;
    b.addEventListener('pointerdown',function(e){if(e.button>0)return;e.preventDefault();e.stopPropagation();ac();SFX.pick();
      if(dragNow)dragNow.cancel();
      var gy=(e.pointerType==='touch'||e.pointerType==='pen')?40:0,p0=A.toStage(e),moved=false,lp=null,id=e.pointerId,g=null;
      if(!t.tap){g=mkGhost(t,t.big||96);g._btn=b;placeGh(g,p0.x,p0.y-gy);}
      function hp(p){return {x:p.x,y:p.y-gy};}
      function mv(ev){if(ev.pointerId!==id)return;var p=A.toStage(ev);if(Math.abs(p.x-p0.x)+Math.abs(p.y-p0.y)>10)moved=true;if(!g)return;ev.preventDefault();
        var q=hp(p);placeGh(g,q.x,q.y);if(applyMove(t,q,lp))lp=q;else lp=null;if(t.over)t.over(q,g);}
      function stop(){removeEventListener('pointermove',mv,true);removeEventListener('pointerup',up,true);removeEventListener('pointercancel',cancel,true);dragNow=null;}
      function cancel(){stop();if(g){if(t.release)t.release();homeGhost(g,b);}}
      function up(ev){if(ev.pointerId!==id)return;stop();
        if(t.tap){if(!moved)t.tap();return;}
        var q=hp(A.toStage(ev));if(t.release)t.release();
        if(!moved){homeGhost(g,b);sel=t;tools.forEach(function(x){if(x.btn)x.btn.classList.toggle('sel',x===sel);});A.wiggle(b);if(t.onSel)t.onSel();else say(t.tipAr||'اسحبي على غالية 👆',t.tipEn||'Now rub it on Ghalia.');return;}
        if(t.drop&&applyDrop(t,q)){g.animate([{transform:'scale(1)'},{transform:'scale(1.25) rotate(-8deg)'},{transform:'scale(1)'}],{duration:300});homeGhost(g,b,320);}
        else homeGhost(g,b);}
      dragNow={cancel:cancel};
      addEventListener('pointermove',mv,true);addEventListener('pointerup',up,true);addEventListener('pointercancel',cancel,true);});});
  refreshTray();}
function refreshTray(){var next=null;tools.forEach(function(t){if(!t.btn)return;var d=t.station?stationDone(t.station):(t.step&&isDone(t.step));t.btn.classList.toggle('sp-done',!!d);t.btn.classList.remove('hint');
    if(!next&&(t.step||t.station)&&!d&&(!t.ready||t.ready()))next=t;});if(next&&next.btn)next.btn.classList.add('hint');}
function applyMove(t,p,lp){if(!t.zone||!t.zone(p))return false;var d=lp?Math.hypot(p.x-lp.x,p.y-lp.y):0;
  if(t.rub){var blk=t.need&&t.need();if(blk){hint(blk[0],blk[1],t.id);return true;}t.rub(p,Math.min(d,60));}return true;}
function applyDrop(t,p){if(!t.zone||!t.zone(p))return false;var blk=t.need&&t.need();if(blk){hint(blk[0],blk[1],t.id);return true;}t.drop(p);return true;}

/* ---------- views inside the room ---------- */
function go(name){homeAll();if(cur&&V[cur].leave)V[cur].leave();if(cur)V[cur].root.classList.remove('on');cur=name;sel=null;V[name].root.classList.add('on');
  backBtn.style.display=name==='room'?'none':'block';setTools(name==='room'?(S.finale?[]:V.room.stTools):(V[name].tools||[]));V[name].layout();if(V[name].enter)V[name].enter();}
var backBtn;

function build(r){
  khalaEls=[];V={};cur=null;
  root=el('div','sp-root',A.scene());
  starEl=el('div','sp-stars',root,'⭐ '+nDone()+'/12');
  backBtn=el('button','sp-backbtn',root,'↩ الغرفة');backBtn.addEventListener('pointerdown',function(e){e.stopPropagation();SFX.pop();go('room');});
  buildRoom();buildBath('tub');buildBath('jac');buildVanity();buildNails();
  /* a selected tool can be used straight on the picture with a finger */
  var fd=null;
  root.addEventListener('pointerdown',function(e){ac();if(!sel||cur==='room')return;var p=A.toStage(e);fd={id:e.pointerId,lp:null};
    if(sel.drop&&!sel.rub){applyDrop(sel,p);fd=null;}else if(applyMove(sel,p,null))fd.lp=p;});
  root.addEventListener('pointermove',function(e){if(!fd||e.pointerId!==fd.id||!sel)return;var p=A.toStage(e);if(applyMove(sel,p,fd.lp))fd.lp=p;else fd.lp=null;});
  function fe(e){if(fd&&e.pointerId===fd.id)fd=null;}root.addEventListener('pointerup',fe);root.addEventListener('pointercancel',fe);
  go('room');}

/* ===== ROOM VIEW ===== */
function buildRoom(){
  var Rv={root:el('div','sp-view',root)};V.room=Rv;
  var bg=img(IMG+'room.webp','sp-bg',Rv.root);box(bg,0,0,W,H);
  var HOT={tub:{r:[.01,.56,.40,.95],spot:[.33,.9],mark:[.2,.56],ar:'🛁 البانيو'},jac:{r:[.45,.57,.79,.84],spot:[.58,.91],mark:[.62,.57],ar:'🫧 الجاكوزي'},
    vanity:{r:[.75,.18,1,.62],spot:[.8,.8],mark:[.86,.18],ar:'🪞 التسريحة'},nails:{r:[.67,.64,1,1],spot:[.66,.94],mark:[.84,.66],ar:'💅 الأظافر'},shelf:{r:[0,.05,.21,.56]}};
  var marks={};Object.keys(HOT).forEach(function(k){if(HOT[k].ar)marks[k]=el('div','sp-mark',Rv.root,HOT[k].ar);});
  var fx=el('div','sp-fx',Rv.root);
  var G={el:el('div','sp-chr idle',Rv.root),x:.45,y:.88,dir:1,h:.42};G.in=el('div','in',G.el);G.img=img(IMG+'g-messy.webp','',G.in);
  var KH={el:khalaEl(Rv.root),x:.6,y:.86,dir:1,h:.6};
  function charBox(c,nw,nh){var s=.86+(c.y-.8)*1.2,h=c.h*H*s,w=h*nw/nh;box(c.el,c.x*W-w/2,c.y*H-h,w,h);c.el.style.transform='scaleX('+c.dir+')';c.el.style.zIndex=Math.round(c.y*100);}
  function place(){if(S.bathed)charBox(G,448,760);else charBox(G,310,760);charBox(KH,208,760);}
  Rv.layout=function(){Object.keys(marks).forEach(function(k){marks[k].style.left=clamp(HOT[k].mark[0]*W,90,1050)+'px';marks[k].style.top=Math.max(HOT[k].mark[1]*H,150)+'px';
      var ok=stationDone(k);marks[k].classList.toggle('ok',ok);marks[k].textContent=HOT[k].ar+(ok?' ✓':'');});
    G.img.src=IMG+(S.bathed?'g-robe.webp':'g-messy.webp');place();};
  function walk(c,tx,ty,cb,speed){var t0=null,sx=c.x,sy=c.y,dur=Math.max(200,Math.hypot((tx-sx)*W,(ty-sy)*H)/(speed||380)*1000);
    if(Math.abs(tx-sx)>.005)c.dir=tx<sx?-1:1;c.el.classList.remove('idle');c.el.classList.add('walk');
    function f(ts){if(!c.el.isConnected)return;if(!t0)t0=ts;var k=Math.min(1,(ts-t0)/dur);c.x=sx+(tx-sx)*k;c.y=sy+(ty-sy)*k;place();
      if(k<1)c._raf=requestAnimationFrame(f);else{c.el.classList.remove('walk');c.el.classList.add('idle');if(cb)cb();}}
    cancelAnimationFrame(c._raf);c._raf=requestAnimationFrame(f);}
  function follow(){var tx=G.x+(G.x>.7?-.13:.13);walk(KH,clamp(tx,.05,.88),clamp(G.y-.02,.78,.97),function(){KH.dir=G.x<KH.x?-1:1;place();},330);}
  function gate(k){if((k==='vanity'||k==='nails')&&!S.bathed){hint('نتسبح أول يا غالية! يلا عالبانيو 🛁','Bath time first, Ghalia! Let’s go to the bathtub.');return false;}return true;}
  var busy=false;
  function goStation(k){if(busy)return;busy=true;var sp=HOT[k].spot;walk(G,sp[0],sp[1],function(){anim(G.in,'jump');SFX.pop();later(function(){busy=false;go(k);},350);});follow();}
  Rv.stTools=[{k:'tub',icon:'i-sponge.webp',ar:'البانيو'},{k:'jac',icon:'i-bomb.webp',ar:'الجاكوزي'},{k:'vanity',icon:'i-cream.webp',ar:'التسريحة'},{k:'nails',icon:'i-polish.webp',ar:'الأظافر'}].map(function(t){
    return {id:'st-'+t.k,icon:t.icon,ar:t.ar,station:t.k,tap:function(){if(S.finale||!gate(t.k))return;SFX.pop();goStation(t.k);}};});
  Rv.root.addEventListener('pointerdown',function(e){ac();if(S.finale||busy)return;var p=A.toStage(e),wx=p.x/W,wy=p.y/H,hit=null;
    Object.keys(HOT).forEach(function(k){var q=HOT[k].r;if(!hit&&wx>=q[0]&&wx<=q[2]&&wy>=q[1]&&wy<=q[3])hit=k;});
    if(hit==='shelf'){SFX.sparkle();sparkles(fx,.1*W,.35*H,10,120);say('هني كل أغراض السبا: سكرب، شامبو، باث بومب وفوط 🧴','Here are all our spa goodies: scrub, shampoo, bath bombs and towels!');return;}
    if(hit){if(gate(hit))goStation(hit);return;}
    walk(G,clamp(wx,.05,.88),clamp(wy,.8,.97));follow();});
  var from=null;Rv.leave=function(){};
  Rv.enter=function(){var prev=Rv._prev;Rv._prev=null;busy=false;
    if(prev&&HOT[prev]){G.x=HOT[prev].spot[0];G.y=HOT[prev].spot[1];KH.x=clamp(G.x+.13,.05,.88);KH.y=G.y-.02;place();}
    later(function(){if(cur!=='room')return;
      if(nDone()===12&&!S.finale){finale();return;}
      if(!S.introDone){S.introDone=true;anim(G.in,'jump');say('يا ويلي يا غالية! شعرج مدهن ووصخة! يلا نسوي يوم سبا 🛁','Oh my, Ghalia! You’re all messy and your hair is greasy. Let’s have a spa day!');khalaCheer();
        later(function(){if(cur==='room'&&!isDone('scrub'))say('اضغطي على البانيو 🛁','Tap the bathtub!');},5200);return;}
      if(prev==='tub'&&S.bathed&&stationDone('tub')&&!Rv._bathCheer){Rv._bathCheer=1;anim(G.in,'jump');sparkles(fx,G.x*W,(G.y-.25)*H,16,160);khalaCheer();say('نعيماً يا غالية! 💗 الحين الجاكوزي أو التسريحة','All clean! Now try the jacuzzi or the vanity.');}
      else if(prev&&HOT[prev]&&stationDone(prev)){anim(G.in,'jump');khalaCheer();}},420);};
  function finale(){S.finale=true;G.x=.45;G.y=.9;KH.x=.58;KH.y=.88;KH.dir=-1;G.dir=1;place();setTools([]);
    anim(G.in,'jump');khalaCheer(5000);SFX.tada();confetti(fx);sparkles(fx,G.x*W,(G.y-.25)*H,24,220);
    say('غالية صارت تلمع! أحلى بنت بالدنيا 💗','Ta-da! You look beautiful, Ghalia! Clean, fresh and sparkly!');
    later(function(){say('شكراً خالتي! أحبج 💗','Thank you, Auntie! I love you!');anim(G.in,'jump');},4300);
    var pt='';if(S.style){pt='<div class="sp-portrait"><div class="pin"><img src="'+IMG+'h-'+S.style+'.webp" alt="">'+(S.acc?'<img class="pa" alt="">':'')+'</div></div>';}
    var nl='<div class="sp-fnails">'+S.nails.slice(5).map(function(n){var p=n.paint,bgc=!p?'#f6d3c2':p.t==='solid'?p.a:p.t==='sombre'?'linear-gradient(0deg,'+p.a+'55,'+p.a+')':'linear-gradient(0deg,'+p.a+' 30%,'+p.b+' 72%)';
      return '<i style="background:'+bgc+'">'+(n.stk?'✦':'')+'</i>';}).join('')+'</div>';
    var b=el('div','sp-banner sp-fin',Rv.root,pt+'غالية صارت تلمع ✨'+nl+'<button>من جديد 🔄</button>');
    if(S.style&&S.acc){var pa=b.querySelector('.pa');placeAcc(pa,S.style,S.acc);}later(function(){b.classList.add('on');},300);
    b.querySelector('button').addEventListener('pointerdown',function(e){e.stopPropagation();reset();A.openRoom('spa');});}
}

/* ===== shared bath bust ===== */
var BUST=null;
function makeBust(){var B={el:el('div','sp-chr idle')};var inner=el('div','in',B.el);B.in=inner;
  var base=img(IMG+(S.hair==='clean'?'bath-clean.webp':'bath-messy-clean.webp'),'sp-base',inner);B.base=base;
  var cv=el('canvas','sp-cv',inner);cv.width=398;cv.height=720;var cx=cv.getContext('2d');B.cv=cv;
  if(S.dirtGone||S.hair==='clean')cv.style.opacity=0;
  var dirty=new Image();dirty.onload=function(){cx.drawImage(dirty,0,0,398,720);};dirty.src=IMG+'bath-messy.webp';
  B.gran=el('div','sp-fx',inner);B.foam=el('div','sp-fx',inner);
  var blobs=[[.33,.37],[.665,.372],[.43,.52],[.17,.57],[.83,.56]];
  B.erase=function(n,r,a){cx.save();cx.globalCompositeOperation='destination-out';cx.globalAlpha=a;var g=cx.createRadialGradient(n.x*398,n.y*720,0,n.x*398,n.y*720,r);
    g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=g;cx.beginPath();cx.arc(n.x*398,n.y*720,r,0,7);cx.fill();cx.restore();
    if(a>=.9)blobs.forEach(function(b,i){if(Math.hypot((b[0]-n.x)*398,(b[1]-n.y)*720)<r*.9)S.clean[i]=Math.min(1,S.clean[i]+.25);});};
  B.allClean=function(){return S.clean.every(function(c){return c>=1;});};
  B.addFoam=function(nx,ny,s){var f=el('div','sp-foam',B.foam);f.style.left=(nx*100)+'%';f.style.top=(ny*100)+'%';f.style.width=s+'px';f.style.height=s+'px';return f;};
  if(S.hair==='foam')for(var i=0;i<22;i++){var a=rnd(Math.PI*1.05,Math.PI*1.95);B.addFoam(.5+Math.cos(a)*rnd(.18,.44),.2+Math.sin(a)*rnd(.05,.2),rnd(46,86));}
  return B;}

/* ===== BATH VIEWS: clawfoot tub & jacuzzi ===== */
function buildBath(kind){
  var T=kind==='tub'?{src:'img/tub.png',w:600,h:296,cx:.5,cy:.33,rx:.415,ry:.13,bg:'img/bg-bath.jpg',tw:780}
                     :{src:IMG+'jacuzzi.webp',w:1155,h:517,cx:.5,cy:.33,rx:.40,ry:.135,bg:'img/bg-spa.jpg',tw:840};
  var C={root:el('div','sp-view',root)};V[kind]=C;
  var bg=img(T.bg,'sp-bg',C.root);cover(bg,1024,576);
  var KH=khalaEl(C.root);
  var back=img(T.src,'',C.root),wb=el('div','sp-water',C.root),slot=el('div','sp-slot',C.root),wf=el('div','sp-water',C.root),front=img(T.src,'',C.root);
  var fx=el('div','sp-fx',C.root);
  var WC=['rgba(140,210,235,.93)','rgba(255,150,200,.93)','rgba(185,150,255,.93)','rgba(110,225,210,.93)','rgba(255,205,110,.93)'],WC2=['#c9f0ff','#ffd3ea','#e4d6ff','#c9fff4','#fff0c4'];
  var BUBC=['rgba(255,120,190,.45)','rgba(255,220,90,.45)','rgba(120,200,255,.45)','rgba(170,120,255,.45)','rgba(120,240,170,.45)'];
  var tb,bb,E;
  function water(){var i=kind==='jac'?S.water:0;var g='radial-gradient(ellipse at 50% 40%,'+WC2[i]+','+WC[i]+' 70%)';wb.style.background=g;wf.style.background=g;}
  C.layout=function(){var tw=T.tw,th=tw*T.h/T.w;tb={x:CX-tw/2,y:H-th-4,w:tw,h:th};box(back,tb.x,tb.y,tw,th);box(front,tb.x,tb.y,tw,th);
    E={x:tb.x+T.cx*tw,y:tb.y+T.cy*th,rx:T.rx*tw,ry:T.ry*th};box(wb,E.x-E.rx,E.y-E.ry,E.rx*2,E.ry*2);box(wf,E.x-E.rx,E.y-E.ry,E.rx*2,E.ry*2);wf.style.clipPath='inset(50% 0 0 0)';
    front.style.clipPath='inset('+(T.cy*100)+'% 0 0 0)';var m='radial-gradient(ellipse '+(T.rx*100)+'% '+(T.ry*100)+'% at '+(T.cx*100)+'% '+(T.cy*100)+'%, transparent 98%, #000 100%)';
    front.style.webkitMaskImage=m;front.style.maskImage=m;
    var bh=520,bw=bh*398/720;bb={x:CX-bw/2,y:E.y-bh*.6,w:bw,h:bh};if(BUST&&BUST.el.parentNode===slot){box(BUST.el,bb.x,bb.y,bw,bh);BUST.el.style.clipPath='inset(-30% -30% 37% -30%)';}
    var kh=640,kw=kh*208/760;box(KH,1125-kw,H-kh-6,kw,kh);water();};
  C.enter=function(){slot.appendChild(BUST.el);C.layout();
    later(function(){if(cur!==kind)return;
      if(kind==='tub'){if(!isDone('scrub'))say('حطي السكرب وفركي جسمها 🫙','Rub the body scrub on to get her clean.');else nextTubHint();}
      else say('جاكوزي! 🫧 حطي باث بومب بالماي','Jacuzzi time! Drop a bath bomb into the water.');
      bubblesUp(fx,CX,E.y,tb.w*.5,8,kind==='jac'?BUBC:null);},450);
    if(kind==='jac')jets(true);};
  C.leave=function(){jets(false);};
  function inBust(p){var r=rect(BUST.el);return p.x>r.x&&p.x<r.x+r.w&&p.y>r.y&&p.y<r.y+r.h*.62;}
  function bn(p){return norm(BUST.el,p);}
  function inHair(p){if(!inBust(p))return false;var n=bn(p);return n.y<.3||(n.y<.6&&(n.x<.24||n.x>.76));}
  function inWater(p){return Math.pow((p.x-E.x)/E.rx,2)+Math.pow((p.y-E.y)/E.ry,2)<1.6||inBust(p);}
  function at(n){var r=rect(BUST.el);return {x:r.x+n.x*r.w,y:r.y+n.y*r.h};}
  function giggle(){if(thr('gig'+kind,900))anim(BUST.el,'wig');if(thr('giggle',8000))say('هههه يدغدغ! 😆','Hee hee, that tickles!');}
  function nextTubHint(){if(!isDone('sponge'))say('الحين امسحي بالليفة 🧽','Now wash it off with the sponge.');
    else if(!isDone('shampoo'))say('الحين الشامبو على شعرها 🧴','Now shampoo her hair.');
    else if(!isDone('rinse'))say('اشطفي الرغوة بالماي 💧','Rinse the bubbles away with water.');
    else if(!isDone('towel'))say('نشفيها بالفوطة 🤍','Dry off with the fluffy towel.');}
  var jetT=0,boost=0;
  function jets(on){clearInterval(jetT);if(!on)return;jetT=setInterval(function(){if(!alive()||cur!=='jac'){clearInterval(jetT);return;}var big=boost>Date.now();
    bubblesUp(fx,E.x,E.y,E.rx*1.6,big?7:2,big?BUBC:null,big);if(big&&Math.random()<.5)SFX.bubble();},260);R0.timers.push(jetT);}
  if(kind==='tub'){
    C.tools=[
      {id:'scrub',step:'scrub',icon:'i-scrub.webp',ar:'سكرب',zone:inBust,tipAr:'فركي السكرب على جسم غالية',tipEn:'Rub the scrub all over.',
        rub:function(p,d){var n=bn(p);BUST.erase(n,34,.28);S.scrubD+=d;SFX.scrub();
          if(S.scrubD%24<d&&BUST.gran.children.length<70){var g=el('div','sp-gran',BUST.gran);g.style.left=(n.x*100)+'%';g.style.top=(n.y*100)+'%';}
          giggle();if(S.scrubD>900&&done('scrub')){khalaCheer();say('سكرب سكرب! بشرتج صارت ناعمة ✨','Scrub, scrub! Your skin is getting so soft!');later(function(){if(cur==='tub')nextTubHint();},3300);}}},
      {id:'sponge',step:'sponge',icon:'i-sponge.webp',ar:'ليفة',zone:inBust,tipAr:'امسحي بالليفة',tipEn:'Wash with the sponge.',need:function(){return isDone('scrub')?null:['حطي السكرب أول 🫙','Use the body scrub first!'];},
        rub:function(p){var n=bn(p);BUST.erase(n,46,1);SFX.foam();
          [].slice.call(BUST.gran.children).forEach(function(g){var gx=parseFloat(g.style.left)/100,gy=parseFloat(g.style.top)/100;if(Math.hypot((gx-n.x)*398,(gy-n.y)*720)<55){g.style.opacity=0;setTimeout(function(){g.remove();},400);}});
          if(thr('spb',140)){var q=at(n);bubblesUp(fx,q.x,q.y,30,2);}giggle();
          if(BUST.allClean()&&BUST.gran.children.length<6&&!isDone('sponge')){S.dirtGone=true;BUST.cv.style.opacity=0;BUST.gran.innerHTML='';done('sponge');khalaCheer();
            var c=at({x:.5,y:.35});sparkles(fx,c.x,c.y,18,200);emo(fx,c.x,c.y-80,'✨');say('واو! راح كل الوصخ ✨','Wow! All the dirt is gone!');later(function(){if(cur==='tub')nextTubHint();},3000);}}},
      {id:'shampoo',step:'shampoo',icon:'i-shampoo.webp',ar:'شامبو',zone:inHair,tipAr:'فركي الشامبو على شعرها',tipEn:'Rub the shampoo into her hair.',need:function(){return S.hair==='clean'?['شعرها نظيف! ✨','Her hair is already clean!']:null;},
        rub:function(p){var n=bn(p);SFX.foam();if(thr('fb',90)&&BUST.foam.children.length<30){var a=rnd(Math.PI*1.05,Math.PI*1.95),nx=.5+Math.cos(a)*rnd(.18,.44),ny=.2+Math.sin(a)*rnd(.05,.2);
            if(Math.random()<.4){nx=n.x;ny=Math.min(n.y,.3);}BUST.addFoam(nx,ny,rnd(46,86));}
          giggle();if(BUST.foam.children.length>=20&&S.hair==='messy'){S.hair='foam';done('shampoo');var c=at({x:.5,y:.15});emo(fx,c.x+90,c.y,'🫧');
            say('رغوة رغوة! 🫧','Look at all the bubbles!');later(function(){if(cur==='tub')nextTubHint();},2600);}}},
      {id:'jug',step:'rinse',icon:'i-jug.webp',ar:'شطف',zone:inBust,ready:function(){return S.hair==='foam';},tipAr:'اسحبي الماي على راسها',tipEn:'Pour the water over her head.',
        need:function(){return S.hair==='foam'?null:(S.hair==='clean'?['شعرها نظيف! ✨','Her hair is already clean!']:['حطي الشامبو أول 🧴','Shampoo her hair first!']);},drop:function(){rinse();},rub:function(){rinse();}},
      {id:'towel',step:'towel',icon:'i-towel.webp',ar:'فوطة',zone:inBust,ready:function(){return isDone('rinse');},tipAr:'اسحبي الفوطة على غالية',tipEn:'Drag the towel onto Ghalia.',
        need:function(){return isDone('rinse')?null:['نخلص الشطف أول 💧','Let’s finish washing first!'];},drop:function(){towel();}}];
  }else{
    C.tools=[
      {id:'bomb',step:'bomb',icon:'i-bomb.webp',ar:'باث بومب',zone:inWater,drop:function(p){bomb(p);},tipAr:'اسحبي الباث بومب للماي',tipEn:'Drop the bath bomb into the water.'},
      {id:'bubbles',step:'bubbles',emoji:'🫧',ar:'فقاقيع',tap:function(){boost=Date.now()+6500;SFX.fizz();anim(BUST.el,'wig');BUST.el.classList.add('bob');setTimeout(function(){BUST.el.classList.remove('bob');},6500);
          done('bubbles');khalaCheer();say('فقاقيع ملونة! 🫧🌈','Colourful bubbles everywhere!');var c=at({x:.5,y:.2});emo(fx,c.x-100,c.y,'😆');}}];
  }
  var rinsing=false;
  function rinse(){if(rinsing||S.hair!=='foam')return;rinsing=true;SFX.splash();var c=at({x:.5,y:0}),r=rect(BUST.el);
    for(var i=0;i<46;i++)particle(fx,c.x+rnd(-r.w*.45,r.w*.45),c.y-80,{size:rnd(8,16),bg:'rgba(150,215,255,.85)',css:'border-radius:50%',dy:r.h*.65,dx:rnd(-10,10),dur:rnd(600,900),delay:rnd(0,700),ease:'ease-in'});
    [].slice.call(BUST.foam.children).forEach(function(f,i){setTimeout(function(){f.style.top='75%';f.style.opacity=0;},200+i*25);});
    later(function(){BUST.base.src=IMG+'bath-clean.webp';BUST.cv.style.opacity=0;BUST.gran.innerHTML='';anim(BUST.el,'shake');},700);
    later(function(){BUST.foam.innerHTML='';S.hair='clean';rinsing=false;done('rinse');khalaCheer();var c=at({x:.5,y:.2});sparkles(fx,c.x,c.y,16,180);
      say('شعرج صار نظيف ويلمع! ✨','Your hair is so clean and shiny!');later(function(){if(cur==='tub')nextTubHint();},2800);},1500);}
  function towel(){var r=rect(BUST.el),t=el('div','sp-towel',fx),s=r.w*1.3;t.style.left=(r.x+r.w/2)+'px';t.style.top=(r.y+r.h*.35)+'px';t.style.width=s+'px';t.style.height=s+'px';
    requestAnimationFrame(function(){t.style.opacity=1;t.style.transform='translate(-50%,-50%) scale(1)';});SFX.pop();
    later(function(){S.bathed=true;done('towel');sparkles(fx,r.x+r.w/2,r.y+r.h*.3,20,220);SFX.sparkle();},700);
    later(function(){t.remove();V.room._prev='tub';go('room');},1500);}
  var bombN=0;
  function bomb(p){var b=img(IMG+'i-bomb.webp','',fx);b.style.cssText='position:absolute;width:70px;height:70px;left:'+(p.x-35)+'px;top:'+(p.y-35)+'px';var ty=Math.max(p.y,E.y-10);
    b.animate([{transform:'translateY(-60px) rotate(0)'},{transform:'translateY('+(ty-p.y)+'px) rotate(200deg) scale(.9)'}],{duration:450,easing:'ease-in',fill:'forwards'});
    later(function(){SFX.splash();SFX.fizz();b.animate([{opacity:1,transform:'translateY('+(ty-p.y)+'px) scale(.9)'},{opacity:0,transform:'translateY('+(ty-p.y+10)+'px) scale(.3)'}],{duration:1400,fill:'forwards'});setTimeout(function(){b.remove();},1450);
      bombN++;S.water=1+(bombN-1)%4;water();
      for(var i=0;i<40;i++){var a=rnd(0,6.28);particle(fx,p.x,ty,{size:rnd(6,14),bg:['#fff','#ffd34f','#ff8fc8','#9fe8ff','#c7a6ff'][i%5],css:'border-radius:50%',dx:Math.cos(a)*rnd(30,140),dy:Math.sin(a)*rnd(10,50)-rnd(20,80),dur:rnd(500,1100),delay:rnd(0,900)});}
      bubblesUp(fx,p.x,ty,120,18,[WC[S.water].replace('.93','.5')],true);anim(BUST.el,'wig');var c=at({x:.5,y:.15});emo(fx,c.x+100,c.y,'😍');
      if(done('bomb')){khalaCheer();say('شوفي الماي شلون تلون! 🌈','Look, the water is changing colour!');later(function(){if(cur==='jac'&&!isDone('bubbles'))say('اضغطي الفقاقيع 🫧','Now tap the bubbles button!');},3000);}
      else if(thr('bombw',4000))say('واااو! لون جديد 🌈','Wow! A new colour!');},450);}
}

/* ===== VANITY VIEW ===== */
/* ===== hairstyles + accessories (vanity) ===== */
var HAIR_STYLES=[{k:'braid',ar:'ضفيرة جانبية',en:'a side braid'},{k:'twobraids',ar:'ضفيرتين',en:'two braids'},{k:'pony',ar:'ذيل حصان',en:'a high ponytail'},{k:'bun',ar:'كعكة',en:'a top bun'},
  {k:'space',ar:'كعكتين',en:'space buns'},{k:'halfup',ar:'نص مرفوع',en:'half up, half down'},{k:'french',ar:'ضفيرة فرنسية',en:'a French braid'},{k:'fluffy',ar:'شعر مفتوح',en:'loose waves'}];
var ACCS=[{k:'bow',ar:'فيونكة',en:'a bow'},{k:'stars',ar:'نجوم',en:'star clips'},{k:'pearl',ar:'لؤلؤ',en:'a pearl clip'},{k:'flower',ar:'وردة',en:'a flower clip'},
  {k:'headband',ar:'طوق',en:'a headband'},{k:'tiara',ar:'تاج',en:'a tiara'},{k:'heart',ar:'قلب',en:'a heart clip'},{k:'butterfly',ar:'فراشة',en:'a butterfly clip'}];
/* where each accessory sits on the bust (fractions of the bust box): x, y (centre), width, rotation */
function accPos(style,acc){var clip=['stars','pearl','flower','heart','butterfly'].indexOf(acc)>=0,left=style==='pony'||style==='braid';
  if(clip)return left?[.31,.2,.15,24]:[.69,.2,.15,-24];
  if(acc==='bow'){if(style==='bun')return [.5,.115,.2,0];if(style==='pony')return [.6,.075,.2,10];if(style==='halfup')return [.55,.075,.22,0];if(style==='space')return [.5,.075,.18,0];return [.66,.1,.22,14];}
  if(acc==='headband')return [.5,.2,.5,0];
  if(acc==='tiara')return [.5,.075,.3,0];return [.66,.2,.15,0];}
function placeAcc(e,style,acc){var q=accPos(style,acc);e.src=IMG+'a-'+acc+'.webp';e.style.left=(q[0]-q[2]/2)*100+'%';e.style.width=q[2]*100+'%';e.style.height='auto';
  e.style.top=q[1]*100+'%';e.style.transform='translateY(-50%) rotate('+q[3]+'deg)';}
function strandSvg(){var P=[[27,16],[24,24],[22,33],[22,42],[24,52],[73,16],[76,24],[78,33],[78,42],[76,52],[40,6],[60,6]],o='';
  P.forEach(function(q,i){var side=q[0]<50?-1:1,len=9+(i%3)*3,x=q[0],y=q[1],c=side*len;if(i>=10){side=i===10?-1:1;c=side*7;}
    o+='<g style="transform-origin:'+x+'px '+y+'px;animation-delay:-'+(i*37%200)+'ms"><path d="M'+x+' '+y+' q '+(c*.5)+' '+(-2)+' '+c+' '+(1.5+(i%2)*2)+' q '+(c*.3)+' 1.5 '+(c*.5)+' 4" fill="none" stroke="#2b160c" stroke-width="1.1" stroke-linecap="round"/>'+
      '<path d="M'+x+' '+(y+1.5)+' q '+(c*.45)+' -1 '+(c*.85)+' 2.5" fill="none" stroke="#4a2a18" stroke-width=".8" stroke-linecap="round"/></g>';});
  return '<svg viewBox="0 0 100 100" preserveAspectRatio="none">'+o+'</svg>';}
function airStream(fx,p,c){var dx=c.x-p.x,dy=c.y-p.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,ang=Math.atan2(dy,dx)*180/Math.PI;
  for(var k=0;k<3;k++){var e=el('div','sp-air',fx,'<svg viewBox="0 0 120 20"><path d="M0 10 q 15 -9 30 0 t 30 0 t 30 0 t 30 0" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="2.6" stroke-linecap="round"/></svg>');
    var off=(k-1)*22,sx=p.x-uy*off,sy=p.y+ux*off,L=Math.min(d+40,260);e.style.left=sx+'px';e.style.top=sy+'px';
    var a=e.animate([{transform:'translate(0,-50%) rotate('+ang+'deg) scaleX(.4)',opacity:0},{transform:'translate('+(ux*L*.4)+'px,calc(-50% + '+(uy*L*.4)+'px)) rotate('+ang+'deg) scaleX(1)',opacity:.95,offset:.35},
      {transform:'translate('+(ux*L)+'px,calc(-50% + '+(uy*L)+'px)) rotate('+ang+'deg) scaleX(1.1)',opacity:0}],{duration:520,delay:k*60,easing:'ease-out',fill:'both'});a.onfinish=function(){this.effect.target.remove();};}}
function buildPicker(parent){var P={open:false,onPick:null,onDone:null};
  var box1=el('div','sp-hpick',parent),box2=el('div','sp-apick',parent);
  box1.innerHTML='<div class="ttl">اختاري التسريحة 💇‍♀️</div><div class="grid">'+HAIR_STYLES.map(function(h){return '<b data-k="'+h.k+'"><img src="'+IMG+'th-'+h.k+'.webp" alt=""><span>'+h.ar+'</span></b>';}).join('')+'</div><button class="ok">✓ تم</button>';
  box2.innerHTML='<b data-k="" class="none">🚫</b>'+ACCS.map(function(a){return '<b data-k="'+a.k+'"><img src="'+IMG+'a-'+a.k+'.webp" alt=""></b>';}).join('');
  function sync(){[].forEach.call(box1.querySelectorAll('.grid b'),function(b){b.classList.toggle('sel',b.dataset.k===S.style);});[].forEach.call(box2.children,function(b){b.classList.toggle('sel',(b.dataset.k||null)===(S.acc||null));});
    box1.querySelector('.ok').classList.toggle('on',!!S.style);box2.classList.toggle('dim',!S.style);}
  [].forEach.call(box1.querySelectorAll('.grid b'),function(b){b.addEventListener('pointerdown',function(e){e.stopPropagation();ac();SFX.pop();S.style=b.dataset.k;sync();
    var h=HAIR_STYLES.filter(function(x){return x.k===S.style;})[0];say('تسريحة '+h.ar+' 😍','Ooh, '+h.en+'! So pretty!');if(P.onPick)P.onPick();});});
  [].forEach.call(box2.children,function(b){b.addEventListener('pointerdown',function(e){e.stopPropagation();ac();if(!S.style){hint('اختاري التسريحة أول 💇‍♀️','Pick a hairstyle first!','acc');return;}SFX.pick();S.acc=b.dataset.k||null;sync();
    if(S.acc){var a=ACCS.filter(function(x){return x.k===S.acc;})[0];say(a.ar+' 💗','Adding '+a.en+'!');}if(P.onPick)P.onPick();});});
  box1.querySelector('.ok').addEventListener('pointerdown',function(e){e.stopPropagation();if(!S.style){hint('اختاري التسريحة أول 💇‍♀️','Pick a hairstyle first!','ok');return;}SFX.chime();P.hide();if(P.onDone)P.onDone();});
  P.show=function(){P.open=true;sync();box1.classList.add('on');box2.classList.add('on');};
  P.hide=function(){P.open=false;box1.classList.remove('on');box2.classList.remove('on');};
  return P;}

function buildVanity(){
  var Vv={root:el('div','sp-view',root)};V.vanity=Vv;
  var bg=img('img/bg-makeup.jpg','sp-bg',Vv.root);cover(bg,1024,576,.5,.6);var KH=khalaEl(Vv.root);
  var G=el('div','sp-chr idle',Vv.root),gi=el('div','in',G);
  var L={wet:img(IMG+'v-wet.webp','',gi),fluffy:img(IMG+'h-fluffy.webp','sp-fluffy',gi),sty:{}};
  HAIR_STYLES.forEach(function(h){L.sty[h.k]=img(IMG+'h-'+h.k+'.webp','',gi);L.sty[h.k].style.opacity=0;});L.mask=img(IMG+'v-mask.webp','',gi);
  var accEl=img(IMG+'a-bow.webp','sp-acc',gi);accEl.style.opacity=0;
  var strands=el('div','sp-strands',gi);strands.innerHTML=strandSvg();
  var gl=el('div','sp-glow',gi),gr=el('div','sp-glow',gi),shine=el('div','sp-shine',gi);shine.style.setProperty('--m','url('+IMG+'h-fluffy.webp)');
  var picker=buildPicker(Vv.root);
  var fx=el('div','sp-fx',Vv.root);Vv.G=G;
  Vv.layout=function(){var h=610,w=h*523/720;box(G,CX-w/2,H-h,w,h);[gl,gr].forEach(function(g,i){var s=w*.2;box(g,(i?.64:.36)*w-s/2,.385*h-s/2,s,s);});
    var kh=600,kw=kh*208/760;box(KH,1125-kw,H-kh-6,kw,kh);show();};
  function show(){var m=S.maskP;L.mask.style.opacity=m;L.wet.style.opacity=m>=1?0:1;var d=Math.min(1,S.dry);
    L.fluffy.style.opacity=(m>0||S.style)?0:d;L.fluffy.style.transform='scale('+(0.95+0.07*d)+')';
    HAIR_STYLES.forEach(function(h){L.sty[h.k].style.opacity=(m>0||S.style!==h.k)?0:1;});
    if(S.style&&S.acc&&!(m>0)){placeAcc(accEl,S.style,S.acc);accEl.style.opacity=1;}else accEl.style.opacity=0;
    shine.style.setProperty('--m','url('+IMG+(S.style?'h-'+S.style:'h-fluffy')+'.webp)');gl.style.opacity=gr.style.opacity=m>0?0:S.cream*.6;}
  Vv.show=show;
  Vv.enter=function(){show();if(S.brush>700&&!isDone('hair'))picker.show();later(function(){if(cur==='vanity')nextHint();},450);};
  Vv.leave=function(){picker.hide();strands.classList.remove('blow');strands.style.opacity=0;};
  picker.onPick=function(){show();var c=at(.5,.15);sparkles(fx,c.x,c.y,16,170);anim(gi,'hop');SFX.sparkle();};
  picker.onDone=function(){if(done('hair')){khalaCheer();anim(gi,'jump');var c=at(.6,.15);sparkles(fx,c.x,c.y,20,180);say('تسريحة تجنن! 💗','What a beautiful hairstyle!');later(function(){if(cur==='vanity')nextHint();},2800);}};
  function nextHint(){if(!isDone('mask'))say(S.maskOn?'امسحي الماسك بالليفة 🧽':'حطي الماسك على وجهها 🥣',S.maskOn?'Now wipe off the mask with the sponge.':'Let’s put on a face mask.');
    else if(!isDone('cream'))say('حطي كريم الوجه ✨','Now smooth on some face cream.');
    else if(!isDone('hair'))say(S.dry<1?'نشفي شعرها بالسشوار 💨':(S.brush>700?'اختاري التسريحة 💇‍♀️':'سرحي شعرها بالفرشاة'),S.dry<1?'Dry her hair with the hair dryer.':(S.brush>700?'Choose a hairstyle.':'Now brush her hair.'));
    else if(!isDone('perfume'))say('آخر شي: العطر 🌸','Last thing: a little perfume!');}
  function n(p){return norm(G,p);}
  function inG(p){var q=n(p);return q.x>0&&q.x<1&&q.y>0&&q.y<1;}
  function face(p){var q=n(p);return q.x>.26&&q.x<.74&&q.y>.13&&q.y<.55;}
  function hair(p){var q=n(p);return inG(p)&&(q.y<.14||(q.y<.8&&(q.x<.27||q.x>.73)));}
  function at(nx,ny){var r=rect(G);return {x:r.x+nx*r.w,y:r.y+ny*r.h};}
  function dab(p,col){particle(fx,p.x,p.y,{size:rnd(16,26),bg:col,css:'border-radius:50%',dy:0,s0:1,s1:.4,o0:.9,dur:900});}
  Vv.tools=[
    {id:'mask',step:'mask',icon:'i-mask.webp',ar:'ماسك',zone:face,tipAr:'فركي الماسك على وجهها',tipEn:'Spread the mask on her face.',need:function(){return isDone('mask')?['وجهها نظيف! ✨','Her face is already fresh!']:null;},
      rub:function(p,d){S.maskP=Math.min(1,S.maskP+d/650);dab(p,'#d9b8f0');SFX.foam();show();
        if(S.maskP>=1&&!S.maskOn){S.maskOn=true;anim(gi,'hop');var c=at(.5,.1);emo(fx,c.x+120,c.y,'😌');say('استرخي شوي... 😌','Relax for a moment...');refreshTray();
          later(function(){if(cur==='vanity'&&S.maskOn)say('الحين امسحي الماسك بالليفة 🧽','Now wipe off the mask with the sponge.');},3200);}}},
    {id:'vsponge',icon:'i-sponge.webp',ar:'ليفة',zone:face,need:function(){return S.maskOn?null:['ما في ماسك نمسحه 🙂','There’s no mask to wipe off yet.'];},
      rub:function(p,d){S.maskP=Math.max(0,S.maskP-d/600);SFX.foam();if(thr('vb',150))bubblesUp(fx,p.x,p.y,30,2);show();
        if(S.maskP<=0&&S.maskOn){S.maskOn=false;done('mask');khalaCheer();var c=at(.5,.3);sparkles(fx,c.x,c.y,16,170);say('وجهج صار فريش! ✨','Your face is so fresh!');later(function(){if(cur==='vanity')nextHint();},2600);}}},
    {id:'cream',step:'cream',icon:'i-cream.webp',ar:'كريم',zone:face,ready:function(){return isDone('mask');},tipAr:'فركي الكريم على خدودها',tipEn:'Rub the cream onto her cheeks.',need:function(){return S.maskOn?['امسحي الماسك أول 🧽','Wipe off the mask first!']:null;},
      rub:function(p,d){S.cream=Math.min(1,S.cream+d/700);dab(p,'rgba(255,255,255,.95)');SFX.foam();show();
        if(S.cream>=1&&done('cream')){khalaCheer();[.36,.64].forEach(function(x){var c=at(x,.385);sparkles(fx,c.x,c.y,8,90);});SFX.sparkle();anim(gi,'jump');
          say('كريم الوجه يخلي بشرتج تلمع ✨','Face cream makes your skin glow!');later(function(){if(cur==='vanity')nextHint();},2800);}}},
    {id:'dryer',icon:'i-dryer.webp',ar:'سشوار',zone:inG,big:110,ready:function(){return isDone('cream');},tipAr:'حركي السشوار حول شعرها',tipEn:'Move the dryer around her hair.',
      need:function(){return S.maskOn?['امسحي الماسك أول 🧽','Wipe off the mask first!']:(S.dry>=1?['شعرها نشف! سرحيه بالفرشاة','Her hair is dry! Now use the brush.']:null);},
      rub:function(p,d){S.dry=Math.min(1,S.dry+d/1400);SFX.blow();show();
        /* air flows from the dryer towards her head; loose strands flutter away from the dryer */
        var c=at(.5,.3),dir=p.x<c.x?1:-1;strands.style.setProperty('--dir',dir);strands.classList.add('blow');strands.style.opacity=Math.max(.35,1-S.dry*.5);
        if(thr('air',70))airStream(fx,p,c);
        if(S.dry>=1&&thr('dryok',5000)){SFX.sparkle();anim(gi,'hop');var c2=at(.5,.12);sparkles(fx,c2.x,c2.y,14,180);say('واو شعرها صار منفوش وناعم! الحين سرحيه بالفرشاة','Wow, her hair is so fluffy! Now brush it.');refreshTray();}},
      release:function(){strands.classList.remove('blow');strands.style.opacity=0;}},
    {id:'brush',step:'hair',icon:'i-brush.webp',ar:'فرشاة',zone:hair,ready:function(){return S.dry>=1;},onSel:function(){if(S.dry>=1&&(S.brush>700||isDone('hair'))){picker.show();say('اختاري التسريحة 💇‍♀️','Choose a hairstyle.');}else say('سرحي شعرها','Brush her hair.');},tipAr:'سرحي شعرها',tipEn:'Brush her hair.',need:function(){return S.dry>=1?null:['نشفي الشعر بالسشوار أول 💨','Dry her hair with the dryer first!'];},
      rub:function(p,d){S.brush+=d;if(thr('br',600)){shine.classList.remove('go');void shine.offsetWidth;shine.classList.add('go');}SFX.scrub();
        if(S.brush>700&&!picker.open&&!isDone('hair')){khalaCheer();var c=at(.75,.2);sparkles(fx,c.x,c.y,18,160);anim(gi,'hop');picker.show();say('شعرج صار حرير! اختاري التسريحة اللي تبينها 💇‍♀️','Your hair is silky smooth! Now choose a hairstyle.');}}},
    {id:'perfume',step:'perfume',icon:'i-perfume.webp',ar:'عطر',zone:inG,ready:function(){return isDone('hair');},tipAr:'اسحبي العطر على غالية',tipEn:'Drag the perfume onto Ghalia.',drop:function(p){SFX.spray();
        for(var i=0;i<26;i++)particle(fx,p.x,p.y,{size:rnd(20,44),bg:'radial-gradient(circle,rgba(255,200,230,.85),rgba(255,200,230,0) 70%)',css:'border-radius:50%',dx:rnd(-160,160),dy:rnd(-160,40),s0:.3,s1:1.6,dur:rnd(900,1500)});
        for(var j=0;j<10;j++)particle(fx,p.x,p.y,{html:['🌸','💗','✨','🌷'][j%4],css:'font-size:30px;width:auto;height:auto',dx:rnd(-140,140),dy:-rnd(80,220),dur:rnd(1200,1800),delay:j*60});
        anim(gi,'jump');var c=at(.5,.1);emo(fx,c.x-110,c.y,'😍');
        if(done('perfume')){khalaCheer();say('ريحتج حلوة وايد! 🌸','Mmm, you smell lovely!');later(function(){if(cur==='vanity'&&stationDone('vanity'))say('أحس إني أميرة! 👑','I feel like a princess!');},2800);}
        else say('ممم ريحة حلوة 🌸','Mmm, so nice!');}}];
}

/* ===== NAILS VIEW: a real little manicure salon =====
   soak → push cuticles → trim the sides → file → soak again → hand scrub & massage → choose a design
   (one colour / stickers / sombré / ombré) → paint each nail → dry under the UV lamp. */
var MANI=['soak1','push','nip','file','soak2','scrub','choose','paint','uv','done'];
var NAIL_COLORS=['#ff5fa2','#e8326b','#ff8a65','#ffd34f','#7be3a3','#5ccfe6','#8f7bff','#c06cf0','#ffffff','#2b2b3a'];
var NAIL_STK=['heart','star','flower','dots','spark'];
function buildNails(){
  var Nv={root:el('div','sp-view',root)};V.nails=Nv;
  var bg=img('img/bg-nails.jpg','sp-bg',Nv.root);cover(bg,1024,576,.5,.75);var KH=khalaEl(Nv.root);
  var FS=1.3,FW=1280,FH=720;   /* one hand at a time, close up (like a real salon) */                       /* hands art frame 1280×720, drawn at 85% */
  var wrap=el('div','sp-hands',Nv.root);var handImg=img(IMG+'hands.webp','sp-handimg',wrap);
  var foamL=el('div','sp-foamlayer',wrap);
  /* nail beds measured on hands.webp: [x, y, rotation°, width, height] */
  var NQ=[[189,190,-22,26,30],[288,106,-8,29,34],[388,79,0,30,37],[492,123,12,30,36],[598,349,52,33,39],
          [681,348,-52,33,39],[786,122,-12,30,36],[890,79,0,30,37],[990,105,8,29,34],[1089,190,22,26,30]];
  var NS='http://www.w3.org/2000/svg',OL='#9a5a3c';
  var svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 1280 720');svg.setAttribute('class','sp-nailsvg');wrap.appendChild(svg);
  var defs=document.createElementNS(NS,'defs');svg.appendChild(defs);
  var water=el('div','sp-soak',Nv.root);var waterTxt=el('div','sp-soaktxt',water,'');
  var uvGlow=el('div','sp-uvglow',Nv.root);
  var fx=el('div','sp-fx',Nv.root);
  var gs=[];
  function starPath(r){var d='';for(var k=0;k<10;k++){var a=-Math.PI/2+k*Math.PI/5,rr=k%2?r*.45:r;d+=(k?'L':'M')+(Math.cos(a)*rr).toFixed(1)+' '+(Math.sin(a)*rr).toFixed(1);}return d+'Z';}
  function stkSvg(kind,w){var r=w*.3;
    if(kind==='heart')return '<path d="M0 '+(r*.9)+' C '+(-r*1.6)+' '+(-r*.2)+' '+(-r*.6)+' '+(-r*1.3)+' 0 '+(-r*.35)+' C '+(r*.6)+' '+(-r*1.3)+' '+(r*1.6)+' '+(-r*.2)+' 0 '+(r*.9)+'Z" fill="#ff3d7f" stroke="#fff" stroke-width="1.6"/>';
    if(kind==='star')return '<path d="'+starPath(r*1.1)+'" fill="#ffd34f" stroke="#fff" stroke-width="1.4"/>';
    if(kind==='flower'){var s='';for(var k=0;k<5;k++){var a=k*1.2566;s+='<circle cx="'+(Math.cos(a)*r*.6).toFixed(1)+'" cy="'+(Math.sin(a)*r*.6).toFixed(1)+'" r="'+(r*.5).toFixed(1)+'" fill="#fff"/>';}return s+'<circle r="'+(r*.38)+'" fill="#ffd34f"/>';}
    if(kind==='dots')return '<circle cx="'+(-r*.7)+'" cy="'+(r*.4)+'" r="'+(r*.3)+'" fill="#fff"/><circle cx="0" cy="'+(-r*.3)+'" r="'+(r*.3)+'" fill="#fff"/><circle cx="'+(r*.7)+'" cy="'+(r*.4)+'" r="'+(r*.3)+'" fill="#fff"/>';
    return '<path d="M0 '+(-r*1.2)+' Q '+(r*.18)+' '+(-r*.18)+' '+(r*1.2)+' 0 Q '+(r*.18)+' '+(r*.18)+' 0 '+(r*1.2)+' Q '+(-r*.18)+' '+(r*.18)+' '+(-r*1.2)+' 0 Q '+(-r*.18)+' '+(-r*.18)+' 0 '+(-r*1.2)+'Z" fill="#fff" stroke="#ffd1e6" stroke-width="1"/>';}
  NQ.forEach(function(q,i){var w=q[3],h=q[4],g=document.createElementNS(NS,'g');g.setAttribute('transform','translate('+q[0]+' '+q[1]+') rotate('+q[2]+')');
    var lg=document.createElementNS(NS,'linearGradient');lg.id='spng'+i;lg.setAttribute('x1','0');lg.setAttribute('y1','1');lg.setAttribute('x2','0');lg.setAttribute('y2','0');
    lg.innerHTML='<stop offset="0"/><stop offset=".5"/><stop offset="1"/>';defs.appendChild(lg);
    var cp=document.createElementNS(NS,'clipPath');cp.id='spnc'+i;cp.innerHTML='<rect x="'+(-w/2)+'" y="'+(-h/2-2)+'" width="'+w+'" height="'+(h+2)+'" rx="'+(w*.42)+'"/>';defs.appendChild(cp);
    var t=-h/2,rx=w*.46;
    g.innerHTML=
      /* slightly long, uneven free edge with a chip (filed away later) */
      '<path class="tipL" d="M'+(-w/2+1.5)+' '+(t+5)+' C'+(-w/2)+' '+(t-4)+' '+(-w*.25)+' '+(t-8)+' '+(-w*.08)+' '+(t-7)+' L'+(w*.02)+' '+(t-4)+' L'+(w*.12)+' '+(t-8.5)+' C'+(w*.32)+' '+(t-9)+' '+(w/2)+' '+(t-3)+' '+(w/2-1.5)+' '+(t+5)+' Q0 '+(t+1)+' '+(-w/2+1.5)+' '+(t+5)+'Z" fill="rgba(255,250,242,.93)" stroke="'+OL+'" stroke-width="1" stroke-linejoin="round"/>'+
      '<path class="tipF" d="M'+(-w/2+1.5)+' '+(t+4)+' Q 0 '+(t-6)+' '+(w/2-1.5)+' '+(t+4)+'Z" fill="#fff8f2" stroke="'+OL+'" stroke-width="1.2" opacity="0"/>'+
      '<rect class="paint" x="'+(-w/2+.8)+'" y="'+(t-1)+'" width="'+(w-1.6)+'" height="'+(h+1)+'" rx="'+rx+'" fill="none" opacity="0"/>'+
      '<g class="stk" opacity="0"></g>'+
      /* dirt under the tip + smudges (gone after soaking) */
      '<g class="dirt"><path d="M'+(-w/2+3)+' '+(t+3.5)+' Q 0 '+(t+7)+' '+(w/2-3)+' '+(t+3.5)+' Q 0 '+(t+2)+' '+(-w/2+3)+' '+(t+3.5)+'Z" fill="#6b4630" opacity=".8"/>'+
        '<ellipse cx="'+(w*.16)+'" cy="'+(h*.05)+'" rx="'+(w*.1)+'" ry="'+(h*.06)+'" fill="#8a6044" opacity=".35"/><ellipse cx="'+(-w*.18)+'" cy="'+(h*.18)+'" rx="'+(w*.07)+'" ry="'+(h*.045)+'" fill="#8a6044" opacity=".3"/></g>'+
      /* overgrown, dry ragged cuticle skin creeping over the base of the nail */
      '<g class="cut" clip-path="url(#spnc'+i+')"><path d="M'+(-w/2+1)+' '+(h/2+1)+' L'+(-w/2+1)+' '+(h*.3)+' Q'+(-w*.32)+' '+(h*.2)+' '+(-w*.2)+' '+(h*.3)+' Q'+(-w*.1)+' '+(h*.17)+' '+(w*.02)+' '+(h*.28)+' Q'+(w*.14)+' '+(h*.16)+' '+(w*.26)+' '+(h*.29)+' Q'+(w*.36)+' '+(h*.21)+' '+(w/2-1)+' '+(h*.3)+' L'+(w/2-1)+' '+(h/2+1)+'Z" fill="#f3d2bd" opacity=".95"/>'+
        '<path d="M'+(-w/2+1)+' '+(h*.3)+' Q'+(-w*.32)+' '+(h*.2)+' '+(-w*.2)+' '+(h*.3)+' Q'+(-w*.1)+' '+(h*.17)+' '+(w*.02)+' '+(h*.28)+' Q'+(w*.14)+' '+(h*.16)+' '+(w*.26)+' '+(h*.29)+' Q'+(w*.36)+' '+(h*.21)+' '+(w/2-1)+' '+(h*.3)+'" fill="none" stroke="#fff" stroke-width="1.6" opacity=".9"/></g>'+
      /* little lifted hangnails on the skin at the sides */
      '<g class="hang"><path d="M'+(-w/2-1)+' '+(h*.15)+' q -4 -2 -6 -7" fill="none" stroke="#fff4ec" stroke-width="2.4" stroke-linecap="round"/><path d="M'+(-w/2-1)+' '+(h*.15)+' q -4 -2 -6 -7" fill="none" stroke="'+OL+'" stroke-width=".8" stroke-linecap="round"/>'+
        '<path d="M'+(w/2+1)+' '+(-h*.02)+' q 4 -2 5 -8" fill="none" stroke="#fff4ec" stroke-width="2.4" stroke-linecap="round"/><path d="M'+(w/2+1)+' '+(-h*.02)+' q 4 -2 5 -8" fill="none" stroke="'+OL+'" stroke-width=".8" stroke-linecap="round"/></g>'+
      '<ellipse class="wet" cx="'+(-w*.18)+'" cy="'+(-h*.08)+'" rx="'+(w*.14)+'" ry="'+(h*.3)+'" fill="#fff" opacity="0"/>'+
      '<path class="gloss" d="M'+(-w*.28)+' '+(h*.3)+' Q'+(-w*.34)+' '+(-h*.2)+' '+(-w*.05)+' '+(-h*.36)+'" stroke="#fff" stroke-width="'+(w*.13)+'" stroke-linecap="round" fill="none" opacity="0"/>';
    svg.appendChild(g);gs.push(g);});
  function nc(i){var r=rect(wrap),q=NQ[i];return {x:r.x+q[0]*r.w/FW,y:r.y+q[1]*r.h/FH};}
  function fr(fx0,fy0){var r=rect(wrap);return {x:r.x+fx0*r.w/FW,y:r.y+fy0*r.h/FH};}
  Nv.nc=nc;Nv.wrap=wrap;
  function handIdx(h){return h?[5,6,7,8,9]:[0,1,2,3,4];}
  function hitNail(p,rad){var best=-1,bd=rad||44;for(var i=S.hand*5;i<S.hand*5+5;i++){var c=nc(i),d=Math.hypot(c.x-p.x,c.y-p.y);if(d<bd){bd=d;best=i;}}return best;}
  function inHands(p){var r=rect(wrap),x=(p.x-r.x)/r.w*FW,y=(p.y-r.y)/r.h*FH;return x>150&&x<1130&&y>30&&y<720;}
  function N(i){return S.nails[i];}
  function lighten(c,k){var n=parseInt(c.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;r=Math.round(r+(255-r)*k);g=Math.round(g+(255-g)*k);b=Math.round(b+(255-b)*k);return 'rgb('+r+','+g+','+b+')';}
  function ui(i){var n=N(i),g=gs[i];
    g.querySelector('.dirt').style.opacity=n.dirt;g.querySelector('.cut').style.opacity=n.cut;g.querySelector('.hang').style.opacity=n.hang?1:0;
    g.querySelector('.tipL').style.opacity=1-n.file;g.querySelector('.tipF').style.opacity=n.file;
    var pr=g.querySelector('.paint');if(n.paint){var st=document.getElementById('spng'+i).children;
      if(n.paint.t==='solid'){pr.setAttribute('fill',n.paint.a);}else{var A0=n.paint.a,B0=n.paint.b;
        if(n.paint.t==='sombre'){st[0].setAttribute('stop-color',lighten(A0,.6));st[1].setAttribute('stop-color',lighten(A0,.3));st[2].setAttribute('stop-color',A0);st[1].setAttribute('offset','.5');}
        else{st[0].setAttribute('stop-color',A0);st[1].setAttribute('stop-color',lighten(A0,.0));st[1].setAttribute('offset','.32');st[2].setAttribute('stop-color',B0);st[2].setAttribute('offset','.72');}
        pr.setAttribute('fill','url(#spng'+i+')');}
      pr.setAttribute('stroke',OL);pr.setAttribute('stroke-width','1.2');pr.style.opacity=1;}else pr.style.opacity=0;
    var sk=g.querySelector('.stk');if(n.stk){sk.innerHTML=stkSvg(n.stk,NQ[i][3]);sk.style.opacity=1;}else sk.style.opacity=0;
    g.querySelector('.gloss').style.opacity=n.cured?.85:(n.paint?.35:0);}
  function uiAll(){for(var i=0;i<10;i++)ui(i);handImg.style.filter=S.handGlow?'brightness(1.05) saturate(1.12) drop-shadow(0 0 14px rgba(255,220,235,.9))':'';}
  function wetFlash(){gs.forEach(function(g){var w=g.querySelector('.wet');w.style.transition='none';w.style.opacity=.7;void w.getBoundingClientRect();w.style.transition='opacity 2.4s';w.style.opacity=0;});}
  function stage(){return S.mani;}
  function advance(to){S.mani=to;refreshTray();layoutPanels();later(function(){if(cur==='nails')guide();},1500);}
  function cnt(f){return S.nails.filter(f).length;}
  var GUIDE={soak1:['أول شي ننقع الأصابع بالماي الدافي 🥣 اسحبي الطاسة على اليدين','First, let’s soak your fingers in warm water. Drag the bowl onto your hands.'],
    push:['الحين نقرّض الجلد الزايد بالدافعة','Now gently push back the cuticles with the cuticle pusher.'],
    nip:['نقص الأجناب بالقصاصة ✂️','Now trim the little bits of skin at the sides with the nipper.'],
    file:['نبرد الأظافر عشان تصير ناعمة ومرتبة','Let’s file the nails so they are short and smooth.'],
    soak2:['ننقعها مرة ثانية عشان نشيل الغبار 🥣','Let’s soak them once more to wash away the dust.'],
    scrub:['نفرك اليدين بالسكرب ونسوي مساج ✨','Now a lovely hand scrub and massage.'],
    choose:['شنو تبين؟ لون واحد، ستكرز، سومبري ولا أومبري؟','What would you like? One colour, stickers, sombré, or ombré?'],
    paint:['اختاري اللون واضغطي على كل ظفر 💅','Pick a colour and tap each nail to paint it.'],
    uv:['حطي كل يد تحت جهاز اليو في لايت عشان تنشف 💜','Put each hand under the UV light to dry the polish.'],
    done:['أظافر صالون حقيقي! 💅✨','Real salon nails! Beautiful!']};
  function guide(){var g=GUIDE[stage()==='paint'&&S.allPainted?'uv':stage()];if(g)say(g[0],g[1]);}
  var STEP_AR={soak1:'تنقيع',push:'تقريض',nip:'قص الأجناب',file:'برد',soak2:'تنقيع',scrub:'تفريك',choose:'التصميم',paint:'صبغ',uv:'يو في',done:'✓'};
  var stepBar=el('div','sp-steps',Nv.root);
  function drawSteps(){var i0=MANI.indexOf(stage()==='paint'&&S.allPainted?'uv':stage());stepBar.innerHTML=MANI.slice(0,9).map(function(k,i){return '<b class="'+(i<i0?'ok':i===i0?'on':'')+'">'+(i<i0?'✓ ':'')+STEP_AR[k]+'</b>';}).join('');}
  /* --- soaking --- */
  var soaking=false,soakTok=0;
  function soak(which){if(soaking)return;soaking=true;var tok=++soakTok;SFX.splash();water.classList.add('on');var t=3;waterTxt.textContent=t;
    var r=rect(water);bubblesUp(fx,r.x+r.w/2,r.y+r.h*.5,r.w*.8,24,['rgba(255,190,220,.5)','rgba(255,255,255,.55)']);
    say(which==='soak1'?'خلي أصابعج بالماي شوي... 🫧':'تنقيع ثاني... 🫧',which==='soak1'?'Keep your fingers in the water for a moment...':'One more little soak...');
    (function tick(){later(function(){if(tok!==soakTok||cur!=='nails')return;t--;if(t>0){waterTxt.textContent=t;SFX.bubble();bubblesUp(fx,r.x+r.w/2,r.y+r.h*.5,r.w*.7,10,['rgba(255,190,220,.5)','rgba(255,255,255,.55)']);tick();return;}
      water.classList.remove('on');soaking=false;wetFlash();SFX.chime();
      if(which==='soak1'){S.nails.forEach(function(n){n.dirt=0;});uiAll();khalaCheer();var c=fr(640,200);sparkles(fx,c.x,c.y,14,300);advance('push');}
      else{uiAll();khalaCheer();advance('scrub');}},1000);})();}
  /* --- design panel, palette, stickers --- */
  var panel=el('div','sp-design',Nv.root);
  var DES=[{k:'solid',ar:'لون واحد'},{k:'stk',ar:'ستكرز'},{k:'sombre',ar:'سومبري'},{k:'ombre',ar:'أومبري'}];
  panel.innerHTML='<div class="ttl">اختاري التصميم 💅</div>'+DES.map(function(d){var prev=d.k==='solid'?'background:#ff5fa2':d.k==='stk'?'background:#ff5fa2':d.k==='sombre'?'background:linear-gradient(0deg,#ffd0e3,#ff5fa2)':'background:linear-gradient(0deg,#ff5fa2 30%,#8f7bff 72%)';
    return '<button data-k="'+d.k+'"><span class="pv">'+[0,1,2].map(function(){return '<i style="'+prev+'">'+(d.k==='stk'?'<em>♥</em>':'')+'</i>';}).join('')+'</span>'+d.ar+'</button>';}).join('');
  [].forEach.call(panel.querySelectorAll('button'),function(b){b.addEventListener('pointerdown',function(e){e.stopPropagation();ac();SFX.pop();S.design=b.dataset.k;S.slot=0;
    if(S.design==='ombre'&&!S.c2)S.c2='#8f7bff';advance('paint');
    var m={solid:['لون واحد! اختاري اللون 💅','One colour! Pick your colour.'],stk:['ستكرز! صبغي الأظافر وبعدين حطي الستكرز ⭐','Stickers! Paint the nails, then add stickers.'],
      sombre:['سومبري: تدرج ناعم من الفاتح للغامق 🌸','Sombré: a soft, gentle fade from light to dark.'],ombre:['أومبري: لونين يندمجون مع بعض 🌈','Ombré: two bold colours blending together.']}[S.design];say(m[0],m[1]);});});
  var pal=el('div','sp-pal sp-npal',Nv.root),slots=el('div','sp-slots',Nv.root),stkBar=el('div','sp-stkbar',Nv.root),sw=[];
  slots.innerHTML='<b data-s="0">١</b><b data-s="1">٢</b>';
  [].forEach.call(slots.children,function(b){b.addEventListener('pointerdown',function(e){e.stopPropagation();S.slot=+b.dataset.s;SFX.pick();layoutPanels();});});
  NAIL_COLORS.forEach(function(c){var b=el('div','sp-sw',pal);b.style.background=c;b.dataset.c=c;sw.push(b);b.addEventListener('pointerdown',function(e){e.stopPropagation();ac();SFX.pick();
    if(S.design==='ombre'&&S.slot===1)S.c2=c;else S.color=c;S.stkSel=null;layoutPanels();if(stage()==='paint')hint('اضغطي على الأظافر 💅','Now tap the nails to paint them.','tapn');});});
  stkBar.innerHTML=NAIL_STK.map(function(k){return '<b data-k="'+k+'"><svg viewBox="-12 -12 24 24">'+stkSvg(k,30).replace(/#fff"/g,'#fff" ')+'</svg></b>';}).join('');
  [].forEach.call(stkBar.children,function(b){b.addEventListener('pointerdown',function(e){e.stopPropagation();SFX.pick();S.stkSel=S.stkSel===b.dataset.k?null:b.dataset.k;layoutPanels();
    if(S.stkSel)hint('اضغطي على ظفر مصبوغ عشان تلزقين الستكر ⭐','Tap a painted nail to add the sticker.','stk');});});
  function layoutPanels(){var st=stage();panel.classList.toggle('on',st==='choose');
    var painting=st==='paint';pal.style.display=painting?'flex':'none';slots.style.display=painting&&S.design==='ombre'?'flex':'none';stkBar.style.display=painting&&S.design==='stk'?'flex':'none';
    var act=S.design==='ombre'&&S.slot===1?S.c2:S.color;sw.forEach(function(x){x.classList.toggle('sel',!S.stkSel&&x.dataset.c===act);});
    if(slots.children.length){slots.children[0].style.background=S.color;slots.children[1].style.background=S.c2||'#8f7bff';[].forEach.call(slots.children,function(b,i){b.classList.toggle('sel',i===S.slot);});}
    [].forEach.call(stkBar.children,function(b){b.classList.toggle('sel',b.dataset.k===S.stkSel);});drawSteps();}
  function paint(i){if(i<0||stage()!=='paint')return;var n=N(i);
    if(S.design==='stk'&&S.stkSel&&n.paint){if(n.stk===S.stkSel)return;n.stk=S.stkSel;ui(i);SFX.pop();var c0=nc(i);sparkles(fx,c0.x,c0.y,4,40);return;}
    var pt={t:S.design==='stk'?'solid':S.design,a:S.color,b:S.c2||'#8f7bff'};
    if(n.paint&&n.paint.t===pt.t&&n.paint.a===pt.a&&n.paint.b===pt.b)return;n.paint=pt;n.cured=false;ui(i);
    var pr=gs[i].querySelector('.paint');pr.classList.remove('brush');void pr.getBoundingClientRect();pr.classList.add('brush');
    var c=nc(i);SFX.pop();sparkles(fx,c.x,c.y,4,40);
    if(S.design!=='stk')handDone(function(k){return !!N(k).paint;});else if(handIdx(S.hand).every(function(k){return !!N(k).paint;})&&!handIdx(1-S.hand).every(function(k){return !!N(k).paint;}))hint('حطي ستكرز، وبعدين اليد الثانية ✋','Add stickers, then do the other hand.','stk2');
    if(cnt(function(x){return !!x.paint;})===10&&!S.allPainted){S.allPainted=true;khalaCheer();
      if(S.design==='stk')say('حلوين! حطي ستكرز وبعدين جهاز اليو في 💜','Lovely! Add some stickers, then use the UV light.');else say('واو! الحين جهاز اليو في لايت عشان تنشف 💜','Wow! Now the UV light to dry them.');
      refreshTray();layoutPanels();}}
  svg.addEventListener('pointerdown',function(e){if(stage()!=='paint'||curing)return;if(sel&&sel.id!=='npolish')return;
    var p=A.toStage(e),i=hitNail(p,40);if(i>=0){e.stopPropagation();paint(i);}});
  /* --- tools --- */
  function need(st,tid){return function(){var cs=stage();if(cs===st||(Array.isArray(st)&&st.indexOf(cs)>=0))return null;
      if(cs==='done')return ['الأظافر خلصت! 💅','Your nails are all done!'];var g=GUIDE[cs];return ['مو الحين 🙂 '+g[0],'Not yet! '+g[1]];};}
  function scrapeParticles(p,col,n){for(var k=0;k<(n||3);k++)particle(fx,p.x,p.y,{size:rnd(4,8),bg:col,css:'border-radius:50%',dx:rnd(-30,30),dy:rnd(-30,20),dur:500});}
  Nv.tools=[
    {id:'nbowl',icon:'n-bowl.webp',ar:'تنقيع',big:130,zone:inHands,ready:function(){return stage()==='soak1'||stage()==='soak2';},step:'nails',
      tipAr:'اسحبي الطاسة على اليدين',tipEn:'Drag the bowl onto the hands.',need:need(['soak1','soak2']),drop:function(){soak(stage());}},
    {id:'npush',step:'nails',icon:'n-pusher.webp',ar:'تقريض',zone:inHands,ready:function(){return stage()==='push';},tipAr:'مرري الدافعة على كل ظفر',tipEn:'Rub the pusher over each nail.',need:need('push'),
      rub:function(p){var i=hitNail(p,30);if(i<0)return;var n=N(i);if(n.cut<=0)return;n.cut=Math.max(0,n.cut-.34);ui(i);SFX.scrub();scrapeParticles(nc(i),'#f1bfa2',2);
        if(handDone(function(i){return N(i).cut<=0;})){khalaCheer();SFX.sparkle();say('شوفي شلون صارت مرتبة! 🤩','Look how neat they are!');advance('nip');}}},
    {id:'nnip',step:'nails',icon:'n-nipper.webp',ar:'قص الأجناب',zone:inHands,ready:function(){return stage()==='nip';},tipAr:'مرري القصاصة على كل ظفر',tipEn:'Touch each nail with the nipper.',need:need('nip'),
      rub:function(p){var i=hitNail(p,32);if(i<0||!N(i).hang)return;N(i).hang=0;ui(i);tone(1800,900,.05,.2,'square');var c=nc(i);scrapeParticles({x:c.x-14,y:c.y},'#f1bfa2',3);scrapeParticles({x:c.x+14,y:c.y-4},'#f1bfa2',3);
        if(handDone(function(i){return !N(i).hang;})){khalaCheer();SFX.sparkle();say('قصينا الأجناب! ✂️','All trimmed!');advance('file');}}},
    {id:'nfile',step:'nails',icon:'n-file.webp',ar:'برد',zone:inHands,ready:function(){return stage()==='file';},tipAr:'حكي البرد على أطراف الأظافر',tipEn:'Rub the file across the nail tips.',need:need('file'),
      rub:function(p,d){var i=hitNail(p,40);if(i<0)return;var n=N(i);if(n.file>=1)return;n.file=Math.min(1,n.file+Math.max(.06,d/120));ui(i);if(thr('fsnd',90))noise(.08,3500,2500,.1,'bandpass',0,3);
        var c=nc(i);for(var k=0;k<3;k++)particle(fx,c.x+rnd(-10,10),c.y-NQ[i][4]*FS*.6,{size:rnd(3,6),bg:'#fff',css:'border-radius:50%',dx:rnd(-30,30),dy:rnd(10,50),dur:700});
        if(handDone(function(i){return N(i).file>=1;})){khalaCheer();SFX.sparkle();say('أظافر ناعمة ومرتبة! 💅','Smooth, tidy nails!');advance('soak2');}}},
    {id:'nscrub',step:'nails',icon:'n-hscrub.webp',ar:'تفريك',zone:inHands,ready:function(){return stage()==='scrub';},tipAr:'افركي اليدين بالسكرب',tipEn:'Rub the scrub all over the hands.',need:need('scrub'),
      rub:function(p,d){S.scrubP=(S.scrubP||0)+d;SFX.foam();var r=rect(wrap);
        if(thr('nfoam',45)){var f=el('div','sp-foam',foamL);var s0=rnd(14,30);f.style.width=f.style.height=s0+'px';f.style.left=((p.x-r.x)/r.w*100)+'%';f.style.top=((p.y-r.y)/r.h*100)+'%';
          var gr=el('div','sp-gran',foamL);gr.style.background='#9fe3c8';gr.style.left=((p.x-r.x+rnd(-12,12))/r.w*100)+'%';gr.style.top=((p.y-r.y+rnd(-12,12))/r.h*100)+'%';}
        if(S.scrubP>2600&&stage()==='scrub'){S.handGlow=1;SFX.splash();[].forEach.call(foamL.children,function(c,k){c.style.transition='opacity .8s '+(k%20)*20+'ms';c.style.opacity=0;});
          later(function(){foamL.innerHTML='';},1400);uiAll();khalaCheer();var c=fr(640,300);sparkles(fx,c.x,c.y,22,360);say('يدينج صارت ناعمة وتلمع! ✨','Your hands are so soft and glowy!');advance('choose');}}},
    {id:'npolish',step:'nails',icon:'i-polish.webp',ar:'مناكير',zone:inHands,ready:function(){return stage()==='paint';},tipAr:'اختاري لون واضغطي على الأظافر',tipEn:'Pick a colour, then tap each nail.',need:need('paint'),
      onSel:function(){guide();},rub:function(p){if(!curing)paint(hitNail(p,34));}},
    {id:'nuv',icon:'n-uv.webp',ar:'يو في لايت',big:150,zone:inHands,ready:function(){return stage()==='paint'&&S.allPainted;},step:'nails',tipAr:'اسحبي الجهاز على يد',tipEn:'Drag the UV lamp onto a hand.',
      need:function(){var cs=stage();if(cs==='paint'){return S.allPainted?null:['صبغي كل الأظافر أول 💅','Paint all the nails first!'];}if(cs==='done')return ['الأظافر خلصت! 💅','Your nails are all done!'];var g=GUIDE[cs];return ['مو الحين 🙂 '+g[0],'Not yet! '+g[1]];},drop:function(p){uvCure(p);}}];
  /* --- UV lamp --- */
  var curing=false,cureTok=0;
  function uvCure(p){if(curing)return;var tok=++cureTok;var side=S.hand,idx=handIdx(side);
    if(idx.every(function(i){return N(i).cured;})){setHand(1-side,1);return;}
    if(!idx.every(function(i){return !!N(i).paint;})){hint('صبغي كل أظافر هاي اليد أول 💅','Paint all the nails on this hand first!','uvp');return;}
    curing=true;S.stkSel=null;layoutPanels();
    var cx=side?fr(880,200):fr(400,200),t=null;for(var k=0;k<tools.length;k++)if(tools[k].id==='nuv')t=tools[k];
    var lamp=mkGhost(t,330);lamp._btn=t.btn;lamp.classList.add('sp-lamp');placeGh(lamp,cx.x,cx.y+20);
    lamp.animate([{transform:'translateY(-60px) scale(.8)',opacity:.4},{transform:'none',opacity:1}],{duration:350,easing:'ease-out'});
    box(uvGlow,cx.x-330,cx.y-170,660,520);uvGlow.classList.add('on');
    var hum=null;try{if(ac()){hum=AC.createOscillator();var gg=AC.createGain();hum.type='triangle';hum.frequency.value=180;gg.gain.value=.03;hum.connect(gg);gg.connect(master);hum.start();}}catch(e){}
    var cd=el('div','sp-uvcd',fx,'3');cd.style.left=cx.x+'px';cd.style.top=(cx.y-150)+'px';
    say('خلي يدج تحت الضوء... 3، 2، 1 💜','Keep your hand under the light... three, two, one!');var n=3;
    (function tick(){later(function(){if(tok!==cureTok||cur!=='nails'){try{hum&&hum.stop();}catch(e){}cd.remove();return;}n--;if(n>0){cd.textContent=n;SFX.pick();tick();return;}
      try{hum&&hum.stop();}catch(e){}cd.remove();uvGlow.classList.remove('on');idx.forEach(function(i){N(i).cured=true;ui(i);var c=nc(i);sparkles(fx,c.x,c.y,5,50);});
      SFX.sparkle();homeGhost(lamp,t.btn,150);curing=false;
      if(cnt(function(x){return x.cured;})===10){S.mani='done';refreshTray();layoutPanels();done('nails');khalaCheer(2600);var c=fr(640,250);sparkles(fx,c.x,c.y,34,420);confetti(fx);
        say('أظافر صالون حقيقي! 💅✨','Real salon nails! Beautiful!');later(function(){if(cur==='nails')say('أحلى أظافر بالدنيا! 💅','The prettiest nails ever!');},2800);}
      else{say('يد وحدة نشفت! الحين اليد الثانية 💜','One hand is dry! Now the other hand.');later(function(){if(cur==='nails')setHand(1-side);},900);}},1000);})();}
  function cam(){var w=FW*FS,h=FH*FS,cx=S.hand?880:400;box(water,170,205,700,450);box(wrap,520-cx*FS,240-79*FS,w,h);wrap.style.clipPath=S.hand?'inset(0 0 0 50%)':'inset(0 50% 0 0)';
    [].forEach.call(handSw.children,function(b,i){b.classList.toggle('on',i===S.hand);});}
  function setHand(h,why){if(S.hand===h)return;S.hand=h;wrap.classList.add('slide');cam();SFX.pop();later(function(){wrap.classList.remove('slide');},600);
    if(why)say('الحين اليد الثانية ✋','Now the other hand!');}
  /* when one hand finishes a step, slide over to the other hand */
  function handDone(f){var me=handIdx(S.hand).every(f),other=handIdx(1-S.hand).every(f);if(me&&!other){later(function(){if(cur==='nails')setHand(1-S.hand,1);},500);}return me&&other;}
  var handSw=el('div','sp-handsw',Nv.root);handSw.innerHTML='<b>✋ اليد اليسار</b><b>اليد اليمين 🤚</b>';
  [].forEach.call(handSw.children,function(b,i){b.addEventListener('pointerdown',function(e){e.stopPropagation();ac();setHand(i);});});
  Nv.layout=function(){cam();box(pal,26,232,64,NAIL_COLORS.length*48);
    var kh=600,kw=kh*208/760;box(KH,1125-kw,H-kh-6,kw,kh);uiAll();layoutPanels();};
  Nv.enter=function(){layoutPanels();later(function(){if(cur==='nails')guide();},450);};
  Nv.leave=function(){water.classList.remove('on');uvGlow.classList.remove('on');soaking=false;curing=false;cureTok++;soakTok++;};
}

/* ---------- room registration ---------- */
ROOMS.spa={name:'السبا 🛁',color:'url(img/thumbs/spa.jpg) center/cover',icon:'',bg:'<svg class="bg" viewBox="0 0 1280 720"><rect width="1280" height="720" fill="#f6c9d2"/></svg>',
  tools:[],noCarousel:true,noWalk:true,noWander:true,
  init:function(r){R0=r;BUST=makeBust();build(r);},
  onReset:function(){reset();}};
ORDER.push('spa');
function deco(){var cs=document.querySelectorAll('#inner .card[data-room="spa"]');for(var i=0;i<cs.length;i++){var c=cs[i];if(c._sp)continue;c._sp=1;c.classList.add('v2card');var b=c.querySelector('.cbg');if(b)b.style.background='url(img/thumbs/spa.jpg) center/cover';}}
var m=document.getElementById('menu');if(m){deco();new MutationObserver(deco).observe(m,{childList:true,subtree:true});}
/* deep link: index.html#room=spa (shop.js's router runs before this room is registered) */
addEventListener('load',function(){if(/^#room=spa\b/.test(location.hash)){setTimeout(function(){try{var r=A.getR();if(!r||r.id!=='spa')A.openRoom('spa');}catch(e){}},120);}});
window.GHALIA_SPA={go:function(v){go(v);},S:function(){return S;},V:function(){return V;},BUST:function(){return BUST;},cur:function(){return cur;}};
})();
