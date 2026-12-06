/* ENGLISH SAVANT · bidi runs: every English run reads LTR, every Arabic run reads RTL, in both modes.
   Wraps runs in <bdi dir>; the block keeps the page alignment. Wording is never changed (textContent is identical). */
(function(){
'use strict';
var AR=/[\u0600-\u06FF\u0750-\u077F]/,LA=/[A-Za-z]/;
var ARUN=/[\u0600-\u06FF\u0750-\u077F][\u0600-\u06FF\u0750-\u077F\u064B-\u065F\s\u060C\u061B\u061F\u0660-\u0669]*[\u0600-\u06FF\u0750-\u077F\u0660-\u0669]|[\u0600-\u06FF\u0750-\u077F]/g;
var LRUN=/\(?[A-Za-z][A-Za-z0-9'\u2019&+\-\/.,:\s]*[A-Za-z0-9]\)?|\(?[A-Za-z]\)?/g;
var SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,INPUT:1,OPTION:1,SELECT:1,BDI:1,CODE:1,KBD:1,SAMP:1,SVG:1,TITLE:1,NOSCRIPT:1};
var busy=false,timer=null,obs=null;
function wrapNode(n){
  var t=n.nodeValue;if(!t||!(AR.test(t)&&LA.test(t)))return;
  var parts=[],m,all=[];
  ARUN.lastIndex=0;while((m=ARUN.exec(t)))all.push({s:m.index,e:m.index+m[0].length,d:'rtl'});
  LRUN.lastIndex=0;while((m=LRUN.exec(t)))all.push({s:m.index,e:m.index+m[0].length,d:'ltr'});
  all.sort(function(a,b){return a.s-b.s});
  var out=[],pos=0;
  all.forEach(function(r){if(r.s<pos)return;if(r.s>pos)out.push({t:t.slice(pos,r.s)});out.push({t:t.slice(r.s,r.e),d:r.d});pos=r.e});
  if(pos<t.length)out.push({t:t.slice(pos)});
  var f=document.createDocumentFragment();
  out.forEach(function(p){
    if(!p.d){f.appendChild(document.createTextNode(p.t));return}
    var tr=p.t.replace(/\s+$/,''),tail=p.t.slice(tr.length);
    var b=document.createElement('bdi');b.setAttribute('dir',p.d);b.setAttribute('data-b','1');b.textContent=tr;f.appendChild(b);
    if(tail)f.appendChild(document.createTextNode(tail));
  });
  n.parentNode.replaceChild(f,n);
}
function run(root){
  if(busy||!root)return;busy=true;
  try{
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
      var p=n.parentNode;if(!p||p.nodeType!==1)return NodeFilter.FILTER_REJECT;
      for(var e=p;e&&e!==root;e=e.parentNode){if(SKIP[e.nodeName.toUpperCase()]||(e.classList&&(e.classList.contains('ds-pill')||e.classList.contains('ds-toast'))))return NodeFilter.FILTER_REJECT}
      return AR.test(n.nodeValue)&&LA.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}});
    var list=[],n;while((n=w.nextNode()))list.push(n);
    list.forEach(wrapNode);fixFields(root);fixDigits(root);
  }catch(e){}
  busy=false;
}
var AD='\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669',DSEL='h1,h2,h3,.ds-sub,.ds-crumbs,.ds-rowlink,.lesson-position';
function fixDigits(root){
 try{if(!(window.DS&&DS.lang&&DS.lang()==='ar'))return;
 var els=root.querySelectorAll(DSEL),i,j;
 for(i=0;i<els.length;i++){var el=els[i];if(el.closest('.ds-q,.q-card'))continue;
  var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null),n,nodes=[];
  while((n=w.nextNode()))nodes.push(n);
  for(j=0;j<nodes.length;j++){var nd=nodes[j],t=nd.nodeValue;if(!/[0-9]/.test(t))continue;
   var prev=j>0?nodes[j-1].nodeValue:'',next=j<nodes.length-1?nodes[j+1].nodeValue:'';
   var nt=t.replace(/[0-9]+(?:[\u2013\-][0-9]+)?/g,function(m,off){
    var before=prev+t.slice(0,off),after=t.slice(off+m.length)+next;
    var pb=before.replace(/\s+$/,'').split(/\s+/).pop()||'',pa=after.replace(/^\s+/,'').split(/\s+/)[0]||'';
    if(/[A-Za-z]/.test(pb)||/[A-Za-z]/.test(pa))return m;
    if(!(AR.test(pb)||AR.test(pa)))return m;
    return m.replace(/[0-9]/g,function(d){return AD.charAt(+d)})});
   if(nt!==t)nd.nodeValue=nt}}
 }catch(e){}
}
var LRI='\u2066',RLI='\u2067',PDI='\u2069';
function isoText(t){return t.replace(ARUN,function(m){return RLI+m+PDI}).replace(LRUN,function(m){return LRI+m.replace(/\s+$/,'')+PDI+m.slice(m.replace(/\s+$/,'').length)})}
function fixFields(root){
 var i,els;
 els=root.querySelectorAll('input[placeholder],textarea[placeholder]');
 for(i=0;i<els.length;i++){(function(e){var p=e.getAttribute('placeholder')||'';if(!p)return;var d=AR.test(p)&&!LA.test(p)?'rtl':(LA.test(p)&&!AR.test(p)?'ltr':'');if(!d)return;
  function sync(){e.setAttribute('dir',e.value?'auto':d)}
  if(!e.__bd){e.__bd=1;e.addEventListener('input',sync)}sync()})(els[i])}
 els=root.querySelectorAll('option');
 for(i=0;i<els.length;i++){var o=els[i];if(o.__bd)continue;var t=o.textContent;if(AR.test(t)&&LA.test(t)){o.__bd=1;o.textContent=isoText(t)}}
}
function later(){clearTimeout(timer);timer=setTimeout(function(){run(document.getElementById('ds-main')||document.getElementById('app')||document.body)},120)}
function start(){
  var root=document.getElementById('app')||document.body;
  obs=new MutationObserver(function(ms){if(busy)return;for(var i=0;i<ms.length;i++){if(ms[i].addedNodes.length||ms[i].type==='characterData'){later();return}}});
  obs.observe(root,{childList:true,subtree:true,characterData:true});
  later();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else setTimeout(start,0);
})();
