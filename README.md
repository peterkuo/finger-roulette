# Finger Roulette

Live app: [https://peterkuo.github.io/finger-roulette/](https://peterkuo.github.io/finger-roulette/) · Directory: [TaiOne Web Apps](https://peterkuo.github.io/webApps/)

A multi-touch neon party picker for phones, tablets, and desktops (`v005`). Put 2–5 fingers on the screen, hold through the accelerating heartbeat countdown (`2s` / `3s` / `4.5s`), and lock in who pays, who drinks, or how to split into two teams—100% offline with zero ads, zero tracking of inputs, and zero external audio files.

## Features

- **Real Multi-Touch (up to 5 fingers)**: Built for iPhone, iPad, and Android phones/tablets with gesture hijacking disabled on the canvas so group play never triggers scroll, zoom, or text selection.
- **Desktop Simulation Mode**: Click empty space to place a neon ring, drag to reposition, click a ring to remove it, or press **Demo 4P** (`Space`) to test all 4 players instantly. Real touch input automatically clears simulated rings.
- **3 Selection Modes**: **Pick 1** (2+ fingers), **Pick 2** (3+ fingers), and **2 Teams** (2+ fingers, Cyan vs. Pink with glowing neon team tethers). Powered by `crypto.getRandomValues()` Fisher-Yates shuffling when available.
- **4 Party Topics with Dynamic Copy**: Who Pays? (`Thanks for treating!`), Who Drinks? (`Cheers!`), Truth or Dare (`Your turn!`), and Who Gets Food? (`Thanks for grabbing food!`)—switching topics even updates a locked result banner immediately.
- **Countdown Pace & Skip Last**: Open **?** to adjust language, cycle countdown speed between **Fast 2s**, **Normal 3s**, and **Slow 4.5s**, or toggle **Skip last** (off by default) to exclude the previous round's chosen finger when tapping **Spin Again** (disabled automatically in 2 Teams mode).
- **Party-Ready Touch State**: Controls lock during countdown to prevent accidental wrist taps; adding a new finger after lock-in keeps resting fingers on screen; lifted winners and team members leave glowing ghost rings and team tethers until cleared or replayed.
- **Synthesized Web Audio & Haptics**: Procedural join chimes, accelerating heartbeat kick/tick, and lock-in explosion chord—no MP3 downloads and no silent keepalive audio. Android devices also receive subtle vibration feedback.
- **Share & Copy (R053)**: Share the app or the locked result via the Web Share API with automatic clipboard fallback.
- **18 Languages**: Automatic primary-language detection with English fallback and manual override (Traditional Chinese, Simplified Chinese, English, Japanese, Korean, Spanish, Portuguese, French, German, Italian, Russian, Turkish, Arabic RTL, Hindi, Bengali, Indonesian, Vietnamese, Thai).
- **Local Preferences**: Only your selected language, topic, mode, countdown pace, skip-last toggle, and sound toggle are stored locally in `localStorage`.

## Hardware Limits & Tips

- **5-finger cap**: iPhone displays and iOS Safari support up to 5 simultaneous touch points. A badge notes this cap and a gentle warning appears if a 6th finger touches.
- **Silent mode**: On phones, ensure the hardware silent switch is off (and volume is up) to hear the synthesized heartbeat and lock-in sound.

## Page Views & Privacy

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page views only under the fixed path `/finger-roulette/`, with a fixed title and random cache buster. URL parameters, fragments, touches, selections, and results are never sent. Local previews, offline launches, and downloaded HTML files skip counting.

## Updates and Offline Use

- **Browser / Directory launches**: Checks for a new release automatically whenever opened or reloaded online.
- **Installed Home Screen app**: Keeps a separate cached copy and only updates when you tap **? → Check for updates and install**. Active countdowns are protected from interruption.
- **Standalone offline HTML**: Press `Ctrl+S` / `⌘S` or open **? → Download offline HTML** to save `finger-roulette.html`. Downloaded files never auto-update—download again for newer releases.
- **iPhone / iPad**: Open in Safari → **Share** → **Add to Home Screen** → **Add**.
- **Android**: Open in Chrome → **⋮** → **Install** or **Add to Home screen**.

## Version History

Open **?** and expand **Version history** while online to open or download older standalone releases (archived automatically on subsequent releases).

## Development

Requires Node.js 22.15+ (or 24+) and Git.

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

Preview opens at [http://127.0.0.1:4173/](http://127.0.0.1:4173/). Publish on a clean `main` branch with `node tools/publish.mjs` (uses sibling `webapp-kit` and `webApps` checkouts and authenticated GitHub CLI).

## Author and License

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
