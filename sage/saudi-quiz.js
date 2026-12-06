/* ENGLISH SAVANT · Saudi curriculum landing (saudi.html) + quiz chooser (quiz.html) inside the shell. */
(function(){
'use strict';
var h=DS.esc;
function en(){return DS.lang()==='en'}
function tx(ar,e){return en()&&e?e:ar}
function num(n){return DS.num(n)}
var CSS='<style>'+
'.hb-grid{display:grid;grid-template-columns:1fr;gap:12px;margin-top:6px}'+
'.hb-card{display:block;text-decoration:none;color:inherit;border:1px solid var(--ds-edge,#1A124526);border-radius:16px;padding:14px;background:var(--ds-glass,#fff)}'+
'.hb-row{display:flex;align-items:center;gap:10px}'+
'.hb-badge{flex:none;display:inline-flex;align-items:center;justify-content:center;min-width:36px;height:36px;border-radius:11px;background:var(--ds-brand,#4b1f8f);color:#fff;font-weight:700;font-size:14px}'+
'.hb-name{font-size:15px;font-weight:700;line-height:1.35}'+
'.hb-sub{font-size:12px;color:var(--ds-ink2,#5b5568);margin-top:4px}'+
'.hb-meta{font-size:12px;color:var(--ds-ink2,#5b5568);margin-top:6px}'+
'.hb-scrim{position:fixed;inset-block-start:0;inset-inline:0;height:calc(max(12px,env(safe-area-inset-top)) + 44px + 10px);background:var(--ds-bg,#FFF3E8);-webkit-mask-image:linear-gradient(to bottom,#000 55%,transparent);mask-image:linear-gradient(to bottom,#000 55%,transparent);z-index:70;pointer-events:none}'+
'.hb-root{padding-top:14px}.hb-root h1{line-height:1.45;margin:0 0 8px}'+
'@media(min-width:560px){.hb-grid{grid-template-columns:1fr 1fr}}'+
'</style>';
var SA=[
 ['g1','g',1,'الأول الابتدائي','Grade 1','We Can 1',5,93],
 ['g2','g',2,'الثاني الابتدائي','Grade 2','We Can 2',5,146],
 ['g3','g',3,'الثالث الابتدائي','Grade 3','We Can 3',6,140],
 ['g4','g',4,'الرابع الابتدائي','Grade 4','Top Goal 1',4,102],
 ['g5','g',5,'الخامس الابتدائي','Grade 5','Top Goal 2',4,104],
 ['g6','g',6,'السادس الابتدائي','Grade 6','Top Goal 3',4,103],
 ['m1','m',1,'الأول المتوسط','Grade 7','Super Goal 1',8,0],
 ['m2','m',2,'الثاني المتوسط','Grade 8','Super Goal 2',8,0]
];
function saBadge(g){var n=num(g[2]);return g[1]==='m'?(en()?'M':'م')+n:n}
function saMeta(g){
  if(en())return g[6]+' units'+(g[7]?' · '+g[7]+' questions':' and 2 reviews');
  return num(g[6])+' وحدات'+(g[7]?' · '+num(g[7])+' سؤال':' ومراجعتان');
}
function saCard(g){
  return '<a class="hb-card" href="#/sa/'+g[0]+'">'+
   '<div class="hb-row"><span class="hb-badge">'+saBadge(g)+'</span><span class="hb-name">'+h(tx(g[3],g[4]))+'</span></div>'+
   '<div class="hb-sub">'+h(g[5])+'</div>'+
   '<div class="hb-meta">'+h(saMeta(g))+'</div></a>';
}
DS.route('/saudi',function(){
  DS.tab('grades');DS.title('مناهج السعودية','Saudi curriculum');
  return CSS+'<div class="ds-stack hb-root" id="sd-root"><div class="hb-scrim" aria-hidden="true"></div>'+
   '<h1>'+h(tx('مناهج السعودية','Saudi curriculum'))+'</h1>'+
   '<p class="hb-meta">'+h(tx('المنهج السعودي كامل: ابتدائي ومتوسط. اختار الصف عشان تشوف الوحدات والشرح والاختبارات.','The full Saudi curriculum, primary and middle. Pick a grade for its units, explanations and tests.'))+'</p>'+
   '<div class="hb-grid">'+SA.map(saCard).join('')+'</div></div>';
});
var QZ=[
 ['p1','الأول الابتدائي','Grade 1'],
 ['p2','الثاني الابتدائي','Grade 2'],
 ['p3','الثالث الابتدائي','Grade 3'],
 ['p4','الرابع الابتدائي','Grade 4'],
 ['p5','الخامس الابتدائي','Grade 5'],
 ['p6','السادس الابتدائي','Grade 6'],
 ['m1','الأول الإعدادي','Grade 7'],
 ['m2','الثاني الإعدادي','Grade 8'],
 ['m3','الثالث الإعدادي','Grade 9'],
 ['sa-g1','الأول الابتدائي · السعودية','Saudi G1'],
 ['sa-g2','الثاني الابتدائي · السعودية','Saudi G2'],
 ['sa-g3','الثالث الابتدائي · السعودية','Saudi G3'],
 ['sa-g4','الرابع الابتدائي · السعودية','Saudi G4'],
 ['sa-g5','الخامس الابتدائي · السعودية','Saudi G5'],
 ['sa-g6','السادس الابتدائي · السعودية','Saudi G6']
];
function qzCard(g,i){
  return '<div class="hb-card" data-qz="'+g[0]+'"><div class="hb-row"><span class="hb-badge">'+num(i+1)+'</span><span class="hb-name">'+h(tx(g[1],g[2]))+'</span><span class="hb-state" data-qz-state></span></div></div>';
}
DS.route('/quiz',function(){
  DS.tab('practice');DS.title('الاختبارات','Quizzes');setTimeout(qzCheck,0);
  return CSS+'<div class="ds-stack hb-root" id="qz-root"><div class="hb-scrim" aria-hidden="true"></div>'+
   '<h1>'+h(tx('اختبر نفسك','Test yourself'))+'</h1>'+
   '<p class="hb-meta">'+h(tx(num(QZ.length)+' اختبار قصير جاهز: ابتدائي وإعدادي والمنهج السعودي. كل اختبار بأسئلة تفاعلية وتصحيح فوري.',QZ.length+' short tests ready: primary, preparatory and the Saudi curriculum. Each one with instant marking.'))+'</p>'+
   '<div class="hb-grid">'+QZ.map(qzCard).join('')+'</div></div>';
});

function qzCheck(){
  var root=document.getElementById('qz-root');if(!root)return;
  var cards=[].slice.call(root.querySelectorAll('[data-qz]'));
  Promise.all(cards.map(function(c){
    var g=c.getAttribute('data-qz');
    return fetch('quiz-'+g+'.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(d){
      var n=d&&d.questions?d.questions.length:0;
      var st=c.querySelector('[data-qz-state]');
      if(n){
        var a=document.createElement('a');a.className='hb-card';a.href='#/quiz/'+g;
        var nm=c.querySelector('.hb-name');
        a.innerHTML='<div class="hb-row"><span class="hb-badge">'+(c.querySelector('.hb-badge')||{}).textContent+'</span><span class="hb-name">'+(nm?nm.textContent:'')+'</span><span class="hb-state">'+DS.t(DS.num(n)+' سؤال',n+' questions')+'</span></div>';
        c.parentNode.replaceChild(a,c);return true;
      }
      if(st)st.textContent=DS.t('قريبًا','Soon');
      c.setAttribute('aria-disabled','true');c.style.opacity='.6';
      return false;
    }).catch(function(){return false});
  })).then(function(flags){
    var ready=flags.filter(Boolean).length,el=document.getElementById('qz-count');
    if(el)el.textContent=DS.t(DS.num(ready)+' من '+DS.num(cards.length)+' اختبار جاهز الآن، والباقي قريبًا.',ready+' of '+cards.length+' tests are ready now, the rest soon.');
  });
}
})();
