/* «عالم الحوريات» menu entry: registers GAME.ROOMS.mermaid (opens mermaid.html) with its illustrated thumbnail. Self-contained. */
(function(){
'use strict';
var A=GAME.api,ROOMS=GAME.ROOMS,ORDER=GAME.ORDER;
ROOMS.mermaid={name:'عالم الحوريات',color:'url(img/thumbs/mermaid.jpg) center/cover',icon:'',bg:'<svg class="bg" viewBox="0 0 1280 720"><rect width="1280" height="720" fill="#3aa7e6"/></svg>',tools:[],noCarousel:true,noWalk:true,noWander:true,
 init:function(){A.sfx.pop();setTimeout(function(){var go=function(){location.href='mermaid.html';};(window.V2&&V2.wipe)?V2.wipe(go,'عالم الحوريات'):go();},150);}};
ORDER.push('mermaid');
function deco(){var cs=document.querySelectorAll('#inner .card[data-room="mermaid"]');for(var i=0;i<cs.length;i++){var c=cs[i];if(c._v2m)continue;c._v2m=1;c.classList.add('v2card');var bg=c.querySelector('.cbg');if(bg)bg.style.background='url(img/thumbs/mermaid.jpg) center/cover';}}
var m=document.getElementById('menu');if(m){deco();new MutationObserver(deco).observe(m,{childList:true,subtree:true});}
})();
