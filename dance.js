/* Dance studio for «لعبة غالية» (dance.html).
   Ghalia leads a dance built from 20 moves (+ the Macarena routine); Khala copies her one beat later, mirrored.
   Art: img/dance/{g,k}_<pose>.webp cut from generated pose sheets. Music: original WebAudio instrumental (no recordings).
   Voice: English-only Piper lines in audio/dance/. Arabic appears only as on-screen text. */
(function(){
'use strict';
var META={"g":{"idle":{"w":164,"h":484,"ax":0.504,"lift":0.0},"wave":{"w":189,"h":484,"ax":0.614,"lift":-0.9},"clap":{"w":142,"h":476,"ax":0.52,"lift":-1.7},"jump":{"w":225,"h":426,"ax":0.392,"lift":73.4},"reach":{"w":213,"h":483,"ax":0.44,"lift":11.2},"side":{"w":298,"h":467,"ax":0.505,"lift":6.5},"march":{"w":216,"h":478,"ax":0.533,"lift":3.7},"stomp":{"w":201,"h":479,"ax":0.482,"lift":0.0},"heeltoe":{"w":239,"h":481,"ax":0.592,"lift":-1.9},"freeze":{"w":192,"h":495,"ax":0.437,"lift":-1.9},"shoulder":{"w":200,"h":480,"ax":0.499,"lift":0.0},"kick":{"w":315,"h":480,"ax":0.497,"lift":0.9},"butterfly":{"w":327,"h":480,"ax":0.494,"lift":1.9},"heart":{"w":178,"h":480,"ax":0.501,"lift":-0.9},"point":{"w":228,"h":477,"ax":0.594,"lift":-0.9},"bunny":{"w":191,"h":538,"ax":0.495,"lift":-0.9},"bow":{"w":249,"h":507,"ax":0.364,"lift":0.0},"star":{"w":341,"h":472,"ax":0.503,"lift":4.7},"back":{"w":256,"h":478,"ax":0.503,"lift":1.9},"profile":{"w":127,"h":482,"ax":0.471,"lift":-2.8},"m_down":{"w":186,"h":480,"ax":0.498,"lift":1.6},"m_up":{"w":189,"h":480,"ax":0.493,"lift":0.8},"m_shoulder":{"w":145,"h":481,"ax":0.503,"lift":0.0},"m_head":{"w":199,"h":479,"ax":0.484,"lift":-0.8},"m_hips":{"w":195,"h":479,"ax":0.498,"lift":-0.8}},"k":{"idle":{"w":171,"h":563,"ax":0.501,"lift":0.0},"wave":{"w":217,"h":595,"ax":0.641,"lift":0.0},"clap":{"w":160,"h":557,"ax":0.422,"lift":0.0},"jump":{"w":250,"h":475,"ax":0.405,"lift":130.6},"reach":{"w":233,"h":595,"ax":0.434,"lift":8.3},"side":{"w":264,"h":554,"ax":0.483,"lift":3.9},"march":{"w":236,"h":553,"ax":0.48,"lift":9.7},"stomp":{"w":235,"h":557,"ax":0.482,"lift":0.0},"heeltoe":{"w":210,"h":563,"ax":0.459,"lift":-3.9},"freeze":{"w":233,"h":602,"ax":0.486,"lift":-3.9},"shoulder":{"w":225,"h":560,"ax":0.478,"lift":0.0},"kick":{"w":348,"h":555,"ax":0.461,"lift":3.9},"butterfly":{"w":378,"h":553,"ax":0.498,"lift":1.9},"heart":{"w":209,"h":560,"ax":0.49,"lift":-3.9},"point":{"w":252,"h":584,"ax":0.559,"lift":-2.9},"bunny":{"w":204,"h":528,"ax":0.463,"lift":82.0},"bow":{"w":296,"h":623,"ax":0.338,"lift":-4.2},"star":{"w":409,"h":515,"ax":0.486,"lift":54.7},"back":{"w":322,"h":557,"ax":0.497,"lift":0.0},"profile":{"w":131,"h":563,"ax":0.539,"lift":-4.2},"m_down":{"w":206,"h":565,"ax":0.529,"lift":0.0},"m_up":{"w":194,"h":564,"ax":0.486,"lift":0.0},"m_shoulder":{"w":155,"h":563,"ax":0.47,"lift":0.0},"m_head":{"w":214,"h":560,"ax":0.492,"lift":0.0},"m_hips":{"w":221,"h":557,"ax":0.487,"lift":-0.9}}};
var TARGET={g:480,k:560};
var BPM=116,BEAT=60000/BPM,MAXT=12;
/* move library: id, Arabic label, emoji, colors, steps [beats,pose,{dx,dy,r,f,s,hold}] (dx/dy are fractions of the dancer height, dy up) */
var C1=['#ff7eb6','#e2467f'],C2=['#7fb7ff','#4a6ce0'],C3=['#9ee07a','#3fa65a'],C4=['#c69bff','#7d4fe0'],C5=['#ffc46b','#f08a2a'],C6=['#6ee0d8','#2a9fb4'];
var MOVES=[
 {id:'wave',ar:'لوّحي',e:'👋',c:C1,st:[[1,'wave',{r:-3}],[1,'wave',{r:4,dx:.02}]]},
 {id:'clap',ar:'صفّقي',e:'👏',c:C5,fx:'✨',st:[[.5,'clap'],[.5,'idle'],[.5,'clap'],[.5,'clap',{dy:.03}]]},
 {id:'spin',ar:'لفي',e:'🌀',c:C4,st:[[.5,'profile'],[.5,'back'],[.5,'profile',{f:-1}],[.5,'reach',{dy:.02}]]},
 {id:'jump',ar:'قفزي',e:'🦘',c:C3,st:[[.5,'idle',{s:.96}],[1,'jump',{dy:.1}],[.5,'idle']]},
 {id:'side',ar:'خطوة جانبية',e:'↔️',c:C2,st:[[1,'side',{dx:.09}],[1,'side',{dx:-.09,f:-1}]]},
 {id:'twirl',ar:'دوّري',e:'💫',c:C4,fx:'💫',st:[[.25,'profile'],[.25,'back'],[.25,'profile',{f:-1}],[.25,'butterfly'],[.25,'profile'],[.25,'back'],[.25,'profile',{f:-1}],[.25,'butterfly',{dy:.02}]]},
 {id:'march',ar:'مشي العسكر',e:'🥁',c:C6,st:[[.5,'march'],[.5,'idle'],[.5,'march',{f:-1}],[.5,'idle']]},
 {id:'stomp',ar:'دقّي',e:'🦶',c:C5,st:[[.5,'stomp',{dy:-.005}],[.5,'idle'],[.5,'stomp',{f:-1,dy:-.005}],[.5,'stomp']]},
 {id:'reach',ar:'وصّلي لفوق',e:'🙌',c:C2,st:[[1,'reach',{dy:.02}],[1,'reach',{dy:.04,r:3}]]},
 {id:'heeltoe',ar:'كعب وصبع',e:'👟',c:C1,st:[[.5,'heeltoe'],[.5,'idle'],[.5,'heeltoe',{f:-1}],[.5,'idle']]},
 {id:'freeze',ar:'تجمّدي',e:'❄️',c:C6,fx:'❄️',st:[[.5,'freeze',{r:-4}],[1.5,'freeze',{r:-4,hold:1}]]},
 {id:'shoulder',ar:'هزّ الكتف',e:'🤗',c:C5,st:[[.5,'shoulder',{dy:.02}],[.5,'idle'],[.5,'shoulder',{dy:.02}],[.5,'idle']]},
 {id:'kick',ar:'ركلة ناعمة',e:'🦵',c:C3,st:[[.5,'kick'],[.5,'idle'],[.5,'kick',{f:-1}],[.5,'idle']]},
 {id:'butterfly',ar:'أجنحة الفراشة',e:'🦋',c:C4,fx:'🦋',st:[[1,'butterfly',{r:-4,dy:.03}],[1,'butterfly',{r:4}]]},
 {id:'heart',ar:'يدين قلب',e:'🫶',c:C1,fx:'💗',st:[[1,'heart',{s:1.03}],[1,'heart',{r:5}]]},
 {id:'slide',ar:'انزلقي',e:'🛼',c:C2,st:[[.5,'profile',{dx:.06}],[.5,'profile',{dx:.13}],[.5,'profile',{dx:.06,f:-1}],[.5,'idle']]},
 {id:'point',ar:'أشيري ولمعي',e:'☝️',c:C5,fx:'✨',st:[[1,'point'],[1,'point',{f:-1}]]},
 {id:'bunny',ar:'قفزة الأرنب',e:'🐰',c:C3,fx:'🐰',st:[[.5,'bunny',{dy:.06}],[.5,'bunny'],[.5,'bunny',{dy:.06}],[.5,'bunny']]},
 {id:'bow',ar:'انحناءة باليه',e:'🩰',c:C1,st:[[1,'bow'],[1,'bow',{dy:-.015,r:-4}]]},
 {id:'star',ar:'وقفة النجمة',e:'⭐',c:C5,fx:'⭐',st:[[.5,'jump',{dy:.08}],[1.5,'star',{dy:.02}]]},
 /* Macarena: arms out palms down, palms up, hands to opposite shoulders, behind head, hips, wiggle, jump-turn (16 beats) */
 {id:'macarena',ar:'ماكارينا',e:'💃',c:['#ffb23e','#ff5a6a'],big:1,fx:'🎉',st:[
   [.5,'m_down',{r:-2}],[.5,'m_down',{r:2,s:1.01}],[.5,'m_down',{r:-2}],[.5,'m_down',{r:2}],
   [.5,'m_up',{r:-2}],[.5,'m_up',{r:2,s:1.01}],[.5,'m_up',{r:-2}],[.5,'m_up',{r:2}],
   [1,'m_shoulder',{r:-2}],[1,'m_shoulder',{r:2}],
   [1,'m_head',{r:-2}],[1,'m_head',{r:2}],
   [1,'m_hips',{r:-3}],[1,'m_hips',{r:3}],
   [.5,'m_hips',{r:-7,dx:-.03}],[.5,'m_hips',{r:7,dx:.03}],[.5,'m_hips',{r:-7,dx:-.03}],[.5,'m_hips',{r:7,dx:.03}],
   [.5,'m_hips',{r:-7,dx:-.03}],[.5,'m_hips',{r:7,dx:.03}],
   [.5,'jump',{dy:.08}],[.5,'profile',{dy:.05}],[.5,'back'],[.5,'idle',{s:1.02}]
 ],sub:[0,'ذراع لقدام',2,'كفوف لفوق',4,'على الكتف',6,'ورا الراس',8,'على الخصر',10,'هزّي هزّي',13,'نطّي ولفّي']}
];
var BYID={};MOVES.forEach(function(m){m.beats=m.st.reduce(function(a,s){return a+s[0];},0);BYID[m.id]=m;});
/* ---------- helpers ---------- */
var $=function(s){return document.querySelector(s);};
var body=document.body,stage=$('#stage'),world=$('#world'),dlayer=$('#dancers'),parts=$('#parts'),callout=$('#callout'),sayEl=$('#say'),panel=$('#panel');
var muted=false,W=0,H=0;
function now(){return performance.now();}
function ease(t){return 1-Math.pow(1-t,3);}
/* ---------- voice (English mp3s) ---------- */
var VO={};['letsdance','yourturn','great','copy','hey','add','mac-intro'].concat(MOVES.map(function(m){return 'mv-'+m.id;})).forEach(function(k){var a=new Audio('audio/dance/'+k+'.mp3');a.preload='auto';VO[k]=a;});
var lastVo=null;
function voice(k){if(muted)return;var a=VO[k];if(!a)return;try{if(lastVo&&lastVo!==a){lastVo.pause();}a.currentTime=0;a.volume=1;var p=a.play();if(p&&p.catch)p.catch(function(){});lastVo=a;}catch(e){}}
var sayT=0;
function say(t,ms){sayEl.textContent=t;sayEl.classList.add('on');clearTimeout(sayT);sayT=setTimeout(function(){sayEl.classList.remove('on');},ms||2200);}
function call(t){callout.textContent=t;callout.classList.remove('on');void callout.offsetWidth;callout.classList.add('on');}
/* ---------- WebAudio: sfx + original instrumental ---------- */
var AC=null,master=null;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();var comp=AC.createDynamicsCompressor();master=AC.createGain();master.gain.value=.55;master.connect(comp);comp.connect(AC.destination);}catch(e){AC=null;}}
  if(AC&&AC.state==='suspended')AC.resume();return AC;}
var noiseBuf=null;
function noise(){if(!noiseBuf){var n=AC.sampleRate;noiseBuf=AC.createBuffer(1,n,n);var d=noiseBuf.getChannelData(0);for(var i=0;i<n;i++)d[i]=Math.random()*2-1;}return noiseBuf;}
function env(g,t,a,peak,dec){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+dec);}
function osc(type,f,t,dur,peak,dest,filt){var o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);var n=o;
  if(filt){var bq=AC.createBiquadFilter();bq.type='lowpass';bq.frequency.value=filt;o.connect(bq);n=bq;}n.connect(g);g.connect(dest||master);env(g,t,.005,peak,dur);o.start(t);o.stop(t+dur+.05);return o;}
function kick(t){var o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(48,t+.18);o.connect(g);g.connect(master);env(g,t,.003,.9,.28);o.start(t);o.stop(t+.35);}
function nz(t,type,f,q,peak,dur){var s=AC.createBufferSource();s.buffer=noise();var b=AC.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;var g=AC.createGain();s.connect(b);b.connect(g);g.connect(master);env(g,t,.002,peak,dur);s.start(t,Math.random()*.5);s.stop(t+dur+.05);}
function clapS(t){nz(t,'bandpass',1500,.8,.5,.14);nz(t+.012,'bandpass',1800,.9,.35,.1);}
function hat(t,v){nz(t,'highpass',7500,.7,v||.12,.045);}
function block(t){osc('sine',1250,t,.07,.25);osc('sine',2500,t,.03,.08);}
function sfxPop(){if(muted||!ac())return;var t=AC.currentTime;osc('sine',660,t,.08,.25);osc('sine',990,t+.05,.1,.2);}
function sfxCheer(){if(muted||!ac())return;var t=AC.currentTime;[523,659,784,1047].forEach(function(f,i){osc('triangle',f,t+i*.08,.3,.22);});}
var N=function(m){return 440*Math.pow(2,(m-69)/12);};
/* original progression in F: F - C - Dm - Bb, bouncy pentatonic hook (not based on any existing song) */
var CH=[[65,69,72],[60,64,67],[62,65,69],[58,62,65]],BASS=[41,36,38,34];
var MEL=[[69,72,null,69,67,65,null,67],[64,67,null,72,69,67,64,null],[65,69,72,74,72,null,69,null],[70,69,67,null,65,67,69,null],
         [72,null,74,72,69,null,67,69],[67,64,null,67,72,null,69,67],[69,null,65,69,74,72,69,null],[70,74,72,70,69,67,65,null]];
var mus=null;
function musicStart(atMs,beats,latin){if(muted||!ac())return;var t0=AC.currentTime+(atMs-now())/1000,b=BEAT/1000;
  mus={t0:t0,end:t0+beats*b,next:0,latin:latin,b:b};if(!mus.iv)mus.iv=setInterval(pump,25);pump();}
function musicStop(){if(mus){clearInterval(mus.iv);mus=null;}}
function pump(){if(!mus)return;var la=AC.currentTime+.12,b=mus.b,s=b/4;
  while(mus.t0+mus.next*s<la){var i=mus.next,t=mus.t0+i*s;if(t>=mus.end){musicStop();return;}
    var beat=Math.floor(i/4),sub=i%4,bar=Math.floor(beat/4),inb=beat%4,ch=CH[bar%4];
    if(beat<4){/* count-in: sticks */ if(sub===0)block(t);if(sub===2)hat(t,.08);}
    else{
      var ph=bar-1;
      if(sub===0)kick(t);
      if(sub===0&&(inb===1||inb===3))clapS(t);
      if(sub===2)hat(t,.14);else if(sub%2===1)hat(t,.05);
      if(sub===0||sub===2){var bn=BASS[ph%4]+((inb===2&&sub===2)?12:0);osc('triangle',N(bn+12),t,.18,.35,null,900);osc('sawtooth',N(bn),t,.16,.08,null,500);}
      if(sub===2){ch.forEach(function(m){osc('sawtooth',N(m),t,.12,.045,null,1900);});}
      if(sub%2===0){var mel=MEL[(Math.floor(ph/4)%2)*4+ph%4][inb*2+sub/2];if(mel)osc('triangle',N(mel+12),t,.2,.13);}
      if(mus.latin){var st=(ph%2)*16+inb*4+sub;if([0,6,12,20,24].indexOf(st)>=0)block(t);if(sub===1||sub===3)nz(t,'bandpass',5000,1.5,.05,.05);}
    }
    mus.next++;}}
function finale(atMs){if(muted||!ac())return;var t=AC.currentTime+(atMs-now())/1000;kick(t);clapS(t);[65,69,72,77].forEach(function(m){osc('sawtooth',N(m),t,.9,.06,null,2200);osc('triangle',N(m+12),t,.9,.08);});nz(t,'highpass',6000,.5,.2,.8);}
/* ---------- dancers ---------- */
function mkDancer(who){var el=document.createElement('div');el.className='dancer d'+who;
  el.innerHTML='<div class="shadow"></div><div class="body"><img alt="" draggable="false"></div>';dlayer.appendChild(el);
  return {who:who,el:el,body:el.querySelector('.body'),img:el.querySelector('img'),sh:el.querySelector('.shadow'),H:300,x:0,y:0,steps:[],act:null,
    cur:{dx:0,dy:0,r:0,s:1},from:{dx:0,dy:0,r:0,s:1},pose:'',f:1,mirror:who==='k'};}
var G=mkDancer('g'),K=mkDancer('k'),DS=[G,K];
function setPose(d,p){if(d.pose===p)return;d.pose=p;var m=META[d.who][p],sc=d.H/TARGET[d.who];
  d.img.src='img/dance/'+d.who+'_'+p+'.webp';var w=m.w*sc;d.img.style.width=w+'px';d.img.style.height=(m.h*sc)+'px';d.img.style.left=(-m.ax*w)+'px';d.img.style.bottom=(m.lift*sc)+'px';}
function clearSteps(d){d.steps=[];d.act=null;}
function sched(d,id,t0,mirror){var m=BYID[id],t=t0;m.st.forEach(function(s){var o=s[2]||{};d.steps.push({t0:t,t1:t+s[0]*BEAT,p:s[1],dx:o.dx||0,dy:o.dy||0,r:o.r||0,s:o.s||1,f:o.f||1,hold:!!o.hold,mir:mirror});t+=s[0]*BEAT;});return t;}
var REST={t0:0,t1:0,p:'idle',dx:0,dy:0,r:0,s:1,f:1,rest:1};
var beatOrigin=0,lastBeatI=-1;
function frame(){var t=now();
  DS.forEach(function(d){var st=null;while(d.steps.length&&d.steps[0].t1<=t)d.steps.shift();if(d.steps.length&&d.steps[0].t0<=t)st=d.steps[0];
    var tg=st||REST;if(d.act!==tg){d.from={dx:d.cur.dx,dy:d.cur.dy,r:d.cur.r,s:d.cur.s};d.act=tg;d.actT=t;}
    var k=ease(Math.min(1,(t-d.actT)/(st?Math.min(170,(st.t1-st.t0)*.6):260)));
    ['dx','dy','r','s'].forEach(function(q){d.cur[q]=d.from[q]+(tg[q]-d.from[q])*k;});
    setPose(d,tg.p);
    var sx=1,sy=1,bob=0;
    if(st&&!st.hold){var ph=((t-beatOrigin)/BEAT)%1;if(ph<0)ph+=1;var sq=Math.exp(-ph*9);sy=1-.045*sq;sx=1+.03*sq;bob=Math.sin(Math.PI*ph)*.012;}
    else if(!st){sy=1+.008*Math.sin(t/620+(d.who==='k'?1.7:0));}
    var flip=tg.f*((st&&st.mir)?-1:1);
    var H=d.H,x=d.x+d.cur.dx*H*((st&&st.mir)?-1:1),y=d.y-(d.cur.dy+bob)*H;
    d.el.style.transform='translate3d('+x.toFixed(1)+'px,'+d.y.toFixed(1)+'px,0)';
    d.body.style.transform='translate3d('+(x-d.x).toFixed(1)+'px,'+(y-d.y).toFixed(1)+'px,0) rotate('+(d.cur.r*((st&&st.mir)?-1:1)).toFixed(2)+'deg) scale('+(flip*sx*d.cur.s).toFixed(3)+','+(sy*d.cur.s).toFixed(3)+')';
    d.body.style.transformOrigin='0 100%';d.el.style.transform='translate3d('+d.x.toFixed(1)+'px,'+d.y.toFixed(1)+'px,0)';
    var lift=(d.cur.dy+bob)*H+(META[d.who][tg.p].lift*H/TARGET[d.who]),shs=Math.max(.45,1-lift/(H*.5));
    d.sh.style.transform='translateX('+(x-d.x).toFixed(1)+'px) scale('+(shs*H/300).toFixed(3)+','+(shs*H/300).toFixed(3)+')';d.sh.style.opacity=(.4+.6*shs).toFixed(2);});
  if(body.classList.contains('dancing')){var bi=Math.floor((t-beatOrigin)/BEAT);if(bi!==lastBeatI){lastBeatI=bi;body.classList.add('beat');setTimeout(function(){body.classList.remove('beat');},120);}}
  par+=(parT-par)*.06;world.style.transform='translateX(-50%) translate('+(par*-10).toFixed(1)+'px,0) scale('+wS.toFixed(4)+')';dlayer.style.transform='translateX('+(par*6).toFixed(1)+'px)';
  requestAnimationFrame(frame);}
/* ---------- layout ---------- */
var wS=1,par=0,parT=0;
function layout(){W=innerWidth;H=innerHeight;
  var pr=panel.getBoundingClientRect(),floorY=pr.top-Math.max(8,H*.012),portrait=W<H*0.9;
  var avail=floorY-64,M=floorY-.3*avail;/* mirror base sits a little above the feet so the floor shows */
  wS=Math.max(W/1280,(H-M)/288,M/432);var top=M-432*wS;
  world.style.width='1280px';world.style.height='720px';world.style.top=top+'px';
  var gH=Math.max(120,Math.min(avail*.8,W*(portrait?.66:.36)));
  G.H=gH;K.H=gH*1.16;G.x=W*(portrait?.29:.40);K.x=W*(portrait?.72:.61);G.y=K.y=floorY;
  DS.forEach(function(d){d.pose='';});}
addEventListener('resize',layout);
addEventListener('pointermove',function(e){parT=(e.clientX/Math.max(1,W)-.5)*2;});
/* ---------- particles ---------- */
function burst(em,d,n){var r=stage.getBoundingClientRect();for(var i=0;i<(n||7);i++){var s=document.createElement('span');s.className='pt';s.textContent=em;
  var x=d.x+(Math.random()-.5)*d.H*.6,y=d.y-d.H*(.55+Math.random()*.4);s.style.left=x+'px';s.style.top=y+'px';s.style.fontSize=(18+Math.random()*18)+'px';parts.appendChild(s);
  var dx=(Math.random()-.5)*120,dy=-80-Math.random()*120;
  var a=s.animate([{transform:'translate(0,0) scale(.3)',opacity:0},{transform:'translate('+dx*.3+'px,'+dy*.3+'px) scale(1.1)',opacity:1,offset:.25},{transform:'translate('+dx+'px,'+dy+'px) scale(.8) rotate('+(dx>0?30:-30)+'deg)',opacity:0}],{duration:1300+Math.random()*500,easing:'ease-out'});
  a.onfinish=function(){this.effect.target.remove();};}}
function confetti(){var cols=['#ff5fa8','#ffd36e','#7fb7ff','#9ee07a','#c69bff'];for(var i=0;i<60;i++){var s=document.createElement('i');s.className='pt';
  s.style.cssText='left:'+(Math.random()*W)+'px;top:-20px;width:9px;height:14px;border-radius:2px;background:'+cols[i%5];parts.appendChild(s);
  var a=s.animate([{transform:'translate(0,0) rotate(0)'},{transform:'translate('+((Math.random()-.5)*200)+'px,'+(H*.9)+'px) rotate('+(Math.random()*720)+'deg)'}],{duration:1800+Math.random()*1400,delay:Math.random()*500,easing:'cubic-bezier(.3,.6,.6,1)'});
  a.onfinish=function(){this.effect.target.remove();};}}
/* ---------- UI: library + timeline ---------- */
var lib=$('#lib'),tl=$('#tl'),cnt=$('#cnt'),bPlay=$('#bPlay');
var seq=[];
function bg(m){return '--a:'+m.c[0]+';--b:'+m.c[1];}
MOVES.slice().sort(function(a,b){return (b.big?1:0)-(a.big?1:0);}).forEach(function(m){var b=document.createElement('button');b.className='mv'+(m.big?' big':'');b.dataset.id=m.id;b.setAttribute('style',bg(m));
  b.innerHTML='<span class="e">'+m.e+'</span><b>'+m.ar+'</b>';lib.appendChild(b);
  b.addEventListener('click',function(){if(playing)return;ac();sfxPop();if(seq.length>=MAXT){say('الرقصة كاملة! اضغطي ارقصي ▶');return;}
    seq.push(m.id);renderTl(true);preview(m.id);b.classList.add('pv');setTimeout(function(){b.classList.remove('pv');},400);});});
function renderTl(added){tl.innerHTML='';if(!seq.length){tl.innerHTML='<span class="empty">اضغطي على الحركات عشان تسوين رقصتج 👆</span>';}
  seq.forEach(function(id,i){var m=BYID[id],c=document.createElement('div');c.className='tc'+(m.big?' big':'');c.setAttribute('style',bg(m));c.dataset.i=i;
    c.innerHTML='<span class="e">'+m.e+'</span><s>'+m.ar+'</s><i>'+(i+1)+'</i>';tl.appendChild(c);
    c.addEventListener('click',function(){if(playing)return;sfxPop();seq.splice(i,1);renderTl();});
    if(added&&i===seq.length-1){c.animate([{transform:'scale(.3)',opacity:0},{transform:'scale(1.15)',opacity:1},{transform:'scale(1)'}],{duration:350,easing:'ease-out'});
      var w=$('#tlwrap');w.scrollLeft=-w.scrollWidth;}});
  cnt.textContent=seq.length+' / '+MAXT;}
renderTl();
function preview(id){var m=BYID[id],t=now()+40;beatOrigin=t;clearSteps(G);clearSteps(K);sched(G,id,t,false);sched(K,id,t+BEAT,true);
  call(m.e+' '+m.ar);body.classList.add('co');setTimeout(function(){body.classList.remove('co');},900);voice('mv-'+id);if(m.fx)setTimeout(function(){burst(m.fx,G,5);},200);}
/* ---------- playback ---------- */
var playing=false,timers=[];
function at(ms,fn){timers.push(setTimeout(fn,Math.max(0,ms-now())));}
function stopDance(quiet){timers.forEach(clearTimeout);timers=[];musicStop();playing=false;body.classList.remove('dancing');bPlay.textContent='▶ ارقصي';bPlay.classList.remove('stop');
  clearSteps(G);clearSteps(K);var cs=tl.querySelectorAll('.tc');for(var i=0;i<cs.length;i++)cs[i].classList.remove('now','done');}
function play(){if(playing){stopDance();return;}
  if(!seq.length){voice('add');say('اختاري حركات أول! 👇');return;}
  ac();playing=true;body.classList.add('dancing');bPlay.textContent='⏹ وقفي';bPlay.classList.add('stop');
  var t0=now()+200,b=BEAT;beatOrigin=t0;lastBeatI=-1;clearSteps(G);clearSteps(K);
  var hasMac=seq.indexOf('macarena')>=0,total=4+seq.reduce(function(a,id){return a+BYID[id].beats;},0)+1;
  musicStart(t0,total+3,hasMac);
  voice(hasMac&&seq.every(function(x){return x==='macarena';})?'mac-intro':'letsdance');
  ['٣','٢','١','يلا! 💃'].forEach(function(s,i){at(t0+(i)*b,function(){call(s);});});
  var t=t0+4*b,cs=tl.querySelectorAll('.tc');
  seq.forEach(function(id,i){var m=BYID[id],ts=t;sched(G,id,ts,false);sched(K,id,ts+b,true);
    at(ts,function(){for(var j=0;j<cs.length;j++){cs[j].classList.toggle('now',j===i);if(j<i)cs[j].classList.add('done');}
      try{cs[i].scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});}catch(e){}
      call(m.e+' '+m.ar);if(!(id==='macarena'&&i>0&&seq[i-1]==='macarena'))voice('mv-'+id);else voice('hey');if(m.fx)burst(m.fx,G,5);});
    if(m.sub){for(var k=0;k<m.sub.length;k+=2)(function(bt,lab){at(ts+bt*b+(bt?0:b*.01),function(){if(bt)call(lab);});})(m.sub[k],m.sub[k+1]);}
    if(id==='macarena')at(ts+15*b,function(){burst('🎉',G,6);burst('🎉',K,6);});
    t+=m.beats*b;});
  /* Khala finishes one beat later, then both hit the star finish together */
  var tf=t+b;
  [G,K].forEach(function(d){d.steps.push({t0:tf,t1:tf+.5*b,p:'jump',dx:0,dy:.08,r:0,s:1,f:1,mir:d===K},{t0:tf+.5*b,t1:tf+3*b,p:'star',dx:0,dy:.02,r:0,s:1,f:1,hold:1,mir:d===K});});
  at(tf,function(){finale(now()+b*.5);});
  at(tf+.5*b,function(){for(var j=0;j<cs.length;j++){cs[j].classList.remove('now');cs[j].classList.add('done');}call('⭐ رقصة تجنن! ⭐');confetti();sfxCheer();voice('great');burst('⭐',G,8);burst('💗',K,6);});
  at(tf+3.4*b,function(){stopDance();say('رقصة تجنن يا غالية! 🌟 خالتج قلّدتج بكل الحركات 💗',2600);});}
bPlay.addEventListener('click',function(){sfxPop();play();});
$('#bMac').addEventListener('click',function(){if(playing)return;sfxPop();seq=['macarena','macarena'];renderTl(true);say('يلا نرقص ماكارينا! 💃',1500);setTimeout(play,350);});
$('#bRand').addEventListener('click',function(){if(playing)return;sfxPop();var pool=MOVES.filter(function(m){return !m.big;}).map(function(m){return m.id;});seq=[];
  for(var i=0;i<6;i++){var p=pool.splice(Math.floor(Math.random()*pool.length),1)[0];seq.push(p);}seq.push('star');renderTl(true);say('رقصة جديدة! اضغطي ارقصي ▶',1600);});
$('#bClear').addEventListener('click',function(){if(playing)return;sfxPop();seq=[];renderTl();});
var snd=$('#snd');snd.addEventListener('click',function(){muted=!muted;snd.textContent=muted?'🔇':'🔊';if(muted){musicStop();if(lastVo)lastVo.pause();}});
/* tap the dancers */
G.el.addEventListener('click',function(){if(playing)return;ac();var t=now();beatOrigin=t;clearSteps(G);clearSteps(K);sched(G,'jump',t,false);sched(K,'clap',t+BEAT,true);voice('hey');burst('💗',G,5);say('يلا نرقص يا خالتي! 💃',1500);});
K.el.addEventListener('click',function(){if(playing)return;ac();var t=now();beatOrigin=t;clearSteps(K);sched(K,'heart',t,true);voice('copy');burst('💗',K,5);say('أنا أقلّدج يا غالية! 😄',1500);});
/* idle life: small gestures while waiting */
var IDLE=[['g','wave'],['k','wave'],['g','heart'],['k','clap'],['g','shoulder'],['k','point']];
setInterval(function(){if(playing||G.steps.length||K.steps.length||document.hidden)return;var p=IDLE[Math.floor(Math.random()*IDLE.length)],d=p[0]==='g'?G:K,t=now();beatOrigin=t;sched(d,p[1],t,d===K);},5200);
/* ---------- boot ---------- */
var srcs=['img/dance/studio.webp'];['g','k'].forEach(function(w){Object.keys(META[w]).forEach(function(p){srcs.push('img/dance/'+w+'_'+p+'.webp');});});
var left=srcs.length,booted=false;
function boot(){if(booted)return;booted=true;layout();requestAnimationFrame(frame);var L=$('#loader');L.style.opacity=0;setTimeout(function(){L.remove();},500);
  setTimeout(function(){say('اختاري حركات وسوي رقصتج، وخالتج بتقلّدج! 💃',3200);},700);}
srcs.forEach(function(s){var im=new Image();im.onload=im.onerror=function(){if(--left<=0)boot();};im.src=s;});
setTimeout(boot,6000);
addEventListener('pointerdown',function u(){ac();removeEventListener('pointerdown',u);});
window.DANCE={moves:MOVES,get seq(){return seq;},set seq(v){seq=v.slice();renderTl();},play:play,stop:stopDance,preview:preview,get playing(){return playing;},beat:BEAT};
})();
