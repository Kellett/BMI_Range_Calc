(function () {
  'use strict';

  var B = window.BMI;
  var STORAGE_KEY = 'bmi-range-calc-v1';
  var MIN_H = 100;
  var MAX_H = 250;

  var heightCmInput = document.getElementById('height-cm');
  var heightCmField = document.getElementById('height-cm-field');
  var heightFtInput = document.getElementById('height-ft');
  var heightFtField = document.getElementById('height-ft-field');
  var heightInInput = document.getElementById('height-in');
  var heightInField = document.getElementById('height-in-field');
  var weightInput = document.getElementById('weight');
  var weightUnitEl = document.getElementById('weight-unit');
  var waistInput = document.getElementById('waist');
  var waistUnitEl = document.getElementById('waist-unit');
  var errorEl = document.getElementById('error');
  var youEl = document.getElementById('you');
  var youBmiEl = document.getElementById('you-bmi');
  var youBandEl = document.getElementById('you-band');
  var whtrEl = document.getElementById('whtr');
  var whtrValueEl = document.getElementById('whtr-value');
  var whtrBandEl = document.getElementById('whtr-band');
  var whtrTargetEl = document.getElementById('whtr-target');
  var bandsBody = document.querySelector('#bands tbody');
  var rangeBody = document.querySelector('#range tbody');
  var weightTh = document.getElementById('weight-th');
  var fromTh = document.getElementById('from-th');
  var toTh = document.getElementById('to-th');
  var rangeHint = document.getElementById('range-hint');
  var unitButtons = Array.prototype.slice.call(document.querySelectorAll('#units button'));

  var state = load();
  var heightDirty = false;

  function fmt(n) {
    return n.toFixed(1);
  }

  function round1(n) {
    return Math.round(n * 10) / 10;
  }

  function num(value) {
    if (value === '' || value === null) return null;
    var n = Number(value);
    return isFinite(n) ? n : null;
  }

  function queryState() {
    var p = new URLSearchParams(location.search);
    if (!p.has('h') && !p.has('w') && !p.has('wa') && !p.has('u')) return null;

    var h = Number(p.get('h'));
    var w = Number(p.get('w'));
    var wa = Number(p.get('wa'));

    return {
      unit: p.get('u') === 'imperial' ? 'imperial' : 'metric',
      heightCm: h >= MIN_H && h <= MAX_H ? h : 175,
      weightKg: p.has('w') && isFinite(w) && w > 0 ? w : null,
      waistCm: p.has('wa') && isFinite(wa) && wa > 0 ? wa : null
    };
  }

  function load() {
    var q = queryState();
    if (q) return q;

    try {
      var saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      var unit = saved.unit === 'imperial' ? 'imperial' : 'metric';
      var h = Number(saved.heightCm);
      var w = saved.weightKg === null || saved.weightKg === undefined ? null : Number(saved.weightKg);
      var wa = saved.waistCm === null || saved.waistCm === undefined ? null : Number(saved.waistCm);
      return {
        unit: unit,
        heightCm: h >= MIN_H && h <= MAX_H ? h : 175,
        weightKg: w !== null && isFinite(w) && w > 0 ? w : null,
        waistCm: wa !== null && isFinite(wa) && wa > 0 ? wa : null
      };
    } catch (e) {
      return { unit: 'metric', heightCm: 175, weightKg: null, waistCm: null };
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // storage can be unavailable on file:// or in private mode
    }
  }

  function syncUrl() {
    var p = new URLSearchParams();
    p.set('h', round1(state.heightCm));
    if (state.weightKg !== null) p.set('w', round1(state.weightKg));
    if (state.waistCm !== null) p.set('wa', round1(state.waistCm));
    if (state.unit === 'imperial') p.set('u', 'imperial');

    try {
      history.replaceState(null, '', '?' + p.toString());
    } catch (e) {
      // some file:// setups refuse history changes
    }
  }

  function readHeightCm() {
    if (state.unit === 'metric') return num(heightCmInput.value);

    var ft = num(heightFtInput.value);
    var inch = num(heightInInput.value);
    if (ft === null) return null;
    return (ft * 12 + (inch === null ? 0 : inch)) * 2.54;
  }

  function readWeightKg() {
    var v = num(weightInput.value);
    if (v === null || v <= 0) return null;
    return state.unit === 'imperial' ? v / B.LB : v;
  }

  function readWaistCm() {
    var v = num(waistInput.value);
    if (v === null || v <= 0) return null;
    return state.unit === 'imperial' ? v * 2.54 : v;
  }

  function applyUnit() {
    var metric = state.unit === 'metric';
    var label = metric ? 'kg' : 'lb';

    unitButtons.forEach(function (button) {
      var active = button.getAttribute('data-unit') === state.unit;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    heightCmField.hidden = !metric;
    heightFtField.hidden = metric;
    heightInField.hidden = metric;

    if (metric) {
      heightCmInput.value = round1(state.heightCm);
    } else {
      var inches = state.heightCm / 2.54;
      var ft = Math.floor(inches / 12);
      heightFtInput.value = ft;
      heightInInput.value = round1(inches - ft * 12);
    }

    weightUnitEl.textContent = label;
    waistUnitEl.textContent = metric ? 'cm' : 'in';
    weightTh.textContent = 'Weight (' + label + ')';
    fromTh.textContent = 'From (' + label + ')';
    toTh.textContent = 'To (' + label + ')';

    weightInput.value = state.weightKg === null ? '' : round1(metric ? state.weightKg : state.weightKg * B.LB);
    waistInput.value = state.waistCm === null ? '' : round1(metric ? state.waistCm : state.waistCm / 2.54);
  }

  function renderBands(h) {
    var metric = state.unit === 'metric';
    var c = B.cuts(h);
    var edges = [0].concat(c);
    var html = '';

    for (var i = 0; i < B.BANDS.length; i++) {
      var key = B.KEYS[i];
      var from = edges[i];
      var to = i < B.CUTS.length ? edges[i + 1] : null;

      if (!metric) {
        from = from * B.LB;
        if (to !== null) to = to * B.LB;
      }

      html += '<tr class="tr-' + key + '">' +
        '<td><span class="dot dot-' + key + '"></span>' + B.BANDS[i] + '</td>' +
        '<td class="num">' + fmt(from) + '</td>' +
        '<td class="num">' + (to === null ? '+' : fmt(to)) + '</td>' +
        '</tr>';
    }

    bandsBody.innerHTML = html;
  }

  function renderYou(h, wKg) {
    if (wKg === null) {
      youEl.hidden = true;
      return;
    }

    var idx = B.band(wKg, h);
    youEl.hidden = false;
    youBmiEl.textContent = fmt(B.bmi(wKg, h));
    youBandEl.textContent = B.BANDS[idx];
    youBandEl.className = 'you-band r-' + B.KEYS[idx];
  }

  function renderWhtr(h, waistCm) {
    if (waistCm === null) {
      whtrEl.hidden = true;
      return;
    }

    var metric = state.unit === 'metric';
    var ratio = B.whtr(waistCm, h);
    var idx = B.whtrBand(ratio);
    var target = metric ? h / 2 : (h / 2) / 2.54;

    whtrEl.hidden = false;
    whtrValueEl.textContent = ratio.toFixed(2);
    whtrBandEl.textContent = B.WHTR_BANDS[idx];
    whtrBandEl.className = 'you-band r-' + B.WHTR_KEYS[idx];
    whtrTargetEl.textContent = 'Keep under ' + fmt(target) + (metric ? ' cm' : ' in');
  }

  function renderRange(h, wKg) {
    var metric = state.unit === 'metric';
    var list = B.rows(h, state.unit);
    var mine = -1;

    if (wKg !== null) {
      var target = metric ? wKg : wKg * B.LB;
      for (var i = 0; i < list.length; i++) {
        if (list[i] <= target) mine = i;
      }
      if (mine === -1) mine = 0;
    }

    var html = '';
    for (var k = 0; k < list.length; k++) {
      var w = list[k];
      var kg = metric ? w : w / B.LB;
      var bi = B.band(kg, h);
      var cls = 'tr-' + B.KEYS[bi] + (k === mine ? ' mine' : '');

      html += '<tr class="' + cls + '">' +
        '<td class="num">' + w + '</td>' +
        '<td class="num">' + fmt(B.bmi(kg, h)) + '</td>' +
        '<td class="r-' + B.KEYS[bi] + '">' + B.BANDS[bi] +
          (k === mine ? '<span class="tag">you</span>' : '') +
        '</td>' +
        '</tr>';
    }

    rangeBody.innerHTML = html;
  }

  function renderHint(hasWeight) {
    var metric = state.unit === 'metric';
    rangeHint.textContent = (metric
      ? '5 kg steps, with 1 kg steps either side of each band change'
      : '10 lb steps, with 2 lb steps either side of each band change') +
      ' so the changeover is never skipped.' +
      (hasWeight ? ' Your weight is marked.' : '');
  }

  function render() {
    var h = heightDirty ? readHeightCm() : state.heightCm;

    if (h === null || h < MIN_H || h > MAX_H) {
      errorEl.textContent = 'Height needs to be between ' + MIN_H + ' and ' + MAX_H + ' cm.';
      errorEl.hidden = false;
      youEl.hidden = true;
      whtrEl.hidden = true;
      bandsBody.innerHTML = '';
      rangeBody.innerHTML = '';
      return;
    }

    errorEl.hidden = true;

    var wKg = readWeightKg();
    var waistCm = readWaistCm();
    state.heightCm = h;
    state.weightKg = wKg;
    state.waistCm = waistCm;

    renderBands(h);
    renderYou(h, wKg);
    renderWhtr(h, waistCm);
    renderRange(h, wKg);
    renderHint(wKg !== null);
    save();
    syncUrl();
  }

  function setUnit(unit) {
    if (unit === state.unit) return;
    state.unit = unit;
    heightDirty = false;
    applyUnit();
    render();
  }

  unitButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      setUnit(button.getAttribute('data-unit'));
    });
  });

  [heightCmInput, heightFtInput, heightInInput].forEach(function (el) {
    el.addEventListener('input', function () {
      heightDirty = true;
      render();
    });
  });

  [weightInput, waistInput].forEach(function (el) {
    el.addEventListener('input', render);
  });

  applyUnit();
  render();
})();
