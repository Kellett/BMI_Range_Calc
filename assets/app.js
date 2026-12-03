(function () {
  'use strict';

  var B = window.BMI;
  var STORAGE_KEY = 'bmi-range-calc-v1';
  var MIN_H = 100;
  var MAX_H = 250;
  var MIN_W = 20;

  var heightInput = document.getElementById('height');
  var weightInput = document.getElementById('weight');
  var errorEl = document.getElementById('error');
  var youEl = document.getElementById('you');
  var youBmiEl = document.getElementById('you-bmi');
  var youBandEl = document.getElementById('you-band');
  var bandsBody = document.querySelector('#bands tbody');
  var rangeBody = document.querySelector('#range tbody');

  function fmt(n) {
    return n.toFixed(1);
  }

  function num(value) {
    if (value === '') return null;
    var n = Number(value);
    return isFinite(n) ? n : null;
  }

  function load() {
    try {
      var saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      var h = Number(saved.height);
      var w = saved.weight === null || saved.weight === undefined ? null : Number(saved.weight);
      return {
        height: h >= MIN_H && h <= MAX_H ? h : 160,
        weight: w !== null && isFinite(w) && w >= MIN_W ? w : null
      };
    } catch (e) {
      return { height: 160, weight: null };
    }
  }

  function save(h, w) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ height: h, weight: w }));
    } catch (e) {
      // storage can be unavailable on file:// or in private mode
    }
  }

  function renderBands(h) {
    var c = B.cuts(h);
    var edges = [0].concat(c);
    var html = '';

    for (var i = 0; i < B.BANDS.length; i++) {
      var key = B.KEYS[i];
      var from = edges[i];
      var to = i < B.CUTS.length ? edges[i + 1] : null;

      html += '<tr class="tr-' + key + '">' +
        '<td><span class="dot dot-' + key + '"></span>' + B.BANDS[i] + '</td>' +
        '<td class="num">' + fmt(from) + '</td>' +
        '<td class="num">' + (to === null ? '+' : fmt(to)) + '</td>' +
        '<td class="num">' + fmt(from * B.LB) + '</td>' +
        '<td class="num">' + (to === null ? '+' : fmt(to * B.LB)) + '</td>' +
        '</tr>';
    }

    bandsBody.innerHTML = html;
  }

  function renderYou(h, w) {
    if (w === null) {
      youEl.hidden = true;
      return;
    }

    var idx = B.band(w, h);
    youEl.hidden = false;
    youBmiEl.textContent = fmt(B.bmi(w, h));
    youBandEl.textContent = B.BANDS[idx];
    youBandEl.className = 'you-band r-' + B.KEYS[idx];
  }

  function renderRange(h, list, w) {
    var mine = -1;

    if (w !== null) {
      for (var i = 0; i < list.length; i++) {
        if (list[i] <= w) mine = i;
      }
      if (mine === -1) mine = 0;
    }

    var html = '';
    for (var k = 0; k < list.length; k++) {
      var kg = list[k];
      var bi = B.band(kg, h);
      var cls = 'tr-' + B.KEYS[bi] + (k === mine ? ' mine' : '');

      html += '<tr class="' + cls + '">' +
        '<td class="num">' + kg + '</td>' +
        '<td class="num">' + fmt(kg * B.LB) + '</td>' +
        '<td class="num">' + fmt(B.bmi(kg, h)) + '</td>' +
        '<td class="r-' + B.KEYS[bi] + '">' + B.BANDS[bi] +
          (k === mine ? '<span class="tag">you</span>' : '') +
        '</td>' +
        '</tr>';
    }

    rangeBody.innerHTML = html;
  }

  function render() {
    var h = num(heightInput.value);

    if (h === null || h < MIN_H || h > MAX_H) {
      errorEl.textContent = 'Height needs to be between ' + MIN_H + ' and ' + MAX_H + ' cm.';
      errorEl.hidden = false;
      youEl.hidden = true;
      bandsBody.innerHTML = '';
      rangeBody.innerHTML = '';
      return;
    }

    errorEl.hidden = true;

    var w = num(weightInput.value);
    if (w !== null && w <= 0) w = null;

    renderBands(h);
    renderYou(h, w);
    renderRange(h, B.rows(h), w);
    save(h, w);
  }

  var state = load();
  heightInput.value = state.height;
  if (state.weight !== null) weightInput.value = state.weight;

  heightInput.addEventListener('input', render);
  weightInput.addEventListener('input', render);

  render();
})();
