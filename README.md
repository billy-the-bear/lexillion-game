# First Impression

A daily law trivia game about rare answers. Your case starts in small claims and you have seven answers to get it to the Supreme Court. The rarer each correct answer is, the further it climbs.

| Rarity | Steps |
| --- | --- |
| One of a kind | 12 |
| Rare | 9 |
| Uncommon | 6 |
| Familiar | 3 |
| Obvious | 1 |

The summit is 50 steps up, past the trial court, the court of appeals, en banc review and the cert petition. There is one set of seven prompts a day, the same for everyone, and it changes at midnight local time.

## Run it

There is no build step. Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server
```

## Files

- `index.html`: the page, the artwork and the game logic
- `prompts.js`: the prompts and accepted answers, grouped from most obvious to rarest

## Status

This is a prototype. Rarity is estimated by hand, not measured from players. There are 49 prompts, so a full cycle lasts seven days before prompts start coming back in new combinations. The answer lists need a review, and payments and ads are not connected.

An independent game, not affiliated with Krillion. Trivia, not legal advice.
