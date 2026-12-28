# Lexillion

A daily law trivia game about rare answers. Your case starts in small claims and you have seven answers to get it to the Supreme Court. The rarer each correct answer is, the further it climbs.

| Rarity | Leap |
| --- | --- |
| The best answer (one per prompt) | 5,000 ft |
| Deep cut | 3,200 ft |
| Rare | 2,200 ft |
| Uncommon | 1,200 ft |
| Familiar | 500 ft |
| Obvious | 100 ft |

Each court sits on its own cloud, 2,000 ft above the last: small claims, trial court, court of appeals, en banc review, cert petition, then the Supreme Court at 10,000 ft. Answers are typed on an on-screen typewriter, with sounds made in the browser. Autocorrect accepts typos, words in another order or ending, partial answers and words spelled by sound. There is one set of seven prompts a day, the same for everyone, and it changes at midnight local time.

## Run it

There is no build step. Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server
```

## Files

- `index.html`: the page and its styles
- `prompts.js`: the prompts and accepted answers, grouped from most obvious to rarest
- `art.js`: the courts, landmarks, scenery and lawyer, as small vector drawings
- `scene.js`: draws the scenery and the climb behind the page
- `game.js`: the rules, typewriter, customization page, results page and sharing

## Put it online

The site is plain files, so any static host works. On GitHub Pages: Settings, Pages, "Deploy from a branch", `main`, `/ (root)`, Save. The live site adds its own address to shared results. Restart buttons show only in previews (a local file, localhost or a Claude artifact), never on the live site.

## Status

This is a prototype. Rarity is estimated by hand, not measured from players. The player curve on the results page comes from simulated games, because there are no player records yet. There are 49 prompts, so a full cycle lasts seven days before prompts start coming back in new combinations. The answer lists need a review, and payments and ads are not connected.

An independent game, not affiliated with Krillion. Trivia, not legal advice.
