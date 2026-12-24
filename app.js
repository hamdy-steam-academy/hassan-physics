/* ============================================================
   Physics Revision Studio — engine
   Tabs, timed practice, instant feedback, mistake review.
   ============================================================ */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var KEY = 'hassan12.progress.v1';
  var CHAPTERS = {
    ch1: ['c1'],
    ch2: ['c2tf', 'c2mcq'],
    ch3: ['c3circ', 'c3field', 'c3force', 'c3cap'],
    ch4: ['c4tf', 'c4mcq']
  };

  /* ---------------- storage ---------------- */
  function loadProgress() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  function saveProgress(p) {
    try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {}
  }

  /* ---------------- toast ---------------- */
  var toastEl = $('#toast'), toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('on'); }, 2200);
  }

  /* ---------------- tabs ---------------- */
  function showTab(id, push) {
    var target = document.getElementById(id);
    if (!target || !target.classList.contains('panel')) return;
    $$('section.panel').forEach(function (p) { p.classList.toggle('on', p === target); });
    $$('#nav button').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === id); });
    if (push !== false && history.replaceState) history.replaceState(null, '', '#' + id);
    window.scrollTo(0, 0);
  }

  $$('#nav button').forEach(function (b) {
    b.addEventListener('click', function () { showTab(b.dataset.tab); });
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (document.getElementById(id)) { e.preventDefault(); showTab(id); }
  });

  /* ---------------- progress rings ---------------- */
  function updateRings() {
    var p = loadProgress();
    Object.keys(CHAPTERS).forEach(function (ch) {
      var ids = CHAPTERS[ch], sum = 0;
      ids.forEach(function (id) { if (typeof p[id] === 'number') sum += p[id]; });
      var pct = ids.length ? Math.round(sum / ids.length) : 0;
      var ring = document.querySelector('[data-ring="' + ch + '"]');
      if (!ring) return;
      ring.style.setProperty('--p', pct);
      var s = ring.querySelector('span');
      if (s) s.textContent = pct + '%';
    });
  }

  /* ---------------- helpers ---------------- */
  function fmtTime(s) {
    s = Math.max(0, Math.round(s));
    var m = Math.floor(s / 60), r = s % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  }
  function letter(i) { return String.fromCharCode(65 + i); }
  function esc(t) {
    return String(t).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  /* ---------------- circuit figures ---------------- */
  var FIGS = {
    series15: '<svg viewBox="0 0 380 200" role="img" aria-label="Series circuit with five resistors on a 15 volt battery"><rect x="70" y="45" width="240" height="110" rx="4" fill="none" stroke="#0E2A4D" stroke-width="2.4"/><line x1="70" y1="45" x2="70" y2="75" stroke="#0E2A4D" stroke-width="2.4"/><line x1="70" y1="125" x2="70" y2="155" stroke="#0E2A4D" stroke-width="2.4"/><line x1="58" y1="75" x2="82" y2="75" stroke="#0E2A4D" stroke-width="2.6"/><line x1="63" y1="83" x2="77" y2="83" stroke="#0E2A4D" stroke-width="2.6"/><line x1="70" y1="83" x2="70" y2="125" stroke="#0E2A4D" stroke-width="2.4"/><text x="52" y="100.0" font-size="11" fill="#0E2A4D" font-weight="700" text-anchor="middle">15 V</text><rect x="105" y="38" width="46" height="14" rx="3" fill="#fff" stroke="#B08A2E" stroke-width="2.2"/><rect x="175" y="38" width="46" height="14" rx="3" fill="#fff" stroke="#B08A2E" stroke-width="2.2"/><rect x="245" y="38" width="46" height="14" rx="3" fill="#fff" stroke="#B08A2E" stroke-width="2.2"/><rect x="120" y="148" width="46" height="14" rx="3" fill="#fff" stroke="#B08A2E" stroke-width="2.2"/><rect x="230" y="148" width="46" height="14" rx="3" fill="#fff" stroke="#B08A2E" stroke-width="2.2"/><text x="128" y="30" font-size="11" fill="#B08A2E" font-weight="700" text-anchor="middle">R₁ 4 Ω</text><text x="198" y="30" font-size="11" fill="#B08A2E" font-weight="700" text-anchor="middle">R₂ 4 Ω</text><text x="268" y="30" font-size="11" fill="#B08A2E" font-weight="700" text-anchor="middle">R₃ 2 Ω</text><text x="143" y="182" font-size="11" fill="#B08A2E" font-weight="700" text-anchor="middle">R₄ 3 Ω</text><text x="253" y="182" font-size="11" fill="#B08A2E" font-weight="700" text-anchor="middle">R₅ 2 Ω</text></svg>',
    par4x5: '<svg viewBox="0 0 380 200" role="img" aria-label="Four 5 ohm resistors in parallel across a 12 volt battery"><rect x="60" y="45" width="260" height="110" rx="4" fill="none" stroke="#0E2A4D" stroke-width="2.4"/><line x1="60" y1="45" x2="60" y2="75" stroke="#0E2A4D" stroke-width="2.4"/><line x1="60" y1="125" x2="60" y2="155" stroke="#0E2A4D" stroke-width="2.4"/><line x1="48" y1="75" x2="72" y2="75" stroke="#0E2A4D" stroke-width="2.6"/><line x1="53" y1="83" x2="67" y2="83" stroke="#0E2A4D" stroke-width="2.6"/><line x1="60" y1="83" x2="60" y2="125" stroke="#0E2A4D" stroke-width="2.4"/><text x="42" y="100.0" font-size="11" fill="#0E2A4D" font-weight="700" text-anchor="middle">12 V</text><line x1="120" y1="45" x2="120" y2="155" stroke="#0E2A4D" stroke-width="2.4"/><line x1="180" y1="45" x2="180" y2="155" stroke="#0E2A4D" stroke-width="2.4"/><line x1="240" y1="45" x2="240" y2="155" stroke="#0E2A4D" stroke-width="2.4"/><line x1="300" y1="45" x2="300" y2="155" stroke="#0E2A4D" stroke-width="2.4"/><rect x="113" y="72" width="14" height="40" rx="3" fill="#fff" stroke="#B08A2E" stroke-width="2.2"/><rect x="173" y="72" width="14" height="40" rx="3" fill="#fff" stroke="#B08A2E" stroke-width="2.2"/><rect x="233" y="72" width="14" height="40" rx="3" fill="#fff" stroke="#B08A2E" stroke-width="2.2"/><rect x="293" y="72" width="14" height="40" rx="3" fill="#fff" stroke="#B08A2E" stroke-width="2.2"/><text x="120" y="64" font-size="11" fill="#B08A2E" font-weight="700" text-anchor="middle">5 Ω</text><text x="180" y="64" font-size="11" fill="#B08A2E" font-weight="700" text-anchor="middle">5 Ω</text><text x="240" y="64" font-size="11" fill="#B08A2E" font-weight="700" text-anchor="middle">5 Ω</text><text x="300" y="64" font-size="11" fill="#B08A2E" font-weight="700" text-anchor="middle">5 Ω</text></svg>',
    mixed3: '<svg viewBox="0 0 380 210" role="img" aria-label="Mixed circuit: R1 in series with the parallel pair R2 and R3, then R4"><rect x="70" y="45" width="240" height="120" rx="4" fill="none" stroke="#0E2A4D" stroke-width="2.4"/><line x1="70" y1="45" x2="70" y2="75" stroke="#0E2A4D" stroke-width="2.4"/><line x1="70" y1="135" x2="70" y2="165" stroke="#0E2A4D" stroke-width="2.4"/><line x1="58" y1="75" x2="82" y2="75" stroke="#0E2A4D" stroke-width="2.6"/><line x1="63" y1="83" x2="77" y2="83" stroke="#0E2A4D" stroke-width="2.6"/><line x1="70" y1="83" x2="70" y2="135" stroke="#0E2A4D" stroke-width="2.4"/><text x="52" y="105.0" font-size="11" fill="#0E2A4D" font-weight="700" text-anchor="middle">V</text><rect x="115" y="38" width="46" height="14" rx="3" fill="#fff" stroke="#B08A2E" stroke-width="2.2"/><rect x="115" y="158" width="46" height="14" rx="3" fill="#fff" stroke="#B08A2E" stroke-width="2.2"/><line x1="260" y1="45" x2="260" y2="165" stroke="#0E2A4D" stroke-width="2.4"/><line x1="310" y1="45" x2="310" y2="165" stroke="#0E2A4D" stroke-width="2.4"/><rect x="253" y="82" width="14" height="40" rx="3" fill="#fff" stroke="#B08A2E" stroke-width="2.2"/><rect x="303" y="82" width="14" height="40" rx="3" fill="#fff" stroke="#B08A2E" stroke-width="2.2"/><text x="138" y="30" font-size="11" fill="#B08A2E" font-weight="700" text-anchor="middle">R₁ = 3 Ω</text><text x="138" y="196" font-size="11" fill="#B08A2E" font-weight="700" text-anchor="middle">R₄ = 1 Ω</text><text x="260" y="76" font-size="11" fill="#B08A2E" font-weight="700" text-anchor="middle">R₂ = 2 Ω</text><text x="310" y="76" font-size="11" fill="#B08A2E" font-weight="700" text-anchor="middle">R₃ = 2 Ω</text></svg>',
    series3k: '<svg viewBox="0 0 380 200" role="img" aria-label="Series circuit of 3 kilo ohm, 10 kilo ohm and 5 kilo ohm on 9 volts"><rect x="70" y="45" width="250" height="110" rx="4" fill="none" stroke="#0E2A4D" stroke-width="2.4"/><line x1="70" y1="45" x2="70" y2="75" stroke="#0E2A4D" stroke-width="2.4"/><line x1="70" y1="125" x2="70" y2="155" stroke="#0E2A4D" stroke-width="2.4"/><line x1="58" y1="75" x2="82" y2="75" stroke="#0E2A4D" stroke-width="2.6"/><line x1="63" y1="83" x2="77" y2="83" stroke="#0E2A4D" stroke-width="2.6"/><line x1="70" y1="83" x2="70" y2="125" stroke="#0E2A4D" stroke-width="2.4"/><text x="52" y="100.0" font-size="11" fill="#0E2A4D" font-weight="700" text-anchor="middle">9 V</text><rect x="105" y="38" width="46" height="14" rx="3" fill="#fff" stroke="#B08A2E" stroke-width="2.2"/><rect x="105" y="148" width="46" height="14" rx="3" fill="#fff" stroke="#B08A2E" stroke-width="2.2"/><line x1="320" y1="45" x2="320" y2="65" stroke="#0E2A4D" stroke-width="2.4"/><line x1="320" y1="115" x2="320" y2="155" stroke="#0E2A4D" stroke-width="2.4"/><rect x="313" y="65" width="14" height="50" rx="3" fill="#fff" stroke="#B08A2E" stroke-width="2.2"/><text x="128" y="30" font-size="11" fill="#B08A2E" font-weight="700" text-anchor="middle">R₁ = 3 kΩ</text><text x="128" y="182" font-size="11" fill="#B08A2E" font-weight="700" text-anchor="middle">R₃ = 5 kΩ</text><text x="320" y="182" font-size="11" fill="#B08A2E" font-weight="700" text-anchor="middle">R₂ = 10 kΩ</text></svg>',
    par100_200: '<svg viewBox="0 0 380 200" role="img" aria-label="Resistors of 100 and 200 ohm in parallel on 10 volts"><rect x="60" y="45" width="260" height="110" rx="4" fill="none" stroke="#0E2A4D" stroke-width="2.4"/><line x1="60" y1="45" x2="60" y2="75" stroke="#0E2A4D" stroke-width="2.4"/><line x1="60" y1="125" x2="60" y2="155" stroke="#0E2A4D" stroke-width="2.4"/><line x1="48" y1="75" x2="72" y2="75" stroke="#0E2A4D" stroke-width="2.6"/><line x1="53" y1="83" x2="67" y2="83" stroke="#0E2A4D" stroke-width="2.6"/><line x1="60" y1="83" x2="60" y2="125" stroke="#0E2A4D" stroke-width="2.4"/><text x="42" y="100.0" font-size="11" fill="#0E2A4D" font-weight="700" text-anchor="middle">10 V</text><line x1="200" y1="45" x2="200" y2="155" stroke="#0E2A4D" stroke-width="2.4"/><line x1="270" y1="45" x2="270" y2="155" stroke="#0E2A4D" stroke-width="2.4"/><rect x="193" y="72" width="14" height="40" rx="3" fill="#fff" stroke="#B08A2E" stroke-width="2.2"/><rect x="263" y="72" width="14" height="40" rx="3" fill="#fff" stroke="#B08A2E" stroke-width="2.2"/><text x="200" y="64" font-size="11" fill="#B08A2E" font-weight="700" text-anchor="middle">R₁ = 100 Ω</text><text x="270" y="64" font-size="11" fill="#B08A2E" font-weight="700" text-anchor="middle">R₂ = 200 Ω</text></svg>'
  };

  /* ---------------- problem cards ---------------- */
  function renderProblems(mount) {
    var id = mount.dataset.probs, set = DATA.probs[id];
    if (!set) return;
    var h = '<div class="qtag">' + esc(set.tag) + '</div><h3>' + esc(set.title) + '</h3><p class="qmeta">' + esc(set.sub) + '</p>';
    h += '<div class="qrow" style="margin-bottom:16px"><button class="btn ghost small" data-reveal-all>Hide all model answers</button></div>';
    set.items.forEach(function (it, i) {
      h += '<div class="prob"><div class="pn">PROBLEM ' + (i + 1) + '</div><h4>' + esc(it.q) + '</h4>';
      if (it.given) h += '<div class="given">' + esc(it.given) + '</div>';
      if (it.fig && FIGS[it.fig]) h += '<figure class="fig">' + FIGS[it.fig] + '</figure>';
      h += '<button class="btn ghost small" data-reveal>Hide model answer</button>';
      h += '<div class="steps on"><div style="font-size:11px;letter-spacing:1.6px;text-transform:uppercase;color:#B08A2E;font-weight:700;margin-bottom:6px">Worked solution</div><ol>';
      it.steps.forEach(function (s) { h += '<li>' + esc(s) + '</li>'; });
      h += '</ol><div class="ansline">' + esc(it.ans) + '</div>';
      if (it.note) h += '<div class="note" style="margin-top:12px"><span class="ico">◆</span><div>' + esc(it.note) + '</div></div>';
      h += '</div></div>';
    });
    mount.innerHTML = h;

    mount.addEventListener('click', function (e) {
      var b = e.target.closest('[data-reveal]');
      if (b) {
        var box = b.parentElement.querySelector('.steps');
        var open = box.classList.toggle('on');
        b.textContent = open ? 'Hide model answer' : 'Model answer';
        return;
      }
      var all = e.target.closest('[data-reveal-all]');
      if (all) {
        var boxes = $$('.steps', mount);
        var anyClosed = boxes.some(function (x) { return !x.classList.contains('on'); });
        boxes.forEach(function (x) { x.classList.toggle('on', anyClosed); });
        $$('[data-reveal]', mount).forEach(function (btn) { btn.textContent = anyClosed ? 'Hide model answer' : 'Model answer'; });
        all.textContent = anyClosed ? 'Hide all model answers' : 'Show all model answers';
      }
    });
  }

  /* ---------------- quiz engine ---------------- */
  function initQuiz(mount) {
    var id = mount.dataset.quiz, set = DATA.quizzes[id];
    if (!set) return;
    var n = set.questions.length;
    var total = set.per * n;
    var run = null;   // {qs, idx[], i, answers[], locked, timed, left, timer}

    function startCard() {
      if (run && run.timer) clearInterval(run.timer);
      run = null;
      mount.innerHTML =
        '<div class="qtag">' + esc(set.tag) + '</div>' +
        '<h3>' + esc(set.title) + '</h3>' +
        '<p class="qmeta">' + esc(set.sub) + '</p>' +
        '<div class="qrow" style="gap:10px;margin-bottom:18px">' +
          '<span class="pill" style="border-color:#DCD3BF;background:#FBF6E9;color:#0E2A4D">' + n + ' questions</span>' +
          '<span class="pill" style="border-color:#DCD3BF;background:#FBF6E9;color:#0E2A4D">' + fmtTime(total) + ' if timed</span>' +
          '<label class="pill" style="border-color:#DCD3BF;background:#fff;color:#0E2A4D;cursor:pointer"><input type="checkbox" class="tm" checked style="accent-color:#B08A2E;margin-right:6px">Timer on</label>' +
        '</div>' +
        '<button class="btn primary" data-start>Start practice</button>' +
        '<p class="qmeta" style="margin:14px 0 0;font-size:12.5px">Every answer is marked as you choose it. The ones you miss come back in a review at the end.</p>';
    }

    function begin(indices) {
      var cb = $('.tm', mount);
      var timed = cb ? cb.checked : true;
      var qs = indices.map(function (i) { return set.questions[i]; });
      run = {
        qs: qs, idx: indices, i: 0,
        answers: new Array(qs.length).fill(null),
        locked: false, timed: timed,
        left: set.per * qs.length,
        timer: null
      };
      if (timed) {
        run.timer = setInterval(function () {
          if (!run) return;
          run.left--;
          var el = $('#tmr', mount);
          if (el) {
            el.textContent = '◷ ' + fmtTime(run.left);
            el.className = 'timer' + (run.left <= 15 ? ' danger' : run.left <= 60 ? ' warn' : '');
          }
          if (run.left <= 0) { clearInterval(run.timer); finish(true); }
        }, 1000);
      }
      draw();
    }

    function draw() {
      var q = run.qs[run.i];
      var pct = Math.round((run.i / run.qs.length) * 100);
      var h = '<div class="run-head"><span class="counter">Question ' + (run.i + 1) + ' of ' + run.qs.length + '</span>';
      if (run.timed) h += '<span class="timer">◷ ' + fmtTime(run.left) + '</span>';
      h += '</div><div class="prog"><i style="width:' + pct + '%"></i></div>';
      h += '<p class="qtext">' + esc(q.q) + '</p><div class="opts">';
      q.opts.forEach(function (o, oi) {
        h += '<button class="opt" data-opt="' + oi + '"><span class="k">' + letter(oi) + '</span><span>' + esc(o) + '</span></button>';
      });
      h += '</div><div class="fb"></div><div class="qfoot"><span class="counter" id="scoreline"></span>' +
           '<button class="btn primary" id="next" style="display:none">Next</button></div>';
      mount.innerHTML = h;
    }

    function scoreLine() {
      var done = run.answers.filter(function (a) { return a !== null; }).length;
      var right = run.answers.filter(function (a, i) { return a !== null && a === run.qs[i].a; }).length;
      var el = $('#scoreline', mount);
      if (el) el.textContent = done ? right + ' correct so far' : '';
    }

    function choose(oi) {
      if (!run || run.locked) return;
      run.locked = true;
      var q = run.qs[run.i];
      run.answers[run.i] = oi;
      $$('.opt', mount).forEach(function (b, bi) {
        b.classList.add('done');
        if (bi === q.a) b.classList.add('correct');
        else if (bi === oi) b.classList.add('wrong');
        else b.classList.add('dim');
      });
      var ok = oi === q.a;
      var fb = $('.fb', mount);
      fb.className = 'fb on ' + (ok ? 'good' : 'bad');
      fb.innerHTML = '<span class="t">' + (ok ? 'Correct' : 'Not quite — the answer is ' + letter(q.a)) + '</span>' +
        '<div class="why"><b>Why:</b> ' + esc(q.why) + (q.note ? '<br><br><b>Note:</b> ' + esc(q.note) : '') + '</div>';
      if (ok && window.HPS) window.HPS.fx();
      var next = $('#next', mount);
      next.style.display = 'inline-flex';
      next.textContent = run.i === run.qs.length - 1 ? 'See results' : 'Next question';
      scoreLine();
      next.focus({ preventScroll: true });
    }

    function next() {
      if (!run || !run.locked) return;
      run.locked = false;
      if (run.i === run.qs.length - 1) { finish(false); return; }
      run.i++;
      draw();
    }

    function finish(ranOut) {
      if (!run) return;
      if (run.timer) clearInterval(run.timer);
      var qs = run.qs, answers = run.answers, timed = run.timed, origIdx = run.idx;
      var used = (set.per * qs.length) - Math.max(0, run.left);
      var right = 0, wrong = [];
      qs.forEach(function (q, i) {
        if (answers[i] === q.a) right++; else wrong.push(i);
      });
      var pct = Math.round((right / qs.length) * 100);
      var fullSet = qs.length === set.questions.length;
      if (fullSet) {
        var p = loadProgress();
        p[id] = Math.max(p[id] || 0, pct);
        saveProgress(p);
        updateRings();
        if (window.HPS) window.HPS.award({ quiz: id, pct: pct });
        toast('Saved: ' + pct + '% on ' + set.title.split('—')[0].trim());
      }
      var msg = pct >= 90 ? 'Excellent — exam ready on this part.' :
                pct >= 75 ? 'Strong. Tighten the few you missed and you are there.' :
                pct >= 50 ? 'Halfway there. Read the explanations below, then retry just the misses.' :
                            'Go back over the explanations in the topic first, then try this set again.';

      var h = '<div class="qtag">' + esc(set.tag) + ' · results</div>';
      if (ranOut) h += '<div class="note" style="margin-top:10px"><span class="ico">◷</span><div><b>Time is up.</b> Anything unanswered counts as not answered — that is part of exam training.</div></div>';
      h += '<div class="score"><div class="dial" style="--p:' + pct + '"><div class="in"><b>' + pct + '%</b><span>score</span></div></div>' +
        '<div class="score-txt"><h4>' + right + ' of ' + qs.length + ' correct</h4><p>' + esc(msg) + '</p>' +
        (timed ? '<p style="margin-top:4px">Time used: ' + fmtTime(used) + ' of ' + fmtTime(set.per * qs.length) + '</p>' : '') + '</div></div>';

      if (wrong.length) {
        h += '<div class="mistakes"><div style="font-size:11px;letter-spacing:1.8px;text-transform:uppercase;color:#B08A2E;font-weight:700;margin:6px 0 10px">Review your mistakes (' + wrong.length + ')</div>';
        wrong.forEach(function (i) {
          var q = qs[i], a = answers[i];
          h += '<div class="mistake"><div class="mq">' + (i + 1) + '. ' + esc(q.q) + '</div>' +
            '<div class="row bad"><b>Your answer:</b> ' + (a === null ? 'left blank' : letter(a) + ') ' + esc(q.opts[a])) + '</div>' +
            '<div class="row good"><b>Correct:</b> ' + letter(q.a) + ') ' + esc(q.opts[q.a]) + '</div>' +
            '<div class="exp"><b>Why:</b> ' + esc(q.why) + (q.note ? '<br><br><b>Note:</b> ' + esc(q.note) : '') + '</div></div>';
        });
        h += '</div>';
      } else {
        h += '<div class="fb on good" style="margin-top:8px"><span class="t">Clean sheet</span><div class="why">Every question correct. Move on to the next part.</div></div>';
      }

      h += '<div class="qrow" style="margin-top:18px">' +
        (wrong.length ? '<button class="btn gold" data-miss>Retry the ' + wrong.length + ' I missed</button>' : '') +
        '<button class="btn ghost" data-all>Retry all ' + qs.length + '</button>' +
        '<button class="btn ghost" data-back>Back to the start</button></div>';
      mount.innerHTML = h;
      run = null;
      // keep last results for the "retry the misses" button
      mount._wrongIdx = wrong.map(function (i) { return origIdx[i]; });
    }

    mount.addEventListener('click', function (e) {
      if (e.target.closest('[data-start]')) { begin(set.questions.map(function (_, i) { return i; })); return; }
      var o = e.target.closest('[data-opt]');
      if (o) { choose(parseInt(o.dataset.opt, 10)); return; }
      if (e.target.closest('#next')) { next(); return; }
      if (e.target.closest('[data-all]')) { startCard(); return; }
      if (e.target.closest('[data-back]')) { startCard(); return; }
      if (e.target.closest('[data-miss]')) {
        var idx = mount._wrongIdx || [];
        if (!idx.length) { startCard(); return; }
        begin(idx);
      }
    });

    startCard();
  }

  /* ---------------- boot ---------------- */
  function markScrollable() {
    $$('.table-wrap').forEach(function (w) {
      if (w.scrollWidth > w.clientWidth + 4 && !w.nextElementSibling) {
        var hint = document.createElement('div');
        hint.className = 'scrollhint';
        hint.textContent = 'swipe the table sideways to see every column →';
        w.parentNode.insertBefore(hint, w.nextSibling);
      }
    });
  }

  function boot() {
    $$('[data-quiz]').forEach(initQuiz);
    $$('[data-probs]').forEach(renderProblems);
    updateRings();
    markScrollable();
    window.addEventListener('resize', markScrollable);
    var hash = (location.hash || '').replace('#', '');
    if (hash && document.getElementById(hash)) showTab(hash, false);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
