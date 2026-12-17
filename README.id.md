# finstools

*English: [README.md](README.md) · Situs hub: [finarfin12.github.io](https://finarfin12.github.io/)*

Halaman depan terpadu untuk dua alat kreatif desktop offline karya Finarfin12:

- **[Trasea](https://finarfin12.github.io/trasea/):** Studio vektorisasi desktop offline untuk Windows dan macOS.
- **[Aksera](https://finarfin12.github.io/aksera/):** Editor proyek font offline untuk Windows.

## Isi Halaman

- **Etalase hero:** Ringkasan rata tengah dengan dua tombol langsung dan dua jendela aplikasi desktop asli (`Trasea` dan `Aksera`) yang saling menumpuk tipis.
- **01 / Alat:** Dua kartu etalase bergantian dengan screenshot utama 16:10, 3 thumbnail fitur per alat, badge versi rilis, ringkasan fitur, dan chip platform.
- **02 / Prinsip:** Enam standar bersama tentang kerja offline, tanpa langganan, open source MIT, verifikasi SHA-256, dwibahasa EN/ID, serta kunci API AI sendiri.
- **Penutup & footer:** Tautan langsung ke kedua halaman landing, bagian unduhan, changelog, dan daftar issue GitHub.

## Arsitektur

- HTML, CSS, dan JavaScript statis dengan font `Space Grotesk` dan `JetBrains Mono` yang di-host sendiri serta screenshot WebP (tanpa CDN, tanpa analitik, tanpa cookie).
- Hanya memanggil API publik GitHub Releases (`Finarfin12/trasea` dan `Finarfin12/aksera`) dengan cache `localStorage` 15 menit dan cadangan versi statis.
- Mengklik jendela etalase atau kartu alat langsung membuka halaman landing proyek masing-masing di tab yang sama.

## Lisensi

Lisensi MIT. Lihat [LICENSE](LICENSE).
