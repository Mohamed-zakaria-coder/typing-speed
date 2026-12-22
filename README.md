# ⌨️ Typing Speed Test

A fast, focused typing game for programming words. Pick a difficulty, type each word before the clock runs out, and get your **WPM** and **accuracy** at the end of the round. No sign-up, no build step — just open it and type.

## ✨ Features

- **Three difficulty levels:** Easy (6s per word), Normal (4s), and Hard (2s).
- **27 programming words** per round, shuffled every time.
- **Per-letter feedback:** correct letters turn green and mistakes turn red as you type.
- **WPM and accuracy** on a dedicated result screen.
- **Personal bests** for WPM and accuracy saved per difficulty in `localStorage`.
- **Case-insensitive matching** — typing `html` accepts `Html`.
- **Timestamp-based timer**, so it stays accurate even if the tab is throttled.
- **Keyboard-first flow** with a visible focus ring, live screen-reader announcements, and reduced-motion support.
- **Responsive layout** tested from small phones to large desktops.
- **No copy-paste:** paste, drop, and autocomplete are disabled on the input.

## 🕹️ How to play

1. Choose **Easy**, **Normal**, or **Hard**.
2. Type the word shown on screen — capital letters don't matter.
3. Match the whole word before its timer hits zero and the next word appears.
4. Finish all 27 words to complete the round, or run out of time and see how far you got.
5. Review your **WPM**, **accuracy**, and score, then retry or change difficulty.

### How the stats work

| Stat | Meaning |
| :--- | :--- |
| **WPM** | Correctly typed characters ÷ 5 ÷ elapsed minutes, measured from your first keystroke to the end of the round. |
| **Accuracy** | Correct forward keystrokes ÷ total forward keystrokes. |
| **Score** | Words completed out of 27. |

## 🛠️ Tech stack

| Tech | Purpose |
| :--- | :--- |
| **HTML5** | Semantic start, game, and result views. |
| **CSS3** | Custom properties, responsive grid, animations, and focus states. |
| **JavaScript (ES6)** | Game state machine, timer, per-letter rendering, stats, and storage. |

No frameworks, no dependencies, no build step.

## ▶️ Run locally

Open `index.html` directly in a browser, or serve the folder:

```bash
# any static server works
npx serve .
# or
python -m http.server 8000
```

Then visit the printed URL.

## 📁 Structure

```
index.html    markup for the three views
style.css     design system, layout, and responsive rules
typing.js     game logic, timer, stats, and personal bests
favicon.svg   app icon
```

## 📄 License

Open for learning and personal use.
