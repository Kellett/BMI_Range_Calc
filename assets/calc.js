(function () {
  'use strict';

  var CUTS = [18.5, 25, 30];
  var BANDS = ['Underweight', 'Normal', 'Overweight', 'Obese'];
  var KEYS = ['under', 'normal', 'over', 'obese'];

  var BMI_LOW = 14;
  var BMI_HIGH = 45;
  var STEP = 5;
  var PAD = 2;
  var LB = 2.20462;

  function cuts(h) {
    var m = h / 100;
    return CUTS.map(function (b) { return b * m * m; });
  }

  function bmi(w, h) {
    var m = h / 100;
    return w / (m * m);
  }

  function band(w, h) {
    var c = cuts(h);
    for (var i = 0; i < c.length; i++) {
      if (w < c[i]) return i;
    }
    return CUTS.length;
  }

  function rows(h) {
    var m = h / 100;
    var lo = BMI_LOW * m * m;
    var hi = BMI_HIGH * m * m;
    var out = [];
    var first = Math.floor(lo / STEP) * STEP;
    var last = Math.ceil(hi / STEP) * STEP;
    for (var w = first; w <= last; w += STEP) out.push(w);

    cuts(h).forEach(function (c) {
      var mid = Math.round(c);
      for (var k = mid - PAD; k <= mid + PAD; k++) {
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
