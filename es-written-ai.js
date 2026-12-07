/* Small WebView 66 API fallbacks, loaded before this script uses them. */
(function(){if(!Array.prototype.flatMap)Object.defineProperty(Array.prototype,'flatMap',{configurable:true,writable:true,value:function(fn,ctx){return this.reduce(function(out,v,i,a){return out.concat(fn.call(ctx,v,i,a))},[])}});if(!String.prototype.matchAll)Object.defineProperty(String.prototype,'matchAll',{configurable:true,writable:true,value:function(p){var f=p.flags||'';if(f.indexOf('g')<0)f+='g';var r=new RegExp(p.source,f),a=[],m;while((m=r.exec(String(this)))){a.push(m);if(!m[0])r.lastIndex++}return a}});if(typeof Element!=='undefined'&&!Element.prototype.replaceChildren)Object.defineProperty(Element.prototype,'replaceChildren',{configurable:true,writable:true,value:function(){while(this.firstChild)this.removeChild(this.firstChild);for(var i=0;i<arguments.length;i++)this.append(arguments[i])}})})();
(() => {
  "use strict";
  const endpoint = "https://english-savant-ai.basemhreaz.workers.dev/grade";
  function arfix(s) {
    return String(s == null ? "" : s).replace(/\u06A9/g, "\u0643").replace(/[\u06CC\u06D2]/g, "\u064A").replace(/[\u06C0\u06C1\u06C2\u06D5\u06BE]/g, "\u0647").replace(/\u06C3/g, "\u0629").replace(/[\u06F0-\u06F9]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 144) }).replace(/\u200C/g, "");
  }
  function el(tag, text, cls) {
    const e = document.createElement(tag);
    if (text) e.textContent = arfix(text);
    if (cls) e.className = cls;
    return e;
  }
  function attach(card, context) {
    if (!card || card.querySelector(".es-ai-review") || !context.question) return;
    const box = el("details", null, "es-ai-review");
    box.style.cssText = "margin:12px 0;padding:12px;border:1px solid currentColor;border-radius:18px;line-height:1.7";
    box.append(el("summary", "راجع المعنى بالذكاء الاصطناعي (أونلاين)"));
    box.append(el("p", "اختياري: يُرسل السؤال والنص وإجابتك إلى Cloudflare Workers AI للمراجعة. لا تكتب اسمك أو رقمك أو أي بيانات شخصية. التصحيح اقتراح وقد يخطئ، ولا يغيّر درجتك تلقائيًا. بدون الموافقة تظل الإجابة على جهازك."));
    const label = el("label"), consent = el("input");
    consent.type = "checkbox";
    consent.style.cssText = "appearance:auto;width:20px;min-width:20px;height:20px;min-height:20px;margin:6px;accent-color:#5A6657;vertical-align:middle";
    label.append(consent, document.createTextNode(" أوافق على إرسال نص الإجابة للمراجعة الخارجية"));
    box.append(label);
    const button = el("button", "راجع المعنى", "q-check"), status = el("p");
    button.type = "button";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    box.append(el("br"), button, status);
    button.onclick = async () => {
      var _a;
      if (!consent.checked) {
        status.textContent = "لم تُرسل أي إجابة. وافق أولًا لو عايز المراجعة الأونلاين.";
        return;
      }
      let answer = String(context.answer() || "").trim();
      if (!answer) {
        status.textContent = "اكتب إجابتك أولًا.";
        return;
      }
      if (answer.length > 400) {
        status.textContent = "المراجعة دي تقبل حتى 400 حرف. الإجابة الطويلة تحتاج مراجعة المدرس.";
        return;
      }
      if (!navigator.onLine) {
        status.textContent = "أنت غير متصل. الإجابة محفوظة محليًا ومحتاجة مراجعة، مش محسوبة غلط.";
        return;
      }
      button.disabled = true;
      status.textContent = "جارٍ مراجعة المعنى…";
      const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 3e4);
      try {
        const r = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, signal: ctrl.signal, body: JSON.stringify({ question: String(context.question).slice(0, 500), passage: String(context.passage || "").slice(0, 1500), alternatives: (context.alternatives || []).filter((x) => typeof x === "string" && x.trim()).slice(0, 8).map((x) => x.slice(0, 250)), answer }) });
        const d = await r.json();
        status.replaceChildren();
        if (!r.ok || !["correct", "partial", "incorrect"].includes(d.verdict)) {
          status.textContent = d.error === "personal" ? "احذف البيانات الشخصية وجرّب بنص دراسي فقط." : "الإجابة محتاجة مراجعة. الخدمة غير متاحة أو النماذج غير متفقة، ولم تُحسب غلط.";
          return;
        }
        const labels = { correct: "المعنى صحيح حسب مراجعة الذكاء الاصطناعي.", partial: "الإجابة صحيحة جزئيًا وتحتاج استكمال.", incorrect: "راجع المعنى. النموذجان لم يقبلا الإجابة." };
        status.append(el("strong", labels[d.verdict]), el("p", d.rationale || ""));
        if ((_a = d.possibleAnswers) == null ? void 0 : _a.length) {
          status.append(el("p", "إجابات محتملة من الذكاء الاصطناعي، راجعها مع المدرس:"));
          const ul = el("ul");
          for (const a of d.possibleAnswers) {
            const li = el("li", a);
            li.dir = "auto";
            ul.append(li);
          }
          status.append(ul);
        }
        status.append(el("p", "اقتراح وليس حكمًا نهائيًا. لو إجابتك مختلفة وصحيحة، راجع مدرسك."));
        if (d.verdict === "correct" && typeof context.onCount === "function") {
          const wrap = el("p"), cb = el("button", "احسبها صحيحة", "q-check"), note = el("span");
          cb.type = "button";
          note.style.cssText = "display:block;margin-top:6px";
          wrap.append(cb, note);
          status.append(wrap);
          const undo = (ev) => {
            if (ev && ev.target && ev.target.closest && ev.target.closest(".es-ai-review")) return;
            if (card.dataset.aiCounted === "true") {
              delete card.dataset.aiCounted;
              if (context.onUncount) context.onUncount();
            }
            wrap.remove();
            card.removeEventListener("input", undo);
            card.removeEventListener("change", undo);
          };
          cb.onclick = () => {
            if (card.dataset.aiCounted === "true") return;
            card.dataset.aiCounted = "true";
            if (context.onCount() === false) {
              delete card.dataset.aiCounted;
              note.textContent = "السؤال ده مش بيتحسب في الدرجة.";
              return;
            }
            cb.disabled = true;
            cb.textContent = "اتحسبت صحيحة";
            note.textContent = "اتحسبت بعد مراجعة الذكاء الاصطناعي وبضغطتك. لو غيّرت إجابتك هتتلغي.";
          };
          card.addEventListener("input", undo);
          card.addEventListener("change", undo);
        }
      } catch {
        status.textContent = "تعذرت المراجعة الأونلاين. لم تُحسب الإجابة خطأ، جرّب لاحقًا أو راجع مدرسك.";
      } finally {
        clearTimeout(timer);
        button.disabled = false;
      }
    };
    card.append(box);
  }
  window.ESWrittenAI = { attach };
})();
