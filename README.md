# JEJAK MUSON

Jelajahi kepulauan tropis, baca jejak satwa, lalu kendalikan rekanmu sendiri saat duel. Petualangan pemain tunggal ini mencakup tiga bab, 30 wilayah dan 120 spesies.

**[Unduh JejakMuson.html](output/JejakMuson.html)** · [Bandingkan gambar sebelum dan sesudah](work/test/muson/README.md) · [Lihat keempat satwa di tiap wilayah](work/test/muson/galeri/README.md)

![Aruna dan Riaksa di layar judul](work/test/muson/home.png)

## Mulai bermain

1. Unduh berkas HTML saja. Jika halaman repositori menampilkan informasi berkas, pilih tombol unduh. Buka dari penyimpanan lokal di Chrome atau Edge dengan WebGL 2 aktif. Permainan bisa berjalan tanpa internet.
2. Tekan **Mulai perjalanan** untuk membuat penjelajah. Pilih Riaksa, Ranggas atau Sembilu. Di dermaga, amati jejak Pelipi, jongkok dan bidik.
3. Untuk melihat model dari dekat, buka **Galeri 3D** dari judul atau menu jeda. Seret untuk memutar, pilih **Wajah** untuk mendekat dan **Gerak** untuk mencoba animasi.

| Tindakan | Papan tombol dan tetikus |
|---|---|
| Jalan dan kamera | WASD dan seret tetikus |
| Lari, jongkok, lompat | Shift, Ctrl, Spasi |
| Interaksi, bidik, lempar | E, F, T |
| Kamera, peta, jurnal | V, M, J |
| Jurus, elak, ganti rekan | 1–4, Spasi, Q |
| Kunci sasaran, aksi dasar, ramuan | L, X, H |
| Jeda | Esc |

Pada layar sentuh gunakan orientasi lanskap, stik kiri dan tombol aksi. Seret area kosong untuk mengarahkan kamera. Geometri karakter tetap penuh di layar sentuh. Perangkat dengan GPU atau memori terbatas dapat mengalami jeda panjang. Pengujian menggunakan Chromium Linux dan emulasi sentuh. Performa Windows dan Android fisik belum diukur.

**Sebelum mengganti atau memindahkan berkas**, buka **Jeda → Cadangan JSON → Ekspor JSON** di versi lama. Browser bisa memisahkan penyimpanan menurut lokasi berkas. Di versi baru gunakan **Muat perjalanan → Impor JSON**. Simpan cadangan sebelum keluar bila penyimpanan lokal ditolak.

![Desa Pelampung dilihat dari dermaga](work/test/muson/village.png)

## Tentang revisi ini

Aruna mengenakan tas lapangan, gulungan peta dan selendang berlipat. Ketiga rekan awal mendapat perubahan bentuk di Blender. Di desa ada tali tambat, keranjang dan tekstur papan. Api, asap dan percikan di Punggung Damar bergerak mengikuti angin. Saat Riaksa bersiap menyerang, garis di lantai menunjukkan batas kipas Arus Balik.

Gaya visual masih memakai bentuk yang disederhanakan. Sebanyak 117 spesies dibentuk secara prosedural dan beberapa spesies berbagi anatomi serta gerakan. [Laporan uji](work/test/muson/README.md) mencatat apa yang sudah dirender, diuji lewat simulasi, dan masih perlu diperiksa di dunia permainan.

[Panduan pengembangan](work/README.md) · [Rancangan produksi](PROMPT_UPGRADE_3D.md) · [Kredit dan lisensi](work/ref/keputusan.md) · [Data per model](work/test/muson/model.tsv)
