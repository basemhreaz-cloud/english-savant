/* KG stage assessment inside the app: #/assess/kg1 and #/assess/kg2 mount the same
   kg-checks quiz the legacy pages use. The generated doc for those routes only
   carries a "loading revision" line, so nothing ever rendered the quiz. */
(function(){
'use strict';
var SRC='../assets/kg1/checks/kg-checks.js';
var CSS='../assets/kg1/checks/kg-checks.css';
function gradeFor(){
  var h=(location.hash||'').replace(/^#/,'');
  var m=h.match(/^\/assess\/(kg[12])$/i);
  return m ? (m[1].toLowerCase()==='kg2' ? '2' : '1') : null;
}
function css(){
  if(document.querySelector('link[data-kg-checks]')) return;
  var l=document.createElement('link');
  l.rel='stylesheet'; l.href=CSS; l.setAttribute('data-kg-checks','1');
  document.head.appendChild(l);
}
function mount(){
  var g=gradeFor(); if(!g) return;
  var main=document.getElementById('ds-main'); if(!main) return;
  var old=main.querySelector('.kg-checks');
  if(old && old.getAttribute('data-grade')===g && old.getAttribute('data-mounted')==='1') return;
  if(old) old.parentNode.removeChild(old);
  [].forEach.call(main.querySelectorAll('p,span,div'),function(el){
    if(!el.children.length && /بنحمّل المراجعة|Loading revision/.test(el.textContent)) el.parentNode.removeChild(el);
  });
  var sec=document.createElement('section');
  sec.className='container kg-checks';
  sec.setAttribute('data-grade',g);
  sec.setAttribute('data-mode','assessment');
  sec.setAttribute('data-mounted','1');
  var line=document.createElement('p'); line.textContent='بنحمّل المراجعة…';
  sec.appendChild(line);
  main.appendChild(sec);
  css();
  var s=document.createElement('script');
  window.__kgBoot=(window.__kgBoot||0)+1;
  s.src=SRC+'?v=20261208-kg'+window.__kgBoot;
  s.async=false;
  document.body.appendChild(s);
}
document.addEventListener('ds:rendered',function(){setTimeout(mount,0)});
window.addEventListener('hashchange',function(){setTimeout(mount,30)});
setTimeout(mount,0);
})();
