# Fish breeding, one tank at a time

An interactive lesson on breeding aquarium and pond fish. Each problem is a tank, bench or pond you operate: predict what will happen, move a control, and watch what changes. The theory comes afterwards, as the explanation of what you saw.

**To use it:** open [`index.html`](index.html) in a browser. It is one file with nothing to install. It works offline, with a plainer typeface.

![The garden pond in spring](images/garden-pond.png)

## What is in it

The lesson is built from **Dr Chris Andrews, _Interpet Guide to Fish Breeding_ (1986)**. The book is a hobby guide with no exercises. Problem 1 uses its worked example. The other seven were written for this lesson from its rules and tables.

| # | Problem | Book pages | What you change |
|---|---|---|---|
| 1 | Mixing hard and soft water | 21 | Hardness of each water, target, volume |
| 2 | What a pH change really means | 18, 23 | Starting pH, new pH, days |
| 3 | Ammonia and nitrite in a new tank | 22–23 | Day, fish load, water changes, temperature, pH, filter hours |
| 4 | Live food ready on the right day | 24–25, 45 | Fish, first bottle, gap, bottles, temperature |
| 5 | Dosing a tank, with a table of disease signs | 36–37 | Tank size, water depth, label dose, water change |
| 6 | Keeping eggs from being eaten | 67–70, 76, 86–87 | Fish, depth, marbles, cover, air |
| 7 | One mating, several broods | 97–102, 107 | Fish, day, temperature, brood size, broods |
| 8 | Cold winters and spring spawning | 104–112 | Fish, day, winter low, summer high, mussel |

A table at the end gives breeding conditions for 27 fish.

![The new tank and its test tubes](images/new-tank.png)

![A dwarf gourami bubble nest](images/bubble-nest.png)

## Where the book disagrees with itself

- **Catfish cooling, p. 94.** It gives a limit of "4°C (18°F)". A drop of 4 °C is about 7 °F. The lesson uses 4 °C.
- **Angelfish eggs.** The text on p. 42 says up to 400, the table on p. 64 up to 1,000. The lesson uses the table.

## Limits

- The new tank curve is a simplified model, not from the book. It is tuned to the weeks in the book's graph, and its amounts are not a prediction for a real tank.
- The label dose in problem 5 is an example, not a real product.
- Some values are assumed, and the page says which, such as 15 °C as the spring trigger for bitterling and pumpkinseed.
- The book was a scan read with OCR. Only the main water pages were compared with the page images, so check a number in the fish table before relying on it.

The book is not in this repository. Everything is restated in new words and no figures from it are reproduced. This lesson is for learning. Follow the label on any medicine and ask a vet when fish are ill.

## Changing it

You need Node.js 20 or newer, and no packages.

```sh
node src/test.mjs     # checks the models against the book's figures and the ends of every range
node src/build.mjs    # writes index.html
```

| File | Holds |
|---|---|
| `src/models.js` | The eight models, with no drawing code |
| `src/config.js` | Controls, their ranges and starting values |
| `src/en.js` | The lesson text; copy it to add a language |
| `src/figs.js` | The eight figures |
| `src/app.js` | Controls, tables, charts and quizzes, and the fish table |
| `src/shell.html` | Page frame and styles |
| `src/vendor/anatomy/` | The isometric drawing kit |
