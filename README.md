# finstools

*Indonesian: [README.id.md](README.id.md) · Live hub: [finarfin12.github.io](https://finarfin12.github.io/)*

Unified entry page for two offline desktop creative tools by Finarfin12:

- **[Trasea](https://finarfin12.github.io/trasea/):** Offline desktop vectorization studio for Windows and macOS.
- **[Aksera](https://finarfin12.github.io/aksera/):** Offline font project editor for Windows.

## Architecture

- Static HTML, CSS, and JavaScript with self-hosted `Space Grotesk` and `JetBrains Mono` fonts (no CDN, no analytics, no cookies).
- Queries only the public GitHub Releases API (`Finarfin12/trasea` and `Finarfin12/aksera`) with 15-minute `localStorage` caching and static version fallbacks.
- Clicking either product card opens its dedicated project landing page in the same tab.

## License

MIT License. See [LICENSE](LICENSE).
