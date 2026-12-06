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
