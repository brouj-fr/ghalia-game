/* «استوديو الرقص» — a room INSIDE the main game (same pattern as the toy room): GAME.ROOMS.dance mounts into #scene,
   so the shared top bar (home / reset / music / voice), Khala's speech bubble, coin counter, iris transition and menu all stay.
   Ghalia leads a dance chained from 20 moves + the Macarena; Khala copies her one beat later.
   Art: img/dance/{g,k}_<pose>.webp. Music: original WebAudio instrumental. Voice: English-only mp3s in audio/dance/.
   Arabic appears only as on-screen text. Deep link: index.html#room=dance */
(function(){
'use strict';
var A=GAME.api,ROOMS=GAME.ROOMS,ORDER=GAME.ORDER;
var META={"g":{"idle":{"w":164,"h":484,"ax":0.504,"lift":0.0},"wave":{"w":189,"h":484,"ax":0.614,"lift":-0.9},"clap":{"w":142,"h":476,"ax":0.52,"lift":-1.7},"jump":{"w":225,"h":426,"ax":0.392,"lift":73.4},"reach":{"w":213,"h":483,"ax":0.44,"lift":11.2},"side":{"w":298,"h":467,"ax":0.505,"lift":6.5},"march":{"w":216,"h":478,"ax":0.533,"lift":3.7},"stomp":{"w":201,"h":479,"ax":0.482,"lift":0.0},"heeltoe":{"w":239,"h":481,"ax":0.592,"lift":-1.9},"freeze":{"w":192,"h":495,"ax":0.437,"lift":-1.9},"shoulder":{"w":200,"h":480,"ax":0.499,"lift":0.0},"kick":{"w":315,"h":480,"ax":0.497,"lift":0.9},"butterfly":{"w":327,"h":480,"ax":0.494,"lift":1.9},"heart":{"w":178,"h":480,"ax":0.501,"lift":-0.9},"point":{"w":228,"h":477,"ax":0.594,"lift":-0.9},"bunny":{"w":191,"h":538,"ax":0.495,"lift":-0.9},"bow":{"w":249,"h":507,"ax":0.364,"lift":0.0},"star":{"w":341,"h":472,"ax":0.503,"lift":4.7},"back":{"w":256,"h":478,"ax":0.503,"lift":1.9},"profile":{"w":127,"h":482,"ax":0.471,"lift":-2.8},"m_down":{"w":186,"h":480,"ax":0.498,"lift":1.6},"m_up":{"w":189,"h":480,"ax":0.493,"lift":0.8},"m_shoulder":{"w":145,"h":481,"ax":0.503,"lift":0.0},"m_head":{"w":199,"h":479,"ax":0.484,"lift":-0.8},"m_hips":{"w":195,"h":479,"ax":0.498,"lift":-0.8},"mr1":{"w":164,"h":480,"ax":0.557,"lift":0.8},"mr2":{"w":152,"h":481,"ax":0.518,"lift":0.0},"mr3":{"w":143,"h":480,"ax":0.513,"lift":0.0},"mr4":{"w":176,"h":479,"ax":0.422,"lift":-0.8},"mr5":{"w":195,"h":478,"ax":0.437,"lift":0.0}},"k":{"idle":{"w":171,"h":563,"ax":0.501,"lift":0.0},"wave":{"w":217,"h":595,"ax":0.641,"lift":0.0},"clap":{"w":160,"h":557,"ax":0.422,"lift":0.0},"jump":{"w":250,"h":475,"ax":0.405,"lift":130.6},"reach":{"w":233,"h":595,"ax":0.434,"lift":8.3},"side":{"w":264,"h":554,"ax":0.483,"lift":3.9},"march":{"w":236,"h":553,"ax":0.48,"lift":9.7},"stomp":{"w":235,"h":557,"ax":0.482,"lift":0.0},"heeltoe":{"w":210,"h":563,"ax":0.459,"lift":-3.9},"freeze":{"w":233,"h":602,"ax":0.486,"lift":-3.9},"shoulder":{"w":225,"h":560,"ax":0.478,"lift":0.0},"kick":{"w":348,"h":555,"ax":0.461,"lift":3.9},"butterfly":{"w":378,"h":553,"ax":0.498,"lift":1.9},"heart":{"w":209,"h":560,"ax":0.49,"lift":-3.9},"point":{"w":252,"h":584,"ax":0.559,"lift":-2.9},"bunny":{"w":204,"h":528,"ax":0.463,"lift":82.0},"bow":{"w":296,"h":623,"ax":0.338,"lift":-4.2},"star":{"w":409,"h":515,"ax":0.486,"lift":54.7},"back":{"w":322,"h":557,"ax":0.497,"lift":0.0},"profile":{"w":131,"h":563,"ax":0.539,"lift":-4.2},"m_down":{"w":206,"h":565,"ax":0.529,"lift":0.0},"m_up":{"w":194,"h":564,"ax":0.486,"lift":0.0},"m_shoulder":{"w":155,"h":563,"ax":0.47,"lift":0.0},"m_head":{"w":214,"h":560,"ax":0.492,"lift":0.0},"m_hips":{"w":221,"h":557,"ax":0.487,"lift":-0.9},"mr1":{"w":193,"h":561,"ax":0.6,"lift":0.0},"mr2":{"w":185,"h":560,"ax":0.588,"lift":0.0},"mr3":{"w":152,"h":559,"ax":0.477,"lift":0.0},"mr4":{"w":211,"h":556,"ax":0.524,"lift":0.0},"mr5":{"w":211,"h":553,"ax":0.458,"lift":-0.9}}};
var TARGET={g:480,k:560},BPM=116,BEAT=60000/BPM,MAXT=12,FLOOR=512;
(function(){var l=document.createElement('link');l.rel='stylesheet';l.href='dance.css';document.head.appendChild(l);})();
/* ---------- move library ---------- */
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
 /* Macarena, 16 beats: right arm out, left joins (palms down) / right palm up, left joins / right hand to left shoulder, left joins /
    right hand behind head, left joins / right hand to hip, left joins / hip wiggle / jump-turn. Khala is NOT mirrored here so her right arm moves first too. */
 {id:'macarena',ar:'ماكارينا',e:'💃',c:['#ffb23e','#ff5a6a'],big:1,nm:1,st:[
   [1,'mr1',{r:-2}],[1,'m_down',{r:2}],[1,'mr2',{r:-2}],[1,'m_up',{r:2}],[1,'mr3',{r:-2}],[1,'m_shoulder',{r:2}],[1,'mr4',{r:-2}],[1,'m_head',{r:2}],[1,'mr5',{r:-2}],[1,'m_hips',{r:2}],
   [.5,'m_hips',{r:-7,dx:-.03}],[.5,'m_hips',{r:7,dx:.03}],[.5,'m_hips',{r:-7,dx:-.03}],[.5,'m_hips',{r:7,dx:.03}],[.5,'m_hips',{r:-7,dx:-.03}],[.5,'m_hips',{r:7,dx:.03}],[.5,'m_hips',{r:-7,dx:-.03}],[.5,'m_hips',{r:7,dx:.03}],
   [.5,'jump',{dy:.08}],[.5,'profile',{dy:.05}],[.5,'back'],[.5,'idle',{s:1.02}]
 ],sub:[0,'يمين',1,'شمال',2,'كفوف لفوق',4,'على الكتف',6,'ورا الراس',8,'على الخصر',10,'هزّي هزّي',14,'نطّي ولفّي']}
];
var BYID={};MOVES.forEach(function(m){m.beats=m.st.reduce(function(a,s){return a+s[0];},0);BYID[m.id]=m;});
var $b=function(i){return document.getElementById(i);};
function now(){return performance.now();}
function ease(t){return 1-Math.pow(1-t,3);}
var S=null;/* per-visit state */
function live(){return S&&!S.dead&&S.root.isConnected&&!S.R.dead&&A.getR()===S.R;}
/* ---------- shared-shell settings ---------- */
function voiceOn(){var b=$b('bVoice');return !(b&&b.classList.contains('off'));}
function musicOn(){var b=$b('bMusic');return S&&S.ducked?S.wantMusic:!(b&&b.classList.contains('off'));}
/* ---------- English voice lines ---------- */
var VO={};
function voice(k){if(!voiceOn())return;var a=VO[k];if(!a){a=VO[k]=new Audio('audio/dance/'+k+'.mp3');}try{if(S.lastVo&&S.lastVo!==a)S.lastVo.pause();a.currentTime=0;var p=a.play();if(p&&p.catch)p.catch(function(){});S.lastVo=a;}catch(e){}}
/* ---------- own WebAudio for the instrumental (the game's context is private) ---------- */
var AC=null,master=null,noiseBuf=null;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();var cp=AC.createDynamicsCompressor();master=AC.createGain();master.gain.value=.55;master.connect(cp);cp.connect(AC.destination);}catch(e){AC=null;}}
  if(AC&&AC.state==='suspended')AC.resume();return AC;}
function noise(){if(!noiseBuf){var n=AC.sampleRate;noiseBuf=AC.createBuffer(1,n,n);var d=noiseBuf.getChannelData(0);for(var i=0;i<n;i++)d[i]=Math.random()*2-1;}return noiseBuf;}
function env(g,t,a,pk,dec){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(pk,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+dec);}
function osc(type,f,t,dur,pk,filt){var o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);var n=o;
  if(filt){var bq=AC.createBiquadFilter();bq.type='lowpass';bq.frequency.value=filt;o.connect(bq);n=bq;}n.connect(g);g.connect(master);env(g,t,.005,pk,dur);o.start(t);o.stop(t+dur+.05);}
function kick(t){var o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(48,t+.18);o.connect(g);g.connect(master);env(g,t,.003,.9,.28);o.start(t);o.stop(t+.35);}
function nz(t,type,f,q,pk,dur){var s=AC.createBufferSource();s.buffer=noise();var b=AC.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;var g=AC.createGain();s.connect(b);b.connect(g);g.connect(master);env(g,t,.002,pk,dur);s.start(t,Math.random()*.5);s.stop(t+dur+.05);}
function clapS(t){nz(t,'bandpass',1500,.8,.5,.14);nz(t+.012,'bandpass',1800,.9,.35,.1);}
function hat(t,v){nz(t,'highpass',7500,.7,v||.12,.045);}
function block(t){osc('sine',1250,t,.07,.25);osc('sine',2500,t,.03,.08);}
var N=function(m){return 440*Math.pow(2,(m-69)/12);};
/* original progression in F (F - C - Dm - Bb) with a bouncy pentatonic hook; not based on any existing song */
var CH=[[65,69,72],[60,64,67],[62,65,69],[58,62,65]],BASS=[41,36,38,34];
var MEL=[[69,72,null,69,67,65,null,67],[64,67,null,72,69,67,64,null],[65,69,72,74,72,null,69,null],[70,69,67,null,65,67,69,null],
         [72,null,74,72,69,null,67,69],[67,64,null,67,72,null,69,67],[69,null,65,69,74,72,69,null],[70,74,72,70,69,67,65,null]];
var mus=null;
function musicStart(atMs,beats,latin){if(!musicOn()||!ac())return;var t0=AC.currentTime+(atMs-now())/1000;
  mus={t0:t0,end:t0+beats*BEAT/1000,next:0,latin:latin,b:BEAT/1000};mus.iv=setInterval(pump,25);pump();}
function musicStop(){if(mus){clearInterval(mus.iv);mus=null;}}
function pump(){if(!mus)return;var la=AC.currentTime+.12,s=mus.b/4;
  while(mus.t0+mus.next*s<la){var i=mus.next,t=mus.t0+i*s;if(t>=mus.end){musicStop();return;}
    var beat=Math.floor(i/4),sub=i%4,bar=Math.floor(beat/4),inb=beat%4,ch=CH[bar%4];
    if(beat<4){if(sub===0)block(t);if(sub===2)hat(t,.08);}
    else{var ph=bar-1;
      if(sub===0)kick(t);
      if(sub===0&&(inb===1||inb===3))clapS(t);
      if(sub===2)hat(t,.14);else if(sub%2===1)hat(t,.05);
      if(sub===0||sub===2){var bn=BASS[ph%4]+((inb===2&&sub===2)?12:0);osc('triangle',N(bn+12),t,.18,.35,900);osc('sawtooth',N(bn),t,.16,.08,500);}
      if(sub===2){ch.forEach(function(m){osc('sawtooth',N(m),t,.12,.045,1900);});}
      if(sub%2===0){var mel=MEL[(Math.floor(ph/4)%2)*4+ph%4][inb*2+sub/2];if(mel)osc('triangle',N(mel+12),t,.2,.13);}
      if(mus.latin){var st=(ph%2)*16+inb*4+sub;if([0,6,12,20,24].indexOf(st)>=0)block(t);if(sub===1||sub===3)nz(t,'bandpass',5000,1.5,.05,.05);}}
    mus.next++;}}
function finale(atMs){if(!musicOn()||!ac())return;var t=AC.currentTime+(atMs-now())/1000;kick(t);clapS(t);[65,69,72,77].forEach(function(m){osc('sawtooth',N(m),t,.9,.06,2200);osc('triangle',N(m+12),t,.9,.08);});nz(t,'highpass',6000,.5,.2,.8);}
/* ---------- mount ---------- */
function mount(R){
  var root=A.scene().querySelector('.dnroom');
  S={root:root,R:R,dead:false,seq:[],playing:false,timers:[],pt:[],beatOrigin:0,lastBeat:-1,lastVo:null,ducked:false,wantMusic:true,off:0,maxOff:0,earned:false};
  root.innerHTML='<img class="dnbg" src="img/dance/studio.webp" alt="" draggable="false"><div class="dnbeams"><i class="bm b1"></i><i class="bm b2"></i><i class="bm b3"></i><i class="bm b4"></i></div><div class="dnglow"></div>'+
   '<div class="dndancers"></div><div class="dnparts"></div><div class="dncall"></div>'+
   '<div class="dnpanel"><div class="dnlibw"><button class="dnar l" aria-label="التالي">&#10094;</button><div class="dnstrip"><div class="dninner"></div></div><button class="dnar r" aria-label="السابق">&#10095;</button></div>'+
   '<div class="dnrow2"><div class="dntl"></div><span class="dncnt"></span><button class="dnb play">▶ ارقصي</button><button class="dnb mac">💃 ماكارينا</button><button class="dnb sm rand" aria-label="رقصة عشوائية">🎲</button><button class="dnb sm clr" aria-label="مسح">🗑</button></div></div>';
  var q=function(s){return root.querySelector(s);};
  S.dl=q('.dndancers');S.parts=q('.dnparts');S.callEl=q('.dncall');S.strip=q('.dnstrip');S.inner=q('.dninner');S.tl=q('.dntl');S.cnt=q('.dncnt');S.bPlay=q('.dnb.play');
  S.G=mkDancer('g',470,320);S.K=mkDancer('k',810,371);S.DS=[S.G,S.K];
  buildLib();renderTl();
  S.bPlay.addEventListener('click',function(){A.sfx.pick();play();});
  q('.dnb.mac').addEventListener('click',function(){if(S.playing)return;A.sfx.pick();S.seq=['macarena','macarena'];renderTl(true);A.say('يلا نرقص ماكارينا! 💃');S.timers.push(setTimeout(play,350));});
  q('.dnb.rand').addEventListener('click',function(){if(S.playing)return;A.sfx.pick();var pool=MOVES.filter(function(m){return !m.big;}).map(function(m){return m.id;});S.seq=[];
    for(var i=0;i<6;i++)S.seq.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);S.seq.push('star');renderTl(true);A.say('رقصة جديدة! اضغطي ارقصي ▶');});
  q('.dnb.clr').addEventListener('click',function(){if(S.playing)return;A.sfx.pick();S.seq=[];renderTl();});
  S.G.el.addEventListener('click',function(){if(S.playing)return;ac();var t=now();S.beatOrigin=t;clear(S.G);clear(S.K);sched(S.G,'jump',t,false);sched(S.K,'clap',t+BEAT,true);voice('hey');burst('💗',S.G,5);A.say('يلا نرقص يا خالتي! 💃');});
  S.K.el.addEventListener('click',function(){if(S.playing)return;ac();var t=now();S.beatOrigin=t;clear(S.K);sched(S.K,'heart',t,true);voice('copy');burst('💗',S.K,5);A.say('أنا أقلّدج يا غالية! 😄');});
  var IDLE=[['g','wave'],['k','wave'],['g','heart'],['k','clap'],['g','shoulder'],['k','point']];
  S.timers.push(setInterval(function(){if(!live()||S.playing||S.G.steps.length||S.K.steps.length||document.hidden)return;var p=IDLE[Math.floor(Math.random()*IDLE.length)],d=p[0]==='g'?S.G:S.K,t=now();S.beatOrigin=t;sched(d,p[1],t,d===S.K);},5200));
  R.def.onReset=function(){stopDance();};
  var left=0,srcs=['img/dance/studio.webp'];['g','k'].forEach(function(w){Object.keys(META[w]).forEach(function(p){srcs.push('img/dance/'+w+'_'+p+'.webp');});});
  srcs.forEach(function(s){var im=new Image();im.src=s;});
  A.say('اختاري حركات وسوي رقصتج، وخالتج بتقلّدج! 💃');
  var me=S;requestAnimationFrame(function(){frame(me);});
}
function cleanup(){if(!S)return;S.dead=true;S.playing=false;S.timers.concat(S.pt).forEach(function(t){clearTimeout(t);clearInterval(t);});musicStop();if(S.lastVo)try{S.lastVo.pause();}catch(e){}unduck();}
function duck(){var b=$b('bMusic');if(b&&!b.classList.contains('off')){S.wantMusic=true;b.click();S.ducked=true;}else S.wantMusic=false;}
function unduck(){var b=$b('bMusic');if(S&&S.ducked){S.ducked=false;if(b&&b.classList.contains('off'))b.click();}}
/* ---------- dancers ---------- */
function mkDancer(who,x,H){var el=document.createElement('div');el.className='dancer d'+who;
  el.innerHTML='<div class="shadow"></div><div class="body"><img alt="" draggable="false"></div>';S.dl.appendChild(el);
  return {who:who,el:el,body:el.querySelector('.body'),img:el.querySelector('img'),sh:el.querySelector('.shadow'),H:H,x:x,y:FLOOR,steps:[],act:null,cur:{dx:0,dy:0,r:0,s:1},from:{dx:0,dy:0,r:0,s:1},pose:'',actT:0};}
function setPose(d,p){if(d.pose===p)return;d.pose=p;var m=META[d.who][p],sc=d.H/TARGET[d.who];
  d.img.src='img/dance/'+d.who+'_'+p+'.webp';var w=m.w*sc;d.img.style.width=w+'px';d.img.style.height=(m.h*sc)+'px';d.img.style.left=(-m.ax*w)+'px';d.img.style.bottom=(m.lift*sc)+'px';}
function clear(d){d.steps=[];d.act=null;}
function sched(d,id,t0,mir){var m=BYID[id],t=t0;m.st.forEach(function(s){var o=s[2]||{};d.steps.push({t0:t,t1:t+s[0]*BEAT,p:s[1],dx:o.dx||0,dy:o.dy||0,r:o.r||0,s:o.s||1,f:o.f||1,hold:!!o.hold,mir:mir});t+=s[0]*BEAT;});return t;}
var REST={p:'idle',dx:0,dy:0,r:0,s:1,f:1};
function frame(me){if(!S||S!==me||S.dead)return;if(!live()){cleanup();return;}var t=now(),root=S.root;
  S.DS.forEach(function(d){var st=null;while(d.steps.length&&d.steps[0].t1<=t)d.steps.shift();if(d.steps.length&&d.steps[0].t0<=t)st=d.steps[0];
    var tg=st||REST;if(d.act!==tg){d.from={dx:d.cur.dx,dy:d.cur.dy,r:d.cur.r,s:d.cur.s};d.act=tg;d.actT=t;}
    var k=ease(Math.min(1,(t-d.actT)/(st?Math.min(170,(st.t1-st.t0)*.6):260)));
    ['dx','dy','r','s'].forEach(function(q){d.cur[q]=d.from[q]+(tg[q]-d.from[q])*k;});
    setPose(d,tg.p);
    var sx=1,sy=1,bob=0;
    if(st&&!st.hold){var ph=((t-S.beatOrigin)/BEAT)%1;if(ph<0)ph+=1;var sq=Math.exp(-ph*9);sy=1-.045*sq;sx=1+.03*sq;bob=Math.sin(Math.PI*ph)*.012;}
    else if(!st){sy=1+.008*Math.sin(t/620+(d.who==='k'?1.7:0));}
    var mir=st&&st.mir?-1:1,flip=tg.f*mir,H=d.H,x=d.cur.dx*H*mir,y=-(d.cur.dy+bob)*H;
    d.el.style.transform='translate3d('+d.x+'px,'+d.y+'px,0)';
    d.body.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0) rotate('+(d.cur.r*mir).toFixed(2)+'deg) scale('+(flip*sx*d.cur.s).toFixed(3)+','+(sy*d.cur.s).toFixed(3)+')';
    var lift=(d.cur.dy+bob)*H+(META[d.who][tg.p].lift*H/TARGET[d.who]),shs=Math.max(.45,1-lift/(H*.5));
    d.sh.style.transform='translateX('+x.toFixed(1)+'px) scale('+(shs*H/300).toFixed(3)+','+(shs*H/300).toFixed(3)+')';d.sh.style.opacity=(.4+.6*shs).toFixed(2);});
  if(S.playing){var bi=Math.floor((t-S.beatOrigin)/BEAT);if(bi!==S.lastBeat){S.lastBeat=bi;root.classList.add('beat');setTimeout(function(){root.classList.remove('beat');},120);}}
  requestAnimationFrame(function(){frame(me);});}
/* ---------- particles ---------- */
function burst(em,d,n){if(!S||S.dead)return;for(var i=0;i<(n||7);i++)puff(em,d);}
function puff(em,d){var s=document.createElement('span');s.className='pt';s.textContent=em;
  var x=d.x+(Math.random()-.5)*d.H*.7,y=d.y-d.H*(.5+Math.random()*.5);s.style.left=x+'px';s.style.top=y+'px';s.style.fontSize=(22+Math.random()*16)+'px';S.parts.appendChild(s);
  var dx=(Math.random()-.5)*200,dy=-100-Math.random()*130;
  var a=s.animate([{transform:'translate(0,0) scale(.3)',opacity:0},{transform:'translate('+dx*.3+'px,'+dy*.3+'px) scale(1.1)',opacity:1,offset:.25},{transform:'translate('+dx+'px,'+dy+'px) scale(.8) rotate('+(dx>0?30:-30)+'deg)',opacity:0}],{duration:1200+Math.random()*500,easing:'ease-out',fill:'forwards'});
  a.onfinish=function(){s.remove();};}
function call(txt){var c=S.callEl;c.textContent=txt;c.classList.remove('on');void c.offsetWidth;c.classList.add('on');}
/* ---------- library strip (drag + arrows, like the main menu: native scroll is disabled in the game shell) ---------- */
function setOff(v,anim){S.off=Math.max(0,Math.min(S.maxOff,v));S.inner.style.transition=anim?'transform .35s ease-out':'none';S.inner.style.transform='translateX('+S.off+'px)';}
function buildLib(){var inner=S.inner,strip=S.strip,root=S.root;
  MOVES.slice().sort(function(a,b){return (b.big?1:0)-(a.big?1:0);}).forEach(function(m){var b=document.createElement('div');b.className='mv'+(m.big?' big':'');b.dataset.id=m.id;b.setAttribute('style','--a:'+m.c[0]+';--b:'+m.c[1]);
    b.innerHTML='<span class="e">'+m.e+'</span><b>'+m.ar+'</b>';inner.appendChild(b);});
  requestAnimationFrame(function(){S.maxOff=Math.max(0,inner.scrollWidth-strip.clientWidth);setOff(0);});
  var drag=null;
  strip.addEventListener('pointerdown',function(e){e.preventDefault();drag={x:A.toStage(e).x,o:S.off,moved:false,id:e.pointerId};try{strip.setPointerCapture(e.pointerId);}catch(_){}});
  strip.addEventListener('pointermove',function(e){if(!drag||e.pointerId!==drag.id)return;var dx=A.toStage(e).x-drag.x;if(Math.abs(dx)>10)drag.moved=true;if(drag.moved)setOff(drag.o+dx);});
  strip.addEventListener('pointerup',function(e){if(!drag||e.pointerId!==drag.id)return;var d=drag;drag=null;if(d.moved)return;try{strip.releasePointerCapture(e.pointerId);}catch(_){}
    var t=document.elementFromPoint(e.clientX,e.clientY),c=t&&t.closest&&t.closest('.mv');if(c)pickMove(c);});
  strip.addEventListener('pointercancel',function(){drag=null;});
  root.querySelector('.dnar.l').addEventListener('click',function(){A.sfx.pick();setOff(S.off+420,true);});
  root.querySelector('.dnar.r').addEventListener('click',function(){A.sfx.pick();setOff(S.off-420,true);});}
function pickMove(card){if(S.playing)return;var id=card.dataset.id,m=BYID[id];A.sfx.pop();ac();
  if(S.seq.length>=MAXT){A.say('الرقصة كاملة! اضغطي ارقصي ▶');return;}
  S.seq.push(id);renderTl(true);preview(id);card.animate([{transform:'scale(1)'},{transform:'scale(.9)'},{transform:'scale(1.06)'},{transform:'scale(1)'}],{duration:260});}
function renderTl(added){var tl=S.tl;tl.innerHTML='';if(!S.seq.length){tl.innerHTML='<span class="empty">اضغطي على الحركات عشان تسوين رقصتج 👆</span>';}
  S.seq.forEach(function(id,i){var m=BYID[id],c=document.createElement('div');c.className='tc'+(m.big?' big':'');c.setAttribute('style','--a:'+m.c[0]+';--b:'+m.c[1]);c.dataset.i=i;
    c.innerHTML='<span class="e">'+m.e+'</span><i>'+(i+1)+'</i>';tl.appendChild(c);
    c.addEventListener('click',function(){if(S.playing)return;A.sfx.pick();S.seq.splice(i,1);renderTl();});
    if(added&&i===S.seq.length-1)c.animate([{transform:'scale(.3)',opacity:0},{transform:'scale(1.15)',opacity:1},{transform:'scale(1)'}],{duration:350,easing:'ease-out'});});
  S.cnt.textContent=S.seq.length+' / '+MAXT;}
function preview(id){var m=BYID[id],t=now()+40;S.beatOrigin=t;clear(S.G);clear(S.K);sched(S.G,id,t,false);sched(S.K,id,t+BEAT,!m.nm);
  call(m.e+' '+m.ar);voice('mv-'+id);if(m.fx)S.timers.push(setTimeout(function(){burst(m.fx,S.G,5);},200));}
/* ---------- playback ---------- */
function at(ms,fn){S.pt.push(setTimeout(function(){if(live())fn();},Math.max(0,ms-now())));}
function stopDance(){if(!S)return;S.pt.forEach(clearTimeout);S.pt=[];musicStop();S.playing=false;S.root.classList.remove('dancing');S.bPlay.textContent='▶ ارقصي';S.bPlay.classList.remove('stop');
  clear(S.G);clear(S.K);var cs=S.tl.querySelectorAll('.tc');for(var i=0;i<cs.length;i++)cs[i].classList.remove('now','done');unduck();}
function play(){if(S.playing){stopDance();return;}
  if(!S.seq.length){voice('add');A.say('اختاري حركات أول! 👇');return;}
  ac();S.playing=true;S.root.classList.add('dancing');S.bPlay.textContent='⏹ وقفي';S.bPlay.classList.add('stop');
  var wasOff=$b('bMusic').classList.contains('off');duck();
  var t0=now()+200,b=BEAT;S.beatOrigin=t0;S.lastBeat=-1;clear(S.G);clear(S.K);
  var hasMac=S.seq.indexOf('macarena')>=0,total=4+S.seq.reduce(function(a,id){return a+BYID[id].beats;},0)+1;
  if(wasOff)A.say('الموسيقى مطفّية 🎵 شغّليها من الزر فوق');
  musicStart(t0,total+3,hasMac);
  voice(hasMac&&S.seq.every(function(x){return x==='macarena';})?'mac-intro':'letsdance');
  ['٣','٢','١','يلا! 💃'].forEach(function(s,i){at(t0+i*b,function(){call(s);});});
  var t=t0+4*b,cs=S.tl.querySelectorAll('.tc');
  S.seq.forEach(function(id,i){var m=BYID[id],ts=t;sched(S.G,id,ts,false);sched(S.K,id,ts+b,!m.nm);
    at(ts,function(){for(var j=0;j<cs.length;j++){cs[j].classList.toggle('now',j===i);if(j<i)cs[j].classList.add('done');}
      call(m.e+' '+m.ar);if(id==='macarena'&&i>0&&S.seq[i-1]==='macarena')voice('hey');else voice('mv-'+id);if(m.fx)burst(m.fx,S.G,5);});
    if(m.sub){for(var k=0;k<m.sub.length;k+=2)(function(bt,lab){if(bt)at(ts+bt*b,function(){call(lab);});})(m.sub[k],m.sub[k+1]);}
    if(id==='macarena')at(ts+15*b,function(){burst('🎉',S.G,4);burst('🎉',S.K,4);});
    t+=m.beats*b;});
  var tf=t+b;
  [S.G,S.K].forEach(function(d){d.steps.push({t0:tf,t1:tf+.5*b,p:'jump',dx:0,dy:.08,r:0,s:1,f:1,mir:d===S.K},{t0:tf+.5*b,t1:tf+3*b,p:'star',dx:0,dy:.02,r:0,s:1,f:1,hold:1,mir:d===S.K});});
  at(tf,function(){finale(now()+b*.5);});
  at(tf+.5*b,function(){for(var j=0;j<cs.length;j++){cs[j].classList.remove('now');cs[j].classList.add('done');}call('⭐ رقصة تجنن! ⭐');A.confetti();A.sfx.tada();voice('great');burst('⭐',S.G,8);burst('💗',S.K,6);
    if(S.seq.length>=4&&A.ui&&A.ui.addCoins){A.ui.addCoins(5,640,300);}});
  at(tf+3.4*b,function(){stopDance();A.say('رقصة تجنن يا غالية! 🌟 خالتج قلّدتج بكل الحركات 💗');});}
/* ---------- room registration ---------- */
ROOMS.dance={name:'استوديو الرقص',color:'url(img/thumbs/dance.jpg) center/cover',icon:'<img src="img/thumbs/dance.jpg" alt="" draggable="false" style="width:100%;height:100%;object-fit:cover;border-radius:50%">',
 bg:'<div class="dnroom"></div>',tools:[],noCarousel:true,noWalk:true,noWander:true,charH:300,
 init:function(R){if(S)cleanup();A.sfx.sparkle();mount(R);}};
ORDER.push('dance');
window.DANCE={moves:MOVES,beat:BEAT,get seq(){return S?S.seq:[];},set seq(v){if(S){S.seq=v.slice();renderTl();}},play:function(){if(S)play();},stop:function(){stopDance();},get playing(){return !!(S&&S.playing);}};
/* menu card: illustrated thumbnail, shown in the featured / games tabs too (menu.js lists those by hand) */
function inject(){var inner=document.getElementById('inner'),on=document.querySelector('#tabs .tab.on');if(!inner||!on)return;var c=on.dataset.c;
  if((c!=='feat'&&c!=='games')||inner.querySelector('.card[data-room="dance"]')||!inner.children.length)return;
  var d=ROOMS.dance,e=document.createElement('div');e.className='card';e.dataset.room='dance';
  e.innerHTML='<div class="cbg" style="background:'+d.color+'"></div><div class="ic">'+d.icon+'</div><div class="shine"></div><b>'+d.name+'</b><i class="cs">✦</i>';
  inner.insertBefore(e,inner.children[1]||null);}
function deco(){inject();var cs=document.querySelectorAll('#inner .card[data-room="dance"]');for(var i=0;i<cs.length;i++){var c=cs[i];if(c._v2d)continue;c._v2d=1;c.classList.add('v2card');var bg=c.querySelector('.cbg');if(bg)bg.style.background='url(img/thumbs/dance.jpg) center/cover';}}
var m=document.getElementById('menu');if(m){deco();new MutationObserver(deco).observe(m,{childList:true,subtree:true});}
/* deep link (index.html#room=dance): shop.js' router runs before this file loads, so handle it here */
function route(){if(/^#room=dance$/.test(location.hash))setTimeout(function(){try{A.openRoom('dance');}catch(e){}},80);}
route();addEventListener('hashchange',route);
})();
