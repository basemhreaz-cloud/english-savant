/* ENGLISH SAVANT · translator (translator.html) inside the shell. */
(function(){
'use strict';
var h=DS.esc;
var API='https://english-savant-ai.basemhreaz.workers.dev/';
var PHRASES=[["Good morning.", "صباح الخير.", "تُقال للتحية في الصباح."], ["How are you?", "كيف حالك؟", "سؤال عن الحال. الرد مثل: I am fine, thank you."], ["My name is Basem.", "اسمي باسم.", "استخدم My name is ثم اسمك لتقديم نفسك."], ["I am learning English.", "أنا أتعلّم الإنجليزية.", "المضارع المستمر يصف نشاطًا جاريًا في هذه الفترة."], ["Could you help me, please?", "هل يمكنك مساعدتي من فضلك؟", "صيغة مهذّبة لطلب المساعدة."], ["Thank you very much.", "شكرًا جزيلًا لك.", "للتعبير عن الامتنان."], ["Where is the school?", "أين المدرسة؟", "Where للسؤال عن المكان."], ["I do not understand.", "أنا لا أفهم.", "يمكنك بعدها طلب التوضيح: Could you explain, please?"], ["Please speak slowly.", "من فضلك تكلّم ببطء.", "طلب مهذّب يساعدك أثناء التعلّم."], ["See you tomorrow.", "أراك غدًا.", "عبارة وداع عندما تتوقّع مقابلة الشخص في اليوم التالي."]];
var GRADES=[["kg1","KG1","KG1"],["kg2","KG2","KG2"],["p1","الصف 1 الابتدائي","Grade 1"],["p2","الصف 2 الابتدائي","Grade 2"],["p3","الصف 3 الابتدائي","Grade 3"],["p4","الصف 4 الابتدائي","Grade 4"],["p5","الصف 5 الابتدائي","Grade 5"],["p6","الصف 6 الابتدائي","Grade 6"],["r1","أول إعدادي","Grade 7"],["r2","ثاني إعدادي","Grade 8"],["r3","ثالث إعدادي","Grade 9"],["s1","أول ثانوي","Grade 10"],["s2","ثاني ثانوي","Grade 11"],["s3","ثالث ثانوي","Grade 12"],["adult","كبار","Adults"]];
var DIRS=[["en-ar","English ← العربية","English → Arabic"],["ar-en","العربية ← English","Arabic → English"]];
var state={dir:'en-ar',idx:0,grade:'p4',last:0};
function en(){return DS.lang()==='en'}
function tx(ar,e){return en()&&e?e:ar}
function opts(list,val){return list.map(function(o){return '<option value="'+h(o[0])+'"'+(o[0]===val?' selected':'')+'>'+h(DS.num(tx(o[1],o[2])))+'</option>'}).join('')}
var CSS='<style>'+
'.tr-lead{color:var(--ds-ink2,#5b5568);margin:0 0 14px;line-height:1.7}'+'#tr-root{padding-top:14px}#tr-root h1{line-height:1.45;margin:0 0 10px}'+'#tr-root .tr-scrim{position:fixed;inset-block-start:0;inset-inline:0;height:calc(max(12px,env(safe-area-inset-top)) + 44px + 10px);background:var(--ds-bg,#FFF3E8);-webkit-mask-image:linear-gradient(to bottom,#000 55%,transparent);mask-image:linear-gradient(to bottom,#000 55%,transparent);z-index:70;pointer-events:none}'+
'.tr-card{border:1px solid var(--ds-edge,#1A124526);border-radius:16px;padding:14px;background:var(--ds-glass,#fff);margin:0 0 14px}'+
'.tr-card h2{font-size:17px;margin:0 0 10px}'+
'.tr-bar{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 10px}'+
'.tr-bar label,.tr-lab{display:block;font-size:12px;color:var(--ds-ink2,#5b5568);margin:0 0 4px}'+
'.tr-bar select{width:100%;min-height:44px;padding:8px 10px;border-radius:12px;border:1px solid var(--ds-edge,#1A124526);background:var(--ds-bg,#FFF3E8);font:inherit;color:inherit}'+
'.tr-out{min-height:96px;border-radius:14px;padding:12px;background:var(--ds-bg,#FFF3E8);border:1px solid var(--ds-edge,#1A124526)}'+
'.tr-ex{margin:0 0 8px;font-size:15px;color:var(--ds-ink2,#5b5568)}'+
'.tr-ex[dir=ltr]{text-align:left}.tr-word[dir=ltr]{text-align:left}'+
'.tr-word{margin:0 0 6px;font-size:20px;font-weight:700;line-height:1.4;overflow-wrap:anywhere}'+
'.tr-note2{margin:0;font-size:13px;color:var(--ds-ink2,#5b5568);line-height:1.7}'+
'.tr-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}'+
'.tr-btn{min-height:44px;border:0;border-radius:12px;background:var(--ds-brand,#4b1f8f);color:#fff;font:inherit;font-weight:700;cursor:pointer;padding:0 14px}'+
'.tr-btn-2{background:transparent;color:var(--ds-brand,#4b1f8f);border:1px solid var(--ds-brand,#4b1f8f)}'+
'.tr-wide{width:100%;margin-top:10px}'+'.tr-btn:disabled{opacity:.55;cursor:default}'+
'.tr-fine{font-size:12px;color:var(--ds-ink2,#5b5568);margin:6px 0 0;line-height:1.6}'+
'.tr-card textarea{width:100%;box-sizing:border-box;min-height:120px;padding:10px;border-radius:12px;border:1px solid var(--ds-edge,#1A124526);background:var(--ds-bg,#FFF3E8);font:inherit;color:inherit;resize:vertical}'+
'.tr-aiout{margin-top:12px}'+
'.tr-badge{display:inline-block;font-size:12px;padding:4px 8px;border-radius:999px;background:var(--ds-bg,#FFF3E8);border:1px solid var(--ds-edge,#1A124526);color:var(--ds-ink2,#5b5568);margin:0 0 8px}'+
'.tr-prose{white-space:pre-wrap;line-height:1.8;font-size:15px;overflow-wrap:anywhere}'+
'.tr-err{color:#8a1c1c;font-size:14px;margin:0;line-height:1.7}'+
'@media(max-width:360px){.tr-bar{grid-template-columns:1fr}}'+
'</style>';
function speak(text,btn){
  var synth=window.speechSynthesis;
  if(!synth||!window.SpeechSynthesisUtterance){btn.textContent=tx('الصوت مش متاح على المتصفح ده','Audio is not available in this browser');return}
  if(btn.dataset.on==='1'){synth.cancel();btn.dataset.on='0';btn.textContent=btn.dataset.label;return}
  var clean=String(text).replace(/^#{1,6}\s+/gm,'').replace(/\*\*/g,'').replace(/\|/g,' ');
  var runs=clean.match(/[\u0600-\u06FF][\u0600-\u06FF\s\u060C\u061B:.,!\u061F?()0-9%-]*|[^\u0600-\u06FF]+/g)||[clean];
  var voices=synth.getVoices()||[];
  var pick=function(p){for(var i=0;i<voices.length;i++){if(voices[i].lang&&voices[i].lang.toLowerCase().indexOf(p)===0)return voices[i]}return null};
  var enV=pick('en'),arV=pick('ar'),last=null;
  btn.dataset.label=btn.dataset.label||btn.textContent;btn.dataset.on='1';btn.textContent=tx('إيقاف ⏸','Stop ⏸');
  runs.forEach(function(r){var t=r.trim();if(!t)return;var isAr=/[\u0600-\u06FF]/.test(t);var u=new SpeechSynthesisUtterance(t);var v=isAr?arV:enV;u.lang=isAr?(arV?arV.lang:'ar-EG'):(enV?enV.lang:'en-US');if(v)u.voice=v;u.rate=.95;last=u;synth.speak(u)});
  if(last){last.onend=function(){btn.dataset.on='0';btn.textContent=btn.dataset.label}}
  else{btn.dataset.on='0';btn.textContent=btn.dataset.label}
}
function paintPhrase(root){
  var rev=state.dir.indexOf('ar')===0;
  var sel=root.querySelector('#tr-phrase');
  sel.dir=rev?'rtl':'ltr';
  sel.innerHTML=PHRASES.map(function(p,i){return '<option value="'+i+'"'+(i===state.idx?' selected':'')+'>'+h(p[rev?1:0])+'</option>'}).join('');
  var p=PHRASES[state.idx]||PHRASES[0];
  root.querySelector('#tr-out').innerHTML='<p class="tr-ex" dir="'+(rev?'rtl':'ltr')+'">'+h(p[rev?1:0])+'</p><p class="tr-word" dir="'+(rev?'ltr':'rtl')+'">'+h(p[rev?0:1])+'</p><p class="tr-note2">'+h(p[2])+'</p>';
}
function personal(t){return /[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(t)||/(?:\+?\d[\s().-]*){7,}/.test(t)||/https?:|www\.|@[\w.]{2,}/i.test(t)||/\b(my (?:full )?name is|i am called|my (?:phone|number|address|email)|i live (?:at|in)|call me|contact me|date of birth|password|passport|national id)\b/i.test(t)||/(اسمي|رقم الموبايل|رقم التليفون|رقمي|عنواني|ساكن في|كلمة السر|الرقم القومي)/.test(t)}
var CD=12000;
function waitLabel(sec){return tx('استنى '+DS.num(sec)+' ث','Wait '+sec+'s')}
function cool(btn,ms,out){
  if(!btn)return;
  var base=btn.getAttribute('data-label')||btn.textContent;btn.setAttribute('data-label',base);
  btn.disabled=true;btn.setAttribute('aria-disabled','true');
  var end=Date.now()+ms;
  function done(){btn.disabled=false;btn.removeAttribute('aria-disabled');btn.textContent=base;if(out){var w=out.querySelector('.tr-wait');if(w&&w.parentNode)w.parentNode.removeChild(w)}}
  function tick(){var left=end-Date.now();if(left<=0){done();return}btn.textContent=waitLabel(Math.ceil(left/1000));setTimeout(tick,250)}
  if(ms<=0){done();return}
  btn.textContent=waitLabel(Math.ceil(ms/1000));setTimeout(tick,250)
}
function ask(data,button,out){
  if(Date.now()-state.last<CD){var w=CD-(Date.now()-state.last),e=new Error(tx('الخدمة مشغولة دلوقتي. جرّب تاني كمان لحظات.','The service is busy. Try again in a moment.'));e.wait=w;return Promise.reject(e)}
  if(data.text&&personal(data.text))return Promise.reject(new Error(tx('احذف أي اسم أو رقم أو بيانات شخصية واكتب نصًا دراسيًا فقط.','Remove any name, number or personal detail and write study text only.')));
  state.last=Date.now();button.disabled=true;button.setAttribute('aria-busy','true');
  out.innerHTML='<p class="tr-note2">'+h(tx('بيجهّز لك الإجابة... قد يستغرق ده نصف دقيقة.','Preparing your answer... this can take about half a minute.'))+'</p>';
  var controller=new AbortController(),timer=setTimeout(function(){controller.abort()},70000);
  return fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:controller.signal}).then(function(res){return res.json().then(function(r){if(!res.ok){if(res.status===429){var ra=parseInt(res.headers.get('Retry-After'),10),w2=(isFinite(ra)&&ra>0)?Math.min(60000,Math.max(5000,ra*1000)):CD,e2=new Error(tx('الخدمة مشغولة دلوقتي. جرّب تاني كمان لحظات.','The service is busy. Try again in a moment.'));e2.wait=w2;throw e2}throw new Error(r.message||tx('الخدمة غير متاحة الآن. جرّب لاحقًا أو استخدم العبارات الجاهزة تحت.','The service is not available now. Try later, or use the ready-made phrases below.'))}return r})}).catch(function(e){
    if(e&&e.name==='AbortError')throw new Error(tx('الطلب أخد وقت أطول من المتوقع. جرّب لاحقًا أو استخدم العبارات الجاهزة.','The request took longer than expected. Try later, or use the ready-made phrases.'));
    throw e;
  });
}
function ask2(data,button,out){
  return ask(data,button,out).then(function(r){button.disabled=false;button.removeAttribute('aria-busy');return r},function(e){button.disabled=false;button.removeAttribute('aria-busy');throw e});
}
DS.route('/translator',function(){DS.tab('practice');DS.title('المترجم','Translator');
  setTimeout(function(){
    var root=document.getElementById('tr-root');if(!root)return;
    root.querySelector('#tr-dir').innerHTML=opts(DIRS,state.dir);
    root.querySelector('#tr-grade').innerHTML=opts(GRADES,state.grade);
    [].forEach.call(root.querySelectorAll('select[name="direction"], #tr-aidir'),function(sel){
      sel.innerHTML=opts(DIRS,state.dir);
      sel.onchange=function(){state.dir=sel.value};
    });
    paintPhrase(root);
    if(DS.select)DS.select.enhance(root);
    root.querySelector('#tr-dir').onchange=function(e){state.dir=e.target.value;state.idx=0;paintPhrase(root)};
    root.querySelector('#tr-phrase').onchange=function(e){state.idx=Number(e.target.value);paintPhrase(root)};
    root.querySelector('#tr-speak').onclick=function(){var p=PHRASES[state.idx]||PHRASES[0];speak(p[0],this)};
    root.querySelector('#tr-copy').onclick=function(){var b=this,p=PHRASES[state.idx]||PHRASES[0];
      var done=function(){b.textContent=tx('تم النسخ ✓','Copied ✓');setTimeout(function(){b.textContent=tx('انسخ','Copy')},1600)};
      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(p[0]+'\n'+p[1]).then(done,function(){b.textContent=tx('النسخ غير متاح','Copy unavailable')})}
      else{b.textContent=tx('النسخ غير متاح','Copy unavailable')}};
    root.querySelector('#tr-form').onsubmit=function(e){
      e.preventDefault();
      var form=e.target,out=root.querySelector('#tr-aiout'),btn=form.querySelector('button[type=submit]');
      var data={mode:'translate',grade:root.querySelector('#tr-grade').value,text:String(root.querySelector('#tr-text').value||'').trim(),direction:(function(){
        var sel=form.querySelector('select[name="direction"]')||root.querySelector('select[name="direction"]')||root.querySelector('#tr-aidir');
        var dir=sel?sel.value:state.dir;
        var wrap=sel&&sel.closest?sel.closest('.ds-select'):null;
        var shown=wrap&&wrap.querySelector('.ds-select-btn')?wrap.querySelector('.ds-select-btn').textContent:'';
        if(/Arabic\s*\u2192\s*English/.test(shown))dir='ar-en';
        else if(/English\s*\u2192\s*Arabic/.test(shown))dir='en-ar';
        return dir;
      })()};
      if(!data.text){out.innerHTML='<p class="tr-err">'+h(tx('اكتب كلمة أو جملة دراسية أولًا.','Write a study word or sentence first.'))+'</p>';return}
      ask2(data,btn,out).then(function(r){cool(btn,Math.max(0,CD-(Date.now()-state.last)),out);
        var text=DS.arFix(String(r.text||'')).replace(/^#{1,6}\s+/gm,'').replace(/\*\*/g,'').replace(/^\|[- :|]+\|$/gm,'').replace(/\|/g,' · ');
        out.innerHTML='<span class="tr-badge">'+h(tx('إجابة مولّدة بالذكاء الاصطناعي · راجعها مع المدرّس','AI-generated answer · check it with your teacher'))+'</span><div class="tr-prose">'+h(text)+'</div><div class="tr-actions"><button type="button" class="tr-btn" id="tr-aispeak">'+h(tx('اسمع','Listen'))+'</button><button type="button" class="tr-btn tr-btn-2" id="tr-aicopy">'+h(tx('انسخ الإجابة','Copy the answer'))+'</button></div>';
        var sp=out.querySelector('#tr-aispeak'),cp=out.querySelector('#tr-aicopy');
        sp.onclick=function(){speak(text,this)};
        cp.onclick=function(){var b=this;var done=function(){b.textContent=tx('تم النسخ ✓','Copied ✓')};
          if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(done,function(){b.textContent=tx('النسخ غير متاح','Copy unavailable')})}
          else{b.textContent=tx('النسخ غير متاح','Copy unavailable')}};
      },function(err){if(err&&err.wait){cool(btn,err.wait,out);out.innerHTML='<p class="tr-err tr-wait">'+h(err.message)+'</p>';return}out.innerHTML='<p class="tr-err">'+h(err.message||tx('تعذّر الاتصال. جرّب لاحقًا.','Could not connect. Try again later.'))+'</p>'});
    };
  },0);
  return CSS+'<div class="ds-stack tr-root" id="tr-root"><div class="tr-scrim" aria-hidden="true"></div>'+
    '<h1>'+h(tx('معنى تفهمه. وجملة تستخدمها.','A meaning you understand, a sentence you can use.'))+'</h1>'+
    '<p class="tr-lead">'+h(tx('ترجمة كلمات وجمل دراسية بين العربي والإنجليزي، مع ملاحظات قصيرة تساعدك تفهم المعنى. والعبارات الجاهزة متاحة تحت.','Translate study words and sentences between Arabic and English, with short notes that help you understand the meaning. Ready-made phrases are below.'))+'</p>'+
    '<section class="tr-card"><h2>'+h(tx('العبارات الجاهزة','Ready-made phrases'))+'</h2>'+
      '<div class="tr-bar"><div><label for="tr-dir">'+h(tx('اتجاه الترجمة','Direction'))+'</label><select id="tr-dir" data-ds-select></select></div>'+
      '<div><label for="tr-phrase">'+h(tx('العبارة','Phrase'))+'</label><select id="tr-phrase" data-ds-select></select></div></div>'+
      '<div class="tr-out" id="tr-out"></div>'+
      '<div class="tr-actions"><button type="button" class="tr-btn" id="tr-speak">'+h(tx('اسمع','Listen'))+'</button><button type="button" class="tr-btn tr-btn-2" id="tr-copy">'+h(tx('انسخ','Copy'))+'</button></div>'+
    '</section>'+
    '<section class="tr-card"><h2>'+h(tx('ترجمة تفهمها','A translation you understand'))+'</h2>'+
      '<p class="tr-note2">'+h(tx('بالذكاء الاصطناعي · من غير حساب ولا تسجيل · وبيانات الطلبة مش بتتخزّن عندنا.','AI-powered · no account and no sign-up · student details are not stored with us.'))+'</p>'+
      '<form id="tr-form">'+
        '<div class="tr-bar"><div><label for="tr-grade">'+h(tx('الصف','Grade'))+'</label><select id="tr-grade" name="grade" data-ds-select></select></div>'+
        '<div><label for="tr-aidir">'+h(tx('الاتجاه','Direction'))+'</label><select id="tr-aidir" name="direction" data-ds-select></select></div></div>'+
        '<label class="tr-lab" for="tr-text">'+h(tx('النص','Text'))+'</label>'+
        '<textarea id="tr-text" name="text" rows="5" maxlength="1200" required spellcheck="false" autocomplete="off" dir="auto" placeholder="'+h(tx('اكتب كلمة أو جملة للتعلّم، بدون أي أسماء أو بيانات شخصية','Write a word or sentence to learn, without any names or personal details'))+'"></textarea>'+
        '<p class="tr-fine">'+h(tx('لا تكتب اسمك أو أسماء طلاب أو أرقام هواتف. اكتب نصًا دراسيًا فقط.','Do not write your name, student names or phone numbers. Study text only.'))+'</p>'+
        '<button type="submit" class="tr-btn tr-wide">'+h(tx('ترجم النص ↖','Translate ↖'))+'</button>'+
      '</form>'+
      '<div class="tr-aiout" id="tr-aiout"></div>'+
    '</section></div>';
});
})();
