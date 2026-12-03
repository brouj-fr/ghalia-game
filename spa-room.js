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
  nails:[],color:'#ff6fae',finale:false,introDone:false};for(var i=0;i<10;i++)S.nails.push({clean:false,paint:null});}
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
function setTools(list){tools=list||[];sel=null;var tb=document.getElementById('toolbar');tb.innerHTML='';
  stageEl().classList.toggle('notools',!tools.length);tb.classList.toggle('many',tools.length>6);
  tools.forEach(function(t){var b=el('div','tool',tb);b.dataset.id=t.id;b.innerHTML=(t.icon?'<img src="'+IMG+t.icon+'" alt="" draggable="false">':'<i class="sp-em">'+t.emoji+'</i>')+'<span>'+t.ar+'</span>';t.btn=b;
    A.drag(b,{start:function(p){ac();SFX.pick();if(t.tap)return {tapTool:true};var g=A.mkGhost(t.icon?'<img src="'+IMG+t.icon+'" alt="" style="width:100%;height:100%;object-fit:contain">':'',96,96);A.placeG(g,p);return {g:g,lp:null};},
      move:function(c,p){if(c.tapTool)return;A.placeG(c.g,p);var q=A.hp(p);if(applyMove(t,q,c.lp))c.lp=q;else c.lp=null;},
      end:function(c,p,tap){if(c.tapTool){if(tap)t.tap();return;}var q=A.hp(p);
        if(tap){c.g.remove();sel=t;tools.forEach(function(x){if(x.btn)x.btn.classList.toggle('sel',x===sel);});A.wiggle(b);say(t.tipAr||'اسحبي على غالية 👆',t.tipEn||'Now rub it on Ghalia.');return;}
        if(t.drop&&applyDrop(t,q))A.shrink(c.g);else A.flyBack(c.g,b);}});});
  refreshTray();}
function refreshTray(){var next=null;tools.forEach(function(t){if(!t.btn)return;var d=t.station?stationDone(t.station):(t.step&&isDone(t.step));t.btn.classList.toggle('sp-done',!!d);t.btn.classList.remove('hint');
    if(!next&&(t.step||t.station)&&!d&&(!t.ready||t.ready()))next=t;});if(next&&next.btn)next.btn.classList.add('hint');}
function applyMove(t,p,lp){if(!t.zone||!t.zone(p))return false;var d=lp?Math.hypot(p.x-lp.x,p.y-lp.y):0;
  if(t.rub){var blk=t.need&&t.need();if(blk){hint(blk[0],blk[1],t.id);return true;}t.rub(p,Math.min(d,60));}return true;}
function applyDrop(t,p){if(!t.zone||!t.zone(p))return false;var blk=t.need&&t.need();if(blk){hint(blk[0],blk[1],t.id);return true;}t.drop(p);return true;}

/* ---------- views inside the room ---------- */
function go(name){if(cur&&V[cur].leave)V[cur].leave();if(cur)V[cur].root.classList.remove('on');cur=name;sel=null;V[name].root.classList.add('on');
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
    var b=el('div','sp-banner',Rv.root,'غالية صارت تلمع ✨<button>من جديد 🔄</button>');later(function(){b.classList.add('on');},300);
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
function buildVanity(){
  var Vv={root:el('div','sp-view',root)};V.vanity=Vv;
  var bg=img('img/bg-makeup.jpg','sp-bg',Vv.root);cover(bg,1024,576,.5,.6);var KH=khalaEl(Vv.root);
  var G=el('div','sp-chr idle',Vv.root),gi=el('div','in',G);
  var L={wet:img(IMG+'van-wet.webp','',gi),mask:img(IMG+'van-mask.webp','',gi),sty:img(IMG+'van-styled.webp','',gi)};
  var gl=el('div','sp-glow',gi),gr=el('div','sp-glow',gi),shine=el('div','sp-shine',gi);shine.style.setProperty('--m','url('+IMG+'van-styled.webp)');
  var fx=el('div','sp-fx',Vv.root);Vv.G=G;
  Vv.layout=function(){var h=610,w=h*485/720;box(G,CX-w/2,H-h,w,h);[gl,gr].forEach(function(g,i){var s=w*.2;box(g,(i?.64:.36)*w-s/2,.385*h-s/2,s,s);});
    var kh=600,kw=kh*208/760;box(KH,1125-kw,H-kh-6,kw,kh);show();};
  function show(){var m=S.maskP;L.mask.style.opacity=m;L.sty.style.opacity=m>0?0:Math.min(1,S.dry);gl.style.opacity=gr.style.opacity=m>0?0:S.cream*.9;}
  Vv.enter=function(){later(function(){if(cur==='vanity')nextHint();},450);};
  function nextHint(){if(!isDone('mask'))say(S.maskOn?'امسحي الماسك بالليفة 🧽':'حطي الماسك على وجهها 🥣',S.maskOn?'Now wipe off the mask with the sponge.':'Let’s put on a face mask.');
    else if(!isDone('cream'))say('حطي كريم الوجه ✨','Now smooth on some face cream.');
    else if(!isDone('hair'))say(S.dry<1?'نشفي شعرها بالسشوار 💨':'سرحي شعرها بالفرشاة',S.dry<1?'Dry her hair with the hair dryer.':'Now brush her hair.');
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
    {id:'dryer',icon:'i-dryer.webp',ar:'سشوار',zone:hair,ready:function(){return isDone('cream');},tipAr:'حركي السشوار على شعرها',tipEn:'Move the dryer over her hair.',
      need:function(){return S.maskOn?['امسحي الماسك أول 🧽','Wipe off the mask first!']:(S.dry>=1?['شعرها نشف! سرحيه بالفرشاة','Her hair is dry! Now use the brush.']:null);},
      rub:function(p,d){S.dry=Math.min(1,S.dry+d/1100);SFX.blow();show();if(thr('air',120))for(var i=0;i<3;i++)particle(fx,p.x,p.y,{html:'〰',css:'color:rgba(255,255,255,.95);font-size:30px;width:auto;height:auto',dx:rnd(-60,60),dy:rnd(-70,-20),dur:600});
        if(S.dry>=1&&thr('dryok',5000)){SFX.sparkle();anim(gi,'hop');say('الحين سرحي شعرها بالفرشاة','Now brush her hair.');refreshTray();}}},
    {id:'brush',step:'hair',icon:'i-brush.webp',ar:'فرشاة',zone:hair,ready:function(){return S.dry>=1;},tipAr:'سرحي شعرها',tipEn:'Brush her hair.',need:function(){return S.dry>=1?null:['نشفي الشعر بالسشوار أول 💨','Dry her hair with the dryer first!'];},
      rub:function(p,d){S.brush+=d;if(thr('br',600)){shine.classList.remove('go');void shine.offsetWidth;shine.classList.add('go');}SFX.scrub();
        if(S.brush>700&&done('hair')){khalaCheer();var c=at(.75,.2);sparkles(fx,c.x,c.y,18,160);anim(gi,'jump');say('تسريحة تجنن! 💗','What a beautiful hairstyle!');later(function(){if(cur==='vanity')nextHint();},2800);}}},
    {id:'perfume',step:'perfume',icon:'i-perfume.webp',ar:'عطر',zone:inG,ready:function(){return isDone('hair');},tipAr:'اسحبي العطر على غالية',tipEn:'Drag the perfume onto Ghalia.',drop:function(p){SFX.spray();
        for(var i=0;i<26;i++)particle(fx,p.x,p.y,{size:rnd(20,44),bg:'radial-gradient(circle,rgba(255,200,230,.85),rgba(255,200,230,0) 70%)',css:'border-radius:50%',dx:rnd(-160,160),dy:rnd(-160,40),s0:.3,s1:1.6,dur:rnd(900,1500)});
        for(var j=0;j<10;j++)particle(fx,p.x,p.y,{html:['🌸','💗','✨','🌷'][j%4],css:'font-size:30px;width:auto;height:auto',dx:rnd(-140,140),dy:-rnd(80,220),dur:rnd(1200,1800),delay:j*60});
        anim(gi,'jump');var c=at(.5,.1);emo(fx,c.x-110,c.y,'😍');
        if(done('perfume')){khalaCheer();say('ريحتج حلوة وايد! 🌸','Mmm, you smell lovely!');later(function(){if(cur==='vanity'&&stationDone('vanity'))say('أحس إني أميرة! 👑','I feel like a princess!');},2800);}
        else say('ممم ريحة حلوة 🌸','Mmm, so nice!');}}];
}

/* ===== NAILS VIEW ===== */
function buildNails(){
  var Nv={root:el('div','sp-view',root)};V.nails=Nv;
  var bg=img('img/bg-nails.jpg','sp-bg',Nv.root);cover(bg,1024,576,.5,.75);var KH=khalaEl(Nv.root);
  var wrap=el('div','sp-hands',Nv.root),pal=el('div','sp-pal',Nv.root),fx=el('div','sp-fx',Nv.root);
  var SK='#e9a878',SKD='#c9825a',OL='#6b3f2a';
  function hand(cx,mir){var f=[[-57,112,30],[-19,128,32],[19,120,31],[55,96,28]];var s='<g transform="translate('+cx+',0) scale('+mir+',1)">';
    s+='<path d="M-82 175 Q-86 300 -60 330 L60 330 Q86 300 82 175 Z" fill="'+SK+'" stroke="'+OL+'" stroke-width="4"/>';
    s+='<g transform="rotate(-38 -78 215)"><rect x="-96" y="140" width="34" height="96" rx="17" fill="'+SK+'" stroke="'+OL+'" stroke-width="4"/></g>';
    f.forEach(function(q){s+='<rect x="'+(q[0]-q[2]/2)+'" y="'+(185-q[1])+'" width="'+q[2]+'" height="'+(q[1]+30)+'" rx="'+(q[2]/2)+'" fill="'+SK+'" stroke="'+OL+'" stroke-width="4"/>';
      s+='<path d="M'+(q[0]-q[2]/2+5)+' '+(205-q[1]*.35)+' q'+(q[2]/2-5)+' 6 '+(q[2]-10)+' 0" stroke="'+SKD+'" stroke-width="3" fill="none"/>';});
    s+='<path d="M-82 175 Q0 160 82 175 L82 200 Q0 186 -82 200Z" fill="'+SK+'"/><path d="M-60 320 Q0 300 60 320" stroke="'+SKD+'" stroke-width="3" fill="none" opacity=".6"/></g>';
    var nails=f.map(function(q){return [cx+mir*q[0],185-q[1]+20,q[2]*.38,q[2]*.5,0];});
    var a=-38*Math.PI/180,ox=-78,oy=215,x0=-79-ox,y0=152-oy,rx=x0*Math.cos(a)-y0*Math.sin(a)+ox,ry=x0*Math.sin(a)+y0*Math.cos(a)+oy;nails.push([cx+mir*rx,ry+6,11,14,-38*mir]);
    return {svg:s,nails:nails};}
  var hL=hand(170,-1),hR=hand(430,1),NQ=hL.nails.concat(hR.nails);
  wrap.innerHTML='<svg viewBox="0 0 600 340" width="100%" height="100%" style="overflow:visible">'+hL.svg+hR.svg+'<g class="nl"></g></svg>';
  var NL=wrap.querySelector('.nl'),gs=[];
  NQ.forEach(function(q,i){var g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('transform','translate('+q[0]+' '+q[1]+') rotate('+q[4]+')');
    g.innerHTML='<ellipse class="nb" rx="'+q[2]+'" ry="'+q[3]+'" fill="#f4dcc8" stroke="'+OL+'" stroke-width="2.5"/>'+
      '<path class="chip" d="M'+(-q[2]*.8)+' '+(q[3]*.1)+' l'+(q[2]*.5)+' -'+(q[3]*.5)+' l'+(q[2]*.4)+' '+(q[3]*.3)+' l'+(q[2]*.5)+' -'+(q[3]*.4)+' l'+(q[2]*.3)+' '+(q[3]*.9)+' Q0 '+(q[3]*.9)+' '+(-q[2]*.8)+' '+(q[3]*.1)+'Z" fill="#d84a5a" opacity="'+(i%3===1?0:.85)+'"/>'+
      '<path class="dirt" d="M'+(-q[2]*.85)+' '+(-q[3]*.55)+' Q0 '+(-q[3]*1.2)+' '+(q[2]*.85)+' '+(-q[3]*.55)+' Q0 '+(-q[3]*.25)+' '+(-q[2]*.85)+' '+(-q[3]*.55)+'Z" fill="#7a5134"/>'+
      '<ellipse class="hl" cx="'+(-q[2]*.35)+'" cy="'+(-q[3]*.2)+'" rx="'+(q[2]*.18)+'" ry="'+(q[3]*.35)+'" fill="#fff" opacity="0"/>';NL.appendChild(g);gs.push(g);});
  function paintUi(i){var st=S.nails[i],g=gs[i];g.querySelector('.dirt').setAttribute('opacity',st.clean?0:1);if(st.clean)g.querySelector('.chip').setAttribute('opacity',0);
    g.querySelector('.nb').setAttribute('fill',st.paint||(st.clean?'#ffe9e0':'#f4dcc8'));g.querySelector('.hl').setAttribute('opacity',st.paint?.75:(st.clean?.6:0));}
  for(var i=0;i<10;i++)paintUi(i);
  var COLORS=['#ff6fae','#ff8a65','#b48cff','#5ccfe6','#7be3a3','#ffd34f'],sw=[];
  COLORS.forEach(function(c,i){var b=el('div','sp-sw',pal);b.style.background=c;b.dataset.c=c;sw.push(b);b.addEventListener('pointerdown',function(e){e.stopPropagation();ac();S.color=c;SFX.pick();
    sw.forEach(function(x){x.classList.toggle('sel',x.dataset.c===S.color);});tools.forEach(function(t){if(t.id==='polish')sel=t;});
    tools.forEach(function(x){if(x.btn)x.btn.classList.toggle('sel',x===sel);});if(cnt('clean')<10)hint('نظفي الأظافر أول 🧽','Clean the nails first!','pal');else say('اضغطي على الأظافر وصبغيها 💅','Now tap each nail to paint it.');});});
  function syncSw(){sw.forEach(function(x){x.classList.toggle('sel',x.dataset.c===S.color);});}
  Nv.layout=function(){var w=700,h=w*340/600;box(wrap,CX-w/2+40,H-h-30,w,h);box(pal,30,236,80,6*70);
    var kh=560,kw=kh*208/760;box(KH,1125-kw,H-kh-40,kw,kh);syncSw();};
  function nc(i){var r=rect(wrap),q=NQ[i];return {x:r.x+q[0]*r.w/600,y:r.y+q[1]*r.h/340};}
  Nv.nc=nc;Nv.wrap=wrap;
  function hitNail(p,rad){var best=-1,bd=rad||40;for(var i=0;i<10;i++){var c=nc(i),d=Math.hypot(c.x-p.x,c.y-p.y);if(d<bd){bd=d;best=i;}}return best;}
  function inHands(p){var r=rect(wrap);return p.x>r.x-20&&p.x<r.x+r.w+20&&p.y>r.y-30&&p.y<r.y+r.h;}
  function cnt(k){return S.nails.filter(function(n){return k==='clean'?n.clean:!!n.paint;}).length;}
  function paint(i){if(i<0||!S.nails[i].clean||S.nails[i].paint===S.color)return;S.nails[i].paint=S.color;paintUi(i);var c=nc(i);SFX.pop();sparkles(fx,c.x,c.y,5,50);
    if(cnt('paint')===10&&done('nails')){khalaCheer();SFX.sparkle();var r=rect(wrap);sparkles(fx,r.x+r.w/2,r.y+r.h*.3,30,r.w*.5);
      say('أظافر تهبل! 💅✨','Gorgeous nails!');later(function(){if(cur==='nails')say('أحلى أظافر بالدنيا! 💅','The prettiest nails ever!');},2600);}}
  Nv.tools=[{id:'nsponge',icon:'i-sponge.webp',ar:'تنظيف',zone:inHands,tipAr:'امسحي كل ظفر بالليفة',tipEn:'Wipe each nail clean.',rub:function(p){var i=hitNail(p,40);if(i>=0&&!S.nails[i].clean){S.nails[i].clean=true;paintUi(i);
        var c=nc(i);bubblesUp(fx,c.x,c.y,20,3);SFX.foam();if(cnt('clean')===10){khalaCheer();say('نظيفة! الحين اختاري لون وصبغي كل ظفر 💅','All clean! Now pick a colour and paint each nail.');refreshTray();}}}},
    {id:'polish',step:'nails',icon:'i-polish.webp',ar:'مناكير',zone:inHands,ready:function(){return cnt('clean')===10;},tipAr:'اختاري لون واضغطي على الأظافر',tipEn:'Pick a colour, then tap each nail.',
      need:function(){return cnt('clean')===10?null:['نظفي الأظافر أول 🧽','Clean the nails first!'];},rub:function(p){paint(hitNail(p,40));},drop:function(p){paint(hitNail(p,60));}}];
  Nv.enter=function(){later(function(){if(cur!=='nails')return;if(cnt('clean')<10)say('أظافرج مو مرتبة! نظفيها أول بالليفة 🧽','Your nails are messy! First clean them with the sponge.');else if(!isDone('nails'))say('اختاري لون وصبغي كل ظفر 💅','Pick a colour and paint each nail.');},450);};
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
