# finstools

*English: [README.md](README.md) · Situs hub: [finarfin12.github.io](https://finarfin12.github.io/)*

Halaman depan terpadu untuk dua alat kreatif desktop offline karya Finarfin12:

- **[Trasea](https://finarfin12.github.io/trasea/):** Studio vektorisasi desktop offline untuk Windows dan macOS.
- **[Aksera](https://finarfin12.github.io/aksera/):** Editor proyek font offline untuk Windows.

## Isi Halaman

- **Hero:** Wordmark FINSTOOLS yang lebar dengan garis metrik huruf tipis (cap height, x-height, baseline), diapit dua kurva Bezier kubik yang bergerak pelan. Satu kurva membawa ikon Trasea, satu lagi membawa ikon Aksera. Kurva tidak menyentuh teks dan tombol di semua lebar layar.
- **01 / Dua aplikasi:** Ubin aplikasi, grid 12 ikon fitur, tombol langsung, dan baris bagikan (salin tautan, X, Reddit, Bluesky, LinkedIn).
- **02 / Daftar alat:** Delapan sel padat (empat per aplikasi) dipisah garis tipis, masing-masing dengan screenshot selebar sel, ikon bertumpuk, nama dua warna, badge versi rilis, dan chip platform.
- **03 / Prinsip:** Enam standar bersama tentang kerja offline, tanpa langganan, open source MIT, verifikasi SHA-256, dwibahasa EN/ID, serta kunci API AI sendiri.
- **04 / Alur:** Tiga langkah dari sketsa ke font.
- **Teks:** kalimat hero dan prinsip offline memakai "proyek font" dan menyebut TTF dan WOFF2 untuk Aksera; kata "UFO" tidak lagi muncul di teks halaman.
- **Penutup dan footer:** Tautan langsung ke kedua halaman landing, bagian unduhan, changelog, dan daftar issue GitHub.

## Desain

Gelap secara bawaan dengan tombol tema terang (disimpan di `localStorage`). Tata letak berupa bingkai 1280 px di tengah dengan garis tipis, kotak siku, label mono huruf kapital, dan hanya ubin ikon yang membulat.

## Arsitektur

- HTML, CSS, dan JavaScript statis. Tanpa CDN, tanpa analitik, tanpa cookie, tanpa skrip pihak ketiga.
- Font di-host sendiri dengan lisensi SIL Open Font License, berkas lisensi ada di `fonts/`: Archivo, Inter, Geist Mono, dan Instrument Serif Italic.
- Ikon berupa ubin SVG orisinal di `img/icons/`; screenshot berupa WebP di `img/shots/`.
- Hanya memanggil API publik GitHub Releases (`Finarfin12/trasea` dan `Finarfin12/aksera`) dengan cache `localStorage` 15 menit dan cadangan versi statis.
- Animasi Bezier di hero berhenti saat di luar layar atau tab tersembunyi, dan tampil diam bila reduced motion aktif.

## Lisensi

Lisensi MIT. Lihat [LICENSE](LICENSE). Font memakai lisensi OFL masing-masing di `fonts/`.
