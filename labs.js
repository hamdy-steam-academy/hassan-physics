/* ============================================================
   Labs, flashcards and progress — interactive extras
   ============================================================ */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var XKEY = 'hassan12.xp.v1';
  var H = 6.63e-34, C = 3e8, EV = 1.602e-19;

  function xpState() {
    try { return JSON.parse(localStorage.getItem(XKEY)) || { xp: 0, done: {}, ach: {}, cards: [] }; }
    catch (e) { return { xp: 0, done: {}, ach: {}, cards: [] }; }
  }
  function saveXp(s) { try { localStorage.setItem(XKEY, JSON.stringify(s)); } catch (e) {} }

  var LEVELS = [
    { at: 0, name: 'Cadet' }, { at: 250, name: 'Apprentice' }, { at: 600, name: 'Analyst' },
    { at: 1000, name: 'Physicist' }, { at: 1500, name: 'Master' }
  ];
  var ACHS = [
    { id: 'first', t: 'First steps', d: 'Finish any practice set', icon: '◆' },
    { id: 'sharp', t: 'Sharp eye', d: 'Score 90% or more on a set', icon: '★' },
    { id: 'clean', t: 'Clean sheet', d: 'All questions right in one set', icon: '✦' },
    { id: 'half', t: 'Half the road', d: 'Finish five practice sets', icon: '▲' },
    { id: 'labs', t: 'Lab explorer', d: 'Try all four simulations', icon: '⚗' },
    { id: 'cards', t: 'Card shark', d: 'Flip every flashcard once', icon: '❖' }
  ];

  function levelOf(xp) {
    var l = LEVELS[0], next = LEVELS[1];
    LEVELS.forEach(function (v, i) { if (xp >= v.at) { l = v; next = LEVELS[i + 1] || null; } });
    return { cur: l, next: next };
  }

  function sparkle() {
    var host = document.createElement('div');
    host.className = 'spark';
    host.innerHTML = '<i></i><i></i><i></i><i></i><i></i><i></i>';
    document.body.appendChild(host);
    setTimeout(function () { host.remove(); }, 900);
  }

  function toastMsg(t) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = t; el.classList.add('on');
    setTimeout(function () { el.classList.remove('on'); }, 2200);
  }

  function unlock(id, label) {
    var s = xpState();
    if (s.ach[id]) return;
    s.ach[id] = 1; saveXp(s);
    toastMsg('Achievement unlocked — ' + label);
    renderBoard();
  }

  /* ---------- public hook used by the quiz engine ---------- */
  window.HPS = {
    award: function (info) {
      var s = xpState();
      s.done[info.quiz] = Math.max(s.done[info.quiz] || 0, info.pct);
      s.xp += Math.round(info.pct / 10) * 5 + (info.pct >= 90 ? 15 : 0);
      saveXp(s);
      unlock('first', 'First steps');
      if (info.pct >= 90) unlock('sharp', 'Sharp eye');
      if (info.pct === 100) unlock('clean', 'Clean sheet');
      if (Object.keys(s.done).length >= 5) unlock('half', 'Half the road');
      renderBoard();
    },
    fx: function () { sparkle(); }
  };

  /* ---------- shared bits ---------- */
  function card(title, sub, inner) {
    return '<div class="lab"><div class="lab-head"><h4>' + title + '</h4><p>' + sub + '</p></div>' + inner + '</div>';
  }
  function readout(label, value, unit) {
    return '<div class="ro"><span>' + label + '</span><b>' + value + '</b><i>' + (unit || '') + '</i></div>';
  }
  function sci(x, d) {
    if (!isFinite(x)) return '—';
    var e = Math.floor(Math.log10(Math.abs(x)));
    var m = x / Math.pow(10, e);
    return m.toFixed(d || 2) + ' × 10' + sup(e);
  }
  function sup(n) {
    var map = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
    return String(n).split('').map(function (c) { return map[c] || c; }).join('');
  }

  /* ---------- 1. photon lab ---------- */
  function photonLab(mount) {
    mount.innerHTML = card('Photon lab',
      'Drag the frequency and watch the wavelength and the energy of one photon answer instantly.',
      '<div class="lab-body"><div class="lab-fig" id="pl-fig"></div><div class="lab-ctl">' +
      '<label>Frequency <b id="pl-f"></b></label><input type="range" id="pl-range" min="1" max="30" value="6" step="0.1">' +
      '<div class="lab-out" id="pl-out"></div></div></div>' +
      '<div class="ar">بالعربي: زوّد التردد → الطول الموجي يقل والطاقة تزيد.</div>');
    var r = $('#pl-range', mount);
    function draw() {
      var f = parseFloat(r.value) * 1e14;
      var lam = C / f;
      var E = H * f;
      var nm = lam * 1e9;
      var col = nm >= 380 && nm <= 750 ? waveColor(nm) : (nm < 380 ? '#6C4FA8' : '#A63A2E');
      var band = nm < 380 ? 'ultraviolet' : nm > 750 ? 'infrared' : 'visible';
      var cycles = Math.max(1.5, Math.min(9, 620 / nm * 2.4));
      var w = 100 / cycles;
      var path = 'M0,60';
      for (var i = 0; i < cycles; i++) {
        path += ' q' + (w / 4) + ',-34 ' + (w / 2) + ',0 q' + (w / 4) + ',34 ' + (w / 2) + ',0';
      }
      $('#pl-fig', mount).innerHTML =
        '<svg viewBox="0 0 100 120" preserveAspectRatio="none" aria-label="Photon wave">' +
        '<path d="' + path + '" fill="none" stroke="' + col + '" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>' +
        '<div class="swatch" style="background:' + col + '"></div>';
      $('#pl-f', mount).textContent = (f / 1e14).toFixed(1) + ' × 10¹⁴ Hz';
      $('#pl-out', mount).innerHTML =
        readout('Wavelength', nm.toFixed(0), 'nm') +
        readout('Energy', sci(E, 2), 'J') +
        readout('Energy', (E / EV).toFixed(2), 'eV') +
        readout('Region', band, '');
    }
    r.addEventListener('input', draw);
    draw();
  }
  function waveColor(nm) {
    if (nm < 440) return '#4B2FA8';
    if (nm < 490) return '#2A6E8F';
    if (nm < 510) return '#3E7A45';
    if (nm < 580) return '#B8A21F';
    if (nm < 620) return '#D9822B';
    return '#A63A2E';
  }

  /* ---------- 2. photoelectric lab ---------- */
  function peeLab(mount) {
    var metals = { 'Caesium': 2.1, 'Sodium': 2.28, 'Zinc': 4.3, 'Copper': 4.7 };
    mount.innerHTML = card('Photoelectric lab',
      'Choose a metal, raise the frequency, and see the moment electrons start leaving.',
      '<div class="lab-body"><div class="lab-fig pee" id="pee-fig"></div><div class="lab-ctl">' +
      '<label>Metal <select id="pee-metal">' + Object.keys(metals).map(function (m) {
        return '<option value="' + metals[m] + '"' + (m === 'Sodium' ? ' selected' : '') + '>' + m + ' (φ = ' + metals[m] + ' eV)</option>';
      }).join('') + '</select></label>' +
      '<label>Frequency <b id="pee-f"></b></label><input type="range" id="pee-range" min="2" max="25" value="8" step="0.1">' +
      '<label>Intensity <b id="pee-i"></b></label><input type="range" id="pee-int" min="1" max="5" value="3" step="1">' +
      '<div class="lab-out" id="pee-out"></div></div></div>' +
      '<div class="ar">بالعربي: لو hf أقل من دالة الشغل مفيش إلكترونات، مهما زوّدت الشدة.</div>');
    function draw() {
      var phi = parseFloat($('#pee-metal', mount).value);
      var f = parseFloat($('#pee-range', mount).value) * 1e14;
      var n = parseInt($('#pee-int', mount).value, 10);
      var ke = H * f / EV - phi;
      var on = ke > 0;
      $('#pee-f', mount).textContent = (f / 1e14).toFixed(1) + ' × 10¹⁴ Hz';
      $('#pee-i', mount).textContent = n + ' / 5';
      var dots = '';
      if (on) {
        for (var i = 0; i < n * 2; i++) {
          dots += '<span class="e" style="animation-delay:' + (i * 0.18).toFixed(2) + 's;left:' + (20 + i * 9) + '%"></span>';
        }
      }
      $('#pee-fig', mount).innerHTML =
        '<div class="light ' + (on ? 'on' : 'off') + '"></div>' +
        '<div class="plate"></div>' + dots +
        '<div class="pee-label">' + (on ? 'electrons emitted' : 'no emission') + '</div>';
      $('#pee-out', mount).innerHTML =
        readout('Work function', phi.toFixed(2), 'eV') +
        readout('Photon energy', (H * f / EV).toFixed(2), 'eV') +
        readout('KE max', on ? ke.toFixed(2) : '0', on ? 'eV' : '—') +
        readout('Emission', on ? 'yes' : 'no', '');
    }
    ['#pee-metal', '#pee-range', '#pee-int'].forEach(function (s) {
      var el = $(s, mount); el.addEventListener('input', draw); el.addEventListener('change', draw);
    });
    draw();
  }

  /* ---------- 3. Ohm lab ---------- */
  function ohmLab(mount) {
    mount.innerHTML = card('Circuit lab',
      'Set the voltage and the resistance: the current and the power follow Ohm’s law live.',
      '<div class="lab-body"><div class="lab-fig" id="ohm-fig"></div><div class="lab-ctl">' +
      '<label>Voltage <b id="ohm-v"></b></label><input type="range" id="ohm-vr" min="1" max="24" value="12" step="1">' +
      '<label>Resistance <b id="ohm-r"></b></label><input type="range" id="ohm-rr" min="1" max="60" value="6" step="1">' +
      '<div class="lab-out" id="ohm-out"></div></div></div>' +
      '<div class="ar">بالعربي: التيار = الجهد ÷ المقاومة. زوّد المقاومة والتيار يقل.</div>');
    function draw() {
      var V = parseFloat($('#ohm-vr', mount).value);
      var R = parseFloat($('#ohm-rr', mount).value);
      var I = V / R, P = V * I;
      $('#ohm-v', mount).textContent = V + ' V';
      $('#ohm-r', mount).textContent = R + ' Ω';
      var flow = Math.max(0.25, Math.min(1.6, I / 2));
      $('#ohm-fig', mount).innerHTML =
        '<svg viewBox="0 0 200 150" aria-label="Simple circuit">' +
        '<rect x="35" y="30" width="130" height="90" rx="6" fill="none" stroke="#0E2A4D" stroke-width="2.4"/>' +
        '<rect x="85" y="23" width="34" height="14" rx="3" fill="#fff" stroke="#B08A2E" stroke-width="2.2"/>' +
        '<line x1="35" y1="60" x2="35" y2="75" stroke="#0E2A4D" stroke-width="2.4"/>' +
        '<line x1="35" y1="90" x2="35" y2="105" stroke="#0E2A4D" stroke-width="2.4"/>' +
        '<line x1="25" y1="75" x2="45" y2="75" stroke="#0E2A4D" stroke-width="2.6"/>' +
        '<line x1="29" y1="83" x2="41" y2="83" stroke="#0E2A4D" stroke-width="2.6"/>' +
        '<line x1="35" y1="83" x2="35" y2="90" stroke="#0E2A4D" stroke-width="2.4"/>' +
        '<circle r="3.5" fill="#B08A2E"><animateMotion dur="' + (2.6 / flow).toFixed(2) + 's" repeatCount="indefinite" path="M35,105 L165,105 L165,30 L35,30 Z"/></circle>' +
        '<text x="100" y="140" font-size="9" fill="#6B7684" text-anchor="middle">' + I.toFixed(2) + ' A through ' + R + ' Ω</text>' +
        '</svg>';
      $('#ohm-out', mount).innerHTML =
        readout('Current I = V/R', I.toFixed(2), 'A') +
        readout('Power P = VI', P.toFixed(1), 'W') +
        readout('Energy in 1 min', (P * 60).toFixed(0), 'J');
    }
    ['#ohm-vr', '#ohm-rr'].forEach(function (s) { $(s, mount).addEventListener('input', draw); });
    draw();
  }

  /* ---------- 4. energy-level lab ---------- */
  function levelsLab(mount) {
    mount.innerHTML = card('Energy level lab',
      'Drop the electron from a high level and see the photon it releases — and which series it belongs to.',
      '<div class="lab-body"><div class="lab-fig" id="lv-fig"></div><div class="lab-ctl">' +
      '<label>Start level <b id="lv-from"></b></label><input type="range" id="lv-fr" min="2" max="5" value="3" step="1">' +
      '<label>Land on <b id="lv-to"></b></label><input type="range" id="lv-tr" min="1" max="4" value="2" step="1">' +
      '<div class="lab-out" id="lv-out"></div></div></div>' +
      '<div class="ar">بالعربي: كل ما النزول أكبر، الفوتون طاقته أعلى وطوله الموجي أقل.</div>');
    var series = { 1: 'Lyman (UV)', 2: 'Balmer (visible)', 3: 'Paschen (IR)', 4: 'Brackett (IR)' };
    function draw() {
      var a = parseInt($('#lv-fr', mount).value, 10);
      var b = parseInt($('#lv-tr', mount).value, 10);
      if (b >= a) { b = a - 1; $('#lv-tr', mount).value = b; }
      $('#lv-from', mount).textContent = 'n = ' + a;
      $('#lv-to', mount).textContent = 'n = ' + b;
      var Ea = -13.6 / (a * a), Eb = -13.6 / (b * b);
      var dE = Ea - Eb;   /* downward transition: initial (higher, less negative) minus final */
      var lam = 1240 / dE;
      var col = lam >= 380 && lam <= 750 ? waveColor(lam) : (lam < 380 ? '#6C4FA8' : '#A63A2E');
      var y = function (n) { return 150 - (n === 1 ? 0 : n === 2 ? 45 : n === 3 ? 70 : n === 4 ? 84 : 94); };
      var h = '';
      for (var n = 1; n <= 5; n++) {
        h += '<line x1="30" y1="' + y(n) + '" x2="110" y2="' + y(n) + '" stroke="#0E2A4D" stroke-width="2.4"/>' +
             '<text x="116" y="' + (y(n) + 4) + '" font-size="10" fill="#6B7684">n=' + n + '</text>';
      }
      h += '<line x1="170" y1="' + y(a) + '" x2="170" y2="' + y(b) + '" stroke="' + col + '" stroke-width="3"/>' +
           '<circle cx="170" cy="' + y(a) + '" r="4.5" fill="#A63A2E"/>' +
           '<path d="M170,' + (y(a) + 12) + ' L166,' + (y(a) + 20) + ' L174,' + (y(a) + 20) + ' Z" fill="' + col + '"/>' +
           '<text x="182" y="' + ((y(a) + y(b)) / 2) + '" font-size="9.5" fill="#6B7684">photon</text>';
      $('#lv-fig', mount).innerHTML = '<svg viewBox="0 0 260 165" aria-label="Energy levels">' + h + '</svg>' +
        '<div class="swatch" style="background:' + col + '"></div>';
      $('#lv-out', mount).innerHTML =
        readout('Photon energy Ei − Ef', dE.toFixed(2), 'eV') +
        readout('Wavelength', lam.toFixed(0), 'nm') +
        readout('Series', series[b], '');
    }
    ['#lv-fr', '#lv-tr'].forEach(function (s) { $(s, mount).addEventListener('input', draw); });
    draw();
  }

  /* ---------- 5. flashcards ---------- */
  var CARDS = [
    ['Photon energy', 'E = h f', 'h = 6.63 × 10⁻³⁴ J·s'],
    ['Work function', 'φ = h fT', 'the escape energy of a metal'],
    ['Photoelectric equation', 'KEmax = h f − φ', 'no emission if hf < φ'],
    ['Energy of a level', 'En = −13.6 / n² eV', 'hydrogen atom'],
    ['Balmer series', 'lands on n = 2', 'the visible one'],
    ['Series resistance', 'Req = R₁ + R₂ + …', 'always bigger than the largest'],
    ['Parallel resistance', '1/Req = 1/R₁ + 1/R₂ + …', 'always smaller than the smallest'],
    ['Field of a straight wire', 'B = μ₀I / 2πr', 'circles around the wire'],
    ['Field at a loop centre', 'B = μ₀I / 2R', 'R is the radius'],
    ['Field in a solenoid', 'B = μ₀NI / L', 'N turns over length L'],
    ['Force on a charge', 'F = q v B sin θ', 'zero when parallel'],
    ['Force on a wire', 'F = B I L', 'wire perpendicular to the field'],
    ['Capacitance', 'C = Q / V', '1 farad = 1 coulomb per volt'],
    ['Photon from a transition', 'h f = |Ef − Ei|', 'emission: Ei − Ef · absorption: Ef − Ei'],
    ['Energy in a capacitor', 'U = ½ C V²', 'also ½ Q V'],
    ['Effective values', 'Ieff = 0.707 Imax', 'and Veff = 0.707 Vmax'],
    ['EM spectrum order', 'radio → gamma', 'shorter λ, higher energy']
  ];
  function cardsLab(mount) {
    mount.innerHTML = card('Flashcards',
      'Tap a card to turn it over. Sixteen terms and formulas worth knowing by heart.',
      '<div class="cards" id="cards"></div><div class="lab-out" id="card-out" style="margin-top:12px"></div>' +
      '<div class="ar">بالعربي: اضغط الكارت تشوف القانون، اضغط تاني ترجع للمصطلح.</div>');
    var seen = xpState().cards || [];
    var host = $('#cards', mount);
    CARDS.forEach(function (c, i) {
      var el = document.createElement('button');
      el.className = 'flashcard';
      el.type = 'button';
      el.innerHTML = '<span class="fc-in"><span class="fc-front"><i>TERM</i><b>' + c[0] + '</b></span>' +
        '<span class="fc-back"><i>FORMULA</i><b>' + c[1] + '</b><small>' + c[2] + '</small></span></span>';
      el.addEventListener('click', function () {
        el.classList.toggle('flip');
        if (seen.indexOf(i) === -1) {
          seen.push(i);
          var s = xpState(); s.cards = seen; saveXp(s);
          if (seen.length === CARDS.length) unlock('cards', 'Card shark');
          out();
        }
      });
      host.appendChild(el);
    });
    function out() {
      $('#card-out', mount).innerHTML = readout('Cards flipped', seen.length + ' / ' + CARDS.length, '');
    }
    out();
  }

  /* ---------- 6. progress board ---------- */
  function renderBoard() {
    var mount = $('#board');
    if (!mount) return;
    var s = xpState();
    var lv = levelOf(s.xp);
    var pct = lv.next ? Math.min(100, Math.round((s.xp - lv.cur.at) / (lv.next.at - lv.cur.at) * 100)) : 100;
    var quizzes = Object.keys(s.done).length;
    var avg = quizzes ? Math.round(Object.keys(s.done).reduce(function (a, k) { return a + s.done[k]; }, 0) / quizzes) : 0;
    var h = '<div class="xpwrap"><div class="xphead"><div><span class="kicker2">Level</span><h4>' + lv.cur.name + '</h4></div>' +
      '<div class="xpnum"><b>' + s.xp + '</b> XP</div></div>' +
      '<div class="xpbar"><i style="width:' + pct + '%"></i></div>' +
      '<p class="xpsub">' + (lv.next ? (lv.next.at - s.xp) + ' XP to ' + lv.next.name : 'Top level reached') + '</p></div>';
    h += '<div class="statrow">' +
      '<div class="stat"><b>' + quizzes + '</b><span>practice sets done</span></div>' +
      '<div class="stat"><b>' + avg + '%</b><span>average score</span></div>' +
      '<div class="stat"><b>' + Object.keys(s.ach).length + '/' + ACHS.length + '</b><span>achievements</span></div>' +
      '</div>';
    h += '<div class="achs">';
    ACHS.forEach(function (a) {
      var on = !!s.ach[a.id];
      h += '<div class="ach' + (on ? ' on' : '') + '"><span class="ico">' + a.icon + '</span><div><b>' + a.t + '</b><small>' + a.d + '</small></div></div>';
    });
    h += '</div>';
    mount.innerHTML = h;
  }

  /* ---------- boot ---------- */
  function boot() {
    var p = $('#lab-photon'), o = $('#lab-ohm'), e = $('#lab-pee'), l = $('#lab-levels'), c = $('#lab-cards');
    if (p) photonLab(p);
    if (o) ohmLab(o);
    if (e) peeLab(e);
    if (l) levelsLab(l);
    if (c) cardsLab(c);
    renderBoard();
    // mark labs visited
    var seen = {};
    ['lab-photon', 'lab-ohm', 'lab-pee', 'lab-levels'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('pointerenter', function () { seen[id] = 1; if (Object.keys(seen).length === 4) unlock('labs', 'Lab explorer'); });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
