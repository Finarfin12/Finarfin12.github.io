# finstools

*Indonesian: [README.id.md](README.id.md) · Live hub: [finarfin12.github.io](https://finarfin12.github.io/)*

Unified entry page for two offline desktop creative tools by Finarfin12:

- **[Trasea](https://finarfin12.github.io/trasea/):** Offline desktop vectorization studio for Windows and macOS.
- **[Aksera](https://finarfin12.github.io/aksera/):** Offline font project editor for Windows.

## Page Sections

- **Hero showcase:** Centered overview with direct buttons and two overlapping desktop app windows (`Trasea` and `Aksera`).
- **01 / Tools:** Alternating showcase cards with 16:10 app screenshots, 3 feature thumbnails each, live release badges, feature highlights, and platform chips.
- **02 / Principles:** Six shared standards covering offline workflow, no subscriptions, MIT open source, SHA-256 checksums, EN/ID support, and optional BYOK AI.
- **Closing & footer:** Direct links to both landing pages, download sections, changelogs, and GitHub issues.

## Architecture

- Static HTML, CSS, and JavaScript with self-hosted `Space Grotesk` and `JetBrains Mono` fonts and WebP screenshots (no CDN, no analytics, no cookies).
- Queries only the public GitHub Releases API (`Finarfin12/trasea` and `Finarfin12/aksera`) with 15-minute `localStorage` caching and static version fallbacks.
- Clicking any showcase window or tool card opens its dedicated project landing page in the same tab.

## License

MIT License. See [LICENSE](LICENSE).
