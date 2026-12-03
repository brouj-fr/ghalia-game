/* «عالم الحوريات» — in-game underwater mermaid world for Ghalia and Khala (registers GAME.ROOMS.mermaid inside the main game).
   Scenes: lagoon (magic shell door) -> transform (become mermaids) -> swim (collect stars & pearls, friendly shark tag, hide in coral, dash)
   -> kingdom (coral palace hub with mermaids to play with). Canvas 2D on the 1280x720 game stage, art in img/mermaid/.
   Speech is ENGLISH ONLY (shared VOICE_EN via GAME.api.say); Arabic appears only as on-screen text. A magic shell door also appears in the bathroom. */
(function(){
'use strict';
if(!window.GAME||!GAME.api)return;
var A=GAME.api,ROOMS=GAME.ROOMS,ORDER=GAME.ORDER;
(function(){var l=document.createElement('link');l.rel='stylesheet';l.href='mermaid.css';document.head.appendChild(l);})();
var cv=null,ctx=null,root=null,myR=null,running=false;
var $=function(id){return root?root.querySelector('[data-mm="'+id+'"]'):null;};
var GOAL=8;
/* ---------------- assets ---------------- */
var NAMES=['bg-lagoon.jpg','bg-shallows.jpg','bg-reef.jpg','bg-kingdom.jpg','g_land','k_land','g_swim','g_swim2','g_cheer','g_hide','k_swim','k_laugh','k_wave',
 's_swim','s_boo','s_dizzy','s_sleepy','n1','n2','n3','n_queen','n5','star','pearl','shell','conch','coral','badge'];
var IM={},loaded=0;
function loadAll(done){NAMES.forEach(function(n){var i=new Image(),k=n.replace(/\.(jpg|webp)$/,'');i.onload=i.onerror=function(){if(++loaded===NAMES.length)done();};
  i.src='img/mermaid/'+(n.indexOf('.')>0?n:n+'.webp');IM[k]=i;});}
/* ---------------- view (fixed game stage) ---------------- */
var VW=1280,VH=720,U=720,S=1,DPR=1;
function sizeCanvas(){var k=Math.max(1,Math.min(2,(window.devicePixelRatio||1)*(A.getScale()||1)));DPR=k;cv.width=Math.round(VW*k);cv.height=Math.round(VH*k);}
function cover(img,cu,cv2){var iw=img.naturalWidth||1280,ih=img.naturalHeight||720,sc=Math.max(VW/iw,VH/ih),dw=iw*sc,dh=ih*sc;
  var x=VW/2-cu*dw,y=VH/2-cv2*dh;x=Math.min(0,Math.max(VW-dw,x));y=Math.min(0,Math.max(VH-dh,y));return{x:x,y:y,w:dw,h:dh,sc:sc};}
function drawCover(img,cu,cv2){var c=cover(img,cu==null?.5:cu,cv2==null?.5:cv2);ctx.drawImage(img,c.x,c.y,c.w,c.h);return c;}
/* draw a sprite centred at (x,y), height h */
function spr(img,x,y,h,o){o=o||{};if(!img||!img.naturalWidth)return;var w=h*img.naturalWidth/img.naturalHeight;ctx.save();ctx.translate(x,y);
  if(o.rot)ctx.rotate(o.rot);ctx.scale((o.flip?-1:1)*(o.sx||1),(o.sy||1));if(o.a!=null)ctx.globalAlpha=o.a;if(o.glow){ctx.shadowColor=o.glow;ctx.shadowBlur=o.gb||24;}
  ctx.drawImage(img,-w/2,-h/2,w,h);ctx.restore();}
/* ---------------- audio (Web Audio, offline) ---------------- */
var AC=null,master=null,sndOn=true;
function au(){if(AC){if(AC.state==='suspended')AC.resume();return AC;}var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C();master=AC.createGain();master.gain.value=sndOn?.8:0;master.connect(AC.destination);return AC;}
function tone(type,f0,f1,dur,vol,delay){if(!au())return;var t=AC.currentTime+(delay||0),o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.05);}
function noise(dur,f0,f1,vol,delay){if(!au())return;var t=AC.currentTime+(delay||0),n=AC.sampleRate*dur|0,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=Math.random()*2-1;
  var s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);g.connect(master);s.start(t);}
var SFX={
 bubble:function(){tone('sine',380+Math.random()*300,1200,.12,.18);},
 star:function(){[988,1319,1568,1976].forEach(function(f,i){tone('triangle',f,0,.25,.16,i*.06);});},
 pearl:function(){tone('sine',1568,0,.6,.18);tone('sine',2349,0,.5,.08,.05);},
 magic:function(){for(var i=0;i<10;i++)tone('triangle',523*Math.pow(1.12246,i),0,.35,.1,i*.08);noise(1.2,800,6000,.05);},
 whoosh:function(){noise(.5,300,2600,.25);},
 splash:function(){noise(.7,2000,300,.35);for(var i=0;i<5;i++)SFX.bubble();},
 boing:function(){tone('sine',180,520,.25,.25);tone('sine',260,90,.3,.18,.18);},
 giggle:function(){for(var i=0;i<4;i++)tone('sine',900+i*60,1200+i*40,.08,.1,i*.11);},
 tap:function(){tone('triangle',660,990,.12,.14);}
};
function norm(t){return String(t).replace(/[^\u0621-\u064A\u0660-\u0669A-Za-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();}
/* ar: on-screen Arabic (shared Khala bubble), en: what is spoken (English only, registered in the shared VOICE_EN dictionary) */
function say(ar,en){if(window.VOICE_EN&&VOICE_EN.dict&&en)VOICE_EN.dict[norm(ar)]=en;A.say(ar);MM.lastSay={ar:ar,en:en};}
function later(fn,ms){var r=myR;return A.later(function(){if(r===myR&&running)fn();},ms);}
function hint(t){var h=$('hint');if(h)h.textContent=t||'';}
function act(label,fn){var b=$('act');if(!b)return;if(!label){b.classList.remove('on');b.onclick=null;return;}b.innerHTML=label;b.classList.add('on');
  b.onpointerdown=function(e){e.stopPropagation();};b.onclick=function(e){e.stopPropagation();SFX.tap();b.classList.remove('on');fn();};}
function flash(ms,col){var f=$('flash');if(!f)return;f.style.background=col||'#fff';f.animate([{opacity:0},{opacity:1,offset:.35},{opacity:0}],{duration:ms||700,easing:'ease-out'});}
/* ---------------- particles ---------------- */
var P=[];
function bubbles(x,y,n,spread){for(var i=0;i<n;i++)P.push({k:'b',x:x+(Math.random()-.5)*(spread||30),y:y+(Math.random()-.5)*(spread||30),vx:(Math.random()-.5)*40,vy:-40-Math.random()*90,r:3+Math.random()*7,l:1+Math.random()*1.2,t:0});}
function sparkle(x,y,n,cols){cols=cols||['#fff6b0','#ffd34d','#9ff5ff','#ffc0f0'];for(var i=0;i<n;i++){var a=Math.random()*6.283,s=60+Math.random()*220;
  P.push({k:'s',x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,r:3+Math.random()*5,l:.6+Math.random()*.7,t:0,c:cols[i%cols.length]});}}
function popText(x,y,txt,col){P.push({k:'t',x:x,y:y,vx:0,vy:-70,l:1.1,t:0,txt:txt,c:col||'#fff'});}
function star5(x,y,r){ctx.beginPath();for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;ctx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}ctx.closePath();ctx.fill();}
function stepP(dt){for(var i=P.length-1;i>=0;i--){var p=P[i];p.t+=dt;if(p.t>p.l){P.splice(i,1);continue;}p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.k==='s'){p.vx*=.92;p.vy*=.92;}if(p.k==='b')p.x+=Math.sin(p.t*6+p.r)*.6;}}
function drawP(){for(var i=0;i<P.length;i++){var p=P[i],k=1-p.t/p.l;ctx.globalAlpha=Math.max(0,Math.min(1,k*1.4));
  if(p.k==='b'){ctx.strokeStyle='rgba(235,252,255,.9)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);ctx.stroke();ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.arc(p.x-p.r*.35,p.y-p.r*.35,p.r*.25,0,6.283);ctx.fill();}
  else if(p.k==='s'){ctx.fillStyle=p.c;star5(p.x,p.y,p.r*(.6+k*.6));}
  else{ctx.font='900 34px Tajawal,system-ui';ctx.textAlign='center';ctx.lineWidth=6;ctx.strokeStyle='rgba(20,60,120,.7)';ctx.strokeText(p.txt,p.x,p.y);ctx.fillStyle=p.c;ctx.fillText(p.txt,p.x,p.y);}}
  ctx.globalAlpha=1;}
var ambB=0;function ambientBubbles(dt){ambB-=dt;if(ambB<0){ambB=.25;P.push({k:'b',x:Math.random()*VW,y:VH+10,vx:0,vy:-50-Math.random()*60,r:2+Math.random()*6,l:VH/60,t:0});}}
function rays(t){ctx.save();ctx.globalCompositeOperation='lighter';for(var i=0;i<5;i++){var x=VW*(.15+i*.19)+Math.sin(t*.4+i)*40;var g=ctx.createLinearGradient(0,0,0,VH*.8);g.addColorStop(0,'rgba(255,250,210,.13)');g.addColorStop(1,'rgba(255,250,210,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x-30,0);ctx.lineTo(x+40,0);ctx.lineTo(x+160+Math.sin(t+i)*30,VH*.8);ctx.lineTo(x-20,VH*.8);ctx.fill();}ctx.restore();}
/* ---------------- state ---------------- */
var scene='loading',T=0,st={};
var MM=window.MM={get scene(){return scene;},go:function(s){go(s);},stats:{stars:0,pearls:0,tags:0,hides:0},lastSay:null,dbg:function(){return st;},view:function(){return{w:VW,h:VH,s:S};}};
var ptr={x:null,y:null,down:false};MM.ptr=ptr;
function toView(e){return A.toStage(e);}
var keys={};
function bind(){cv.addEventListener('pointerdown',function(e){e.preventDefault();au();var p=toView(e);ptr.down=true;ptr.x=p.x;ptr.y=p.y;onTap(p.x,p.y);});
  cv.addEventListener('pointermove',function(e){var p=toView(e);if(ptr.down||e.pointerType==='mouse'){ptr.x=p.x;ptr.y=p.y;}});
  $('dash').addEventListener('pointerdown',function(e){e.stopPropagation();e.preventDefault();au();dash();});}
addEventListener('pointerup',function(){ptr.down=false;});
addEventListener('keydown',function(e){if(!running)return;keys[e.key]=1;if(e.key===' '&&scene==='swim'){e.preventDefault();dash();}});addEventListener('keyup',function(e){keys[e.key]=0;});
function updCounts(pop){var a=$('cStar'),b=$('cPearl');if(!a)return;a.textContent='⭐ '+MM.stats.stars+'/'+GOAL;b.textContent='🫧 '+MM.stats.pearls+'/'+GOAL;
  if(pop){var el=pop==='star'?a:b;el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');}}
function go(s){scene=s;T=0;st={};if(root)root.dataset.scene=s;act(null);hint('');P.length=0;
  if(s==='lagoon')initLagoon();else if(s==='transform')initTransform();else if(s==='swim')initSwim();else if(s==='kingdom')initKingdom();}
function wipe(next){flash(900,'#bff4ff');SFX.splash();later(next,320);}
/* ================= 1. LAGOON ================= */
var shellUV={u:.665,v:.43};
function initLagoon(){st.hop=-1;hint('اضغطي على الصدفة السحرية ✨');
  later(function(){if(scene==='lagoon')say('يلا يا غالية! ندخل الصدفة السحرية؟ 🐚','Ready, Ghalia? Let\u2019s jump into the magic shell!','k',3200);},600);
  act('ندخل الصدفة 🐚✨',startHop);}
function shellPos(){var c=cover(IM['bg-lagoon'],VW>=VH?.5:.64,.5);return{x:c.x+shellUV.u*c.w,y:c.y+shellUV.v*c.h,r:.13*c.w};}
function startHop(){if(st.hop>=0)return;act(null);hint('');st.hop=0;SFX.boing();say('ويييي! 💦','Wheee!','g',1400);}
function lagoon(dt){var c=drawCover(IM['bg-lagoon'],VW>=VH?.5:.64,.5),sp=shellPos();
  /* shell glow pulse */
  ctx.save();ctx.globalCompositeOperation='lighter';var gr=ctx.createRadialGradient(sp.x,sp.y,0,sp.x,sp.y,sp.r*1.4);var a=.25+.15*Math.sin(T*3);
  gr.addColorStop(0,'rgba(255,220,255,'+a+')');gr.addColorStop(1,'rgba(255,200,255,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(sp.x,sp.y,sp.r*1.4,0,6.283);ctx.fill();ctx.restore();
  if(Math.random()<.25)sparkle(sp.x+(Math.random()-.5)*sp.r,sp.y+(Math.random()-.5)*sp.r,1);
  var gh=VH*(VW>=VH?.52:.36),kh=VH*(VW>=VH?.7:.48),gx=VW*(VW>=VH?.2:.28),kx=VW*(VW>=VH?.08:.1),gy=VH-gh*.42,ky=VH-kh*.4;
  if(st.hop<0){var b=Math.sin(T*2.2);
    spr(IM.k_land,kx,ky+Math.sin(T*1.6)*4,kh,{rot:Math.sin(T*1.3)*.02});
    spr(IM.g_land,gx,gy-Math.abs(b)*10,gh,{sy:1+Math.max(0,-b)*.03,rot:Math.sin(T*2.2)*.04});}
  else{st.hop+=dt;var k=Math.min(1,st.hop/1.1),e=k*k*(3-2*k);
    var hx=function(x0,dl){var kk=Math.max(0,Math.min(1,(st.hop-dl)/1.1));var ee=kk*kk*(3-2*kk);return{x:x0+(sp.x-x0)*ee,s:1-ee*.85,j:Math.sin(kk*Math.PI)*VH*.35,r:kk*kk*1.1,k:kk};};
    var K=hx(kx,.18),G=hx(gx,0);
    spr(IM.k_land,K.x,ky-K.j+(sp.y-ky)*K.k*K.k,kh*K.s,{rot:K.r,a:1-Math.max(0,K.k-.85)*6});
    spr(IM.g_land,G.x,gy-G.j+(sp.y-gy)*G.k*G.k,gh*G.s,{rot:-G.r,a:1-Math.max(0,G.k-.85)*6});
    if(Math.random()<.6)sparkle(G.x,gy-G.j,2);
    if(st.hop>1.35&&!st.done){st.done=1;SFX.magic();wipe(function(){go('transform');});}}
}
/* ================= 2. TRANSFORM ================= */
function initTransform(){hint('');later(function(){if(scene==='transform')say('امسكي يدي يا غالية! 💗','Hold my hand, Ghalia!','k',2200);},300);}
function transform(dt){drawCover(IM['bg-shallows']);rays(T);ambientBubbles(dt);
  var cx=VW/2,cy=VH*.5,gx=cx+VW*.09,kx=cx-VW*.1;if(VW<VH){gx=cx+VW*.18;kx=cx-VW*.2;}
  var gh,kh,t=T;
  if(t<2.6){/* sinking in, clothes shimmering */
    var d=Math.min(1,t/1.2),e=1-Math.pow(1-d,3),yo=(1-e)*-VH*.6;gh=U*.42;kh=U*.58;
    var sh=t>1.1?(Math.sin(t*30)*.5+.5)*.6:0;
    ctx.save();if(sh)ctx.filter='brightness('+(1+sh)+') saturate('+(1+sh)+')';
    spr(IM.k_land,kx,cy+yo+Math.sin(t*2)*6,kh,{rot:Math.sin(t*1.7)*.05});
    spr(IM.g_land,gx,cy+VH*.05+yo+Math.sin(t*2.3)*6,gh,{rot:Math.sin(t*2.1)*-.06});ctx.restore();
    if(t>1.1){for(var i=0;i<3;i++){var a=t*5+i*2.1;P.push({k:'s',x:cx+Math.cos(a)*VW*.17*(1.1-(t-1.1)/1.5*.6),y:cy+Math.sin(a)*VH*.28,vx:0,vy:-20,r:4,l:.6,t:0,c:i%2?'#ffe27a':'#7ff3ff'});}if(!st.m){st.m=1;SFX.magic();}}
    if(t>1.1)bubbles(gx,cy+VH*.2,1,80);
  }else{if(!st.f){st.f=1;flash(800);sparkle(gx,cy,40);sparkle(kx,cy,40);SFX.star();
      later(function(){if(scene==='transform'){say('واو! صرنا حوريات! 🧜‍♀️','Wow! We\u2019re mermaids!','g',2400);SFX.giggle();}},250);
      later(function(){if(scene==='transform')say('شوفي ذيلج يلمع! ✨','Look at your sparkly tail!','k',2400);},2900);
      later(function(){if(scene==='transform'){act('يلا نسبح ونجمع النجوم واللولو ⭐🫧',function(){go('swim');});}},4200);}
    var u=t-2.6,pop=u<.5?1+Math.sin(u/.5*Math.PI)*.18:1;
    gh=U*.44*pop;kh=U*.66*pop;
    spr(IM.k_wave,kx,cy+Math.sin(t*2)*10,kh,{rot:Math.sin(t*1.6)*.05});
    spr(IM.g_cheer,gx,cy+VH*.04+Math.sin(t*2.6+1)*12,gh,{rot:Math.sin(t*2.2)*.06,sy:1+Math.sin(t*5.2)*.02});
    if(Math.random()<.3)sparkle(gx+(Math.random()-.5)*120,cy+VH*.15,1);if(Math.random()<.2)bubbles(kx,cy+VH*.25,1,40);}
}
/* ================= 3. SWIM ================= */
function initSwim(){MM.stats.stars=0;MM.stats.pearls=0;updCounts();
  st={cam:0,items:[],corals:[],nextItem:500,nextCoral:700,flip:0,
    g:{x:VW*.35,y:VH*.45,vx:0,vy:0,pose:'swim',pt:0,pop:0,hide:false},
    k:{x:VW*.18,y:VH*.38,vx:0,vy:0,laugh:0},
    s:{mode:'away',x:-300,y:VH*.5,t:7,face:1,anim:0},
    dashT:0,dashCD:0,goal:false};
  ptr.x=null;
  hint(matchMedia('(pointer:coarse)').matches?'اسحبي غالية · اختبي ورا المرجان من القرش 🪸':'حركي غالية بإصبعج أو الماوس · اختبي ورا المرجان · 💨 = انطلقي');
  later(function(){if(scene==='swim')say('يلا نجمع النجوم واللولو! ⭐🫧','Let\u2019s collect stars and pearls!','k',2600);},400);}
function dash(){if(scene!=='swim'||st.dashCD>0)return;st.dashT=.9;st.dashCD=2.2;SFX.whoosh();bubbles(st.g.x-60,st.g.y,14,40);if($('dash'))$('dash').classList.add('cool');
  if(Math.random()<.5)say('ويييي! 💨','Zoom!','g',900);}
function spawn(){var minY=VH*.17,maxY=VH*.74;
  while(st.nextItem<st.cam+VW+200){var kind=(st.items.length+MM.stats.stars+MM.stats.pearls)%2?'pearl':'star';
    st.items.push({k:kind,x:st.nextItem,y:minY+Math.random()*(maxY-minY),ph:Math.random()*6});st.nextItem+=200+Math.random()*180;}
  while(st.nextCoral<st.cam+VW+300){st.corals.push({x:st.nextCoral,y:VH*.92,h:U*.34+Math.random()*U*.06});st.nextCoral+=VW*.75+Math.random()*VW*.3;}}
function swim(dt){var g=st.g,k=st.k,s=st.s;
  var speed=150+(st.dashT>0?260:0);st.cam+=speed*dt;
  /* background: mirrored tiles for a seamless scroll */
  var img=IM['bg-reef'],th=VH,tw=th*img.naturalWidth/img.naturalHeight;if(tw<VW){tw=VW;th=tw*img.naturalHeight/img.naturalWidth;}
  var off=st.cam*.55,i0=Math.floor(off/tw);
  for(var i=i0;i<=i0+Math.ceil(VW/tw)+1;i++){var x=i*tw-off;ctx.save();if(i%2){ctx.translate(x+tw,0);ctx.scale(-1,1);ctx.drawImage(img,0,VH-th,tw,th);}else ctx.drawImage(img,x,VH-th,tw,th);ctx.restore();}
  rays(T);ambientBubbles(dt);spawn();
  /* --- Ghalia control --- */
  var tx=g.x,ty=g.y,kx=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0),ky=(keys.ArrowDown?1:0)-(keys.ArrowUp?1:0);
  if(kx||ky){tx=g.x+kx*200;ty=g.y+ky*200;}else if(ptr.x!=null){tx=ptr.x;ty=ptr.y;}
  tx=Math.max(VW*.08,Math.min(VW*.88,tx));ty=Math.max(VH*.14,Math.min(VH*.84,ty));
  var acc=st.dashT>0?9:5;g.vx+=((tx-g.x)*acc-g.vx)*Math.min(1,dt*6);g.vy+=((ty-g.y)*acc-g.vy)*Math.min(1,dt*6);
  var mx=st.dashT>0?720:420,vm=Math.hypot(g.vx,g.vy);if(vm>mx){g.vx*=mx/vm;g.vy*=mx/vm;}
  g.x+=g.vx*dt;g.y+=g.vy*dt;st.dashT=Math.max(0,st.dashT-dt);st.dashCD=Math.max(0,st.dashCD-dt);if(st.dashCD<=0&&$('dash'))$('dash').classList.remove('cool');
  if(g.vx<-60)st.flip=1;else if(g.vx>40)st.flip=0;
  /* hiding behind coral */
  var wasHide=g.hide;g.hide=false;
  for(var c=0;c<st.corals.length;c++){var co=st.corals[c],cx=co.x-st.cam;if(Math.abs(g.x-cx)<co.h*.42&&g.y>co.y-co.h*.75)g.hide=true;}
  if(g.hide&&!wasHide){bubbles(g.x,g.y,6);if(s.mode==='chase'){say('شششش! اختبينا ورا المرجان 🤫','Shh! Hide behind the coral!','g',1800);SFX.giggle();}}
  /* --- Khala follows with a spring, a little behind --- */
  var fx=g.x+(st.flip?1:-1)*U*.21,fy=g.y-U*.07+Math.sin(T*1.3)*20;k.vx+=((fx-k.x)*3-k.vx)*Math.min(1,dt*4);k.vy+=((fy-k.y)*3-k.vy)*Math.min(1,dt*4);k.x+=k.vx*dt;k.y+=k.vy*dt;k.laugh=Math.max(0,k.laugh-dt);
  /* --- items --- */
  for(var j=st.items.length-1;j>=0;j--){var it=st.items[j],ix=it.x-st.cam,iy=it.y+Math.sin(T*2+it.ph)*10;
    if(ix<-100){st.items.splice(j,1);continue;}
    var near=Math.hypot(ix-g.x,iy-g.y)<U*.12||Math.hypot(ix-k.x,iy-k.y)<U*.1;
    if(near&&!st.goal){st.items.splice(j,1);
      if(A.ui&&A.ui.addCoins)A.ui.addCoins(1);
      if(it.k==='star'){if(MM.stats.stars<GOAL){MM.stats.stars++;SFX.star();sparkle(ix,iy,18);popText(ix,iy-30,'⭐+1','#ffe46b');updCounts('star');}}
      else{if(MM.stats.pearls<GOAL){MM.stats.pearls++;SFX.pearl();sparkle(ix,iy,14,['#fff','#ffd8f4','#cfefff']);popText(ix,iy-30,'🫧+1','#fff');updCounts('pearl');}}
      g.pop=.35;k.laugh=.6;var tot=MM.stats.stars+MM.stats.pearls;
      if(tot===3)say('شاطرة يا غالية! 🌟','Great job, Ghalia!','k',1600);else if(tot===9)say('لولوة تلمع! 🫧','A shiny pearl!','g',1500);
      if(MM.stats.stars>=GOAL&&MM.stats.pearls>=GOAL&&!st.goal){st.goal=true;s.mode='leave';
        say('جمعنا كل شي! بوابة مملكة الحوريات انفتحت! 🏰','We did it! The mermaid kingdom gates are open!','k',3000);SFX.magic();
        later(function(){if(scene==='swim')act('نروح مملكة الحوريات 🏰🧜‍♀️',function(){wipe(function(){go('kingdom');});});},1200);}
      continue;}
    var bob=1+Math.sin(T*4+it.ph)*.06;
    if(it.k==='star')spr(IM.star,ix,iy,U*.095*bob,{rot:Math.sin(T*1.5+it.ph)*.3,glow:'rgba(255,230,120,.9)',gb:20});
    else spr(IM.pearl,ix,iy,U*.072*bob,{glow:'rgba(255,255,255,.9)',gb:22});}
  /* --- shark (friendly tag) --- */
  sharkStep(dt);
  /* --- draw --- */
  var kPose=k.laugh>0?IM.k_laugh:IM.k_swim,kfl=st.flip;
  spr(kPose,k.x,k.y+Math.sin(T*5)*4,k.laugh>0?U*.36:U*.3,{flip:kfl,rot:kfl?-Math.max(-.3,Math.min(.3,k.vy/600)):Math.max(-.3,Math.min(.3,k.vy/600))});
  var gp=g.hide?IM.g_hide:(Math.floor(T*(st.dashT>0?8:3.5))%2?IM.g_swim2:IM.g_swim);g.pop=Math.max(0,g.pop-dt);
  var gs=1+g.pop*.5,rot=Math.max(-.35,Math.min(.35,g.vy/500));if(st.flip)rot=-rot;
  spr(gp,g.x,g.y+(g.hide?0:Math.sin(T*6)*5),(g.hide?U*.3:U*.25)*gs,{flip:st.flip,rot:g.hide?0:rot,sy:1+Math.sin(T*7)*.03});
  if(st.dashT>0&&Math.random()<.7)bubbles(g.x+(st.flip?60:-70),g.y,1,20);
  drawShark();
  /* corals in the foreground so Ghalia hides behind them */
  for(var c2=st.corals.length-1;c2>=0;c2--){var co2=st.corals[c2],cx2=co2.x-st.cam;if(cx2<-300){st.corals.splice(c2,1);continue;}
    spr(IM.coral,cx2,co2.y-co2.h*.3,co2.h,{sx:1.25,rot:Math.sin(T*1.2+co2.x)*.02});
    if(s.mode==='chase'&&!g.hide&&Math.abs(cx2-g.x)<VW*.45){ctx.save();ctx.globalAlpha=.5+.4*Math.sin(T*6);ctx.font='900 30px system-ui';ctx.textAlign='center';ctx.fillText('🫣',cx2,co2.y-co2.h*.9);ctx.restore();}}
}
function sharkStep(dt){var s=st.s,g=st.g;s.anim+=dt;
  if(s.mode==='away'){s.t-=dt;if(s.t<=0&&!st.goal){s.mode='enter';s.x=-200;s.y=g.y;s.face=1;SFX.boing();
      say('أوه! جا السيد قرش! يبي يلعب معانا لاحقيني 🦈','Uh oh! Here comes Mister Shark. He wants to play tag!','k',2800);}}
  else if(s.mode==='enter'||s.mode==='chase'){s.mode='chase';
    if(g.hide&&s.x>U*.2){s.mode='confused';s.t=2.8;MM.stats.hides++;SFX.boing();later(function(){if(scene==='swim')say('وين راحوا؟ 🤔','Huh? Where did they go?','s',1800);},300);return;}
    var dx=g.x-s.x,dy=g.y-s.y,d=Math.hypot(dx,dy),sp=230;s.x+=dx/d*sp*dt;s.y+=dy/d*sp*dt;s.face=dx>0?1:-1;
    if(d<U*.15){s.mode='tag';s.t=1.6;MM.stats.tags++;SFX.boing();SFX.giggle();bubbles(g.x,g.y,18,60);g.vx+=500;g.pop=.4;st.k.laugh=1.2;
      say('بوووو! لمستج! 😜','Boo! Tag, you\u2019re it!','s',1800);}}
  else if(s.mode==='confused'){s.t-=dt;var cx=Math.max(U*.25,g.x-U*.45)+Math.sin(s.anim*2)*U*.08,cy=Math.max(VH*.2,g.y-U*.3)+Math.cos(s.anim*1.5)*U*.05;s.x+=(cx-s.x)*Math.min(1,dt*1.5);s.y+=(cy-s.y)*Math.min(1,dt*1.5);s.face=Math.sin(s.anim*1.3)>0?1:-1;
    if(!g.hide&&s.t<2.2){s.mode='chase';}else if(s.t<=0){s.mode='leave';say('أوف! تعبت… بلعب بعدين 😴','Phew, I\u2019m sleepy. Let\u2019s play again later!','s',2000);}}
  else if(s.mode==='tag'){s.t-=dt;s.x-=40*dt;if(s.t<=0)s.mode='leave';}
  else if(s.mode==='leave'){s.x-=260*dt;s.face=-1;if(s.x<-300){s.mode='away';s.t=8+Math.random()*4;}}}
function drawShark(){var s=st.s;if(s.mode==='away')return;
  var img=s.mode==='confused'?IM.s_dizzy:s.mode==='tag'?IM.s_boo:s.mode==='leave'?IM.s_sleepy:IM.s_swim;
  var wig=Math.sin(s.anim*(s.mode==='chase'?9:4));
  spr(img,s.x,s.y+wig*6,U*.27,{flip:s.face<0,rot:wig*.06,sx:1+wig*.03});}
/* ================= 4. KINGDOM ================= */
var NPC=[{k:'n1',u:.08,v:.8,pu:.17,pv:.86,h:.36,ar:'هلا غالية! 👋',en:'Hi, Ghalia! Welcome!'},{k:'n2',u:.2,v:.63,pu:.2,pv:.55,h:.34,ar:'يلا نرقص! 💃',en:'Let\u2019s dance together!'},
 {k:'n_queen',u:.63,v:.55,pu:.5,pv:.47,h:.4,ar:'هلا ومرحبا بمملكة الحوريات! 👑',en:'Welcome to the Mermaid Kingdom, Ghalia!',who:'q'},
 {k:'n3',u:.8,v:.75,pu:.84,pv:.86,h:.31,ar:'إنتي سباحة شاطرة! 👍',en:'You\u2019re a great swimmer!'},{k:'n5',u:.92,v:.6,pu:.8,pv:.55,h:.33,ar:'هذي اللولوة هدية لج! 🫧',en:'This pearl is a present for you!'}];
function initKingdom(){updCounts();if(A.ui&&A.ui.addCoins)A.ui.addCoins(10);A.confetti();st={npc:NPC.map(function(n){return{d:n,spin:0,jump:0};}),g:{cheer:0},k:{laugh:0},shark:{x:VW*1.2,friend:0},t0:0};
  hint('اضغطي على الحوريات عشان تلعبين معاهم 🧜‍♀️');
  later(function(){if(scene==='kingdom'){say(NPC[2].ar,NPC[2].en,'q',3000);st.npc[2].spin=1;}},700);
  later(function(){if(scene==='kingdom'){st.shark.friend=1;say('حتى القرش يبي يصير صديقنا! 🦈💗','Look! Mister Shark wants to be our friend!','k',2800);}},4400);
  later(function(){if(scene==='kingdom')act('نلعب مرة ثانية 🔁',function(){wipe(function(){go('swim');});});},6500);}
function kpos(n){return VW<VH?{x:VW*n.pu,y:VH*n.pv}:{x:VW*n.u,y:VH*n.v};}
function heroPos(){var portrait=VW<VH;return{gx:VW*(portrait?.62:.5),gy:VH*(portrait?.72:.74),kx:VW*(portrait?.36:.36),ky:VH*(portrait?.68:.68)};}
function kingdom(dt){drawCover(IM['bg-kingdom'],.58,.5);rays(T);ambientBubbles(dt);
  if(Math.random()<.05)sparkle(Math.random()*VW,Math.random()*VH*.5,1);
  var list=st.npc.map(function(n,i){var p=kpos(n.d);return{z:p.y,f:function(){n.spin=Math.max(0,n.spin-dt*1.4);n.jump=Math.max(0,n.jump-dt*1.6);
    var j=Math.sin(n.jump*Math.PI)*VH*.12;spr(IM[n.d.k],p.x,p.y-j+Math.sin(T*1.8+i)*8,U*n.d.h,{rot:Math.sin(T*1.2+i)*.05,sx:Math.cos(n.spin*Math.PI*2)});}};});
  var h=heroPos();
  list.push({z:h.ky,f:function(){st.k.laugh=Math.max(0,st.k.laugh-dt);spr(st.k.laugh>0?IM.k_laugh:IM.k_wave,h.kx,h.ky+Math.sin(T*1.7)*8,U*.5,{rot:Math.sin(T*1.4)*.04});}});
  list.push({z:h.gy,f:function(){st.g.cheer=Math.max(0,st.g.cheer-dt);var j=Math.sin(st.g.cheer*Math.PI)*VH*.1;
    spr(st.g.cheer>0?IM.g_cheer:(Math.floor(T*1.2)%3===2?IM.g_cheer:IM.g_swim),h.gx,h.gy-j+Math.sin(T*2.3)*8,U*(st.g.cheer>0||Math.floor(T*1.2)%3===2?.36:.27),{rot:Math.sin(T*2)*.05});}});
  if(st.shark.friend){var sh=st.shark;sh.x+=((VW*(VW<VH?.5:.66))-sh.x)*Math.min(1,dt*1.2);list.push({z:VH*.9,f:function(){var w=Math.sin(T*4);
    spr(Math.floor(T*.8)%2?IM.s_swim:IM.s_sleepy,sh.x,VH*(VW<VH?.94:.9)+w*6,U*.24,{flip:true,rot:w*.05});
    if(Math.random()<.05){ctx.font='900 34px system-ui';ctx.textAlign='center';ctx.fillText('💗',sh.x,VH*.75);}}});}
  list.sort(function(a,b){return a.z-b.z;}).forEach(function(o){o.f();});
  /* collection badge */
  var bx=VW-110,by=VH*(VW<VH?.17:.22);spr(IM.badge,bx,by+Math.sin(T*2)*5,96,{rot:Math.sin(T)*.08,glow:'rgba(255,220,120,.9)'});
  ctx.font='900 22px Tajawal,system-ui';ctx.textAlign='center';ctx.lineWidth=5;ctx.strokeStyle='rgba(20,60,120,.75)';var tx='⭐'+MM.stats.stars+' 🫧'+MM.stats.pearls;ctx.strokeText(tx,bx,by+72);ctx.fillStyle='#fff';ctx.fillText(tx,bx,by+72);}
function kingdomTap(x,y){var best=null,bd=1e9;st.npc.forEach(function(n){var p=kpos(n.d),d=Math.hypot(p.x-x,p.y-y);if(d<bd){bd=d;best=n;}});
  var h=heroPos(),dg=Math.hypot(h.gx-x,h.gy-y),dk=Math.hypot(h.kx-x,h.ky-y);
  if(dg<bd&&dg<U*.2){st.g.cheer=1;SFX.giggle();sparkle(h.gx,h.gy,20);say('أحب مملكة الحوريات! 💗','I love the mermaid kingdom!','g',1800);return;}
  if(dk<bd&&dk<U*.22){st.k.laugh=1.4;SFX.giggle();say('إنتي أحلى حورية يا غالية! 🧜‍♀️','You\u2019re the cutest mermaid, Ghalia!','k',2200);return;}
  if(st.shark.friend&&Math.hypot(st.shark.x-x,VH*(VW<VH?.94:.9)-y)<U*.18){SFX.boing();bubbles(st.shark.x,VH*.85,12);say('أنا صديقكم القرش! 🦈','I\u2019m your friendly shark!','s',1800);return;}
  if(best&&bd<U*.25){best.spin=1;best.jump=1;SFX.tap();sparkle(kpos(best.d).x,kpos(best.d).y,16);bubbles(kpos(best.d).x,kpos(best.d).y,8);say(best.d.ar,best.d.en,best.d.who||'n',2200);st.g.cheer=.8;}}
/* ---------------- taps ---------------- */
function onTap(x,y){if(scene==='lagoon'){var sp=shellPos();if(Math.hypot(sp.x-x,sp.y-y)<sp.r*1.2)startHop();else{SFX.bubble();sparkle(x,y,6);}}
  else if(scene==='kingdom')kingdomTap(x,y);else if(scene==='transform'){sparkle(x,y,8);SFX.bubble();}}
/* ---------------- loop ---------------- */
var last=0;
function frame(ts){if(!running)return;var cur=A.getR();if(!cur||cur!==myR||cur.dead){running=false;try{speechSynthesis.cancel();}catch(e){}return;}
  var dt=Math.min(.05,(ts-last)/1000||0);last=ts;T+=dt;
  ctx.setTransform(DPR,0,0,DPR,0,0);ctx.clearRect(0,0,VW,VH);
  try{if(scene==='lagoon')lagoon(dt);else if(scene==='transform')transform(dt);else if(scene==='swim')swim(dt);else if(scene==='kingdom')kingdom(dt);}catch(e){console.warn(e);}
  stepP(dt);drawP();
  requestAnimationFrame(frame);}
var assetsReady=false,assetWait=[];
function ensureAssets(fn){if(assetsReady)return fn();assetWait.push(fn);if(assetWait.length>1)return;loadAll(function(){assetsReady=true;var w=assetWait;assetWait=[];w.forEach(function(f){f();});});}
var HUD='<canvas class="mmcv"></canvas>'+
 '<div class="mmtop"><span class="mmchip" data-mm="cStar">⭐ 0/8</span><span class="mmchip" data-mm="cPearl">🫧 0/8</span></div>'+
 '<div class="mmhint" data-mm="hint"></div><button class="mmact" data-mm="act"></button>'+
 '<button class="mmdash" data-mm="dash" aria-label="انطلقي">💨<b>انطلقي</b></button><div class="mmflash" data-mm="flash"></div><div class="mmload" data-mm="load"><b>عالم الحوريات 🧜‍♀️</b><i><s></s></i></div>';
ROOMS.mermaid={name:'عالم الحوريات',color:'url(img/thumbs/mermaid.jpg) center/cover',icon:'',bg:'<div class="mmroom" data-scene="loading">'+HUD+'</div>',tools:[],noCarousel:true,noWalk:true,noWander:true,
  init:function(r){myR=r;running=false;root=A.scene().querySelector('.mmroom');cv=root.querySelector('.mmcv');ctx=cv.getContext('2d');sizeCanvas();bind();P.length=0;
    ensureAssets(function(){if(myR!==r||r.dead)return;var l=$('load');if(l){l.style.opacity=0;A.later(function(){l.remove();},500);}
      var h=(MM._start||'lagoon');MM._start=null;running=true;last=performance.now();go(h);requestAnimationFrame(frame);});}};
ORDER.push('mermaid');
/* menu card art */
function deco(){var cs=document.querySelectorAll('#inner .card[data-room="mermaid"]');for(var i=0;i<cs.length;i++){var c=cs[i];if(c._v2m)continue;c._v2m=1;c.classList.add('v2card');var bg=c.querySelector('.cbg');if(bg)bg.style.background='url(img/thumbs/mermaid.jpg) center/cover';}}
var menuEl=document.getElementById('menu');if(menuEl){deco();new MutationObserver(deco).observe(menuEl,{childList:true,subtree:true});}
/* magic shell door inside the house: appears in the bathroom (water room) and opens the mermaid world */
var stageEl=document.getElementById('stage');
function door(){if(!stageEl||stageEl.dataset.screen!=='room'||stageEl.dataset.room!=='bath')return;var sc=A.scene();if(!sc||sc.querySelector('.mmdoor'))return;
  var d=document.createElement('div');d.className='mmdoor';d.innerHTML='<img src="img/mermaid/conch.webp" alt="" draggable="false"><b>عالم الحوريات 🧜‍♀️</b>';sc.appendChild(d);
  d.addEventListener('pointerdown',function(e){e.stopPropagation();});
  d.addEventListener('click',function(e){e.stopPropagation();A.sfx.sparkle();say('صدفة سحرية! يلا نروح عالم الحوريات 🧜‍♀️','A magic shell! Let\u2019s go to the mermaid world!');A.later(function(){A.openRoom('mermaid');},700);});}
if(stageEl)new MutationObserver(function(){setTimeout(door,60);}).observe(stageEl,{attributes:true,attributeFilter:['data-room','data-screen']});
/* deep link: index.html#mermaid (also used by the old mermaid.html address) */
var hh=(location.hash||'').replace('#','').split('/');
if(hh[0]==='mermaid'){if(['lagoon','transform','swim','kingdom'].indexOf(hh[1])>=0)MM._start=hh[1];setTimeout(function(){A.openRoom('mermaid');},50);}
})();
