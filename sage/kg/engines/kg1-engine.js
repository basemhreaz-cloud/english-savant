(async () => {
  "use strict";
  var _a;
  const $ = (s) => document.querySelector(s), el = (t, c, text) => {
    const n = document.createElement(t);
    if (c) n.className = c;
    if (text !== void 0) n.textContent = text;
    return n;
  }, content = $("#lesson-content");
  class AudioBus {
    constructor() {
      this.current = null;
      this.finish = null;
      this.generation = 0;
    }
    stop() {
      this.generation++;
      if (this.current) {
        this.current.pause();
        this.current.removeAttribute("src");
        this.current.load();
        this.current = null;
      }
      if (this.finish) {
        this.finish(null);
        this.finish = null;
      }
    }
    async playSequence(urls) {
      this.stop();
      const token = this.generation;
      for (const src of urls) {
        if (token !== this.generation) return null;
        const ok = await new Promise((resolve) => {
          const a = new Audio();
          this.current = a;
          let settled = false;
          const finish = (v) => {
            if (settled) return;
            settled = true;
            a.onended = a.onerror = null;
            if (this.current === a) this.current = null;
            if (this.finish === finish) this.finish = null;
            resolve(v);
          };
          this.finish = finish;
          a.preload = "none";
          a.onended = () => finish(true);
          a.onerror = () => finish(false);
          a.src = src;
          try {
            Promise.resolve(a.play()).catch(() => finish(false));
          } catch {
            finish(false);
          }
        });
        if (!ok) return ok;
      }
      return true;
    }
  }
  let letterAudio = null, pictureAudio = null;
  const bus = new AudioBus();
  let data, media, unit, activityIndex = 0, epoch = 0, cleanups = [], progress = { tried: {}, games: {}, pads: {} };
  function readState() {
    try {
      const p = JSON.parse(localStorage.getItem("es-kg1:" + data.source_hash));
      if (p && typeof p === "object") progress = { tried: p.tried || {}, games: p.games || {}, pads: p.pads || {} };
    } catch {
    }
  }
  function save() {
    try {
      localStorage.setItem("es-kg1:" + data.source_hash, JSON.stringify(progress));
    } catch {
    }
  }
  function asset(id, type) {
    const a = media.assets[id] || (pictureAudio == null ? void 0 : pictureAudio.assets[id]) || (letterAudio == null ? void 0 : letterAudio.assets[id]);
    if (!a || a.verified !== true || a.type !== type || !/^[a-f0-9]{64}$/i.test(a.sha256 || "")) return null;
    if (/^assets\/kg1\/(?:u2|u3|u4|review|shared|picture-audio|letter-audio)\/[A-Za-z0-9_.-]+$/.test(a.src || "")) return (location.pathname.indexOf("/sage/") > -1 ? "../" : "") + a.src + "?v=" + a.sha256.slice(0, 12);
    const s = a.inline_src || "";
    if (type === "image" && /^data:image\/(webp|png|svg\+xml);base64,/.test(s)) return s;
    if (type === "animation" && s.startsWith("data:video/mp4;base64,")) return s;
    if (type === "audio" && /^data:audio\/mpeg;base64,/.test(s)) return s;
    return null;
  }
  function gate(title = "النشاط ده لسه بيتجهّز", text = "الصورة والصوت لازم يخلصوا ويتراجعوا الأول. نختار نشاطًا تاني أو نرجع له لما يجهز.") {
    const box = el("div", "availability");
    box.append(el("h3", "", title), el("p", "", text));
    content.replaceChildren(box);
  }
  function feedback(text, retry = false) {
    let n = $("#activity-feedback");
    if (!n) {
      n = el("div", "feedback");
      n.id = "activity-feedback";
      n.setAttribute("role", "status");
      content.append(n);
    }
    n.className = "feedback" + (retry ? " retry" : "");
    n.textContent = text;
  }
  function audioButton(ids, label = "اسمع تاني") {
    const urls = ids.map((id) => asset(id, "audio"));
    if (urls.some((x) => !x)) return null;
    const b = el("button", "", label);
    b.type = "button";
    b.onclick = async () => {
      const n = epoch;
      b.disabled = true;
      const ok = await bus.playSequence(urls);
      if (n === epoch) {
        b.disabled = false;
        if (ok === false) feedback("الصوت ما فتحش. جرّب تسمعه تاني، ومش هنحسب إجابة من غيره.", true);
      }
      return ok && n === epoch;
    };
    return b;
  }
  function loadImage(id, alt) {
    const src = asset(id, "image");
    if (!src) return Promise.reject(Error("unavailable"));
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.alt = alt || "";
      img.decoding = "async";
      img.onload = () => img.naturalWidth > 0 ? resolve(img) : reject(Error("empty-image"));
      img.onerror = () => reject(Error("image-load"));
      img.src = src;
    });
  }
  function updateProgress() {
    const total = unit.activities.length, n = unit.activities.filter((a) => progress.tried[a.id]).length;
    $("#parent-progress").textContent = "جرّبنا " + n + " من " + total + " أنشطة مع بعض على الجهاز ده.";
  }
  function stopCurrent() {
    bus.stop();
    cleanups.splice(0).forEach((f) => f());
    epoch++;
  }
  function labelKind(a) {
    if (a.original_practice) return a.original_practice.title_ar;
    return { "look-listen-point": "الصور والكلمات", "hear-and-tap": "اسمع واختار", "sound-and-trace": "الحروف والتتبّع", "count-color-shape": "العدد واللون والشكل", "match-picture-phrase": "نمثّل التحية", "say-and-act": "نقول ونمثّل", "practice-beginning-letter": "أول حرف", "story": "وقت الحكاية", "color": "نلوّن", "draw": "نرسم", "project": "نعمل حاجة بإيدينا", "trace-letters": "نجرّب الحروف" }[a.kind] || "نتعلّم ونجرب";
  }
  function chooseUnit(id, first = false) {
    const next = data.units.find((u) => u.id === id) || data.units[0];
    unit = next;
    activityIndex = 0;
    document.querySelectorAll(".units button").forEach((b) => b.setAttribute("aria-current", String(b.dataset.unit === unit.id)));
    $("#unit-count").textContent = unit.n ? "الوحدة " + unit.n : "مراجعة مع بعض";
    $("#unit-title").textContent = unit.title_en;
    const sel = $("#activity-select");
    sel.replaceChildren();
    unit.activities.forEach((a, i) => {
      const opt = el("option", "", "نشاط " + a.id.split("-a")[1] + " · " + labelKind(a));
      opt.value = i;
      sel.append(opt);
    });
    if (!first) history.replaceState(null, "", "?unit=" + encodeURIComponent(unit.n || "review"));
    render(!first);
  }
  async function render(focus = false) {
    var _a2;
    stopCurrent();
    const n = epoch, a = unit.activities[activityIndex];
    $("#activity-select").value = activityIndex;
    $("#activity-count").textContent = activityIndex + 1 + " من " + unit.activities.length + " أنشطة متاحة";
    $("#previous").disabled = activityIndex === 0;
    $("#next").disabled = activityIndex === unit.activities.length - 1;
    $("#parent-guide").textContent = a.parent_guide;
    $("#mark-tried").textContent = progress.tried[a.id] ? "جرّبناه مع بعض" : "جرّبنا النشاط مع بعض";
    updateProgress();
    content.replaceChildren();
    if (focus) requestAnimationFrame(() => window.scrollTo({ top: Math.max(0, document.querySelector(".lesson").getBoundingClientRect().top + scrollY - 16), behavior: "instant" }));
    try {
      if (a.original_practice) await originalPractice(a, n);
      else if (a.kind === "look-listen-point") await gallery(a, n);
      else if (a.practice === "picture-words") await listenChoice(a, n);
      else if (a.kind === "hear-and-tap" || ((_a2 = a.game_definitions) == null ? void 0 : _a2.length)) await gameActivity(a, n);
      else if (a.kind === "sound-and-trace" || a.kind === "trace-letters") traceActivity(a);
      else if (a.kind === "count-color-shape") geometry(a);
      else if (a.kind === "draw") drawing(a);
      else if (a.kind === "story") await story(a, n);
      else if (a.kind === "say-and-act") await actCards(a, n);
      else if (a.kind === "color") await colorPage(a, n);
      else if (a.kind === "project") {
        if (a.project_config) sharedProject(a, n);
        else paperProject(a, n);
      } else if (a.kind === "hygiene-actions") await actCards(a, n);
      else if (a.kind === "count-and-circle") await reviewCounting(a, n);
      else gate("التجهيز للنشاط ده مستمر", "الفكرة موجودة في الدليل تحت، لكن النسخة المصوّرة المسموعة لسه ما اتفتحتش. مش هنعتبر النشاط مكتملًا بزرار بس.");
    } catch {
      if (n === epoch) gate("الوسائط ما فتحتش", "نرجع للنشاط بعد ما الصورة والصوت يفتحوا. مفيش إجابة هتتحسب من غيرهم.");
    }
  }
  async function originalPracticeWordPair(r, answer) {
    const word = answer ? r.answer_letter_word : r.letter_word;
    if (word) {
      if (!letterAudio) await loadLetterAudio();
      return letterPair({ word });
    }
    if (!pictureAudio) await loadPictureAudio();
    return picturePair({ id: answer ? r.answer_word : r.word });
  }
  async function originalPractice(a, n) {
    let index = 0, revision = 0;
    const rounds = a.original_practice.rounds;
    const show = async () => {
      const ticket = ++revision, r = rounds[index];
      const images = await Promise.all((r.picture_choices || [r.image]).map((id) => loadImage(id, "")));
      const reference = r.reference_image ? await loadImage(r.reference_image, "الصورة اللي بندوّر على ظلها") : null;
      if (n !== epoch || ticket !== revision) return;
      content.replaceChildren();
      content.append(el("h3", "", a.original_practice.title_ar), el("p", "trace-caption", "لعبة من إعداد الموقع، بفكرة من كتاب الوزارة. نجرب مع شخص كبير، من غير درجات أو وقت."), el("p", "", r.prompt_ar));
      const pos = el("p", "trace-caption", "جولة " + (index + 1) + " من " + rounds.length);
      content.append(pos);
      let done = false, turn = 0;
      const next = el("button", "secondary", index + 1 < rounds.length ? "نجرب اللي بعدها" : "نلعب من الأول");
      next.type = "button";
      next.disabled = true;
      next.onclick = () => {
        bus.stop();
        index = (index + 1) % rounds.length;
        show();
      };
      const choose = async (value, b) => {
        if (done || n !== epoch || ticket !== revision) return;
        const correct = value === r.answer;
        if (!correct) {
          b.classList.add("try-again");
          b.setAttribute("aria-pressed", "false");
          feedback(r.retry_ar || "نبص على الصورة واحدة واحدة ونجرب تاني.", true);
          return;
        }
        done = true;
        turn++;
        next.disabled = true;
        const controls = [...content.querySelectorAll("button")];
        controls.forEach((x) => x.disabled = true);
        if (r.answer_word || r.answer_letter_word) {
          let ok = false;
          try {
            const pair = await originalPracticeWordPair(r, true);
            if (n !== epoch || ticket !== revision) return;
            ok = pair ? await bus.playSequence(pair) : false;
          } catch {
            ok = false;
          }
          if (n !== epoch || ticket !== revision) return;
          if (ok !== true) {
            done = false;
            controls.forEach((x) => x.disabled = false);
            next.disabled = true;
            feedback("الصوت ما فتحش. نضغط على الصورة ونجرب تاني.", true);
            return;
          }
        }
        if (n !== epoch || ticket !== revision) return;
        controls.forEach((x) => x.disabled = false);
        b.classList.add("correct");
        b.setAttribute("aria-pressed", "true");
        feedback(r.success_ar || "برافو، لقيناها!");
        next.disabled = false;
        if (r.trace_letter) {
          const letter = data.letters.find((l) => l.lower === r.trace_letter);
          if (letter) {
            const trace = el("button", "secondary original-practice-trace", "نتتبّع الحرف اللي اخترناه");
            trace.type = "button";
            trace.onclick = () => {
              if (n !== epoch || ticket !== revision) return;
              bus.stop();
              cleanups.splice(0).forEach((f) => f());
              revision++;
              traceActivity({ id: a.id + "-round-" + index, letters: [letter.id], kind: "sound-and-trace" });
              const restoreReturn = () => {
                if (!content.querySelector(".original-practice-back")) {
                  const back = el("button", "secondary original-practice-back", "نرجع لنفس الجولة");
                  back.type = "button";
                  back.onclick = () => {
                    bus.stop();
                    cleanups.splice(0).forEach((f) => f());
                    show();
                  };
                  content.append(back);
                }
                content.querySelectorAll(".case-tabs button,.trace-head .trace-tabs button").forEach((button) => {
                  if (button.dataset.practiceReturn) return;
                  button.dataset.practiceReturn = "1";
                  const previous = button.onclick;
                  button.onclick = (event) => {
                    previous == null ? void 0 : previous.call(button, event);
                    restoreReturn();
                  };
                });
              };
              restoreReturn();
            };
            next.before(trace);
          }
        }
      };
      if (r.kind === "count" || r.kind === "category") {
        const fig = el("figure", "picture-card original-count-picture");
        fig.append(images[0]);
        content.append(fig);
        if (r.word || r.letter_word) {
          const sound = el("button", "secondary", r.sound_label || "نسمع اسم الصورة: عربي ثم إنجليزي");
          sound.type = "button";
          sound.onclick = async () => {
            const stamp = ++turn;
            const pair = await originalPracticeWordPair(r, false);
            if (n !== epoch || ticket !== revision || stamp !== turn) return;
            if (!pair) {
              feedback("صوت اسم الصورة مش متاح دلوقتي. نقدر نكمل بالصورة مع شخص كبير.", true);
              return;
            }
            sound.disabled = true;
            await bus.playSequence(pair);
            if (n === epoch && ticket === revision && stamp === turn) sound.disabled = false;
          };
          content.append(sound);
        }
        const row = el("div", "trace-tabs");
        r.choices.forEach((option) => {
          const value = typeof option === "object" ? option.id : option;
          const label = typeof option === "object" ? option.label : String(option);
          const b = el("button", r.kind === "count" ? "number-choice" : "secondary category-choice", label);
          b.type = "button";
          b.setAttribute("aria-pressed", "false");
          b.onclick = () => choose(value, b);
          row.append(b);
        });
        content.append(row);
      } else {
        if (reference) {
          const fig = el("figure", "picture-card original-count-picture original-reference-picture");
          fig.append(reference);
          content.append(fig, el("p", "trace-caption", "نختار الظل اللي شكله زي الصورة."));
        }
        const grid = el("div", "picture-grid original-practice-grid" + (reference ? " original-shadow-grid" : ""));
        r.picture_choices.forEach((id, i) => {
          const b = el("button", "picture-card");
          b.type = "button";
          b.setAttribute("aria-label", "اختيار الصورة " + (i + 1));
          b.setAttribute("aria-pressed", "false");
          b.append(images[i]);
          b.onclick = () => choose(id, b);
          grid.append(b);
        });
        content.append(grid);
      }
      content.append(next);
    };
    await show();
  }
  function picturePair(word) {
    const ids = pictureAudio == null ? void 0 : pictureAudio.pairs[word.id];
    if (!Array.isArray(ids) || ids.length !== 2) return null;
    const urls = ids.map((id) => asset(id, "audio"));
    return urls.every(Boolean) ? urls : null;
  }
  async function loadPictureAudio() {
    var _a2, _b;
    try {
      const r = await fetch("assets/kg1/picture-audio/registry.json?v=069d620dd034", { cache: "no-cache" });
      if (!r.ok) return false;
      const incoming = await r.json(), group = (_a2 = incoming.units) == null ? void 0 : _a2[data.units[0].id];
      if (incoming.version !== 1 || (group == null ? void 0 : group.source_hash) !== data.source_hash || !incoming.assets || !incoming.pairs) return false;
      const expected = (_b = data.units[0].activities.find((a) => a.kind === "look-listen-point")) == null ? void 0 : _b.words;
      if (!expected || JSON.stringify(expected) !== JSON.stringify(group.words)) return false;
      pictureAudio = incoming;
      const available = expected.filter((id) => picturePair({ id })).length;
      if (available) {
        document.querySelector(".release-note").textContent = data.units[0].activities.length + " أنشطة متاحة. صوت صور الكلمات المتاحة بيبدأ بالعربي وبعده الإنجليزي. باقي الصوت وألعاب السماع والتدريبات لسه بتتجهز.";
        document.querySelector(".source-note").textContent = "أنشطة من كتاب الوزارة، مع صور وصوت تعليمي للموقع. صوت صور الكلمات متاح، وباقي الألعاب والتدريبات لسه بتتجهز. مفيش تصحيح آلي للنطق أو الخط.";
      }
      return available > 0;
    } catch {
      return false;
    }
  }
  async function gallery(a, n) {
    const words = a.words.map((id) => data.vocab.find((w) => w.id === id)).filter(Boolean);
    if (!words.length || words.some((w) => !asset(w.image_id, "image"))) return gate();
    const images = await Promise.all(words.map((w) => loadImage(w.image_id, w.en)));
    if (n !== epoch) return;
    const grid = el("div", "picture-grid");
    let playing = 0;
    const ready = words.filter((w) => picturePair(w)).length;
    words.forEach((w, i) => {
      const urls = picturePair(w), b = el(urls ? "button" : "figure", "picture-card");
      b.dataset.word = w.id;
      if (urls) {
        b.type = "button";
        b.setAttribute("aria-label", "اسمع معنى " + w.en + " بالعربي وبعده الكلمة بالإنجليزي");
        b.setAttribute("aria-busy", "false");
      }
      b.append(images[i], el("span", "", w.en));
      if (urls) {
        b.append(el("small", "picture-audio-label", "🔊 عربي ثم إنجليزي"));
        b.onclick = async () => {
          const turn = ++playing;
          grid.querySelectorAll('[aria-busy="true"]').forEach((x) => x.setAttribute("aria-busy", "false"));
          b.setAttribute("aria-busy", "true");
          const ok = await bus.playSequence(urls);
          if (n !== epoch || turn !== playing) return;
          b.setAttribute("aria-busy", "false");
          if (ok === false) feedback("الصوت ما فتحش. جرّب تلمس الصورة تاني.", true);
        };
      } else b.append(el("small", "picture-audio-label", "الصوت قيد التجهيز"));
      grid.append(b);
    });
    content.append(el("h3", "", ready ? "المس الصورة: عربي ثم إنجليزي" : "معاينة الصور"));
    content.append(el("p", "trace-caption", ready === words.length ? "اسمع المعنى بالعربي الأول، وبعده الكلمة بالإنجليزي. تقدر تلمس صورة تانية في أي وقت." : ready ? "الصورة اللي عليها علامة السماعة بس هي اللي صوتها متاح. باقي الصور للمعاينة." : "الصور هنا للمعاينة. الصوت لسه بيتجهز، ومفيش إجابات بتتسجل."));
    content.append(grid);
  }
  async function gameActivity(a, n) {
    var _a2;
    const ids = a.game_ids || ((_a2 = a.games) == null ? void 0 : _a2.map((g) => g.id)) || [];
    const games = a.game_definitions || ids.map((id) => data.games.find((g) => g.game === id));
    if (games.some((g) => !g)) return gate("في تدريب لسه متحجز للمراجعة", "مش هنفتح لعبة قبل ما بياناتها وصورها وصوتها يتراجعوا مع بعض.");
    if (!games.length) return gate();
    let i = 0, view = 0;
    const show = async () => {
      const stamp = ++view;
      if (n !== epoch) return;
      const g = games[i], imageIds = g.kind === "picture" ? g.option_images : [g.word_image], audioIds = g.prompt_audio.concat(g.feedback_audio);
      if (imageIds.some((id) => !asset(id, "image")) || audioIds.some((id) => !asset(id, "audio"))) return gate();
      if (g.kind === "sound-letter" && g.prompt_audio.some((id) => {
        var _a3;
        return id.startsWith("aud-phoneme-") || ((_a3 = media.assets[id]) == null ? void 0 : _a3.kind) === "phoneme";
      })) {
        const clips = g.prompt_audio.filter((id) => {
          var _a3;
          return id.startsWith("aud-phoneme-") || ((_a3 = media.assets[id]) == null ? void 0 : _a3.kind) === "phoneme";
        });
        if (clips.some((id) => {
          var _a3;
          return !((_a3 = media.assets[id]) == null ? void 0 : _a3.pronunciation_verified);
        })) return gate("صوت الحرف لسه بيتراجع", "صوت الحرف مختلف عن اسمه. الصوت المنفصل مش هيفتح قبل مراجعته.");
      }
      const pictures = await Promise.all(imageIds.map((id) => loadImage(id, "")));
      if (n !== epoch || stamp !== view) return;
      content.replaceChildren();
      const row = el("div", "listen-row"), play = audioButton(g.prompt_audio, "اسمع السؤال");
      row.append(play, el("p", "", "المس الصورة أو الحرف المناسب"));
      content.append(row);
      let heard = false;
      const original = play.onclick;
      play.onclick = async () => {
        heard = await original() === true;
      };
      const grid = el("div", "picture-grid"), options = [...g.kind === "picture" ? g.option_images : g.option_letters];
      for (let k = options.length - 1; k > 0; k--) {
        const q = Math.floor(Math.random() * (k + 1));
        [options[k], options[q]] = [options[q], options[k]];
      }
      const answers = g.kind === "picture" ? [g.answer_image] : [g.answer_letter];
      if (g.kind !== "picture") {
        const pic = el("div", "geometry");
        pic.append(pictures[0]);
        content.append(pic);
      }
      let done = false, turn = 0;
      options.forEach((id, j) => {
        const b = el("button", "picture-card");
        b.type = "button";
        b.dataset.option = id;
        b.setAttribute("aria-pressed", "false");
        b.setAttribute("aria-label", g.kind === "picture" ? "الصورة " + (j + 1) : id.replace("l-", ""));
        if (g.kind === "picture") b.append(pictures[imageIds.indexOf(id)]);
        else {
          const l = data.letters.find((x) => x.id === id), pair = el("div", "letter-choice");
          pair.append(template(l.upper), template(l.lower));
          b.append(pair);
        }
        b.onclick = async () => {
          var _a3, _b;
          if (done || stamp !== view) return;
          const attempt = ++turn;
          if (!heard) {
            feedback("نسمع السؤال الأول.", true);
            return;
          }
          grid.querySelectorAll("button").forEach((x) => {
            var _a4;
            x.classList.remove("try-again", "correct");
            x.setAttribute("aria-pressed", "false");
            (_a4 = x.querySelector(".selection")) == null ? void 0 : _a4.remove();
          });
          b.setAttribute("aria-pressed", "true");
          b.append(el("span", "selection", "●"));
          const correct = answers.includes(id);
          b.classList.add(correct ? "correct" : "try-again");
          const clip = g.feedback_audio[correct ? 0 : 1];
          const raw = (_a3 = a.game_feedback) == null ? void 0 : _a3[g.game];
          feedback((raw == null ? void 0 : raw[correct ? "feedback_correct_ar" : "feedback_wrong_ar"]) || (correct ? "برافو، نجرب اللي بعده؟" : "نجرب تاني ونسمع الكلمة."), !correct);
          const ok = await bus.playSequence([asset(clip, "audio")]);
          if (n !== epoch || stamp !== view || attempt !== turn) return;
          if (ok !== true) {
            if (ok === false) {
              heard = false;
              feedback("الصوت ما فتحش. نسمعه تاني الأول.", true);
            }
            return;
          }
          if (correct) {
            done = true;
            progress.games[g.game] = true;
            save();
            const next = el("button", "", "نجرب كمان");
            next.type = "button";
            next.onclick = () => {
              next.disabled = true;
              i = (i + 1) % games.length;
              show();
            };
            content.append(next);
          } else {
            const target = options.findIndex((id2) => answers.includes(id2));
            (_b = grid.querySelectorAll("button")[target]) == null ? void 0 : _b.classList.add("correct");
            await bus.playSequence(g.prompt_audio.map((x) => asset(x, "audio")));
          }
        };
        grid.append(b);
      });
      content.append(grid);
    };
    await show();
  }
  function traceDemo(id) {
    const src = asset(id, "animation"), record = media.assets[id], poster = (record == null ? void 0 : record.poster_id) && asset(record.poster_id, "image");
    if (!src || !poster) return;
    const button = el("button", "secondary", "شوف الحركة، وبعدين جرّب");
    button.type = "button";
    button.onclick = () => {
      button.disabled = true;
      const box = el("div", "trace-demo"), video = el("video"), close = el("button", "secondary", "نرجع نجرب بإيدينا");
      video.controls = true;
      video.muted = true;
      video.playsInline = true;
      video.preload = "none";
      video.src = src;
      video.poster = poster;
      video.setAttribute("aria-label", "طريقة تتبّع الحرف أو الرقم");
      video.onplay = () => bus.stop();
      close.type = "button";
      close.onclick = () => {
        video.pause();
        video.removeAttribute("src");
        video.load();
        box.remove();
        button.disabled = false;
      };
      box.append(video, close);
      button.after(box);
      if (id === "anim-trace-n-1") box.append(el("p", "trace-caption", "حركة الرقم نموذج توضيحي، مش ترتيب أسهم من الكتاب."));
      cleanups.push(() => {
        video.pause();
        video.removeAttribute("src");
        video.load();
      });
      video.play().catch(() => {
        box.prepend(el("p", "trace-caption", "اضغط تشغيل لمشاهدة الحركة. لو ما فتحتش، النموذج الثابت متاح للتتبّع."));
      });
      box.scrollIntoView({ block: "center", behavior: "instant" });
    };
    content.append(button);
  }
  async function actCards(a, n) {
    const binding = data.activity_media.find((x) => x.activity === a.id);
    if (!binding || binding.images.some((id) => !asset(id, "image"))) return gate();
    const pics = await Promise.all(binding.images.map((id) => loadImage(id, "")));
    if (n !== epoch) return;
    const aud = (a.items || []).map((_, i) => "aud-say-" + a.id + "-" + (i + 1)), hasAudio = aud.length === pics.length && aud.every((id) => asset(id, "audio")), grid = el("div", "picture-grid");
    content.append(el("h3", "", "نقول ونمثّل"));
    if (!hasAudio) content.append(el("p", "trace-caption", "معاينة الصور فقط، الصوت لسه بيتجهّز."));
    pics.forEach((img, i) => {
      var _a2, _b;
      const card = el(hasAudio ? "button" : "figure", "picture-card");
      card.append(img, el("span", "", ((_b = (_a2 = a.items) == null ? void 0 : _a2[i]) == null ? void 0 : _b.say) || ""));
      if (hasAudio) {
        card.type = "button";
        card.onclick = () => bus.playSequence([asset(aud[i], "audio")]);
      }
      grid.append(card);
    });
    content.append(grid);
  }
  async function colorPage(a, n) {
    const binding = data.activity_media.find((x) => x.activity === a.id), id = binding == null ? void 0 : binding.images[0];
    if (!id || !asset(id, "image")) return gate();
    const image = await loadImage(id, "رسم للتلوين");
    if (n !== epoch) return;
    content.append(el("h3", "", "نلوّن بطريقتنا"));
    addPad("", a.id + ":color", true, image);
    const palette = el("div", "swatches");
    Object.entries(colors).forEach(([name, value]) => {
      var _a2;
      const b = el("button");
      b.type = "button";
      b.style.backgroundColor = value;
      b.setAttribute("aria-label", ((_a2 = data.colors.find((c) => c.en === name)) == null ? void 0 : _a2.ar) || name);
      b.onclick = () => {
        content.querySelector(".trace-board").dataset.ink = value;
        palette.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", "false"));
        b.setAttribute("aria-pressed", "true");
      };
      palette.append(b);
    });
    content.append(palette);
  }
  function template(symbol) {
    var _a2;
    const paths = (_a2 = window.KG1TraceTemplates) == null ? void 0 : _a2[symbol];
    if (!paths) return null;
    const ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 200 240");
    svg.setAttribute("aria-hidden", "true");
    for (const d of paths) {
      const p = document.createElementNS(ns, "path");
      p.setAttribute("d", d);
      p.setAttribute("fill", "none");
      p.setAttribute("stroke", "currentColor");
      p.setAttribute("stroke-width", "14");
      p.setAttribute("stroke-linecap", "round");
      p.setAttribute("stroke-linejoin", "round");
      svg.append(p);
    }
    return svg;
  }
  function addPad(symbol, key, free = false, background = null) {
    const wrap = el("div", "trace-board"), model = el("div", "model"), canvas = el("canvas");
    if (background) {
      model.append(background);
      wrap.dataset.paint = "true";
    } else if (!free) model.append(template(symbol) || document.createTextNode(symbol));
    wrap.append(model, canvas);
    content.append(wrap);
    const ctx = canvas.getContext("2d"), paths = progress.pads[key] || [], size = () => wrap.getBoundingClientRect();
    let active = null, pointer = null;
    function redraw() {
      const r = size(), d = devicePixelRatio || 1;
      canvas.width = Math.round(r.width * d);
      canvas.height = Math.round(r.height * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
      ctx.clearRect(0, 0, r.width, r.height);
      ctx.strokeStyle = "#56634d";
      ctx.fillStyle = "#56634d";
      ctx.lineWidth = 7;
      ctx.lineCap = ctx.lineJoin = "round";
      for (const pathData of paths.concat(active ? [active] : [])) {
        const path = pathData.points || pathData;
        ctx.strokeStyle = ctx.fillStyle = pathData.ink || "#56634d";
        ctx.globalAlpha = background ? 0.65 : 1;
        if (!path.length) continue;
        ctx.beginPath();
        ctx.moveTo(path[0][0] * r.width, path[0][1] * r.height);
        if (path.length === 1) {
          ctx.arc(path[0][0] * r.width, path[0][1] * r.height, 3.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          path.slice(1).forEach((p) => ctx.lineTo(p[0] * r.width, p[1] * r.height));
          ctx.stroke();
        }
      }
    }
    const point = (e) => {
      const r = size();
      return [Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))];
    };
    canvas.onpointerdown = (e) => {
      if (pointer !== null || e.button > 0) return;
      pointer = e.pointerId;
      active = { ink: wrap.dataset.ink || "#56634d", points: [point(e)] };
      canvas.setPointerCapture(pointer);
      redraw();
    };
    canvas.onpointermove = (e) => {
      if (e.pointerId !== pointer || !active) return;
      active.points.push(point(e));
      redraw();
    };
    const end = (e) => {
      var _a2;
      if (e.pointerId !== pointer) return;
      if ((_a2 = active == null ? void 0 : active.points) == null ? void 0 : _a2.length) paths.push(active);
      active = null;
      pointer = null;
      progress.pads[key] = paths;
      save();
      redraw();
    };
    canvas.onpointerup = canvas.onpointercancel = end;
    const obs = new ResizeObserver(redraw);
    obs.observe(wrap);
    cleanups.push(() => obs.disconnect());
    const tools = el("div", "trace-tools");
    for (const [label, fn] of [["ارجع خطوة", () => paths.pop()], ["نمْسح ونجرب تاني", () => paths.splice(0)]]) {
      const b = el("button", "secondary", label);
      b.type = "button";
      b.onclick = () => {
        fn();
        progress.pads[key] = paths;
        save();
        redraw();
      };
      tools.append(b);
    }
    content.append(tools, el("p", "trace-caption", "نجرّب بصُباعنا. مفيش درجة للخط، ومش بنقيّم شكل الرسمة آليًا."));
    requestAnimationFrame(redraw);
  }
  function letterPair(w) {
    var _a2, _b;
    const ids = ((_a2 = letterAudio == null ? void 0 : letterAudio.pairs) == null ? void 0 : _a2["lw-" + w.word]) || ((_b = pictureAudio == null ? void 0 : pictureAudio.pairs) == null ? void 0 : _b["w-" + w.word]);
    if (!Array.isArray(ids) || ids.length !== 2) return null;
    const urls = ids.map((id) => asset(id, "audio"));
    return urls.every(Boolean) ? urls : null;
  }
  function letterExamples(letter, host, n) {
    const words = data.letter_words.filter((w) => w.letter === letter.id);
    if (!words.length || words.some((w) => !asset(w.image, "image"))) return;
    Promise.all(words.map((w) => loadImage(w.image, w.word))).then((pics) => {
      if (n !== epoch || !host.isConnected) return;
      host.append(el("p", "trace-caption", "المس كل صورة: هنسمع المعنى بالعربي، وبعده الكلمة بالإنجليزي. نكرّر الكلمة ونركّز على أول صوت في الإنجليزي. الشخص الكبير يساعد الطفل يجرّب أول الصوت زي بداية الكلمة، مش اسم الحرف."));
      const pairs = words.map((w) => letterPair(w)), ready = pairs.filter(Boolean).length, grid = el("div", "picture-grid");
      if (ready < words.length) host.append(el("p", "trace-caption", ready ? "بعض الكلمات صوتها جاهز. باقي الصوت قيد التجهيز والمراجعة." : "صور الكلمات للمعاينة، والصوت قيد التجهيز والمراجعة."));
      words.forEach((w, i) => {
        const urls = pairs[i], card = el(urls ? "button" : "figure", "picture-card");
        const label = el("span");
        label.dir = "ltr";
        const initial = el("strong", "", w.word.slice(0, 1));
        initial.style.color = "#963d3d";
        initial.style.textDecoration = "underline";
        label.append(initial, document.createTextNode(w.word.slice(1)));
        card.append(pics[i], label);
        if (urls) {
          card.type = "button";
          card.setAttribute("aria-label", w.word);
          card.onclick = () => bus.playSequence(urls);
        }
        grid.append(card);
      });
      host.append(grid);
    }).catch(() => {
    });
  }
  const KG1_LN_AUDIO={"version": 1, "assets": {"ln-ar-l-t": {"type": "audio", "inline_src": "data:audio/mpeg;base64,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BQCAAzAUZVJJUoeuLUGfsfL+t7D58NSTsuXnkpHrc7212FTYEmJYdMtalkz/PJqSmw69/h5+v7a8P9ftKaiZSSKKZ678zEXKqQiSMqcSjXgYKZsyFY0gpOMMHwzReg0kHp4xsmb/Wo11//N0xCcoakpAAMvQvXN6prGUrCu3OEL0vIq0kU6ecseLbF/mLbcbb14zUUkFqLi8X1IxJacRgWguy7NVHpDvaUHNIw8SmzXK7OhUnGyasCCwqWjFow9cf2sFCpGLN73m7U5NZ/TP4pMablprDEE8pSp7iWD/r+L2Z8vkj6/8rb7pv3ji7v6x3VkVdDSPPpMuGETJJJlmHKJihANCVxaROhZ1FBZxWDFv//N0xCAdsvZISnpGmKpW9ahvIp0QhmALD0ISl/isVaJcaPrVjZsdUVIDmbfnwwThp39W/NHxj1g1hakvHny8pZE8yPMjymeVhXMvb7WjZ+f/lhNoFW8ffVVnN26kmGyKE8b/qU4dZ3Q63bWWfMZrY2Ifxzwl0ZOodMDQiGNy/ex9VuooXb8JRgxsz4YgmO1d0jkoA5oVgwJn+kQJHzZ1jXyh37Cp6FV6//N0xEQfQyYwAHmGtPAzWKq5NQaHVlUMNcQT8rGexJuGPOhlRd1P3XyuX/PSlu6D36YJBg2gY1I4HMcMGvrdFrjrNPlzCQtTAJAmxOj+moRlq0hNyImTgTKwypRMhM12tWIShMVQQoUhqa8irjIRKmOwEWUdT14MwBeDMjNsQL18mp8plUdSdTO0IiPm2SHjPNhIM2wwwkdBxMVQaGxRi+lJoPNYyu1d//N0xGIcojI0NHpGEDFUpSiL8taXUl7xNZJKHdLlFqQ9QDaSgZqZ0xLzB2ak4qrH3TqB7XcBDOUOGR1cMLEwya+uFSkZLKpX+Mas8dFZnVqTQGAlVJYql7Mu1DHHQUJWHYfSLjq1JoaqTH+sNYfEFX+CsLHvOkCJI8I71GiwdRKqAqWhMiRO5YHHipGmeviF3O3vztRUygAksCSHVw091H7hEijUzKB4//N0xIoeKm4oEnsGFGHBIMJAzE4dnhdGlXm/szxuVLXs07TRooUfDkcsln7BQwYGjkfyf/2SoZH+1llYKGBB0fsUECdPssn//J+asFBAnlihgYIE5fyzP/2VZU/lsMvlk//yWWf/Z/7LZflgOo/////2z+LAYkqFmuxaTEFNRTMuMTAwqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//N0xKwfs/G4AMGGfKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq", "sha256": "a11ca6baafdaff5ac0c1a8e2f60077d58a671a4659d849db2ddd0871ea6edc62", "verified": true, "language": "ar", "scope": "letter-name", "check": {"method": "authored by Basem, clean consistent voice, mono 24 kHz, transcribed back"}}, "ln-en-l-t": {"type": "audio", "inline_src": "data:audio/mpeg;base64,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", "sha256": "86b00465b7a55278236d8be9879c3c6c5dad5631c1af1687d390c183524f9e42", "verified": true, "language": "en", "scope": "letter-name", "check": {"method": "authored by Basem, clean consistent voice, mono 24 kHz, transcribed back"}}, "ln-ar-l-i": {"type": "audio", "inline_src": "data:audio/mpeg;base64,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", "sha256": "082d3cd0e46712b6a8b1623ba4e6354ee9540f5d3d7ff5133b44a6668eb37de7", "verified": true, "language": "ar", "scope": "letter-name", "check": {"method": "authored by Basem, clean consistent voice, mono 24 kHz, transcribed back"}}, "ln-en-l-i": {"type": "audio", "inline_src": "data:audio/mpeg;base64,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", "sha256": "f6db5168381cef3d271159711f0fd5dcb8b4676f43580668fbdf9f12817a1291", "verified": true, "language": "en", "scope": "letter-name", "check": {"method": "authored by Basem, clean consistent voice, mono 24 kHz, transcribed back"}}}, "pairs": {"ln-l-t": ["ln-ar-l-t", "ln-en-l-t"], "ln-l-i": ["ln-ar-l-i", "ln-en-l-i"]}};
  async function loadLetterAudio() {
    try {
      const r = await fetch("assets/kg1/letter-audio/registry.json?v=562e803548be", { cache: "no-cache" });
      if (!r.ok) return false;
      const inc = await r.json();
      if (inc.version !== 1 || inc.source_hash !== data.source_hash || !inc.assets || !inc.pairs) return false;
      letterAudio = inc;
      try {
        if (typeof KG1_LN_AUDIO !== "undefined" && KG1_LN_AUDIO && KG1_LN_AUDIO.assets) {
          Object.keys(KG1_LN_AUDIO.assets).forEach(function (id) {
            if (!letterAudio.assets[id]) letterAudio.assets[id] = KG1_LN_AUDIO.assets[id];
          });
          Object.keys(KG1_LN_AUDIO.pairs).forEach(function (id) {
            if (!letterAudio.pairs[id]) letterAudio.pairs[id] = KG1_LN_AUDIO.pairs[id];
          });
        }
      } catch (e) {
      }
      return true;
    } catch {
      return false;
    }
  }
  function addListenPractice() {
    if (!pictureAudio) return;
    data.units.forEach((u) => {
      if (u.activities.some((x) => x.practice === "picture-words")) return;
      const g = u.activities.find((x) => x.kind === "look-listen-point");
      if (!g || !g.words || g.words.filter((id) => picturePair({ id })).length < 4) return;
      const idx = u.activities.indexOf(g) + 1;
      u.activities.splice(idx, 0, { id: u.id.replace("kg1-t1-", "") + "-a2", kind: "hear-and-tap", practice: "picture-words", words: g.words.filter((id) => picturePair({ id })), game_ids: [], parent_guide: "تدريب سماع من كلمات الوحدة نفسها: بنسمع الكلمة بالإنجليزي والطفل يلمس الصورة. مفيش درجات ولا تقييم، ولو غلط نسمعها تاني." });
    });
    if (unit) {
      const sel = $("#activity-select");
      sel.replaceChildren();
      unit.activities.forEach((a, i) => {
        const opt = el("option", "", "نشاط " + a.id.split("-a")[1] + " · " + labelKind(a));
        opt.value = i;
        sel.append(opt);
      });
      sel.value = activityIndex;
    }
    document.querySelector(".release-note").textContent = unit.activities.length + " أنشطة متاحة. صور الكلمات وأمثلة الحروف المتاحة بتبدأ بالعربي وبعده الإنجليزي، ومعاها تدريب اسمع واختار الصورة وأنشطة أصلية. السرد الصوتي متاح لقصص الوحدات ١–٤. مفيش تقييم آلي للنطق أو الخط.";
    document.querySelector(".source-note").textContent = "أنشطة من كتاب الوزارة، مع صور وصوت وتدريب سماع أصلي للموقع. مفيش امتحان رسمي أو تقييم آلي للنطق والخط.";
  }
  async function listenChoice(a, n) {
    const words = a.words.map((id) => data.vocab.find((w) => w.id === id)).filter((w) => w && picturePair(w));
    if (words.length < 4 || words.some((w) => !asset(w.image_id, "image"))) return gate();
    const imgs = await Promise.all(words.map((w) => loadImage(w.image_id, w.en)));
    if (n !== epoch) return;
    let r = 0, locked = false;
    const host = el("div", "");
    content.append(el("h3", "", "اسمع واختار الصورة"), el("p", "trace-caption", "اسمع الكلمة بالإنجليزي الأول، وبعدين اختار الصورة. لما تلمس صورة هتسمع معناها بالعربي وبعدها كلمتها بالإنجليزي. تدريب بسيط، مفيش درجات."), host);
    const show = () => {
      host.replaceChildren();
      let heard = false;
      const t = r % words.length, opts = [t, (t + 3) % words.length, (t + 7) % words.length].filter((v, i, s) => s.indexOf(v) === i);
      for (let k = 0; opts.length < 3; k++) if (!opts.includes(k % words.length)) opts.push(k % words.length);
      const order = opts.map((_, i) => opts[(i + r + 1) % 3]), play = el("button", "", "اسمع الكلمة");
      play.type = "button";
      play.dataset.practiceListen = "true";
      const grid = el("div", "picture-grid"), buttons = [];
      const enable = (value) => buttons.forEach((b) => b.disabled = !value);
      const say = async () => {
        if (locked) return;
        heard = false;
        enable(false);
        play.disabled = true;
        const ok = await bus.playSequence([picturePair(words[t])[1]]);
        if (n !== epoch) return;
        play.disabled = false;
        heard = ok === true;
        enable(heard);
        if (ok === false) feedback("الصوت ما فتحش. جرّب زر اسمع الكلمة تاني قبل الاختيار.", true);
      };
      play.onclick = say;
      order.forEach((k) => {
        const b = el("button", "picture-card");
        b.type = "button";
        b.disabled = true;
        b.dataset.word = words[k].id;
        b.dataset.practiceChoice = "true";
        b.setAttribute("aria-label", "صورة");
        b.append(imgs[k].cloneNode(true));
        b.onclick = async () => {
          if (locked || !heard) return;
          locked = true;
          enable(false);
          play.disabled = true;
          const ok = await bus.playSequence(picturePair(words[k]));
          if (n !== epoch) return;
          if (ok !== true) {
            locked = false;
            heard = false;
            play.disabled = false;
            feedback("الصوت ما فتحش. نسمع الكلمة تاني قبل ما نكمل.", true);
            return;
          }
          if (k === t) {
            feedback("برافو!");
            setTimeout(() => {
              if (n !== epoch) return;
              locked = false;
              r++;
              feedback("");
              show();
            }, 900);
          } else {
            locked = false;
            play.disabled = false;
            enable(true);
            feedback("جرّب تاني. تقدر تسمع الكلمة تاني.", true);
          }
        };
        buttons.push(b);
        grid.append(b);
      });
      host.append(play, grid);
    };
    show();
  }
  function traceActivity(a) {
    const ls = (a.letters || a.items || []).map((id) => data.letters.find((l) => l.id === id)).filter(Boolean);
    if (!ls.length) return gate();
    let index = 0, lower = false;
    const show = () => {
      var _a2, _b;
      content.replaceChildren();
      const head = el("div", "trace-head");
      head.append(el("h3", "", "نجرّب الحرف بصُباعنا"));
      const tabs = el("div", "trace-tabs");
      ls.forEach((l, i) => {
        const b = el("button");
        b.append(template(l.upper) || document.createTextNode(l.upper));
        b.className = "letter-template-button";
        b.setAttribute("aria-label", "حرف " + l.upper);
        b.type = "button";
        b.setAttribute("aria-pressed", String(i === index));
        b.onclick = () => {
          bus.stop();
          cleanups.splice(0).forEach((f) => f());
          index = i;
          show();
        };
        tabs.append(b);
      });
      head.append(tabs);
      const lnPairs = letterAudio == null ? void 0 : letterAudio.pairs;
      const lnIds = lnPairs == null ? void 0 : lnPairs["ln-" + ls[index].id];
      const lnUrls = Array.isArray(lnIds) ? lnIds.map((id) => asset(id, "audio")) : null;
      const nameRow = el("div", "trace-tabs name-row");
      const isEnUi = /^en/i.test(document.documentElement.lang || "") || document.documentElement.dir === "ltr";
      if (lnUrls && lnUrls.every(Boolean)) {
        const nb = el("button", "letter-template-button", (isEnUi ? "Hear the letter name: " : "اسمع اسم الحرف: ") + ls[index].letter_name);
        nb.type = "button";
        nb.setAttribute("aria-label", "اسمع اسم الحرف " + ls[index].letter_name);
        nb.onclick = () => bus.playSequence(lnUrls).catch(() => {
          const fb = lnIds.map((id) => {
            const a = typeof KG1_LN_AUDIO !== "undefined" && KG1_LN_AUDIO && KG1_LN_AUDIO.assets ? KG1_LN_AUDIO.assets[id] : null;
            return a && a.inline_src ? a.inline_src : null;
          }).filter(Boolean);
          if (fb.length) return bus.playSequence(fb);
          throw new Error("no audio");
        });
        nameRow.append(nb);
      } else {
        nameRow.append(el("p", "trace-caption", isEnUi ? "The letter name audio is being prepared." : "اسم الحرف صوته قيد التجهيز."));
      }
      head.append(nameRow);
      content.append(head);
      const wordHost = el("div", "letter-examples");
      content.append(wordHost);
      letterExamples(ls[index], wordHost, epoch);
      const cases = el("div", "trace-tabs case-tabs");
      [false, true].forEach((isLower) => {
        const b = el("button", "letter-template-button");
        b.type = "button";
        b.setAttribute("aria-label", isLower ? "الحرف الصغير" : "الحرف الكبير");
        b.setAttribute("aria-pressed", String(lower === isLower));
        b.append(template(isLower ? ls[index].lower : ls[index].upper));
        b.onclick = () => {
          bus.stop();
          cleanups.splice(0).forEach((f) => f());
          lower = isLower;
          show();
        };
        cases.append(b);
      });
      content.append(cases);
      const symbol = lower ? ls[index].lower : ls[index].upper;
      addPad(symbol, a.id + ":" + ls[index].id + ":" + (lower ? "lower" : "upper"));
      traceDemo("anim-trace-" + ls[index].lower + "-" + (lower ? "lower" : "upper"));
      if (((_a2 = a.game_ids) == null ? void 0 : _a2.length) || ((_b = a.games) == null ? void 0 : _b.length)) {
        const b = el("button", "secondary", "نسمع الكلمة ونختار الحرف");
        b.type = "button";
        b.onclick = () => {
          cleanups.splice(0).forEach((f) => f());
          bus.stop();
          gameActivity(a, epoch);
        };
        content.append(b);
      }
    };
    show();
  }
  function numberPictures(number, host, status, n) {
    const ids = ["img-count-" + number.number + "-a", "img-count-" + number.number + "-b"];
    if (ids.some((id) => !asset(id, "image"))) return;
    Promise.all(ids.map((id) => loadImage(id, "صورة للعد"))).then((pics) => {
      if (n !== epoch || !host.isConnected) return;
      const sounds = ids.map((_, i) => "aud-count-" + number.number + "-" + (i + 1)), hasAudio = sounds.every((id) => asset(id, "audio")), grid = el("div", "picture-grid");
      status.textContent = hasAudio ? "المس كل صورة واسمع العدّ." : "صور العدّ موجودة. الصوت لسه بيتجهّز، فدي معاينة بصرية فقط.";
      pics.forEach((img, i) => {
        const card = el(hasAudio ? "button" : "figure", "picture-card");
        card.append(img, el("span", "", number.count_sentences[i]));
        if (hasAudio) {
          card.type = "button";
          card.onclick = () => bus.playSequence([asset(sounds[i], "audio")]);
        }
        grid.append(card);
      });
      host.append(grid);
    }).catch(() => {
      if (n === epoch && host.isConnected) status.textContent = "صورة العدّ ما فتحتش. نرجع لها بعدين.";
    });
  }
  const colors = { red: "#db5050", blue: "#4d82c4", yellow: "#e6bf38", green: "#64a46a", orange: "#ec913c" };
  function geometry(a, index = 0) {
    var _a2;
    const list = (a.numbers || []).map((id) => data.numbers.find((x) => x.id === id)).filter(Boolean), number = list[index];
    if (!number) return gate();
    content.replaceChildren();
    if (list.length > 1) {
      const tabs = el("div", "trace-tabs");
      list.forEach((num, i) => {
        const b = el("button", "", String(num.number));
        b.type = "button";
        b.setAttribute("aria-pressed", String(i === index));
        b.onclick = () => {
          cleanups.splice(0).forEach((f) => f());
          geometry(a, i);
        };
        tabs.append(b);
      });
      content.append(tabs);
    }
    const row = el("div", "geometry"), image = new Image();
    image.alt = ((_a2 = data.shapes.find((x) => x.en === number.shape)) == null ? void 0 : _a2.ar) || number.shape;
    image.src = data.geometry[number.shape + ".svg"];
    row.append(image, el("span", "digit", String(number.number)));
    const status = el("p", "trace-caption geometry-status", "لوحة تجريبية للون والشكل. صور العدّ والصوت لسه بيتجهزوا."), countHost = el("div", "count-media");
    content.append(el("h3", "", "نكتشف اللون والشكل"), row, status, countHost);
    numberPictures(number, countHost, status, epoch);
    const sw = el("div", "swatches");
    Object.entries(colors).forEach(([name, value]) => {
      var _a3;
      const b = el("button");
      b.type = "button";
      b.style.backgroundColor = value;
      b.setAttribute("aria-label", ((_a3 = data.colors.find((x) => x.en === name)) == null ? void 0 : _a3.ar) || name);
      b.setAttribute("aria-pressed", String(name === number.color));
      b.onclick = () => {
        image.style.filter = "none";
        image.src = data.geometry[number.shape + "-" + name + ".svg"];
        sw.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", "false"));
        b.setAttribute("aria-pressed", "true");
      };
      sw.append(b);
    });
    content.append(sw);
    image.src = data.geometry[number.shape + "-" + number.color + ".svg"];
    addPad(String(number.number), a.id + ":number:" + number.number);
    traceDemo("anim-trace-n-" + number.number);
  }
  function drawing(a) {
    content.append(el("h3", "", "ارسم اللي شايفه في الجنينة"));
    addPad("", a.id + ":free", true);
  }
  function sharedProject(a, n) {
    const cfg = a.project_config, ids = ["img-project-" + a.id + "-sample", "img-project-" + a.id + "-template"];
    if (!cfg || ids.some((id) => !asset(id, "image"))) return gate();
    const host = el("div", "paper-project");
    content.append(el("h3", "", cfg.title), host);
    Promise.all(ids.map((id) => loadImage(id, cfg.title))).then((images) => {
      if (n !== epoch || !host.isConnected) return;
      const grid = el("div", "picture-grid");
      images.forEach((image, i) => {
        const f = el("figure", "picture-card");
        f.append(image, el("figcaption", "", i ? "قالب مساعد، مش صفحة من الكتاب" : "نموذج توضيحي، نقدر نغيّره"));
        grid.append(f);
      });
      host.append(grid);
      host.append(el("p", "", cfg.materials + " شخص كبير يساعد في القص واللصق."));
      const list = el("ol");
      cfg.steps.forEach((t) => list.append(el("li", "", t)));
      host.append(list);
      const phrase = el("p", "story-lines", cfg.phrase);
      phrase.dir = "ltr";
      host.append(phrase);
      for (const label of ["جهّزنا الخامات", "جرّبنا النشاط", "عرضنا شغلنا وحكينا عنه"]) {
        const b = el("button", "secondary", label);
        b.type = "button";
        b.setAttribute("aria-pressed", "false");
        b.onclick = () => {
          const on = b.getAttribute("aria-pressed") === "true";
          b.setAttribute("aria-pressed", String(!on));
          b.textContent = (on ? "" : "✓ ") + label;
        };
        host.append(b);
      }
      host.append(el("p", "trace-caption", "دي متابعة للتجربة مع ولي الأمر، مش اختبار نطق أو خط. مفيش صور أو تسجيلات بتترفع."));
    }).catch(() => {
      if (n === epoch) gate("الصورة ما فتحتش", "نرجع للنشاط لما الصور تفتح.");
    });
  }
  async function reviewCounting(a, n) {
    let index = 0, stamp = 0;
    const show = async () => {
      const ticket = ++stamp, item = a.items[index], img = await loadImage("img-revcount-" + a.id + "-" + (index + 1), "أشكال للعدّ");
      if (n !== epoch || ticket !== stamp) return;
      content.replaceChildren();
      content.append(el("h3", "", "نعدّ ونختار الرقم"), el("p", "trace-caption", "تدريب بصري مع ولي الأمر. الصوت لسه بيتجهّز."));
      const host = el("div", "review-count-picture");
      host.append(img);
      content.append(host);
      const choices = el("div", "trace-tabs");
      let done = false;
      for (const value of item.options) {
        const b = el("button", "number-choice", String(value));
        b.type = "button";
        b.onclick = () => {
          if (done) return;
          if (value === item.answer) {
            done = true;
            b.setAttribute("aria-pressed", "true");
            feedback("برافو، عدّينا صح!");
            next.disabled = false;
          } else feedback("نعدّ الأشكال واحدة واحدة ونجرّب تاني.", true);
        };
        choices.append(b);
      }
      const next = el("button", "secondary", index + 1 < a.items.length ? "نكمل العدّ" : "نجرّب العدّ تاني");
      next.type = "button";
      next.disabled = true;
      next.onclick = () => {
        index = (index + 1) % a.items.length;
        show();
      };
      content.append(choices, next);
    };
    await show();
  }
  function paperProject(a, n) {
    const ids = ["img-project-" + a.id + "-sample", "img-project-" + a.id + "-template"];
    if (ids.some((id) => !asset(id, "image"))) return gate();
    const host = el("div", "paper-project");
    content.append(el("h3", "", "شنطتي بإيدي"), host);
    Promise.all(ids.map((id) => loadImage(id, "نموذج مساعد لشنطة ورقية"))).then((images) => {
      if (n !== epoch || !host.isConnected) return;
      const grid = el("div", "picture-grid");
      images.forEach((image, i) => {
        const f = el("figure", "picture-card");
        f.append(image, el("figcaption", "", i ? "قالب مساعد، مش صفحة من الكتاب" : "شكل توضيحي للشنطة"));
        grid.append(f);
      });
      host.append(grid);
      host.append(el("p", "", "نجهّز ورق، وألوان، وصمغ، ومقص، وعصيان أشغال يدوية. شخص كبير يساعد في القص واللصق."));
      const list = el("ol");
      ["نلوّن أجزاء الشنطة على الورق.", "نجمع الأجزاء مع شخص كبير. مش لازم تطلع زي النموذج.", "الطفل يعرض شنطته ويحكي عنها."].forEach((t) => list.append(el("li", "", t)));
      host.append(list);
      const phrase = el("p", "story-lines", "This is my school bag.");
      phrase.dir = "ltr";
      host.append(phrase);
      for (const label of ["جهّزنا الخامات", "جرّبنا تركيب الشنطة", "عرضنا الشنطة وحكينا عنها"]) {
        const b = el("button", "secondary", label);
        b.type = "button";
        b.setAttribute("aria-pressed", "false");
        b.onclick = () => {
          const on = b.getAttribute("aria-pressed") === "true";
          b.setAttribute("aria-pressed", String(!on));
          b.textContent = (on ? "" : "✓ ") + label;
        };
        host.append(b);
      }
      host.append(el("p", "trace-caption", "دي متابعة للتجربة مع ولي الأمر، مش اختبار نطق أو خط. مفيش صور أو تسجيلات بتترفع."));
    }).catch(() => {
      if (n === epoch) gate("الصورة ما فتحتش", "نرجع للنشاط لما الصور تفتح.");
    });
  }
  async function story(a, n) {
    var _a2;
    const binding = (_a2 = data.stories) == null ? void 0 : _a2.find((s) => s.activity === a.id);
    if (!binding || binding.panels.some((p) => !asset(p.image, "image"))) return gate("الحكاية لسه بتتجهّز", "كل لوحة لازم يكون معاها رسم واضح وصوتها قبل ما نفتح الحكاية.");
    const hasAudio = binding.panels.every((p) => p.narration_audio.every((id) => asset(id, "audio")));
    let index = 0, view = 0;
    const show = async () => {
      const stamp = ++view, panel = binding.panels[index], image = await loadImage(panel.image, "صورة من الحكاية");
      if (n !== epoch || stamp !== view) return;
      content.replaceChildren();
      image.className = "story-picture";
      content.append(image);
      const lines = el("div", "story-lines");
      (a.panels[index] || "").split(" / ").forEach((text) => lines.append(el("p", "", text)));
      content.append(lines);
      if (!hasAudio) content.append(el("p", "trace-caption", "معاينة صور الحكاية فقط، السرد الصوتي لسه بيتجهّز."));
      const row = el("div", "listen-row"), sound = hasAudio ? audioButton(panel.narration_audio, "نسمع الحكاية") : null, next = el("button", "secondary", index === binding.panels.length - 1 ? "نرجع لأول صورة" : "الصورة اللي بعدها");
      next.type = "button";
      next.onclick = () => {
        index = (index + 1) % binding.panels.length;
        bus.stop();
        show();
      };
      if (sound) row.append(sound);
      row.append(next);
      content.append(row);
    };
    await show();
  }
  try {
    data = JSON.parse($("#kg1-data").textContent);
    media = JSON.parse($("#kg1-media").textContent);
    const target = new URLSearchParams(location.search).get("unit");
    const route = { "kg1-t1-u2": "u2", "2": "u2", "kg1-t1-u3": "u3", "3": "u3", "kg1-t1-u4": "u4", "4": "u4", "kg1-t1-review": "review", "review": "review" }[target];
    if (route) {
      const name = { u2: "الوحدة الثانية", u3: "الوحدة الثالثة", u4: "الوحدة الرابعة", review: "المراجعة" }[route];
      document.title = "KG1 · أنشطة " + name + " | ENGLISH SAVANT";
      document.querySelector(".release-note").textContent = "بنحمّل أنشطة " + name + "...";
      document.querySelector('a[href*="course-kg1.html"]').href = "course-kg1.html#" + (route === "review" ? "review" : "unit-" + route.slice(1));
      const responses = await Promise.all(["data.json", "media.json"].map((file) => fetch("assets/kg1/" + route + "/" + file + "?v=20261123-story-audio1", { cache: "no-cache" })));
      if (responses.some((r) => !r.ok)) throw Error("unit-load");
      [data, media] = await Promise.all(responses.map((r) => r.json()));
      document.querySelector(".release-note").textContent = data.units[0].activities.length + " أنشطة بصرية من " + name + " متاحة. الصوت العربي والإنجليزي وألعاب السماع لسه قيد التجهيز والمراجعة. الأعداد بنماذج ثابتة، مش حركة كتابة معتمدة.";
      document.querySelector(".source-note").textContent = "أنشطة بصرية من كتاب الوزارة. الصوت وألعاب السماع والتدريبات أجزاء منفصلة لسه بتتجهز. مفيش تقييم آلي للنطق أو الخط.";
    }
    if (!data.source_hash || !Array.isArray(data.units) || !media.assets) throw Error("schema");
    readState();
    const nav = $("#units");
    data.units.forEach((u) => {
      const b = el("button", "", u.n ? "الوحدة " + u.n : "نراجع سوا");
      b.type = "button";
      b.dataset.unit = u.id;
      b.onclick = () => chooseUnit(u.id);
      nav.append(b);
    });
    $("#activity-select").onchange = (e) => {
      activityIndex = Number(e.target.value);
      render(true);
    };
    $("#previous").onclick = () => {
      if (activityIndex > 0) {
        activityIndex--;
        render(true);
      }
    };
    $("#next").onclick = () => {
      if (activityIndex < unit.activities.length - 1) {
        activityIndex++;
        render(true);
      }
    };
    $("#mark-tried").onclick = () => {
      const a = unit.activities[activityIndex];
      progress.tried[a.id] = true;
      save();
      updateProgress();
      $("#mark-tried").textContent = "جرّبناه مع بعض";
    };
    const wanted = new URLSearchParams(location.search).get("unit");
    chooseUnit((_a = data.units.find((u) => String(u.n || "review") === wanted)) == null ? void 0 : _a.id, true);
    window.addEventListener("pagehide", () => bus.stop());
    loadLetterAudio().then((ok) => {
      var _a2;
      if (ok && ((_a2 = unit.activities[activityIndex]) == null ? void 0 : _a2.kind) && /trace/.test(unit.activities[activityIndex].kind)) render(false);
    });
    loadPictureAudio().then((ready) => {
      if (ready) addListenPractice();
      if (ready) render(false);
    });
    window.esKG1 = { AudioBus, asset, getState: () => structuredClone(progress), getData: () => structuredClone(data), setTestMedia: (v) => {
      if (location.hostname === "127.0.0.1" || location.hostname === "localhost") media = v;
    }, render };
  } catch {
    content.replaceChildren(el("div", "load-error", "المعاينة ما فتحتش. جرّب تحديث الصفحة."));
    $("#previous").disabled = $("#next").disabled = true;
  }
})();
