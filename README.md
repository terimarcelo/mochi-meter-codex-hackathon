# Mochi Meter

Mochi Meter is a fast browser prototype for a virtual pet whose mood and health reflect a user's daily wellness patterns.

For the hackathon MVP, the pet reacts to:

- `Steps`
- `REM sleep`
- `Active minutes`

The pet is intentionally gentle. If Mochi looks sick or droopy, the app frames that as a cue to inspect patterns rather than a shame mechanic.

## Live Links

- Demo: https://terimarcelo.github.io/mochi-meter-codex-hackathon/
- Repo: https://github.com/terimarcelo/mochi-meter-codex-hackathon

## Preview

Happy day state:

![Mochi Meter balanced state](assets/mochi-meter-balanced.png)

Low recovery state:

![Mochi Meter night owl state](assets/mochi-meter-night-owl.png)

## Run locally

From `/Users/Anna.Marcelo/Documents/codex_lab`:

```bash
python3 -m http.server 4173
```

Then open:

- `http://localhost:4173`

## Demo flow

1. Start on `Balanced day` to show the happy pet.
2. Click `Night owl` or `Desk day` to show how lower REM sleep or movement changes the pet.
3. Point out the `Gentle nudge` panel and the `Snapshot history` section.
4. Mention that in a real iPhone version, the sliders would be replaced with Apple Health data.

## Apple Health mapping for a future iPhone build

- `Step Count`
- `Sleep Analysis`, filtered to REM periods
- `Apple Exercise Time`

## Files

- `/Users/Anna.Marcelo/Documents/codex_lab/index.html`
- `/Users/Anna.Marcelo/Documents/codex_lab/styles.css`
- `/Users/Anna.Marcelo/Documents/codex_lab/app.js`
- `/Users/Anna.Marcelo/Documents/codex_lab/assets/mochi-meter-balanced.png`
- `/Users/Anna.Marcelo/Documents/codex_lab/assets/mochi-meter-night-owl.png`
