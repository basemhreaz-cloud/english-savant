/* ENGLISH SAVANT sage shell: settings + practice tab routes, global handlers */
(function(){
var D=document;
/* Preserve links emitted by older page families. Only local HTML pages are allowed. */
DS.route('/page/:file',function(c){
 var f=c.params.file;if(!/^[a-z0-9][a-z0-9-]*\.html$/i.test(f))return DS.ui.empty('الصفحة دي مش موجودة.','This page does not exist.');
 var query=location.hash.indexOf('?')<0?'':location.hash.slice(location.hash.indexOf('?'));
 var target=new URL('../'+f+query,location.href);
 target.searchParams.set('lang',DS.lang());
 setTimeout(function(){location.replace(target.href)},0);
 return '<p>'+DS.t('جارٍ فتح الصفحة…','Opening page…')+'</p>';
});
DS.route('/g/:g',function(c){setTimeout(function(){DS.go('#/grade/'+c.params.g)},0);return ''});
var SIDX=null,SIP=null;
function siLoad(){if(SIP)return SIP;SIP=fetch('../search-index.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():[]}).catch(function(){return []}).then(function(j){SIDX=j||[];return SIDX});return SIP}
function siNoAl(s){return String(s==null?'':s).split(' ').map(function(w){return (w.length>3&&w.slice(0,2)==='\u0627\u0644')?w.slice(2):w}).join(' ')}
function siNorm(s){return String(s==null?'':s).toLowerCase().replace(/[\u064B-\u0652\u0670\u06D6-\u06ED]/g,'').replace(/[\u0623\u0625\u0622]/g,'\u0627').replace(/\u0649/g,'\u064A').replace(/\u0629/g,'\u0647').replace(/\s+/g,' ').trim()}
var SIAR={};[['عائلة','family'],['عائلتي','family'],['عائلتى','family'],['أسرتي','family'],['اسرتي','family'],['أسرة','family'],['الوحدة','unit'],['وحدة','unit'],['الدرس','lesson'],['درس','lesson'],['مراجعة','review'],['المراجعة','review'],['امتحان','exam'],['اختبار','quiz'],['حضانة','kindergarten'],['ابتدائي','primary'],['اعدادي','preparatory'],['الاعدادية','preparatory'],['درجات','grades'],['الصفوف','grades'],['فيديو','video'],['شرح','explanation'],['تدريب','practice']].forEach(function(p){SIAR[siNorm(p[0])]=p[1]});function siHref(u){u=String(u||'');
 if(/^#\//.test(u))return u;
 if(/^watch\.html\?lesson=/.test(u))return '#/watch/'+u.split('lesson=')[1];
 if(/^[a-z0-9][a-z0-9-]*\.html$/i.test(u))return '#/page/'+u;
 return '#/page/'+u}
var SITY={'تقييم':'Assessment','تقييم درس':'Lesson assessment','فيديو':'Video','صفحة':'Page','صف دراسي':'Grade','شرح تفاعلي':'Explanation','أداة':'Tool','كتب ومراجعات':'Books and revision','منهج سعودي':'Saudi curriculum'};
function siType(y){return DS.lang()==='en'?(SITY[y]||y||''):(y||'')}
DS.route('/search',function(){
 DS.tab('practice');DS.title('\u0628\u062d\u062b \u0641\u064a \u0627\u0644\u0645\u0648\u0642\u0639','Site search');
 siLoad();
 return '<div class="ds-hero"><h1>'+DS.t('\u0628\u062d\u062b \u0641\u064a \u0627\u0644\u0645\u0648\u0642\u0639','Site search')+'</h1><p class="ds-sub">'+DS.t('\u0627\u0643\u062a\u0628 \u0643\u0644\u0645\u0629 \u0623\u0648 \u0627\u0633\u0645 \u0648\u062d\u062f\u0629 \u0623\u0648 \u0627\u0633\u0645 \u0635\u0641\u062d\u0629.','Type a word, a unit name or a page name.')+'</p><div class="ds-field"><input id="sr-q" type="search" autocomplete="off" placeholder="'+DS.t('\u0627\u0628\u062d\u062b\u2026','Search\u2026')+'" aria-label="'+DS.t('\u0628\u062d\u062b \u0641\u064a \u0627\u0644\u0645\u0648\u0642\u0639','Site search')+'"></div></div><div id="sr-out" class="ds-stack" aria-live="polite"></div>';
});
D.addEventListener('input',function(e){
 var t=e.target;if(!t||t.id!=='sr-q')return;
 var out=D.getElementById('sr-out');if(!out)return;
 var q=siNoAl(siNorm(t.value));
 if(q.length<2){out.innerHTML='<p class="ds-sub">'+DS.t('\u0627\u0643\u062a\u0628 \u062d\u0631\u0641\u064a\u0646 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644.','Type at least two letters.')+'</p>';return}
 siLoad().then(function(list){
  var qs=[q],qm=q.split(' ').map(function(w){return SIAR[w]||w}).join(' ');if(qm!==q)qs.push(qm);var hits=[];for(var i=0;i<list.length&&hits.length<40;i++){var it=list[i];var hay=siNoAl(siNorm(it.t+' '+it.k));for(var jj=0;jj<qs.length;jj++){if(hay.indexOf(qs[jj])>-1){hits.push(it);break}}}
  if(!hits.length){out.innerHTML='<p class="ds-sub">'+DS.t('\u0645\u0641\u064a\u0634 \u0646\u062a\u0627\u064a\u062c \u0644\u0644\u0628\u062d\u062b \u062f\u0647.','No results for that search.')+'</p>';return}
  var h='<p class="ds-sub">'+DS.num(hits.length)+' '+DS.t('\u0646\u062a\u064a\u062c\u0629','results')+'</p>';
  hits.forEach(function(it){h+='<a class="ds-rowlink" href="'+siHref(it.u)+'"><span class="tx"><b>'+DS.esc(it.t||'')+'</b><small>'+DS.esc(siType(it.y))+'</small></span><span aria-hidden="true">\u203a</span></a>'});
  out.innerHTML=h;
 });
});
DS.route('/map',function(){
 var link=document.createElement('a');link.href='https://www.google.com/maps/search/?api=1&query=30.829657%2C31.741781';
 setTimeout(function(){location.replace(link.href)},0);
 return '<p>'+DS.t('جارٍ فتح العنوان…','Opening address…')+'</p>';
});
DS.route('/kg/2/u/:unit',function(c){
 var u=c.params.unit;
 if(!/^kg2-t1-(u[2-4]|review)$/.test(u)){setTimeout(function(){DS.go('#/kg/2')},0);return '<div class="ds-stack"><p class="ds-sub">'+DS.t('بنفتح صفحة الوحدة…','Opening the unit…')+'</p></div>'}
 DS.tab('practice');
 return k2load(u);
});
D.addEventListener('ds:rendered',function(){
 if(location.hash!=='#/'&&location.hash!=='')return;
 var social=[].slice.call(D.querySelectorAll('.ds-hero a[href]'));
 var map={};[].forEach.call(D.querySelectorAll('a[href]'),function(a){var h=a.getAttribute('href');if(/^https:/.test(h)&&/facebook.com|instagram.com|tiktok.com|youtube.com/.test(h)){var name=(a.textContent||'').trim();if(name==='Facebook'||name==='Instagram'||name==='TikTok'||name==='YouTube')map[name]=h}});
 [].forEach.call(D.querySelectorAll('a:not([href])'),function(a){var name=(a.textContent||'').replace(/[↖↗]/g,'').trim();if(map[name]){a.href=map[name];a.target='_blank';a.rel='noopener'}});
});
/* map link opens in a new tab so the visitor keeps the app */
D.addEventListener('ds:rendered',function(){[].forEach.call(D.querySelectorAll('a[href="#/map"]'),function(a){a.target='_blank';a.rel='noopener noreferrer'})});
/* The exercise engine uses .bad, while ux.css originally only displayed .no. */
var feedbackStyle=D.createElement('style');feedbackStyle.textContent='.q-feed.bad{display:block;background:var(--ux-nobg);color:var(--ux-no)}';D.head.appendChild(feedbackStyle);
DS.route('/practice',function(){
 DS.tab('practice');DS.title('التدريب','Practice');
 var T=DS.t,esc=DS.esc;
 var GR=[['kg1','KG1','أولى حضانة','Kindergarten 1',null,null],['kg2','KG2','تانية حضانة','Kindergarten 2',null,null],['p1','P1','الصف الأول الابتدائي','Primary 1','p1','p1'],['p2','P2','الصف التاني الابتدائي','Primary 2','p2','p2'],['p3','P3','الصف التالت الابتدائي','Primary 3','p3','p3'],['p4','P4','الصف الرابع الابتدائي','Primary 4','p4','p4'],['p5','P5','الصف الخامس الابتدائي','Primary 5','p5','p5'],['p6','P6','الصف السادس الابتدائي','Primary 6','p6','p6'],['m1','M1','الصف الأول الإعدادي','Preparatory 1','prep1','prep1'],['m2','M2','الصف التاني الإعدادي','Preparatory 2','prep2','prep2'],['m3','M3','الصف التالت الإعدادي','Preparatory 3','prep3','prep3']];
 function btn(href,label,grade){return '<a class="ds-btn ds-btn--soft ds-btn--block" style="margin-top:8px" href="'+href+'" aria-label="'+esc(label+' · '+grade)+'">'+esc(label)+'</a>'}
 var cards=GR.map(function(r){
  var name=T(r[2],r[3]);
  var b=btn('#/assess/'+r[0],T('التقييمات','Assessments'),name);
  if(r[4])b+=btn('#/lesson-assess/'+r[4],T('تقييمات الدروس','Lesson assessments'),name);
  if(r[5])b+=btn('#/final/'+r[5],T('المراجعة النهائية','Final revision'),name);
  return '<section class="ds-card ds-card--tight"><span class="ds-tag ds-ltr">'+esc(r[1])+'</span><h3>'+esc(name)+'</h3>'+b+'</section>';
 }).join('');
 return '<section class="ds-hero"><h1>'+esc(T('التدريب','Practice'))+'</h1><p class="ds-sub">'+esc(T('اختار صفك، وابدأ من التقييمات أو من تقييمات الدروس.','Pick your grade, then start with its assessments or its lesson assessments.'))+'</p></section><div class="ds-grid">'+cards+'</div>'
  +'<a class="ds-rowlink" href="#/grades"><span class="tx"><b>'+esc(T('قائمة الصفوف','All grades'))+'</b><small>'+esc(T('كل الصفوف والمناهج','Every grade and curriculum'))+'</small></span><span aria-hidden="true">›</span></a>';
});
DS.route('/me',function(){
 DS.tab('me');DS.title(DS.t('الإعدادات','Settings'),'Settings');
 var th=DS.themePref(),lg=DS.lang();
 function b(k,v,cur,ar,en){return '<button type="button" class="ds-btn'+(cur===v?'':' ds-btn--soft')+'" data-es-set="'+k+':'+v+'" aria-pressed="'+(cur===v)+'">'+DS.t(ar,en)+'</button>'}
 return '<section class="ds-hero"><h1>'+DS.t('الإعدادات','Settings')+'</h1></section><div class="ds-stack">'
 +'<div class="ds-card"><b>'+DS.t('المظهر','Appearance')+'</b><div class="ds-grid ds-grid--2" style="margin-top:8px">'+b('theme','auto',th,'تلقائي','Auto')+b('theme','light',th,'فاتح','Light')+b('theme','dark',th,'ليلي','Dark')+'</div></div>'
 +'<div class="ds-card"><b>'+DS.t('اللغة','Language')+'</b><div class="ds-grid ds-grid--2" style="margin-top:8px">'+b('lang','ar',lg,'العربية','العربية')+b('lang','en',lg,'English','English')+'</div></div>'
 +'<a class="ds-btn ds-btn--soft" href="../download.html">'+DS.t('حمّل التطبيق','Download the app')+'</a>'
 +'<a class="ds-btn ds-btn--soft" href="../classic.html">'+DS.t('الموقع القديم','Classic site')+'</a></div>';
});

/* KG2 unit lesson in the shell: word tiles play the verified clips; the other activities stay on the original page. */
var K2AUD=null;
function k2esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function k2load(u){
 var root='../';
 return fetch(root+'kg2-unit-'+u+'.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error('data');return r.json()}).then(function(d){
  if(K2AUD)return d;
  return fetch(root+'kg2-unit-audio.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(a){K2AUD=(a&&a.audio)||{};return d},function(){K2AUD={};return d});
 }).then(function(d){return k2html(d,u,root)});
}
function k2html(d,u,root){
 var un=d.unit||{},en=DS.lang()==='en';
 var primary=en?(un.title_en||un.title_ar):(un.title_ar||un.title_en);
 var sub=en?'':un.title_en;
 DS.title(un.title_ar||'KG2',un.title_en||un.title_ar||'KG2');
 var out=['<div class="ds-hero"><p class="ds-tag" dir="auto">'+k2esc(un.eyebrow||'')+'</p><h1>'+k2esc(primary||'')+'</h1>'+(sub?'<p class="ds-sub" dir="'+(en?'rtl':'ltr')+'">'+k2esc(sub)+'</p>':'')+'</div>'];
 var acts=(d.activities||[]).filter(function(a){return a.kind==='tap-words'&&a.words&&a.words.length});
 acts.forEach(function(a){
  var h='<section class="ds-stack"><h2>'+k2esc(a.title_ar||'')+'</h2>'+(a.help?'<p class="ds-sub">'+k2esc(a.help)+'</p>':'')+'<div class="ds-grid ds-grid--2">';
  a.words.forEach(function(w){
   h+='<button class="ds-card k2-tile" type="button" data-ar="'+k2esc(w.ar||'')+'" data-en="'+k2esc(w.en||'')+'"><span class="ds-tile ds-tile--lg"><img alt="" loading="lazy" src="'+k2esc(root+'assets/kg2/'+(w.img||''))+'"></span><b dir="ltr">'+k2esc(w.label_en||w.word||'')+'</b></button>';
  });
  out.push(h+'</div></section>');
 });
 var num=u.match(/^kg2-t1-u(\d)$/);
 if(num)out.push('<a class="ds-rowlink" href="#/kg/2/practice/'+num[1]+'"><span class="tx"><b>'+DS.t('\u0623\u0644\u0639\u0627\u0628 \u0648\u062a\u062f\u0631\u064a\u0628\u0627\u062a \u0627\u0644\u0648\u062d\u062f\u0629','Unit games and practice')+'</b><small>'+DS.t('\u0627\u0644\u0648\u062d\u062f\u0629','Unit')+' '+DS.num(num[1])+'</small></span><span aria-hidden="true">\u203a</span></a>');
 var rest=(d.activities||[]).filter(function(a){return !(a.kind==='tap-words'&&a.words&&a.words.length)});
 if(rest.length){
  out.push('<section class="ds-stack"><h2>'+DS.t('\u0628\u0642\u064a\u0629 \u0627\u0644\u0623\u0646\u0634\u0637\u0629','More activities')+'</h2><p class="ds-sub">'+DS.t('\u0627\u0644\u0623\u0646\u0634\u0637\u0629 \u0627\u0644\u062a\u0641\u0627\u0639\u0644\u064a\u0629 \u062f\u064a \u0644\u0633\u0647 \u0641\u064a \u0635\u0641\u062d\u0629 \u0627\u0644\u0648\u062d\u062f\u0629 \u0627\u0644\u0623\u0635\u0644\u064a\u0629.','These interactive activities are still on the unit original page.')+'</p>');
  rest.forEach(function(a){out.push('<a class="ds-rowlink" href="'+k2esc(root+'kg2-unit.html?unit='+u)+'#'+k2esc(a.id)+'" target="_blank" rel="noopener noreferrer"><span class="tx"><b>'+k2esc(a.title_ar||'')+'</b></span><span aria-hidden="true">\u2197</span></a>')});
  out.push('</section>');
 }
 return out.join('');
}
D.addEventListener('click',function(e){
 var t=e.target.closest?e.target.closest('.k2-tile'):null;if(!t)return;
 e.preventDefault();
 var a=t.getAttribute('data-ar')||'',b=t.getAttribute('data-en')||'',lbl=(t.querySelector('b')||{}).textContent||'';
 var M=K2AUD||{},sa=M[a]&&M[a].src?('../'+M[a].src):'',sb=M[b]&&M[b].src?('../'+M[b].src):'';
 if(!sa&&!sb){DS.toast(DS.t('\u0627\u0644\u0635\u0648\u062a \u0645\u0634 \u0645\u062a\u0627\u062d \u0644\u0644\u0646\u0634\u0627\u0637 \u062f\u0647','Audio is not available for this activity'));return}
 DS.say(sa).then(function(){return DS.say(sb)}).then(function(){if(lbl)DS.toast(lbl)}).catch(function(){DS.toast(DS.t('\u0627\u0644\u0635\u0648\u062a \u0645\u0634 \u0645\u062a\u0627\u062d','Audio is not available'))});
});

/* KG2 unit lessons in the shell: linked from the KG2 page, rendered by the /kg/2/u/:unit route */
D.addEventListener('ds:rendered',function(){
 if((location.hash||'#/')!=='#/kg/2')return;
 var main=D.getElementById('ds-main');
 if(!main||main.querySelector('.k2-units'))return;
 var U=[['kg2-t1-u2','\u064a\u0644\u0627 \u0646\u0644\u0628\u0633!',"Let's Get Dressed!"],
        ['kg2-t1-u3','\u0623\u0633\u0628\u0648\u0639\u064a!','My Week!'],
        ['kg2-t1-u4','\u064a\u0648\u0645\u064a \u0627\u0644\u0645\u0634\u063a\u0648\u0644!','My Busy Day!'],
        ['kg2-t1-review','\u0645\u0631\u0627\u062c\u0639\u0629','Review']];
 var en=DS.lang()==='en';
 var h='<section class="ds-stack k2-units"><h2>'+DS.t('\u062f\u0631\u0648\u0633 \u0627\u0644\u0648\u062d\u062f\u0629','Unit lessons')+'</h2>';
 U.forEach(function(u){
  var b=en?u[2]:u[1],s=en?'':u[1];
  h+='<a class="ds-rowlink" href="#/kg/2/u/'+u[0]+'"><span class="tx"><b>'+b+'</b>'+(s?'<small dir="rtl">'+s+'</small>':'')+'</span><span aria-hidden="true">\u203a</span></a>';
 });
 h+='</section>';
 main.insertAdjacentHTML('afterbegin',h);
});
D.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-es-set]');if(!t)return;var p=t.getAttribute('data-es-set').split(':');if(p[0]==='theme')DS.setTheme(p[1]);else DS.setLang(p[1]);if(location.hash==='#/me'){D.dispatchEvent(new Event('hashchange'));window.dispatchEvent(new HashChangeEvent('hashchange'))}});
})();

