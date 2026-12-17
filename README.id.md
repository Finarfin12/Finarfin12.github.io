# finstools

*English: [README.md](README.md) · Situs hub: [finarfin12.github.io](https://finarfin12.github.io/)*

Halaman depan terpadu untuk dua alat kreatif desktop offline karya Finarfin12:

- **[Trasea](https://finarfin12.github.io/trasea/):** Studio vektorisasi desktop offline untuk Windows dan macOS.
- **[Aksera](https://finarfin12.github.io/aksera/):** Editor proyek font offline untuk Windows.

## Arsitektur

- HTML, CSS, dan JavaScript statis dengan font `Space Grotesk` dan `JetBrains Mono` yang di-host sendiri (tanpa CDN, tanpa analitik, tanpa cookie).
- Hanya memanggil API publik GitHub Releases (`Finarfin12/trasea` dan `Finarfin12/aksera`) dengan cache `localStorage` 15 menit dan cadangan versi statis.
- Mengklik salah satu kartu produk langsung membuka halaman landing proyek masing-masing di tab yang sama.

## Lisensi

Lisensi MIT. Lihat [LICENSE](LICENSE).
