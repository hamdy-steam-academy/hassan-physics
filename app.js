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
    series15: '<svg viewBox="0 0 380 200" role="img" aria-label="Series circuit with five resistors and a 15 volt battery">' +
      '<rect x="70" y="40" width="250" height="120" rx="8" fill="none" stroke="#0E2A4D" stroke-width="2.4"/>' +
      '<g stroke="#B08A2E" stroke-width="4" fill="none">' +
      '<path d="M120,40 l8,-12 l10,24 l10,-24 l10,24 l10,-24 l8,12"/>' +
      '<path d="M200,40 l8,-12 l10,24 l10,-24 l10,24 l10,-24 l8,12"/>' +
      '<path d="M280,40 l8,-12 l10,24 l10,-24 l8,12"/>' +
      '<path d="M120,160 l8,12 l10,-24 l10,24 l10,-24 l10,24 l8,-12"/>' +
      '<path d="M250,160 l8,12 l10,-24 l10,24 l10,-24 l10,24 l8,-12"/></g>' +
      '<g stroke="#0E2A4D" stroke-width="2"><line x1="70" y1="86" x2="70" y2="114"/><line x1="58" y1="92" x2="82" y2="92"/><line x1="62" y1="104" x2="78" y2="104"/></g>' +
      '<text x="50" y="104" font-size="11" fill="#0E2A4D" font-weight="700">15 V</text>' +
      '<g font-size="11" fill="#B08A2E" font-weight="700" text-anchor="middle">' +
      '<text x="150" y="26">R₁ = 4 Ω</text><text x="230" y="26">R₂ = 4 Ω</text><text x="300" y="26">R₃ = 2 Ω</text>' +
      '<text x="150" y="190">R₄ = 3 Ω</text><text x="280" y="190">R₅ = 2 Ω</text></g></svg>',
    par4x5: '<svg viewBox="0 0 380 200" role="img" aria-label="Four 5 ohm resistors in parallel across a 12 volt battery">' +
      '<rect x="60" y="40" width="260" height="120" rx="8" fill="none" stroke="#0E2A4D" stroke-width="2.4"/>' +
      '<g stroke="#0E2A4D" stroke-width="2.4">' +
      '<line x1="125" y1="40" x2="125" y2="160"/><line x1="185" y1="40" x2="185" y2="160"/><line x1="245" y1="40" x2="245" y2="160"/><line x1="305" y1="40" x2="305" y2="160"/></g>' +
      '<g stroke="#B08A2E" stroke-width="4" fill="none">' +
      '<path d="M119,70 l12,0 l0,10 l-12,0 l0,10 l12,0 l0,10 l-12,0"/>' +
      '<path d="M179,70 l12,0 l0,10 l-12,0 l0,10 l12,0 l0,10 l-12,0"/>' +
      '<path d="M239,70 l12,0 l0,10 l-12,0 l0,10 l12,0 l0,10 l-12,0"/>' +
      '<path d="M299,70 l12,0 l0,10 l-12,0 l0,10 l12,0 l0,10 l-12,0"/></g>' +
      '<g stroke="#0E2A4D" stroke-width="2"><line x1="60" y1="86" x2="60" y2="114"/><line x1="48" y1="92" x2="72" y2="92"/><line x1="52" y1="104" x2="68" y2="104"/></g>' +
      '<text x="20" y="104" font-size="11" fill="#0E2A4D" font-weight="700">12 V</text>' +
      '<g font-size="10.5" fill="#B08A2E" font-weight="700" text-anchor="middle">' +
      '<text x="125" y="62">5 Ω</text><text x="185" y="62">5 Ω</text><text x="245" y="62">5 Ω</text><text x="305" y="62">5 Ω</text></g></svg>',
    mixed3: '<svg viewBox="0 0 380 210" role="img" aria-label="Mixed circuit: R1 in series with a parallel pair, then R4">' +
      '<rect x="70" y="40" width="240" height="130" rx="8" fill="none" stroke="#0E2A4D" stroke-width="2.4"/>' +
      '<g stroke="#B08A2E" stroke-width="4" fill="none">' +
      '<path d="M130,40 l8,-12 l10,24 l10,-24 l10,24 l10,-24 l8,12"/>' +
      '<path d="M130,170 l8,12 l10,-24 l10,24 l10,-24 l10,24 l8,-12"/>' +
      '<path d="M300,80 l12,0 l0,10 l-12,0 l0,10 l12,0 l0,10 l-12,0"/>' +
      '<path d="M340,80 l12,0 l0,10 l-12,0 l0,10 l12,0 l0,10 l-12,0"/></g>' +
      '<g stroke="#0E2A4D" stroke-width="2.4" fill="none">' +
      '<path d="M250,40 L250,80 L296,80"/><path d="M250,170 L250,130 L296,130"/>' +
      '<path d="M352,80 L352,105 L310,105"/><line x1="310" y1="105" x2="310" y2="130"/></g>' +
      '<g stroke="#0E2A4D" stroke-width="2"><line x1="70" y1="86" x2="70" y2="114"/><line x1="58" y1="92" x2="82" y2="92"/><line x1="62" y1="104" x2="78" y2="104"/></g>' +
      '<text x="40" y="104" font-size="11" fill="#0E2A4D" font-weight="700">V</text>' +
      '<g font-size="10.5" fill="#B08A2E" font-weight="700">' +
      '<text x="152" y="26" text-anchor="middle">R₁ = 3 Ω</text>' +
      '<text x="152" y="196" text-anchor="middle">R₄ = 1 Ω</text>' +
      '<text x="326" y="74" text-anchor="middle">R₂ = 2 Ω</text>' +
      '<text x="326" y="126" text-anchor="middle">R₃ = 2 Ω</text></g></svg>',
    series3k: '<svg viewBox="0 0 380 200" role="img" aria-label="Series circuit: 3 kilo ohm, 10 kilo ohm and 5 kilo ohm on 9 volts">' +
      '<rect x="70" y="45" width="250" height="110" rx="8" fill="none" stroke="#0E2A4D" stroke-width="2.4"/>' +
      '<g stroke="#B08A2E" stroke-width="4" fill="none">' +
      '<path d="M110,45 l8,-12 l10,24 l10,-24 l10,24 l10,-24 l8,12"/>' +
      '<path d="M270,65 l12,0 l0,10 l-12,0 l0,10 l12,0 l0,10 l-12,0"/>' +
      '<path d="M110,155 l8,12 l10,-24 l10,24 l10,-24 l10,24 l8,-12"/></g>' +
      '<g stroke="#0E2A4D" stroke-width="2"><line x1="70" y1="88" x2="70" y2="112"/><line x1="58" y1="94" x2="82" y2="94"/><line x1="62" y1="106" x2="78" y2="106"/></g>' +
      '<text x="44" y="106" font-size="11" fill="#0E2A4D" font-weight="700">9 V</text>' +
      '<g font-size="10.5" fill="#B08A2E" font-weight="700">' +
      '<text x="140" y="30" text-anchor="middle">R₁ = 3 kΩ</text>' +
      '<text x="296" y="100" text-anchor="middle">R₂ = 10 kΩ</text>' +
      '<text x="140" y="186" text-anchor="middle">R₃ = 5 kΩ</text></g></svg>',
    par100_200: '<svg viewBox="0 0 380 200" role="img" aria-label="Two resistors, 100 and 200 ohm, in parallel on 10 volts">' +
      '<rect x="60" y="45" width="250" height="110" rx="8" fill="none" stroke="#0E2A4D" stroke-width="2.4"/>' +
      '<line x1="200" y1="45" x2="200" y2="155" stroke="#0E2A4D" stroke-width="2.4"/>' +
      '<g stroke="#B08A2E" stroke-width="4" fill="none">' +
      '<path d="M194,75 l12,0 l0,10 l-12,0 l0,10 l12,0 l0,10 l-12,0"/>' +
      '<path d="M254,75 l12,0 l0,10 l-12,0 l0,10 l12,0 l0,10 l-12,0"/></g>' +
      '<g stroke="#0E2A4D" stroke-width="2"><line x1="60" y1="88" x2="60" y2="112"/><line x1="48" y1="94" x2="72" y2="94"/><line x1="52" y1="106" x2="68" y2="106"/></g>' +
      '<text x="20" y="106" font-size="11" fill="#0E2A4D" font-weight="700">10 V</text>' +
      '<g font-size="10.5" fill="#B08A2E" font-weight="700" text-anchor="middle">' +
      '<text x="200" y="66">R₁ = 100 Ω</text><text x="260" y="66">R₂ = 200 Ω</text></g></svg>'
  };

  /* ---------------- problem cards ---------------- */
  function renderProblems(mount) {
    var id = mount.dataset.probs, set = DATA.probs[id];
    if (!set) return;
    var h = '<div class="qtag">' + esc(set.tag) + '</div><h3>' + esc(set.title) + '</h3><p class="qmeta">' + esc(set.sub) + '</p>';
    h += '<div class="qrow" style="margin-bottom:16px"><button class="btn ghost small" data-reveal-all>Show all model answers</button></div>';
    set.items.forEach(function (it, i) {
      h += '<div class="prob"><div class="pn">PROBLEM ' + (i + 1) + '</div><h4>' + esc(it.q) + '</h4>';
      if (it.given) h += '<div class="given">' + esc(it.given) + '</div>';
      if (it.fig && FIGS[it.fig]) h += '<figure class="fig">' + FIGS[it.fig] + '</figure>';
      h += '<button class="btn ghost small" data-reveal>Model answer</button>';
      h += '<div class="steps"><div style="font-size:11px;letter-spacing:1.6px;text-transform:uppercase;color:#B08A2E;font-weight:700;margin-bottom:6px">Worked solution</div><ol>';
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
