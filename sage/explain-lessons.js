/* ENGLISH SAVANT · video library (lessons.html) inside the shell. Registers before the generic /explain/:p route. */
(function(){
'use strict';
var h=DS.esc;
var RELV='https://github.com/basemhreaz-cloud/english-savant/releases/download/lesson-videos/';
function relv(u){u=u||'';return u.indexOf('videos/')===0?RELV+u.slice(7):u}
var GRADES=[["all","كل الفيديوهات","All videos"],["general","شروحات عامة","General"],["m1","الأول الإعدادي","Grade 7"],["sa-g1","أول ابتدائي سعودي","Saudi G1"],["m2","الثاني الإعدادي","Grade 8"],["kg1","أولى حضانة · KG1","KG1"],["kg2","تانية حضانة · KG2","KG2"],["p1","الأول الابتدائي","Grade 1"],["p3","الثالث الابتدائي","Grade 3"],["p4","الرابع الابتدائي","Grade 4"],["p5","الخامس الابتدائي","Grade 5"],["p6","السادس الابتدائي","Grade 6"],["m3","الثالث الإعدادي","Grade 9"],["p2","الثاني الابتدائي","Grade 2"]];
var UNITS=[["all","كل الوحدات","All units"],["1","الوحدة 1","Unit 1"],["2","الوحدة 2","Unit 2"],["3","الوحدة 3","Unit 3"],["4","الوحدة 4","Unit 4"],["5","الوحدة 5","Unit 5"],["6","الوحدة 6","Unit 6"]];
var UMAP={"m1-u1": "1", "sa-g1-u1-lesson": "1", "m2-u1": "1", "kg1-t1-u1": "1", "kg2-t1-u1": "1", "p1-u1-full-lesson": "1", "p3-u1-lesson": "1", "p4-u1-lesson": "1", "p5-u1-lesson": "1", "p5-u1-full": "1", "p6-u1-lesson": "1", "m3-u1": "1", "m3-u1-full": "1", "p2-u1-lesson": "1", "p2-u1-full": "1", "m1-u2-lesson": "2", "sa-g1-u2-lesson": "2", "kg1-t1-u2": "2", "kg2-t1-u2": "2", "p1-u2-full-lesson": "2", "p3-u2-lesson": "2", "p3-u2-full": "2", "p4-u2-lesson": "2", "p4-u2-community": "2", "p5-u2-lesson": "2", "p5-u2-full": "2", "p6-u2-lesson": "2", "m3-u2-lesson": "2", "m3-u2-full": "2", "m2-u2-lesson": "2", "m2-u2": "2", "p2-u2": "2", "p2-u2-full": "2", "sa-g1-u3-lesson": "3", "kg1-t1-u3": "3", "kg2-t1-u3": "3", "p1-u3-full-lesson": "3", "p3-u3-lesson": "3", "p3-u3-full": "3", "p4-u3-lesson": "3", "p4-u3-full": "3", "p5-u3-lesson": "3", "p5-u3-full": "3", "m1-u3-lesson": "3", "p6-u3-lesson": "3", "m3-u3-lesson": "3", "m3-u3-full": "3", "m2-u3-lesson": "3", "m2-u3": "3", "p2-u3-lesson": "3", "p2-u3-full": "3", "sa-g1-u4-lesson": "4", "kg1-t1-u4": "4", "kg2-t1-u4": "4", "p1-u4-full-lesson": "4", "p4-u4-lesson": "4", "p4-u4-full": "4", "p5-u4-lesson": "4", "p5-u4-full": "4", "m1-u4-lesson": "4", "m3-u4-lesson": "4", "m3-u4-full": "4", "m2-u4": "4", "p3-u4-lesson": "4", "p3-u4-full": "4", "m2-u4-lesson": "4", "p6-u4-lesson": "4", "p2-u4-lesson": "4", "p2-u4-full": "4", "p1-u5-full-lesson": "5", "p4-u5-lesson": "5", "p4-u5-full": "5", "m1-u5-lesson": "5", "m3-u5-lesson": "5", "m3-u5-full": "5", "p5-u5-lesson": "5", "p5-u5-full": "5", "m2-u5-lesson": "5", "m2-u5": "5", "p6-u5-lesson": "5", "p2-u5-lesson": "5", "p2-u5-full": "5", "p3-u5-lesson": "5", "p3-u5-full": "5", "p1-u6-full-lesson": "6", "m1-u6-lesson": "6", "p4-u6-lesson": "6", "p4-u6-full": "6", "m2-u6-lesson": "6", "m2-u6": "6", "m3-u6-lesson": "6", "m3-u6-full": "6", "p2-u6-lesson": "6", "p2-u6-full": "6", "p5-u6-lesson": "6", "p5-u6-full": "6", "p3-u6-lesson": "6", "p3-u6": "6", "p6-u6-lesson": "6"};
var data=null,state={g:'all',u:'all'};
function en(){return DS.lang()==='en'}
function tx(ar,e){return en()&&e?e:ar}
function load(){
  if(data)return Promise.resolve(data);
  return fetch('../lessons.json',{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){
    var raw=(j&&j.lessons)?j.lessons:[],seen={},out=[];
    raw.forEach(function(it){var k=it.youtube||it.mp4||it.id;if(seen[k])return;seen[k]=1;out.push(it)});
    data=out;return data;
  }).catch(function(){data=[];return data});
}
var CSS='<style>'+
'.ls-bar{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:14px 0}'+
'.ls-bar label{display:block;font-size:12px;color:var(--ds-ink2,#5b5568);margin-bottom:4px}'+
'.ls-bar select{width:100%;min-height:44px;padding:8px 10px;border-radius:12px;border:1px solid var(--ds-edge,#1A124526);background:var(--ds-bg,#FFF3E8);font:inherit;color:inherit}'+
'.ls-count{font-size:13px;color:var(--ds-ink2,#5b5568);margin:0 0 10px}'+'#ls-root{padding-top:14px}#ls-root h1{line-height:1.45;margin:0 0 10px}'+'#ls-root .ls-scrim{position:fixed;inset-block-start:0;inset-inline:0;height:calc(max(12px,env(safe-area-inset-top)) + 44px + 10px);background:var(--ds-bg,#FFF3E8);-webkit-mask-image:linear-gradient(to bottom,#000 55%,transparent);mask-image:linear-gradient(to bottom,#000 55%,transparent);z-index:70;pointer-events:none}'+
'.ls-grid{display:grid;grid-template-columns:1fr;gap:14px}'+
'.ls-card{border:1px solid var(--ds-edge,#1A124526);border-radius:16px;overflow:hidden;background:var(--ds-glass,#fff)}'+
'.ls-thumb{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;background:#0000}'+
'.ls-body{padding:12px}'+
'.ls-title{font-size:15px;font-weight:700;margin:0 0 4px;line-height:1.35;overflow-wrap:anywhere}'+
'.ls-meta{font-size:12px;color:var(--ds-ink2,#5b5568);margin:0 0 10px;overflow-wrap:anywhere}'+
'.ls-play{width:100%;min-height:44px;border:0;border-radius:12px;background:var(--ds-brand,#4b1f8f);color:#fff;font:inherit;font-weight:700;cursor:pointer}'+
'.ls-soon{opacity:.55}'+
'.ls-over{position:fixed;inset:0;z-index:99;background:#0b0714e0;display:flex;align-items:center;justify-content:center;padding:12px}'+
'.ls-over video,.ls-over iframe{width:100%;max-width:900px;aspect-ratio:16/9;border:0;border-radius:14px;background:#000}'+
'.ls-close{position:absolute;top:14px;inset-inline-end:14px;min-height:44px;padding:0 16px;border:0;border-radius:12px;background:#fff;font:inherit;font-weight:700;cursor:pointer}'+
'@media(min-width:560px){.ls-grid{grid-template-columns:1fr 1fr}.ls-bar{grid-template-columns:1fr 1fr}}'+
'</style>';
function opts(list,val){return list.map(function(o){return '<option value="'+h(o[0])+'"'+(o[0]===val?' selected':'')+'>'+h(DS.num(tx(o[1],o[2])))+'</option>'}).join('')}
function filtered(){
  return (data||[]).filter(function(it){
    if(state.g!=='all'&&it.grade!==state.g)return false;
    if(state.u!=='all'&&String(UMAP[it.id]||'')!==state.u)return false;
    return true;
  });
}
function poster(it){
  if(it.poster)return relv(it.poster);
  return '../video-covers/'+it.id+'.jpg';
}
function cardHtml(it){
  var play=it.soon?tx('قريبًا','Soon'):tx('شغّل الفيديو','Play video');
  return '<article class="ls-card'+(it.soon?' ls-soon':'')+'">'+
    '<img class="ls-thumb" loading="lazy" alt="'+h(it.title)+'" src="'+h(poster(it))+'">'+
    '<div class="ls-body"><h3 class="ls-title">'+h(it.title)+'</h3>'+
    '<p class="ls-meta">'+h([it.part,it.duration].filter(Boolean).join(' · '))+'</p>'+
    '<button type="button" class="ls-play" data-id="'+h(it.id)+'"'+(it.soon?' disabled':'')+'>'+h(play)+'</button></div></article>';
}
function paint(root){
  var list=filtered();
  var g=root.querySelector('#ls-grid'),c=root.querySelector('#ls-count');
  if(c)c.textContent=en()?(list.length+' videos available'):(DS.num(list.length)+' فيديو متاح');
  if(g)g.innerHTML=list.length?list.map(cardHtml).join(''):'<p class="ls-meta">'+h(tx('مفيش فيديوهات بالفلاتر دي.','No videos match these filters.'))+'</p>';
  [].forEach.call(root.querySelectorAll('.ls-play'),function(b){b.onclick=function(){open(b.getAttribute('data-id'))}});
}
function open(id){
  var it=(data||[]).filter(function(x){return x.id===id})[0];if(!it)return;
  var box=document.createElement('div');box.className='ls-over';
  var media='';
  if(it.youtube){media='<iframe src="https://www.youtube.com/embed/'+h(it.youtube)+'?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="'+h(it.title)+'"></iframe>'}
  else if(it.mp4){media='<video controls autoplay playsinline src="'+h(relv(it.mp4))+'" poster="'+h(relv(poster(it)))+'"></video>'}
  else{media='<p class="ls-meta" style="color:#fff">'+h(tx('الفيديو مش متاح دلوقتي.','This video is not available yet.'))+'</p>'}
  box.innerHTML=media+'<button type="button" class="ls-close">'+h(tx('إغلاق','Close'))+'</button>';
  box.addEventListener('click',function(e){if(e.target===box||e.target.className==='ls-close'){box.remove()}});
  document.body.appendChild(box);
}
DS.route('/explain/lessons',function(){DS.tab('videos');DS.title('فيديوهات الشرح','Explanation videos');
  setTimeout(function(){
    var root=document.getElementById('ls-root');if(!root)return;
    load().then(function(){
      root.querySelector('#ls-g').innerHTML=opts(GRADES,state.g);
      root.querySelector('#ls-u').innerHTML=opts(UNITS,state.u);
      root.querySelector('#ls-g').onchange=function(e){state.g=e.target.value;paint(root)};
      root.querySelector('#ls-u').onchange=function(e){state.u=e.target.value;paint(root)};
      paint(root);
    });
  },0);
  return CSS+'<div class="ds-stack" id="ls-root"><div class="ls-scrim" aria-hidden="true"></div>'+
    '<h1>'+h(tx('فيديوهات الشرح','Explanation videos'))+'</h1>'+
    '<p class="ls-meta">'+h(tx('الفيديوهات المتاحة في صفحة مستقلة. اختار الصف أو شاهد الشروحات العامة.','Every available video in one place. Pick a grade, or browse the general explanations.'))+'</p>'+
    '<div class="ls-bar"><div><label for="ls-g">'+h(tx('اعرض فيديوهات','Show videos'))+'</label><select id="ls-g"></select></div>'+
    '<div><label for="ls-u">'+h(tx('الوحدة','Unit'))+'</label><select id="ls-u"></select></div></div>'+
    '<p class="ls-count" id="ls-count"></p><div class="ls-grid" id="ls-grid"></div></div>';
});
})();
