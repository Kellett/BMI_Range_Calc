var assert = require('assert');
var path = require('path');

global.window = {};
require(path.join(__dirname, '..', 'assets', 'calc.js'));

var B = window.BMI;
var failed = 0;

function check(name, fn) {
  try {
    fn();
    console.log('ok   ' + name);
  } catch (e) {
    failed++;
    console.log('FAIL ' + name);
    console.log('     ' + e.message.split('\n').join('\n     '));
  }
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

check('cuts at 160 cm', function () {
  assert.deepStrictEqual(B.cuts(160).map(round2), [47.36, 64, 76.8]);
});

check('metric rows at 160 cm', function () {
  assert.deepStrictEqual(B.rows(160, 'metric'), [
    35, 40, 45, 46, 47, 48, 49, 50, 55, 60,
    62, 63, 64, 65, 66, 70, 75, 76, 77, 78,
    79, 80, 85, 90, 95, 100, 105, 110, 115, 120
  ]);
});

check('imperial rows at 160 cm', function () {
  assert.deepStrictEqual(B.rows(160, 'imperial'), [
    70, 80, 90, 100, 102, 104, 106, 108, 110, 120,
    130, 137, 139, 140, 141, 143, 145, 150, 160, 165,
    167, 169, 170, 171, 173, 180, 190, 200, 210, 220,
    230, 240, 250, 260
  ]);
});

check('BMI bands at 160 cm', function () {
  var weights = [47, 48, 63, 64, 76, 77];
  assert.deepStrictEqual(weights.map(function (kg) { return B.band(kg, 160); }), [0, 1, 1, 2, 2, 3]);
});

check('waist to height bands', function () {
  var ratios = [0.399, 0.4, 0.499, 0.5, 0.599, 0.6];
  assert.deepStrictEqual(ratios.map(B.whtrBand), [3, 0, 0, 1, 1, 2]);
});

check('waist to height ratio', function () {
  assert.ok(Math.abs(B.whtr(90, 198) - 0.4545) < 0.0001);
});

check('lists are sorted and unique', function () {
  [150, 160, 175, 180, 200].forEach(function (h) {
    ['metric', 'imperial'].forEach(function (unit) {
      var rows = B.rows(h, unit);
      rows.forEach(function (w, i) {
        if (i > 0) assert.ok(w > rows[i - 1], 'not ascending at ' + h + ' cm ' + unit);
      });
    });
  });
});

check('every cut is bracketed by two rows in different bands', function () {
  [150, 160, 175, 180, 200].forEach(function (h) {
    ['metric', 'imperial'].forEach(function (unit) {
      var rows = B.rows(h, unit);
      B.cuts(h).forEach(function (cut) {
        var target = unit === 'imperial' ? cut * B.LB : cut;
        var below = rows.filter(function (w) { return w < target; }).pop();
        var above = rows.filter(function (w) { return w >= target; })[0];

        assert.ok(below !== undefined && above !== undefined, 'no bracket at ' + h + ' cm ' + unit);
        var kgBelow = unit === 'imperial' ? below / B.LB : below;
        var kgAbove = unit === 'imperial' ? above / B.LB : above;
        assert.ok(B.band(kgBelow, h) !== B.band(kgAbove, h), 'same band across cut at ' + h + ' cm ' + unit);
      });
    });
  });
});

if (failed) {
  console.log('\n' + failed + ' failed');
  process.exit(1);
}

console.log('\nall passed');
