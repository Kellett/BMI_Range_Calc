# BMI Range Calc

<https://kellett.github.io/BMI_Range_Calc/>

A browser page for one question: at my height, what weight puts me in each BMI
band, and where does the band actually change? Static site, no build step.

Version 0.1.0.

## Using it

1. Enter your height in centimetres.
2. Optionally enter your weight. Your BMI and band appear above the table, and
   the nearest row is marked.
3. Read the band summary or the range table.

Height and weight are kept in `localStorage` and never leave the browser.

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
window = 14 to 45 BMI for the entered height, rounded out to whole 5 kg rows
grid   = every 5 kg across that window
fine   = round(cut) - 2 to round(cut) + 2 at 1 kg, clamped to the window
```

The fine rows exist because a 5 kg grid can step straight over a cut. At 160 cm
the Underweight/Normal cut is 47.4 kg, so a 45 to 50 jump hides the changeover
entirely. One kg rows either side always contain the pair that straddles it.

Duplicates between the grid and the fine rows are removed, so each weight
appears once and the list stays sorted.

At 160 cm the table starts at 35 kg and ends at 120 kg, because 14 BMI is
35.8 kg and the grid is rounded out to whole 5 kg rows.

## Bands

| Band | BMI |
|---|---|
| Underweight | below 18.5 |
| Normal | 18.5 to 25 |
| Overweight | 25 to 30 |
| Obese | 30 and above |

Standard adult bands. BMI is a ratio of weight to height and does not know
muscle from fat.

## Port notes

The bands, the 5 kg grid and the 1 kg fine rows come from the BMI calculator
spreadsheet this replaces. Two deliberate differences:

- Pounds use 2.20462 rather than the sheet's 2.205. At one decimal place they
  agree up to about 100 kg and differ by 0.1 lb above that.
- The weight window follows BMI rather than a fixed 30 to 150 kg, so a tall
  height does not lose the Obese band off the bottom of the table.

## Running it

Open `index.html`. No server, no build. The only files are `index.html`,
`assets/app.css`, `assets/calc.js` and `assets/app.js`.

`calc.js` holds the row and band maths with no DOM, so it loads in node:

```
node -e "global.window={};require('./assets/calc.js');console.log(window.BMI.rows(160))"
```

GitHub Pages serves from the repo root on `main`.
