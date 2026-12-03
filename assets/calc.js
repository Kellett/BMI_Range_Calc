(function () {
  'use strict';

  var CUTS = [18.5, 25, 30];
  var BANDS = ['Underweight', 'Normal', 'Overweight', 'Obese'];
  var KEYS = ['under', 'normal', 'over', 'obese'];

  var BMI_LOW = 14;
  var BMI_HIGH = 45;
  var LB = 2.20462;

  function cuts(h) {
    var m = h / 100;
    return CUTS.map(function (b) { return b * m * m; });
  }

  function bmi(kg, h) {
    var m = h / 100;
    return kg / (m * m);
  }

  function band(kg, h) {
    var c = cuts(h);
    for (var i = 0; i < c.length; i++) {
      if (kg < c[i]) return i;
    }
    return CUTS.length;
  }

  function rows(h, unit) {
    var metric = unit !== 'imperial';
    var step = metric ? 5 : 10;
    var pad = metric ? 2 : 4;
    var fine = metric ? 1 : 2;

    var m = h / 100;
    var lo = BMI_LOW * m * m;
    var hi = BMI_HIGH * m * m;

    if (!metric) {
      lo = lo * LB;
      hi = hi * LB;
    }

    var out = [];
    var first = Math.floor(lo / step) * step;
    var last = Math.ceil(hi / step) * step;

    for (var w = first; w <= last; w += step) out.push(w);

    cuts(h).forEach(function (c) {
      var cut = metric ? c : c * LB;
      var mid = Math.round(cut);
      for (var k = mid - pad; k <= mid + pad; k += fine) {
        if (k >= lo && k <= hi) out.push(k);
      }
    });

    out.sort(function (a, b) { return a - b; });
    return out.filter(function (w, i) { return i === 0 || w !== out[i - 1]; });
  }

  window.BMI = {
    CUTS: CUTS,
    BANDS: BANDS,
    KEYS: KEYS,
    LB: LB,
    BMI_LOW: BMI_LOW,
    BMI_HIGH: BMI_HIGH,
    cuts: cuts,
    bmi: bmi,
    band: band,
    rows: rows
  };
})();
