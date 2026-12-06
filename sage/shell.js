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
DS.route('/search',function(){setTimeout(function(){DS.go('#/learn')},0);return ''});
DS.route('/map',function(){
 var link=document.createElement('a');link.href='https://www.google.com/maps/search/?api=1&query=30.829657%2C31.741781';
 setTimeout(function(){location.replace(link.href)},0);
 return '<p>'+DS.t('جارٍ فتح العنوان…','Opening address…')+'</p>';
});
DS.route('/kg/2/u/:unit',function(c){
 var u=c.params.unit;
 if(u==='kg2-t1-u1'){setTimeout(function(){DS.go('#/kg/2')},0);return ''}
 if(!/^kg2-t1-(u[2-4]|review)$/.test(u))return DS.ui.empty('الوحدة دي مش موجودة.','This unit does not exist.');
 setTimeout(function(){location.replace('../kg2-unit.html?unit='+encodeURIComponent(u)+'&lang='+DS.lang())},0);
 return '<p>'+DS.t('جارٍ فتح الأنشطة…','Opening activities…')+'</p>';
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
DS.route('/practice',function(){setTimeout(function(){location.replace('../exam-generator.html')},0);return '<div class="ds-empty"><p>'+DS.t('جارٍ فتح التدريب…','Opening practice…')+'</p></div>'});
DS.route('/me',function(){
 DS.tab('me');DS.title(DS.t('الإعدادات','Settings'),'Settings');
 var th=DS.themePref(),lg=DS.lang();
 function b(k,v,cur,ar,en){return '<button type="button" class="ds-btn'+(cur===v?'':' ds-btn--soft')+'" data-es-set="'+k+':'+v+'" aria-pressed="'+(cur===v)+'">'+DS.t(ar,en)+'</button>'}
 return '<section class="ds-hero"><h1>'+DS.t('الإعدادات','Settings')+'</h1></section><div class="ds-stack">'
 +'<div class="ds-card"><b>'+DS.t('المظهر','Appearance')+'</b><div class="ds-grid ds-grid--2" style="margin-top:8px">'+b('theme','auto',th,'تلقائي','Auto')+b('theme','light',th,'فاتح','Light')+b('theme','dark',th,'ليلي','Dark')+'</div></div>'
 +'<div class="ds-card"><b>'+DS.t('اللغة','Language')+'</b><div class="ds-grid ds-grid--2" style="margin-top:8px">'+b('lang','ar',lg,'العربية','العربية')+b('lang','en',lg,'English','English')+'</div></div>'
 +'<a class="ds-btn ds-btn--soft" href="#/download">'+DS.t('حمّل التطبيق','Download the app')+'</a>'
 +'<a class="ds-btn ds-btn--soft" href="../classic.html">'+DS.t('الموقع القديم','Classic site')+'</a></div>';
});
D.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-es-set]');if(!t)return;var p=t.getAttribute('data-es-set').split(':');if(p[0]==='theme')DS.setTheme(p[1]);else DS.setLang(p[1]);if(location.hash==='#/me'){D.dispatchEvent(new Event('hashchange'));window.dispatchEvent(new HashChangeEvent('hashchange'))}});
})();

