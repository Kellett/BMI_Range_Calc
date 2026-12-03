# BMI Range Calc

<https://kellett.github.io/BMI_Range_Calc/>

A browser page for one question: at my height, what weight puts me in each BMI
band, and where does the band actually change? Static site, no build step.

Version 0.4.0.

## Using it

1. Pick Metric or Imperial. Metric is the default.
2. Enter your height. Metric takes centimetres, imperial takes feet and inches.
3. Optionally enter your weight. Your BMI and band appear above the table, and
   the nearest row is marked.
4. Optionally enter your waist. Your waist to height ratio and band appear next
   to the BMI.
5. Read the band summary or the range table.

The table shows the unit you picked, in that unit's own steps.

Height, weight and waist are kept in `localStorage` and never leave the browser.
The address bar also carries the height, weight, waist and unit, so copying the
link reproduces the same view.

## Units

| | Height | Weight | Waist | Row grid |
|---|---|---|---|---|
| Metric | cm | kg | cm | 5 kg |
| Imperial | ft + in | lb | in | 10 lb |

Switching units converts the value rather than re-reading it, so 160 cm becomes
5 ft 3 in and 70 kg becomes 154.3 lb. Height is stored in centimetres and weight
and waist in centimetres underneath, and the chosen unit is kept with them.

## The maths

```
bmi    = kg / (height / 100)^2
cut[n] = {18.5, 25, 30}[n] * (height / 100)^2
band   = first cut above the weight, otherwise Obese
```

The band is decided from the raw weight against the exact cut, not from the
rounded BMI in the table. Rounding first can show a row as `18.5` and still
label it Underweight, which is why the original sheet used `18.4` as a fudge.

## Which rows appear

```
window   = 14 to 45 BMI for the entered height, rounded out to whole rows
metric   = 5 kg grid, round(cut) - 2 to round(cut) + 2 at 1 kg
imperial = 10 lb grid, round(cut) - 4 to round(cut) + 4 at 2 lb
```

The fine rows exist because a coarse grid can step straight over a cut. At
160 cm the Underweight/Normal cut is 47.4 kg, so a 45 to 50 jump hides the
changeover entirely. The fine rows either side always contain the pair that
straddles it.

Duplicates between the grid and the fine rows are removed, so each weight
appears once and the list stays sorted.

At 160 cm metric runs 35 to 120 kg in 30 rows. Imperial runs 70 to 260 lb in
34 rows, because 14 BMI is 79 lb and the grid is rounded out to whole 10 lb rows.

## Bands

| Band | BMI |
|---|---|
| Underweight | below 18.5 |
| Normal | 18.5 to 25 |
| Overweight | 25 to 30 |
| Obese | 30 and above |

Standard adult bands. BMI is a ratio of weight to height and does not know
muscle from fat.

## Waist to height

```
ratio = waist / height    (same unit for both)
```

NICE bands:

| Ratio | Meaning |
|---|---|
| 0.4 to 0.49 | healthy |
| 0.5 to 0.59 | increased risk |
| 0.6 and above | high risk |

NICE recommends using waist to height alongside BMI for adults with a BMI under
35, and the bands are the same for both sexes and all ethnicities. It stays
useful in people with high muscle mass, which is where BMI gives up. Below 0.4
the page shows "Below range", because NICE does not classify it either way.

Measure midway between the lowest rib and the top of the hip bone, breathing
out. The same landmark every time, or the trend means nothing.

## Port notes

The bands, the 5 kg grid and the 1 kg fine rows come from the BMI calculator
spreadsheet this replaces. Three deliberate differences:

- Pounds use 2.20462 rather than the sheet's 2.205. At one decimal place they
  agree up to about 100 kg and differ by 0.1 lb above that.
- The weight window follows BMI rather than a fixed 30 to 150 kg, so a tall
  height does not lose the Obese band off the bottom of the table.
- Imperial builds its own rows in pounds. The sheet had no imperial table; this
  is the same fine-step rule applied in the other unit, with a 10 lb grid and
  2 lb steps so the numbers are round where people read them.

Waist to height is not from the sheet. The bands and the measurement point are
NICE NG246 (2022).

## Tests

```
node tests/calc.test.js
```

Plain `assert`, no framework. It checks the row lists at 160 cm in both units,
the BMI and waist bands, that every list is sorted and unique, and that each cut
is bracketed by two rows in different bands.

## Running it

Open `index.html`. No server, no build. The files are `index.html`,
`assets/app.css`, `assets/calc.js`, `assets/app.js` and `tests/calc.test.js`.

`calc.js` holds the row and band maths with no DOM, so it loads in node:

```
node -e "global.window={};require('./assets/calc.js');console.log(window.BMI.rows(160,'imperial'))"
```

GitHub Pages serves from the repo root on `main`. Asset links carry a `?v=`
matching the version, so a deploy cannot pair new markup with a cached old
script. Bump it with the version when either file changes.
