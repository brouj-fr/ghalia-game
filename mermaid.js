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
 's_swim','s_boo','s_dizzy','s_sleepy','n1','n2','n3','n_queen','n5','star','pearl','shell','conch','coral','badge','crown','clam','flower','tiara','starclip','pcrown'];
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
function spr(img,x,y,h,o){o=o||{};if(!img)return;var iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;if(!iw)return;var w=h*iw/ih;ctx.save();ctx.translate(x,y);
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
  cv.addEventListener('pointermove',function(e){var p=toView(e);if(ptr.down||e.pointerType==='mouse'){ptr.x=p.x;ptr.y=p.y;}if(scene==='crown')crownMove(p.x,p.y);});
  var bk=$('back');if(bk){bk.addEventListener('pointerdown',function(e){e.stopPropagation();});bk.addEventListener('click',function(e){e.stopPropagation();SFX.tap();go('kingdom');});}
  $('dash').addEventListener('pointerdown',function(e){e.stopPropagation();e.preventDefault();au();dash();});}
addEventListener('pointerup',function(e){ptr.down=false;if(running&&scene==='crown'){var p=toView(e);crownUp(p.x,p.y);}});
addEventListener('keydown',function(e){if(!running)return;keys[e.key]=1;if(e.key===' '&&scene==='swim'){e.preventDefault();dash();}if(scene==='dance'){var mv={ArrowUp:'up',ArrowLeft:'left',ArrowRight:'right',' ':'spin'}[e.key];if(mv){e.preventDefault();padPress(mv);}}});addEventListener('keyup',function(e){keys[e.key]=0;});
function updCounts(pop){var a=$('cStar'),b=$('cPearl');if(!a)return;a.textContent='⭐ '+MM.stats.stars+'/'+GOAL;b.textContent='🫧 '+MM.stats.pearls+'/'+GOAL;
  if(pop){var el=pop==='star'?a:b;el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');}}
function go(s){scene=s;T=0;st={};if(root)root.dataset.scene=s;act(null);hint('');P.length=0;
  var u=$('ui');if(u)u.innerHTML='';var rw=$('reward');if(rw)rw.classList.remove('on');ptr.down=false;
  ({lagoon:initLagoon,transform:initTransform,swim:initSwim,kingdom:initKingdom,crown:initCrown,dance:initDance,race:initRace,memory:initMemory,dress:initDress,finale:initFinale})[s]();}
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
    drawG('g_cheer',gx,cy+VH*.04+Math.sin(t*2.6+1)*12,gh,{rot:Math.sin(t*2.2)*.06,sy:1+Math.sin(t*5.2)*.02});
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
      if(MM.stats.stars>=GOAL&&MM.stats.pearls>=GOAL&&!st.goal){st.goal=true;MM._arrive=true;PROG.bank={stars:MM.stats.stars,pearls:MM.stats.pearls};saveProg();s.mode='leave';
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
  var gp=g.hide?'g_hide':(Math.floor(T*(st.dashT>0?8:3.5))%2?'g_swim2':'g_swim');g.pop=Math.max(0,g.pop-dt);
  var gs=1+g.pop*.5,rot=Math.max(-.35,Math.min(.35,g.vy/500));if(st.flip)rot=-rot;
  drawG(gp,g.x,g.y+(g.hide?0:Math.sin(T*6)*5),(g.hide?U*.3:U*.25)*gs,{flip:st.flip,rot:g.hide?0:rot,sy:1+Math.sin(T*7)*.03});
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
/* ================= 4. KINGDOM HUB + ACTIVITIES ================= */
var PROG=(function(){var d={done:{},crown:[],look:{tail:'teal',top:'peri',pat:'plain',head:'none'},princess:false,bank:{stars:0,pearls:0}};
  try{var s=JSON.parse(localStorage.getItem('ghalia_mm_prog')||'null');if(s)for(var k in s)d[k]=s[k];}catch(e){}return d;})();
MM.prog=PROG;
function saveProg(){try{localStorage.setItem('ghalia_mm_prog',JSON.stringify(PROG));}catch(e){}}
function doneCount(){var n=0;['crown','dance','race','memory','dress'].forEach(function(k){if(PROG.done[k])n++;});return n;}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
/* ---- Ghalia's mermaid look (tail colour / pattern / top colour / head piece), baked per pose ---- */
var TAILS={teal:{h:null,c:'#2fc4b2'},pink:{h:330,c:'#ff7ab8'},purple:{h:272,c:'#9b6bff'},gold:{h:46,c:'#f5c542'},coral:{h:12,c:'#ff8a5c'},rainbow:{h:'r',c:'linear-gradient(135deg,#ff6b9a,#ffd34d,#5fe0a0,#5fb6ff,#b07bff)'}};
var TOPS={peri:{h:null,c:'#8fa6ff'},pink:{h:330,c:'#ff8cc6'},mint:{h:155,c:'#6fe0b0'},lav:{h:282,c:'#c39bff'},sun:{h:48,c:'#ffd84d'}};
var PATS={plain:'سادة',glitter:'لمّاع ✨',stripes:'مخطط 〰️'};
var HEADS={none:'✖️',flower:'flower',starclip:'starclip',tiara:'tiara',pcrown:'pcrown',royal:'crown'};
var LOOKC={};
function rgb2hsl(r,g,b){r/=255;g/=255;b/=255;var mx=Math.max(r,g,b),mn=Math.min(r,g,b),h=0,s=0,l=(mx+mn)/2,d=mx-mn;
  if(d){s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?((g-b)/d+(g<b?6:0)):mx===g?((b-r)/d+2):((r-g)/d+4);h*=60;}return[h,s,l];}
function hsl2rgb(h,s,l){h=(((h%360)+360)%360)/360;if(!s)return[l*255,l*255,l*255];var q=l<.5?l*(1+s):l+s-l*s,p=2*l-q;
  function f(t){if(t<0)t+=1;if(t>1)t-=1;if(t<1/6)return p+(q-p)*6*t;if(t<.5)return q;if(t<2/3)return p+(q-p)*(2/3-t)*6;return p;}return[f(h+1/3)*255,f(h)*255,f(h-1/3)*255];}
function gImg(name){var L=PROG.look,im=IM[name];if(!im||!im.naturalWidth)return im;if(L.tail==='teal'&&L.top==='peri'&&L.pat==='plain')return im;
  var key=name+'|'+L.tail+'|'+L.top+'|'+L.pat;if(LOOKC[key])return LOOKC[key];
  var c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;var x=c.getContext('2d');x.drawImage(im,0,0);
  try{var d=x.getImageData(0,0,c.width,c.height),p=d.data,tH=TAILS[L.tail].h,oH=TOPS[L.top].h,W=c.width;
    for(var i=0;i<p.length;i+=4){if(p[i+3]<10)continue;var q=rgb2hsl(p[i],p[i+1],p[i+2]),h=q[0],s=q[1],l=q[2],px=(i/4)%W,py=(i/4/W)|0,o;
      if(h>=85&&h<=205&&s>.16){var nh=tH==='r'?(px/W*300+py*.4)%360:(tH==null?h:tH+(h-172)),ns=s,nl=l;
        if(L.tail==='gold'){ns=Math.min(1,s*1.15);nl=Math.min(.86,l*1.1);}else if(L.tail==='pink'||L.tail==='coral'){nl=Math.min(.88,l*1.12+.04);}
        if(L.pat==='glitter'&&((Math.imul(i,2654435761)>>>0)%89)<3)nl=Math.min(.98,l+.38);
        if(L.pat==='stripes'&&Math.floor((px+py)/11)%2)nl=l*.8;
        o=hsl2rgb(nh,ns,nl);p[i]=o[0];p[i+1]=o[1];p[i+2]=o[2];}
      else if(h>200&&h<=258&&s>.2&&oH!=null){o=hsl2rgb(oH+(h-228),s,l);p[i]=o[0];p[i+1]=o[1];p[i+2]=o[2];}}
    x.putImageData(d,0,0);}catch(e){return im;}
  LOOKC[key]=c;return c;}
/* head anchor per pose: x,y = crown centre (fraction of sprite), w = head width (fraction of sprite height), fx,fy = hair-flower spot */
var HEAD={g_swim:{x:.69,y:.06,w:.32,fx:.57,fy:.1,r:.12},g_swim2:{x:.75,y:.06,w:.33,fx:.63,fy:.1,r:.12},g_cheer:{x:.52,y:.05,w:.25,fx:.39,fy:.08,r:0},g_hide:{x:.5,y:.06,w:.27,fx:.33,fy:.1,r:-.05}};
function drawG(name,x,y,h,o){o=o||{};var img=gImg(name);if(!img)return;var iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;if(!iw)return;var w=h*iw/ih;
  ctx.save();ctx.translate(x,y);if(o.rot)ctx.rotate(o.rot);ctx.scale((o.flip?-1:1)*(o.sx||1),o.sy||1);if(o.a!=null)ctx.globalAlpha=o.a;
  ctx.drawImage(img,-w/2,-h/2,w,h);
  var hd=o.head!=null?o.head:PROG.look.head,a=HEAD[name];
  if(hd&&hd!=='none'&&a){var hw=a.w*h,ax=(a.x-.5)*w,ay=(a.y-.5)*h;
    if(hd==='flower'||hd==='starclip')spr(IM[hd],(a.fx-.5)*w,(a.fy-.5)*h,hw*.5,{rot:-.35});
    else if(hd==='tiara')spr(IM.tiara,ax,ay+hw*.06,hw*.55,{rot:a.r});
    else if(hd==='pcrown')spr(IM.pcrown,ax,ay-hw*.08,hw*.62,{rot:a.r});
    else if(hd==='royal'){ctx.save();ctx.translate(ax,ay-hw*.1);ctx.rotate(a.r);drawCrown(0,0,hw*1.15);ctx.restore();}}
  ctx.restore();}
function gHeadPos(name,x,y,h){var img=IM[name],a=HEAD[name],w=h*img.naturalWidth/img.naturalHeight;return{x:x+(a.x-.5)*w,y:y+(a.y-.5)*h-a.w*h*.1,w:a.w*h*1.15};}
/* the Queen's crown with its 7 settings */
var SOCK=[[.501,.115],[.236,.275],[.768,.277],[.048,.51],[.95,.511],[.314,.711],[.688,.717]];
function drawCrown(x,y,w,items,glow){items=items||PROG.crown||[];var im=IM.crown;if(!im.naturalWidth)return;var h=w*im.naturalHeight/im.naturalWidth;
  ctx.save();if(glow){ctx.shadowColor='rgba(255,230,140,.95)';ctx.shadowBlur=w*.08;}ctx.drawImage(im,x-w/2,y-h/2,w,h);ctx.restore();
  for(var i=0;i<SOCK.length;i++){var it=items[i];if(!it)continue;spr(IM[it],x-w/2+SOCK[i][0]*w,y-h/2+SOCK[i][1]*h,w*(i>=5?.12:.1));}}
function chip(x,y,txt,opt){opt=opt||{};ctx.save();ctx.font='900 24px Tajawal,system-ui';ctx.direction='rtl';var tw=ctx.measureText(txt).width+34,hh=44;
  ctx.translate(x,y);var s=1+(opt.glow?Math.sin(T*5)*.06:0);ctx.scale(s,s);
  if(opt.glow){ctx.shadowColor='rgba(255,230,120,.95)';ctx.shadowBlur=24;}
  ctx.fillStyle=opt.done?'rgba(40,150,110,.92)':opt.glow?'rgba(255,110,180,.95)':'rgba(20,60,130,.85)';ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(-tw/2,-hh/2,tw,hh,22);else ctx.rect(-tw/2,-hh/2,tw,hh);ctx.fill();ctx.shadowBlur=0;
  ctx.lineWidth=3;ctx.strokeStyle='rgba(255,255,255,.85)';ctx.stroke();ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,0,2);
  ctx.beginPath();ctx.moveTo(-10,hh/2);ctx.lineTo(10,hh/2);ctx.lineTo(0,hh/2+12);ctx.closePath();ctx.fillStyle=opt.done?'rgba(40,150,110,.92)':opt.glow?'rgba(255,110,180,.95)':'rgba(20,60,130,.85)';ctx.fill();ctx.restore();}
function bigText(txt,x,y,size,col){ctx.save();ctx.font='900 '+size+'px Tajawal,system-ui';ctx.direction='rtl';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
  ctx.lineWidth=size*.22;ctx.strokeStyle='rgba(90,20,90,.85)';ctx.strokeText(txt,x,y);ctx.fillStyle=col||'#ffe46b';ctx.fillText(txt,x,y);ctx.restore();}
function dim(a){ctx.fillStyle='rgba(10,30,80,'+(a||.3)+')';ctx.fillRect(0,0,VW,VH);}
function ui(){return $('ui');}
function reward(key,coins,ar,en){var first=!PROG.done[key];PROG.done[key]=true;saveProg();if(A.ui&&A.ui.addCoins)A.ui.addCoins(coins);A.confetti();SFX.star();later(SFX.magic,300);
  var r=$('reward');if(r){r.innerHTML='<img src="img/mermaid/badge.webp" alt=""><b>'+ar+'</b><i>+'+coins+' 🪙</i><small>🏆 '+doneCount()+'/5</small>';r.classList.remove('on');void r.offsetWidth;r.classList.add('on');later(function(){r.classList.remove('on');},3200);}
  say(ar,en);if(first&&doneCount()===3)PROG._unlock=true;
  later(function(){act('نرجع للمملكة 🏰',function(){go('kingdom');});},1200);}
/* ---------------- HUB ---------------- */
var HUBN=[{k:'n1',u:.08,v:.72,h:.34,ar:'هلا غالية! الملكة عندها مفاجأة لج 👋',en:'Hi, Ghalia! The queen has a surprise for you!'},
 {k:'n2',u:.25,v:.6,h:.33,act:'dance',ic:'💃',lb:'حفلة الرقص'},
 {k:'n_queen',u:.62,v:.5,h:.4,act:'queen',ic:'👑',lb:'زيني التاج'},
 {k:'n3',u:.8,v:.78,h:.31,act:'race',ic:'🏁',lb:'سباق السباحة'},
 {k:'n5',u:.92,v:.6,h:.33,act:'memory',ic:'🐚',lb:'لعبة الصدف'}];
var SPOT={u:.19,v:.9,act:'dress',ic:'👗',lb:'شكل الحورية'};
var NAMES_AR={dance:'حفلة الرقص',race:'سباق السباحة',memory:'لعبة الصدف',dress:'شكل الحورية',crown:'تاج الملكة'};
function queenAct(){return(PROG.done.crown&&doneCount()>=3)?'finale':'crown';}
function kpos(n){return{x:VW*n.u,y:VH*n.v};}
function heroPos(){return{gx:VW*.47,gy:VH*.69,kx:VW*.36,ky:VH*.64};}
function initKingdom(){updCounts();var arrive=MM._arrive;MM._arrive=false;
  st={npc:HUBN.map(function(n){return{d:n,spin:0,jump:0};}),g:{cheer:0},k:{laugh:0},shark:{x:arrive?VW*1.2:VW*.68,friend:!arrive}};
  hint('اضغطي على أي حورية أو الملكة عشان تلعبين 🧜‍♀️');updProg();
  if(arrive){if(A.ui&&A.ui.addCoins)A.ui.addCoins(10);A.confetti();
    later(function(){say('هلا ومرحبا بمملكة الحوريات! 👑','Welcome to the Mermaid Kingdom, Ghalia!');st.npc[2].spin=1;},700);
    later(function(){st.shark.friend=1;say('شوفي! القرش صار صديقنا 🦈💗','Look! Mister Shark wants to be our friend!');},4200);
    later(function(){say('اضغطي على الحوريات، كل وحدة عندها لعبة! 🎮','Tap the mermaids. Each one has a game for you!');},7600);}
  else if(PROG._unlock){PROG._unlock=false;saveProg();later(function(){st.npc[2].jump=1;say('غالية! تعالي عندي، عندي مفاجأة ملكية ✨👑','Ghalia, come to me! I have a royal surprise for you!');},700);}
  else later(function(){say('وين نلعب الحين؟ 🧜‍♀️','What shall we play next?');},600);
  act('نرجع نسبح 🔁',function(){wipe(function(){go('swim');});});}
function updProg(){var c=$('cProg');if(c)c.textContent='🏆 '+doneCount()+'/5';}
function markerFor(n){var a=n.d.act;if(!a)return null;if(a==='queen'){var q=queenAct();return q==='finale'?{t:'✨ حفل التتويج',glow:true}:{t:'👑 زيني التاج'+(PROG.done.crown?' ✅':''),done:PROG.done.crown};}
  return{t:n.d.ic+' '+n.d.lb+(PROG.done[a]?' ✅':''),done:PROG.done[a]};}
function kingdom(dt){drawCover(IM['bg-kingdom'],.58,.5);rays(T);ambientBubbles(dt);if(Math.random()<.05)sparkle(Math.random()*VW,Math.random()*VH*.5,1);
  var list=[],h=heroPos();
  st.npc.forEach(function(n,i){var p=kpos(n.d);list.push({z:p.y,f:function(){n.spin=Math.max(0,n.spin-dt*1.4);n.jump=Math.max(0,n.jump-dt*1.6);var j=Math.sin(n.jump*Math.PI)*VH*.1,hh=U*n.d.h,by=p.y-j+Math.sin(T*1.8+i)*8;
    spr(IM[n.d.k],p.x,by,hh,{rot:Math.sin(T*1.2+i)*.05,sx:Math.cos(n.spin*Math.PI*2)});var m=markerFor(n);if(m)chip(clamp(p.x,120,VW-120),by-hh*.58+Math.sin(T*3+i)*4,m.t,m);}});});
  var sp=kpos(SPOT);list.push({z:sp.y,f:function(){spr(IM.shell,sp.x,sp.y-30+Math.sin(T*2)*5,130,{glow:'rgba(255,200,255,.9)',gb:30});chip(sp.x,sp.y-120,SPOT.ic+' '+SPOT.lb+(PROG.done.dress?' ✅':''),{done:PROG.done.dress});}});
  list.push({z:h.ky,f:function(){st.k.laugh=Math.max(0,st.k.laugh-dt);spr(st.k.laugh>0?IM.k_laugh:IM.k_wave,h.kx,h.ky+Math.sin(T*1.7)*8,U*.5,{rot:Math.sin(T*1.4)*.04});}});
  list.push({z:h.gy,f:function(){st.g.cheer=Math.max(0,st.g.cheer-dt);var j=Math.sin(st.g.cheer*Math.PI)*VH*.1,up=st.g.cheer>0||Math.floor(T*1.2)%3===2;
    drawG(up?'g_cheer':'g_swim',h.gx,h.gy-j+Math.sin(T*2.3)*8,U*(up?.36:.27),{rot:Math.sin(T*2)*.05});}});
  if(st.shark.friend){var sh=st.shark;sh.x+=((VW*.66)-sh.x)*Math.min(1,dt*1.2);list.push({z:VH*.9,f:function(){var w=Math.sin(T*4);spr(Math.floor(T*.8)%2?IM.s_swim:IM.s_sleepy,sh.x,VH*.9+w*6,U*.22,{flip:true,rot:w*.05});}});}
  list.sort(function(a,b){return a.z-b.z;}).forEach(function(o){o.f();});}
function hubTap(x,y){var best=null,bd=1e9;st.npc.forEach(function(n){var p=kpos(n.d),d=Math.hypot(p.x-x,(p.y-U*n.d.h*.1)-y);if(d<bd){bd=d;best=n;}});
  var h=heroPos(),sp=kpos(SPOT);
  if(Math.hypot(sp.x-x,sp.y-40-y)<90){SFX.tap();sparkle(sp.x,sp.y-40,14);startAct('dress');return;}
  if(Math.hypot(h.gx-x,h.gy-y)<U*.14&&Math.hypot(h.gx-x,h.gy-y)<bd){st.g.cheer=1;SFX.giggle();sparkle(h.gx,h.gy,20);say('أحب مملكة الحوريات! 💗','I love the mermaid kingdom!');return;}
  if(Math.hypot(h.kx-x,h.ky-y)<U*.16&&Math.hypot(h.kx-x,h.ky-y)<bd){st.k.laugh=1.4;SFX.giggle();say('إنتي أحلى حورية يا غالية! 🧜‍♀️','You\u2019re the cutest mermaid, Ghalia!');return;}
  if(st.shark.friend&&Math.hypot(st.shark.x-x,VH*.9-y)<U*.15){SFX.boing();bubbles(st.shark.x,VH*.85,12);say('أنا صديقكم القرش! 🦈','I\u2019m your friendly shark!');return;}
  if(best&&bd<U*.22){var p=kpos(best.d);best.spin=1;best.jump=1;SFX.tap();sparkle(p.x,p.y,16);bubbles(p.x,p.y,8);st.g.cheer=.8;
    if(best.d.act)startAct(best.d.act==='queen'?queenAct():best.d.act);else say(best.d.ar,best.d.en);}}
var ACT_INTRO={crown:['يلا نزين تاج الملكة! 👑','Let\u2019s decorate the queen\u2019s crown!'],dance:['حفلة رقص الحوريات! 💃','It\u2019s a mermaid dance party!'],race:['سباق سباحة! 🏁','Time for a swimming race!'],
 memory:['لعبة الصدف السحرية! 🐚','The magic shell memory game!'],dress:['نختار شكل الحورية! 👗','Let\u2019s pick your mermaid look!'],finale:['حفل التتويج الملكي! ✨👑','The royal crowning ceremony!']};
function startAct(a){var i=ACT_INTRO[a];if(i)say(i[0],i[1]);act(null);later(function(){wipe(function(){go(a);});},500);}
/* ---------------- (1) CROWN ---------------- */
var PILE={star:{x:470,y:618},pearl:{x:810,y:618}};
function initCrown(){var b=PROG.bank||{};st={drag:null,pile:{star:Math.max(4,Math.min(8,b.stars||0)),pearl:Math.max(4,Math.min(8,b.pearls||0))},set:[null,null,null,null,null,null,null],done:false,cx:640,cy:290,cw:600,gj:0,qj:0};
  hint('اسحبي النجوم واللولو وحطيها بالتاج 👑');later(function(){say('ساعديني نزين تاجي بالنجوم واللولو اللي جمعتيها! 👑','Help me decorate my crown with the stars and pearls you collected!');},500);}
function sockets(){var w=st.cw,h=w*IM.crown.naturalHeight/IM.crown.naturalWidth;return SOCK.map(function(s,i){return{x:st.cx-w/2+s[0]*w,y:st.cy-h/2+s[1]*h,r:w*(i>=5?.06:.048)};});}
function crown(dt){drawCover(IM['bg-kingdom'],.58,.5);dim(.35);rays(T);st.gj=Math.max(0,st.gj-dt*1.8);st.qj=Math.max(0,st.qj-dt*1.5);
  spr(IM.n_queen,1130,440-Math.sin(st.qj*Math.PI)*60,U*.52,{rot:Math.sin(T*1.3)*.04});
  drawG(st.gj>0||st.done?'g_cheer':'g_hide',160,470-Math.sin(st.gj*Math.PI)*60,U*.42,{rot:Math.sin(T*2)*.04});
  var cy=st.cy+Math.sin(T*1.5)*4;ctx.save();ctx.globalCompositeOperation='lighter';var gr=ctx.createRadialGradient(st.cx,cy,20,st.cx,cy,360);gr.addColorStop(0,'rgba(255,240,180,'+(st.done?.45:.18)+')');gr.addColorStop(1,'rgba(255,240,180,0)');ctx.fillStyle=gr;ctx.fillRect(0,0,VW,VH);ctx.restore();
  drawCrown(st.cx,cy,st.cw,st.set,st.done);
  if(!st.done)sockets().forEach(function(s,i){if(st.set[i])return;ctx.strokeStyle='rgba(255,255,255,'+(.45+.35*Math.sin(T*5+i))+')';ctx.lineWidth=4;ctx.setLineDash([8,6]);ctx.beginPath();ctx.arc(s.x,s.y+(cy-st.cy),s.r*1.05,0,6.283);ctx.stroke();ctx.setLineDash([]);});
  ['star','pearl'].forEach(function(k){var p=PILE[k],n=st.pile[k];ctx.fillStyle='rgba(20,60,130,.6)';ctx.beginPath();ctx.ellipse(p.x,p.y+40,95,26,0,0,6.283);ctx.fill();
    for(var i=Math.min(n,5)-1;i>=0;i--)spr(IM[k],p.x+(i-2)*22,p.y-(i%2)*14,k==='star'?86:70,{rot:k==='star'?Math.sin(T+i)*.2:0,glow:n?'rgba(255,240,170,.8)':null,gb:14});
    bigText('×'+n,p.x+120,p.y,34,'#fff');});
  if(st.drag)spr(IM[st.drag.k],st.drag.x,st.drag.y,st.drag.k==='star'?84:68,{glow:'rgba(255,250,200,.95)',gb:22});
  if(st.done)bigText('👑 تاج يلمع! 👑',640,560,54);}
function crownDown(x,y){if(st.done)return;for(var k in PILE){var p=PILE[k];if(Math.hypot(p.x-x,p.y-y)<95&&st.pile[k]>0){st.drag={k:k,x:x,y:y};SFX.tap();return;}}
  var so=sockets();for(var i=0;i<so.length;i++)if(st.set[i]&&Math.hypot(so[i].x-x,so[i].y-y)<so[i].r*1.4){st.pile[st.set[i]]++;st.set[i]=null;SFX.bubble();return;}
  sparkle(x,y,5);}
function crownMove(x,y){if(st.drag){st.drag.x=x;st.drag.y=y;}}
function crownUp(x,y){var d=st.drag;if(!d)return;st.drag=null;var so=sockets(),bi=-1,bd=1e9;so.forEach(function(s,i){if(st.set[i])return;var dd=Math.hypot(s.x-x,s.y-y);if(dd<bd){bd=dd;bi=i;}});
  if(bi<0||bd>90){SFX.bubble();bubbles(x,y,6);return;}
  st.set[bi]=d.k;st.pile[d.k]--;SFX[d.k]();sparkle(so[bi].x,so[bi].y,16);st.gj=1;MM.crownPlaced=(MM.crownPlaced||0)+1;var n=st.set.filter(Boolean).length;
  if(n===3)say('واو! التاج قاعد يلمع، كملي 🌟','Wow, it\u2019s getting sparkly! Keep going!');
  if(n===7){st.done=true;PROG.crown=st.set.slice();saveProg();flash(600);st.qj=1;hint('');later(function(){st.qj=1;reward('crown',15,'أحلى تاج! شكراً يا غالية 👑','The most beautiful crown! Thank you, Ghalia!');},900);return;}
  if(st.pile.star+st.pile.pearl===0){st.pile.star+=2;st.pile.pearl+=2;say('خذي نجوم ولولو زيادة! 🫧','Here are some extra stars and pearls!');}}
/* ---------------- (2) DANCE PARTY ---------------- */
var MOVES={up:{ic:'⬆️',f:523},left:{ic:'⬅️',f:659},right:{ic:'➡️',f:784},spin:{ic:'🌀',f:988}};
var DPOS={q:{x:300,y:390},g:{x:640,y:440},k:{x:960,y:400}};
function mover(){return{m:null,t:0};}
function moveOff(d,dt){var o={x:0,y:0,r:0,sx:1};if(!d.m)return o;d.t+=dt;var k=Math.min(1,d.t/.62),s=Math.sin(k*Math.PI);
  if(d.m==='up')o.y=-s*100;else if(d.m==='left'){o.x=-s*80;o.r=-s*.28;}else if(d.m==='right'){o.x=s*80;o.r=s*.28;}else if(d.m==='spin'){o.sx=Math.cos(k*Math.PI*2);o.y=-s*24;}
  if(k>=1)d.m=null;return o;}
function initDance(){st={q:mover(),g:mover(),k:mover(),round:0,seq:[],phase:'wait',idx:0,show:null,beat:0,lights:0};
  var u=ui();u.innerHTML='<div class="mmpads">'+Object.keys(MOVES).map(function(m){return'<button class="mmpad off" data-mv="'+m+'">'+MOVES[m].ic+'</button>';}).join('')+'</div>';
  [].forEach.call(u.querySelectorAll('.mmpad'),function(b){b.addEventListener('pointerdown',function(e){e.preventDefault();e.stopPropagation();au();padPress(b.dataset.mv);});});
  hint('شوفي حركات الملكة وبعدين قلديها 💃');later(function(){say('يلا نرقص! شوفي حركاتي وقلديها 💃','Let\u2019s dance! Watch my moves, then copy me!');},400);later(nextRound,3000);}
function setPads(on){[].forEach.call(ui().querySelectorAll('.mmpad'),function(b){b.classList.toggle('off',!on);});}
function nextRound(){st.round++;if(st.round>3){finishDance();return;}var ks=Object.keys(MOVES);st.seq=[];for(var i=0;i<st.round+1;i++){var m;do{m=ks[Math.random()*4|0];}while(i&&m===st.seq[i-1]);st.seq.push(m);}playSeq();}
function playSeq(){st.phase='show';st.idx=0;setPads(false);hint('شوفي الملكة 👀  (جولة '+st.round+' من ٣)');
  st.seq.forEach(function(m,i){later(function(){st.q.m=m;st.q.t=0;st.show=m;tone('triangle',MOVES[m].f,0,.3,.16);sparkle(DPOS.q.x,DPOS.q.y-170,6);},600+i*850);});
  later(function(){st.show=null;st.phase='input';st.idx=0;setPads(true);hint('دورج! اضغطي نفس الحركات بالترتيب 💃');say('دورج يا غالية! 💃','Your turn, Ghalia!');},600+st.seq.length*850);}
function padPress(m){if(scene!=='dance'||st.phase!=='input')return;st.g.m=m;st.g.t=0;tone('triangle',MOVES[m].f,0,.3,.16);later(function(){st.k.m=m;st.k.t=0;},280);
  if(m===st.seq[st.idx]){st.idx++;sparkle(DPOS.g.x,DPOS.g.y-120,10);
    if(st.idx>=st.seq.length){st.phase='wait';setPads(false);SFX.star();MM.danceRounds=st.round;
      var L=[['رهيبة! 🌟','Wonderful!'],['واو! رقص يجنن 💃','Wow, amazing dancing!'],['خالتج ترقص وياج! 🎉','Khala is dancing with you!']][st.round-1];say(L[0],L[1]);later(nextRound,1700);}}
  else{st.phase='wait';setPads(false);SFX.boing();say('أوبس! نعيدها مرة ثانية 😄','Oops! Let\u2019s try that again!');later(playSeq,1600);}}
function finishDance(){st.phase='end';hint('');['q','g','k'].forEach(function(w,i){later(function(){st[w].m='spin';st[w].t=0;},i*150);});later(function(){['q','g','k'].forEach(function(w){st[w].m='up';st[w].t=0;});},800);
  reward('dance',15,'حفلة رقص تجنن! 💃','What an amazing dance party!');}
function dance(dt){drawCover(IM['bg-kingdom'],.58,.5);dim(.42);
  ctx.save();ctx.globalCompositeOperation='lighter';for(var i=0;i<5;i++){var x=VW*(.5+.45*Math.sin(T*.9+i*1.3)),y=VH*(.55+.25*Math.cos(T*.7+i));var g=ctx.createRadialGradient(x,y,0,x,y,170);
    g.addColorStop(0,['rgba(255,90,180,.35)','rgba(90,200,255,.35)','rgba(255,220,90,.32)','rgba(160,110,255,.35)','rgba(90,255,170,.3)'][i]);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,VW,VH);}ctx.restore();
  st.beat-=dt;if(st.beat<0){st.beat=.5;tone('sine',110,55,.18,.12);if(Math.random()<.5)bubbles(Math.random()*VW,VH,2,40);}
  var bob=Math.sin(T*Math.PI*2)*6;
  var oq=moveOff(st.q,dt),og=moveOff(st.g,dt),ok=moveOff(st.k,dt);
  spr(IM.n_queen,DPOS.q.x+oq.x,DPOS.q.y+oq.y+bob,U*.5,{rot:oq.r,sx:oq.sx});
  spr(st.k.m?IM.k_laugh:IM.k_wave,DPOS.k.x+ok.x,DPOS.k.y+ok.y+bob,U*.52,{rot:ok.r,sx:ok.sx});
  drawG('g_cheer',DPOS.g.x+og.x,DPOS.g.y+og.y+bob,U*.44,{rot:og.r,sx:og.sx});
  if(st.show)chip(DPOS.q.x,DPOS.q.y-210,MOVES[st.show].ic+'  شوفي!',{glow:true});
  if(st.phase==='input'||st.phase==='wait'&&st.seq.length){for(var j=0;j<st.seq.length;j++){ctx.fillStyle=j<st.idx?'#ffe46b':'rgba(255,255,255,.45)';ctx.beginPath();ctx.arc(DPOS.g.x+(j-(st.seq.length-1)/2)*34,DPOS.g.y-200,11,0,6.283);ctx.fill();}}
  chip(DPOS.k.x,DPOS.k.y-215,'خالتج تقلدج 😄');}
/* ---------------- (3) SWIM RACE ---------------- */
var RLEN=5200,GX=330;
function initRace(){st={g:{d:0,y:380,v:0,boost:0,anim:0},r:[{k:'n1',d:0,y:210,sp:252,ph:0},{k:'n2',d:0,y:560,sp:242,ph:2}],rings:[],cnt:3.4,go:false,fin:false,place:0,cheered:false,last:3};
  for(var d=650;d<RLEN-250;d+=420)st.rings.push({d:d,y:170+Math.random()*420,done:false,hit:false,glow:0});
  ptr.x=null;ptr.y=null;hint('حركي غالية فوق وتحت ومري من الحلقات عشان تسرعين ✨');later(function(){say('سباق! مري من الحلقات عشان تسرعين 🏁','It\u2019s a race! Swim through the rings to go faster!');},300);}
function drawReef(off){var img=IM['bg-reef'],th=VH,tw=th*img.naturalWidth/img.naturalHeight,i0=Math.floor(off/tw);
  for(var i=i0;i<=i0+Math.ceil(VW/tw)+1;i++){var x=i*tw-off;ctx.save();if(i%2){ctx.translate(x+tw,0);ctx.scale(-1,1);ctx.drawImage(img,0,0,tw,th);}else ctx.drawImage(img,x,0,tw,th);ctx.restore();}}
function ring(x,y,half,gl){ctx.save();ctx.lineWidth=14;ctx.strokeStyle=gl?'#fff6a0':'#ffd34d';ctx.shadowColor='rgba(255,220,120,.9)';ctx.shadowBlur=gl?30:14;ctx.beginPath();
  ctx.ellipse(x,y,26,70,0,half?Math.PI/2:-Math.PI/2,half?Math.PI*1.5:Math.PI/2);ctx.stroke();ctx.lineWidth=5;ctx.strokeStyle='#ff7ab8';ctx.stroke();ctx.restore();}
function race(dt){var g=st.g,cam=g.d-GX;
  if(!st.go&&!st.fin){var c0=Math.ceil(st.cnt);st.cnt-=dt;var c1=Math.ceil(st.cnt);if(c1!==c0&&c1>0)tone('square',440,0,.15,.08);if(st.cnt<=0){st.go=true;tone('square',880,0,.3,.1);SFX.whoosh();say('انطلقي! 🏁','Ready, set, go!');}}
  if(st.go&&!st.fin){var sp=235+g.boost*330;g.boost=Math.max(0,g.boost-dt*.65);g.d+=sp*dt;
    st.r.forEach(function(r){var gap=r.d-g.d,late=g.d>RLEN*.82,s2=late?r.sp:(gap>220?sp*.8:gap<-160?sp*1.12:sp*(.97+.06*Math.sin(T*.9+r.ph)));r.d+=s2*dt;r.y+=Math.sin(T*1.1+r.ph)*24*dt;});
    if(!st.cheered&&g.d>RLEN*.5){st.cheered=true;say('يلا يا غالية! تقدرين! 🦈📣','Go, Ghalia, go! You can do it!');}
    var win=g.d>=RLEN||st.r.some(function(r){return r.d>=RLEN+120;});
    if(g.d>=RLEN){st.fin=true;st.place=1+st.r.filter(function(r){return r.d>g.d;}).length;MM.racePlace=st.place;hint('');flash(500);
      later(function(){if(st.place===1)reward('race',20,'المركز الأول! غالية فازت 🥇','First place! Ghalia wins the race!');else reward('race',12,'سباحة رهيبة! المركز '+(st.place===2?'الثاني 🥈':'الثالث 🥉'),'Great swimming! You came in '+(st.place===2?'second':'third')+' place!');},700);}}
  var ty=g.y,ky=(keys.ArrowDown?1:0)-(keys.ArrowUp?1:0);if(ky)ty=g.y+ky*220;else if(ptr.y!=null)ty=ptr.y;ty=clamp(ty,150,650);g.v+=((ty-g.y)*5-g.v)*Math.min(1,dt*6);g.y+=g.v*dt;
  drawReef(cam*.6);rays(T);ambientBubbles(dt);
  /* finish arch */
  var fx=RLEN-cam;if(fx<VW+200){for(var i=0;i<12;i++){ctx.fillStyle=i%2?'#ffffff':'#ff6fb5';ctx.fillRect(fx-14,i*60,28,60);}chip(fx,110,'🏁 النهاية');
    spr(IM.k_wave,fx+150,330+Math.sin(T*3)*12,U*.42);spr(Math.floor(T*3)%2?IM.s_boo:IM.s_swim,fx+170,600+Math.sin(T*4)*10,U*.22,{flip:true,rot:Math.sin(T*6)*.1});}
  /* shark cheering along the top */
  if(fx>VW){var sx=VW-140+Math.sin(T*.8)*40;spr(Math.floor(T*2)%2?IM.s_boo:IM.s_swim,sx,120+Math.sin(T*3)*10,U*.18,{flip:true,rot:Math.sin(T*5)*.12});if(Math.floor(T*.5)%2)chip(sx-20,40,'📣 يلا غالية!');}
  /* rings: back half, racers, Ghalia, front half */
  st.rings.forEach(function(r){var x=r.d-cam;r.glow=Math.max(0,r.glow-dt*2);if(x>-80&&x<VW+80)ring(x,r.y,true,r.glow>0);
    if(!r.done&&g.d>=r.d){r.done=true;if(Math.abs(g.y-r.y)<75){r.hit=true;r.glow=1;g.boost=1;SFX.star();sparkle(GX,g.y,14);popText(GX+40,g.y-60,'💨 أسرع!','#fff6a0');MM.raceRings=(MM.raceRings||0)+1;}}});
  st.r.forEach(function(r){var x=r.d-cam;spr(IM[r.k],x,r.y,U*.3,{rot:1.33+Math.sin(T*7+r.ph)*.07});if(st.go&&!st.fin&&Math.random()<.3)bubbles(x-70,r.y,1,20);});
  g.anim+=dt*(st.go?8:2);drawG(Math.floor(g.anim)%2?'g_swim2':'g_swim',GX,g.y,U*.25*(1+g.boost*.08),{rot:clamp(g.v/600,-.3,.3)});if(g.boost>0&&Math.random()<.7)bubbles(GX-70,g.y,1,20);
  st.rings.forEach(function(r){var x=r.d-cam;if(x>-80&&x<VW+80)ring(x,r.y,false,r.glow>0);});
  /* progress bar */
  ctx.fillStyle='rgba(10,40,90,.55)';ctx.fillRect(340,672,600,14);var pr=function(d,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(340+600*clamp(d/RLEN,0,1),679,11,0,6.283);ctx.fill();};
  pr(st.r[0].d,'#f5c542');pr(st.r[1].d,'#9b6bff');pr(g.d,'#ff6fb5');
  if(!st.go&&!st.fin)bigText(st.cnt>2.4?'٣':st.cnt>1.4?'٢':st.cnt>.4?'١':'يلا!',640,330,130);}
/* ---------------- (4) SHELL MEMORY ---------------- */
var MEMI=['star','pearl','conch','coral','badge','flower'];
function memPos(i){var c=i%4,r=(i/4)|0;return{x:640+(c-1.5)*190,y:205+r*165};}
function initMemory(){var a=MEMI.concat(MEMI);for(var i=a.length-1;i>0;i--){var j=Math.random()*(i+1)|0,t=a[i];a[i]=a[j];a[j]=t;}
  st={cards:a.map(function(k){return{k:k,open:0,want:0,match:false};}),first:null,lock:false,pairs:0,moves:0,gc:0,kl:0};
  hint('اضغطي على صدفتين ولاقي اللي يشبهون بعض 🐚');later(function(){say('افتحي الصدف ولاقي الأزواج! 🐚','Open the shells and find the matching pairs!');},300);}
function memory(dt){drawCover(IM['bg-kingdom'],.58,.5);dim(.38);rays(T);st.gc=Math.max(0,st.gc-dt*1.5);st.kl=Math.max(0,st.kl-dt);
  drawG(st.gc>0?'g_cheer':'g_hide',120,470-Math.sin(st.gc*Math.PI)*60,U*.42,{rot:Math.sin(T*2)*.04});
  spr(st.kl>0?IM.k_laugh:IM.k_wave,1165,450+Math.sin(T*1.6)*8,U*.5);
  st.cards.forEach(function(c,i){var p=memPos(i);c.open+=(c.want-c.open)*Math.min(1,dt*9);var sx=Math.abs(Math.cos(c.open*Math.PI));if(sx<.04)sx=.04;
    var by=p.y+Math.sin(T*2+i)*4;ctx.save();ctx.translate(p.x,by);ctx.scale(sx,1);
    if(c.match){ctx.shadowColor='rgba(255,240,150,.95)';ctx.shadowBlur=26;}
    if(c.open<.5)spr(IM.clam,0,0,120);else{spr(IM.shell,0,4,138);spr(IM[c.k],0,-6,c.k==='pearl'?50:66);}
    ctx.restore();});
  bigText('🐚 '+st.pairs+' / 6',640,650,36,'#fff');}
function memTap(x,y){if(st.lock||st.pairs>=6)return;for(var i=0;i<st.cards.length;i++){var p=memPos(i),c=st.cards[i];if(Math.abs(p.x-x)<80&&Math.abs(p.y-y)<72){
  if(c.want||c.match)return;c.want=1;SFX.tap();bubbles(p.x,p.y,4);
  if(!st.first){st.first=c;return;}var a=st.first;st.first=null;st.moves++;st.lock=true;
  if(a.k===c.k){later(function(){a.match=c.match=true;st.pairs++;MM.memPairs=st.pairs;SFX.star();sparkle(p.x,p.y,18);st.gc=1;st.lock=false;
      if(st.pairs===6){hint('');reward('memory',15,'لقيتي كل الأزواج! 🐚','You found all the pairs!');}
      else if(st.pairs===3)say('نص الطريق! شاطرة 🌟','Halfway there! Well done!');else say('زوج! 🎉','A match!');},450);}
  else{later(function(){a.want=0;c.want=0;st.lock=false;st.kl=.8;if(Math.random()<.5)say('قريبة! حاولي مرة ثانية 😄','So close! Try again!');},950);}
  return;}}}
/* ---------------- (5) DRESS-UP ---------------- */
function initDress(){st={spin:0};buildDress();hint('اختاري الذيل والنقشة والبلوزة وزينة الراس');later(function(){say('يلا نختار شكل الحورية! 👗','Let\u2019s choose your mermaid look!');},300);}
function swatch(field,v,inner,bg){var on=PROG.look[field]===v?' on':'';return'<button class="mmsw'+on+'" data-f="'+field+'" data-v="'+v+'"'+(bg?' style="background:'+bg+'"':'')+'>'+(inner||'')+'</button>';}
function buildDress(){var L=PROG.look,h='<div class="mmdress">';
  h+='<div class="mmrow"><b>الذيل</b>'+Object.keys(TAILS).map(function(k){return swatch('tail',k,'',TAILS[k].c);}).join('')+'</div>';
  h+='<div class="mmrow"><b>النقشة</b>'+Object.keys(PATS).map(function(k){return swatch('pat',k,PATS[k]);}).join('')+'</div>';
  h+='<div class="mmrow"><b>البلوزة</b>'+Object.keys(TOPS).map(function(k){return swatch('top',k,'',TOPS[k].c);}).join('')+'</div>';
  h+='<div class="mmrow"><b>الراس</b>'+Object.keys(HEADS).filter(function(k){return k!=='royal'||PROG.princess;}).map(function(k){return swatch('head',k,k==='none'?'✖️':'<img src="img/mermaid/'+HEADS[k]+'.webp" alt="">');}).join('')+'</div>';
  h+='<button class="mmdone">خلصت 💗</button></div>';var u=ui();u.innerHTML=h;
  [].forEach.call(u.querySelectorAll('.mmsw'),function(b){b.addEventListener('pointerdown',function(e){e.stopPropagation();});b.addEventListener('click',function(e){e.stopPropagation();au();
    PROG.look[b.dataset.f]=b.dataset.v;saveProg();st.spin=1;SFX.tap();sparkle(400,400,22);MM.dressChanges=(MM.dressChanges||0)+1;
    var L2=[['تجننين! 😍','You look gorgeous!'],['حورية حلوة! 💗','Such a pretty mermaid!'],['واو! يلمع 😍','Wow, so shiny!']];var q=L2[Math.random()*3|0];say(q[0],q[1]);buildDress();});});
  var d=u.querySelector('.mmdone');d.addEventListener('pointerdown',function(e){e.stopPropagation();});d.addEventListener('click',function(e){e.stopPropagation();au();u.innerHTML='';hint('');st.spin=1;
    reward('dress',10,'حورية تجنن! شكلج الجديد بيروح وياج بكل مكان 💗','You look like a beautiful mermaid! Your new look comes with you everywhere!');});}
function dress(dt){drawCover(IM['bg-kingdom'],.58,.5);dim(.35);st.spin=Math.max(0,st.spin-dt*1.6);
  ctx.save();ctx.globalCompositeOperation='lighter';var gr=ctx.createRadialGradient(400,400,40,400,400,330);gr.addColorStop(0,'rgba(255,220,255,.4)');gr.addColorStop(1,'rgba(255,220,255,0)');ctx.fillStyle=gr;ctx.fillRect(0,0,VW,VH);ctx.restore();
  ctx.save();ctx.strokeStyle='rgba(255,230,160,.9)';ctx.lineWidth=10;ctx.beginPath();ctx.ellipse(400,390,215,300,0,0,6.283);ctx.stroke();ctx.restore();
  drawG('g_cheer',400,400+Math.sin(T*2)*8,U*.72,{sx:Math.cos(st.spin*Math.PI*2),rot:Math.sin(T*1.6)*.03});
  spr(IM.k_laugh,110,470+Math.sin(T*1.7)*6,U*.46);if(Math.random()<.08)sparkle(400+(Math.random()-.5)*300,400+(Math.random()-.5)*400,1);}
/* ---------------- (6) FINALE: Princess of the Mermaids ---------------- */
var FIN=[{k:'n1',u:.09,v:.74,h:.32},{k:'n2',u:.2,v:.62,h:.3},{k:'n3',u:.8,v:.74,h:.3},{k:'n5',u:.91,v:.64,h:.31}];
function initFinale(){st={drop:-1,landed:false,title:0,jump:0,kj:0,prevHead:PROG.look.head};hint('');
  later(function(){say('غالية، قلبج طيب وشجاع، وساعدتي كل المملكة 💗','Ghalia, you have a kind and brave heart, and you helped the whole kingdom.');},600);
  later(function(){say('أتوجج أميرة الحوريات! 👑','I crown you Ghalia, Princess of the Mermaids!');st.drop=0;SFX.magic();},5200);
  later(function(){st.landed=true;st.title=1;st.jump=1;st.kj=1;PROG.princess=true;PROG.look.head='royal';PROG.done.finale=true;saveProg();flash(900,'#fff6c8');A.confetti();SFX.star();sparkle(640,300,60);MM.crowned=true;},7400);
  later(function(){st.kj=1;say('هييييه! أنا فخورة فيج يا أميرة غالية! 🎉','Hooray! I\u2019m so proud of you, Princess Ghalia!');A.confetti();},9000);
  later(function(){if(A.ui&&A.ui.addCoins)A.ui.addCoins(30);var r=$('reward');if(r){r.innerHTML='<img src="img/mermaid/pcrown.webp" alt=""><b>غالية أميرة الحوريات 👑</b><i>+30 🪙</i>';r.classList.add('on');later(function(){r.classList.remove('on');},3500);}
    act('نرجع للمملكة 🏰',function(){go('kingdom');});},11500);}
function finale(dt){drawCover(IM['bg-kingdom'],.58,.5);rays(T);ambientBubbles(dt);st.jump=Math.max(0,st.jump-dt*.8);st.kj=Math.max(0,st.kj-dt*1.2);
  if(st.landed&&Math.random()<.3)sparkle(Math.random()*VW,Math.random()*VH*.6,2,['#ffe46b','#ff9ad1','#9ff5ff']);
  FIN.forEach(function(n,i){var j=st.landed?Math.abs(Math.sin(T*4+i))*40:0;spr(IM[n.k],VW*n.u,VH*n.v-j+Math.sin(T*1.8+i)*6,U*n.h,{rot:Math.sin(T*1.2+i)*.05});});
  spr(IM.n_queen,640,300+Math.sin(T*1.4)*6,U*.48);
  var kx=360,ky=470-Math.abs(Math.sin(st.kj*Math.PI*3))*60;spr(st.kj>0?IM.k_laugh:IM.k_wave,kx,ky,U*.5,{rot:Math.sin(T*2)*.05});
  spr(Math.floor(T*2)%2?IM.s_swim:IM.s_boo,940,630+Math.sin(T*3)*8,U*.2,{flip:true,rot:st.landed?T*2%6.283:0});
  var gx=640,gy=520-Math.sin(st.jump*Math.PI)*40,gh=U*.4;drawG('g_cheer',gx,gy,gh,{head:st.landed?'royal':(st.prevHead==='royal'?'none':st.prevHead)});
  if(st.drop>=0&&!st.landed){st.drop=Math.min(1,st.drop+dt/2.2);var hp=gHeadPos('g_cheer',gx,gy,gh),e=1-Math.pow(1-st.drop,3),cx=640,cy=170+(hp.y-170)*e,w=260+(hp.w-260)*e;
    ctx.save();ctx.globalCompositeOperation='lighter';var gr=ctx.createRadialGradient(cx,cy,10,cx,cy,w);gr.addColorStop(0,'rgba(255,240,170,.55)');gr.addColorStop(1,'rgba(255,240,170,0)');ctx.fillStyle=gr;ctx.fillRect(0,0,VW,VH);ctx.restore();
    drawCrown(cx,cy,w,null,true);if(Math.random()<.6)sparkle(cx,cy,2);}
  if(st.title){st.title=Math.min(1,st.title+dt);var s=.8+.2*Math.min(1,st.title)+Math.sin(T*3)*.02;ctx.save();ctx.translate(640,165);ctx.scale(s,s);bigText('👑 غالية أميرة الحوريات 👑',0,0,62);ctx.restore();}}
MM.api={hubTap:function(x,y){hubTap(x,y);},crownDown:function(x,y){crownDown(x,y);},crownMove:function(x,y){crownMove(x,y);},crownUp:function(x,y){crownUp(x,y);},sockets:function(){return sockets();},pile:PILE,padPress:function(m){padPress(m);},memTap:function(x,y){memTap(x,y);},memPos:memPos,queenAct:queenAct,doneCount:doneCount};
function onTap(x,y){if(scene==='lagoon'){var sp=shellPos();if(Math.hypot(sp.x-x,sp.y-y)<sp.r*1.2)startHop();else{SFX.bubble();sparkle(x,y,6);}}
  else if(scene==='kingdom')hubTap(x,y);else if(scene==='crown')crownDown(x,y);else if(scene==='memory')memTap(x,y);
  else if(scene==='dress'){if(Math.hypot(400-x,400-y)<200){st.spin=1;SFX.giggle();say('هههه! 💗','Hee hee!');}}
  else{sparkle(x,y,8);SFX.bubble();}}
/* ---------------- loop ---------------- */
var last=0;
function frame(ts){if(!running)return;var cur=A.getR();if(!cur||cur!==myR||cur.dead){running=false;try{speechSynthesis.cancel();}catch(e){}return;}
  var dt=Math.min(.05,(ts-last)/1000||0);last=ts;T+=dt;
  ctx.setTransform(DPR,0,0,DPR,0,0);ctx.clearRect(0,0,VW,VH);
  try{var fn={lagoon:lagoon,transform:transform,swim:swim,kingdom:kingdom,crown:crown,dance:dance,race:race,memory:memory,dress:dress,finale:finale}[scene];if(fn)fn(dt);}catch(e){console.warn(e);}
  stepP(dt);drawP();
  requestAnimationFrame(frame);}
var assetsReady=false,assetWait=[];
function ensureAssets(fn){if(assetsReady)return fn();assetWait.push(fn);if(assetWait.length>1)return;loadAll(function(){assetsReady=true;var w=assetWait;assetWait=[];w.forEach(function(f){f();});});}
var HUD='<canvas class="mmcv"></canvas>'+
 '<div class="mmtop"><span class="mmchip" data-mm="cStar">⭐ 0/8</span><span class="mmchip" data-mm="cPearl">🫧 0/8</span><span class="mmchip mmprog" data-mm="cProg">🏆 0/5</span></div>'+
 '<div class="mmhint" data-mm="hint"></div><button class="mmact" data-mm="act"></button>'+
 '<button class="mmdash" data-mm="dash" aria-label="انطلقي">💨<b>انطلقي</b></button><div class="mmui" data-mm="ui"></div><button class="mmback" data-mm="back">↩ المملكة 🏰</button><div class="mmreward" data-mm="reward"></div><div class="mmflash" data-mm="flash"></div><div class="mmload" data-mm="load"><b>عالم الحوريات 🧜‍♀️</b><i><s></s></i></div>';
ROOMS.mermaid={name:'عالم الحوريات',color:'url(img/thumbs/mermaid.jpg) center/cover',icon:'',bg:'<div class="mmroom" data-scene="loading">'+HUD+'</div>',tools:[],noCarousel:true,noWalk:true,noWander:true,
  init:function(r){myR=r;running=false;root=A.scene().querySelector('.mmroom');cv=root.querySelector('.mmcv');ctx=cv.getContext('2d');sizeCanvas();bind();P.length=0;
    ensureAssets(function(){if(myR!==r||r.dead)return;var l=$('load');if(l){l.style.opacity=0;A.later(function(){l.remove();},500);}
      var h=(MM._start||'lagoon');if(h==='kingdom'||ACT_INTRO[h])updCounts();MM._start=null;running=true;last=performance.now();go(h);requestAnimationFrame(frame);});}};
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
if(hh[0]==='mermaid'){if(['lagoon','transform','swim','kingdom','crown','dance','race','memory','dress','finale'].indexOf(hh[1])>=0)MM._start=hh[1];setTimeout(function(){A.openRoom('mermaid');},50);}
})();
