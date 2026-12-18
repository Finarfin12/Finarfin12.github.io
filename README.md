# finstools

*Indonesian: [README.id.md](README.id.md) · Live hub: [finarfin12.github.io](https://finarfin12.github.io/)*

Unified entry page for two offline desktop creative tools by Finarfin12:

- **[Trasea](https://finarfin12.github.io/trasea/):** Offline desktop vectorization studio for Windows and macOS.
- **[Aksera](https://finarfin12.github.io/aksera/):** Offline font project editor for Windows.

## Page Sections

- **Hero:** A wide FINSTOOLS wordmark with thin font-metric lines (cap height, x-height, baseline), framed by two slow-moving cubic Bezier curves. One curve carries the Trasea icons and the other carries the Aksera icons. The curves stay clear of the text and buttons at every width.
- **01 / Two apps:** App tiles, a grid of 12 feature icons, direct buttons, and a share row (copy link, X, Reddit, Bluesky, LinkedIn).
- **02 / Tool list:** Eight dense cells (four per app) separated by thin lines, each with a full-width screenshot, a stacked icon, a two-color name, live release badges, and platform chips.
- **03 / Principles:** Six shared standards covering offline workflow, no subscriptions, MIT open source, SHA-256 checksums, EN/ID support, and bring-your-own AI key.
- **04 / Flow:** A three-step path from sketch to font.
- **Wording:** the hero line and the offline principle say "font projects" and name TTF and WOFF2 for Aksera; the word "UFO" no longer appears in the page text.
- **Closing and footer:** Direct links to both landing pages, download sections, changelogs, and GitHub issues.

## Design

Dark by default with a light theme toggle (saved in `localStorage`). Layout is a centered 1280 px frame with thin lines, square boxes, mono uppercase labels, and rounded icon tiles only.

## Architecture

- Static HTML, CSS, and JavaScript. No CDN, no analytics, no cookies, no third-party scripts.
- Self-hosted fonts under the SIL Open Font License, with license files in `fonts/`: Archivo, Inter, Geist Mono, and Instrument Serif Italic.
- Icons are original SVG tiles in `img/icons/`; screenshots are WebP files in `img/shots/`.
- Queries only the public GitHub Releases API (`Finarfin12/trasea` and `Finarfin12/aksera`) with 15-minute `localStorage` caching and static version fallbacks.
- The Bezier hero animation pauses when offscreen or when the tab is hidden, and shows a still frame under reduced motion.

## License

MIT License. See [LICENSE](LICENSE). Fonts keep their own OFL licenses in `fonts/`.
