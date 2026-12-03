/* «استوديو الرقص» menu entry: registers GAME.ROOMS.dance (opens dance.html) with its illustrated thumbnail. Self-contained. */
(function(){
'use strict';
var A=GAME.api,ROOMS=GAME.ROOMS,ORDER=GAME.ORDER;
ROOMS.dance={name:'استوديو الرقص',color:'url(img/thumbs/dance.jpg) center/cover',icon:'',bg:'<svg class="bg" viewBox="0 0 1280 720"><rect width="1280" height="720" fill="#f3d9e4"/></svg>',tools:[],noCarousel:true,noWalk:true,noWander:true,
 init:function(){A.sfx.pop();setTimeout(function(){var go=function(){location.href='dance.html';};(window.V2&&V2.wipe)?V2.wipe(go,'استوديو الرقص'):go();},150);}};
ORDER.push('dance');
/* also show the card in the «المميز» and «ألعاب» tabs (menu.js lists those tabs by hand) */
function inject(){var inner=document.getElementById('inner'),on=document.querySelector('#tabs .tab.on');if(!inner||!on)return;var c=on.dataset.c;
  if((c!=='feat'&&c!=='games')||inner.querySelector('.card[data-room="dance"]')||!inner.children.length)return;
  var d=ROOMS.dance,e=document.createElement('div');e.className='card';e.dataset.room='dance';
  e.innerHTML='<div class="cbg" style="background:'+d.color+'"></div><div class="ic">'+d.icon+'</div><div class="shine"></div><b>'+d.name+'</b><i class="cs">✦</i>';
  inner.insertBefore(e,inner.children[1]||null);}
function deco(){inject();var cs=document.querySelectorAll('#inner .card[data-room="dance"]');for(var i=0;i<cs.length;i++){var c=cs[i];if(c._v2d)continue;c._v2d=1;c.classList.add('v2card');var bg=c.querySelector('.cbg');if(bg)bg.style.background='url(img/thumbs/dance.jpg) center/cover';}}
var m=document.getElementById('menu');if(m){deco();new MutationObserver(deco).observe(m,{childList:true,subtree:true});}
})();
