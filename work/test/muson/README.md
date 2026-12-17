# Jejak Muson · Perbandingan 3D dan hasil uji

**[Buka berkas permainan](../../../output/JejakMuson.html)** · [Cara bermain](../../../README.md) · [Galeri 120 spesies](galeri/README.md) · [Reproduksi uji](../../README.md)

Sumber dan distribusi tersimpan di commit `e6c1a33e6270873457d1525ebe8b4a4cd2d9999b`. Versi acuan tersedia di `fb66e5a`. Hasil baru tetap berupa satu HTML untuk WebGL 2. Versi simpanan tetap v3.

| Versi | Ukuran dalam byte | SHA-256 |
|---|---:|---|
| Acuan | 60.895.253 | `e0e54becd460031f639cba990f93cb7edbc6bedca811259c405ba382ffe6e22d` |
| Revisi | 65.357.340 | `f8205377a88a6c1815951765f6f5e2db1d17dfd5299dc9da0c1b24707d8cd214` |

## Dari kamera pemain

Di Desa Pelampung, perubahan paling mudah dilihat pada warna dan serat papan, lilitan tali di tiang, alat tangkap, permukaan air dan perlengkapan Aruna. Lihat juga posisi sayap Pelipi. Jumlah segitiga frame desa naik dari 13.633.480 ke 14.037.900 dan duel dari 13.458.396 ke 13.862.816.

Kedua sesi Chromium luring memakai 1280 × 720, seed 92161, jam permainan 08.15 pada 12 Juli 2026 UTC dan cuaca cerah. Urutan input dan posisi kamera awal saat bermain sama. Layar judul memakai komposisi baru. Kamera studio membingkai model sesuai ukurannya. [Log acuan](sebelum/compare.log) · [Log revisi](compare.log) · [Urutan input](../compare.py)

| Adegan | Sebelum | Sesudah |
|---|---|---|
| Dermaga | ![Dermaga lama](sebelum/village.png) | ![Dermaga baru](village.png) |
| Duel melawan Pelipi | ![Duel lama](sebelum/duel.png) | ![Duel baru](duel.png) |
| Pembuka | ![Pembuka lama](sebelum/opening.png) | ![Pembuka baru](opening.png) |
| Judul | ![Judul lama](sebelum/home.png) | ![Judul baru](home.png) |
| Wajah Aruna | ![Aruna lama](sebelum/face.png) | ![Aruna baru](face.png) |
| Editor | ![Editor lama](sebelum/editor.png) | ![Editor baru](editor.png) |
| Riaksa | ![Riaksa lama](sebelum/riaksa.png) | ![Riaksa baru](riaksa.png) |
| Ranggas | ![Ranggas lama](sebelum/ranggas.png) | ![Ranggas baru](ranggas.png) |
| Sembilu | ![Sembilu lama](sebelum/sembilu.png) | ![Sembilu baru](sembilu.png) |

Aruna sekarang menyangga Riaksa dengan dua lengan. Posisi siku dihitung dari sasaran tangan. Topi, helai rambut, selendang berlapis, tali, gesper dan gulungan peta ikut bergerak bersama tubuh. Nara dan Suri memakai variasi perlengkapan. Basis wajah manusia lama masih digunakan. Kontak jari dengan tubuh Riaksa, pertemuan selendang dengan kerah dan tumpang tindih rambut masih perlu diperhalus.

## Tiga jurus di Desa Pelampung

Persiapan dan dampak memakai acuan posisi yang disimpan saat jurus dimulai. Batas di medan dan hitungan mengenai sasaran menggunakan fungsi jangkauan yang sama. Batas visual terhadap penghalang memakai sampel sinar sehingga masih bisa berbeda sedikit di sudut sempit.

| Jurus | Persiapan | Pelepasan |
|---|---|---|
| **Arus Balik** · kipas 6 m, masing-masing sisi 0,89 radian | ![Batas kipas](fan.png) | ![Gelombang](wave.png) |
| **Pijar Tanah** · retakan 8 m, bara selama 3 detik | ![Arah retak](pijar-arah.png) | ![Bara](pijar-lepas.png) |
| **Simpul Daun** · radius 2,5 m, hambatan gerak 2 detik bila kena | ![Daerah simpul](simpul-arah.png) | ![Simpul](simpul-lepas.png) |

Riaksa direkam di viewport desktop. Ranggas dan Sembilu memakai [emulasi sentuh](starters.log). Gambar memperlihatkan persiapan dan pelepasan. Di gambar Sembilu, Pelipi masih di luar jangkauan. Warna penanda Pijar Tanah kurang kontras pada papan yang cokelat. Pengujian terpisah memeriksa batas, elakan, dinding, durasi hambatan dan jeda setelah berganti rekan. [Sembilan pemeriksaan](area.log) · [Simulasi dampak](checkplay.log)

## Bukti per aset

- **Blender 4.3.2** mengukur [enam sumber aktif](blender-check.json) setelah modifier. Riaksa memiliki 106 tulang berbobot di Blender dan di permainan, sebelumnya 104 di Blender. GLB baru melengkapi permukaan utama ketiga rekan dengan bagian ber-UV dan berbobot. Mesh tubuh utama masih memakai format terkompresi proyek. Perlengkapan tambahan menjelaskan selisih jumlah segitiga manusia antara Blender dan galeri.
- **WebGL 2** menggambar [126 entri](finalrigs.log) dengan rasterisasi aktif. Sebanyak 123 karakter utuh memiliki 1.119.912–1.606.064 segitiga per model. Mercusuar, pusat kota dan gua utama masing-masing memiliki 1.231.168, 1.277.616 dan 1.298.304 segitiga. Hitungan model aktif sama pada [pemeriksaan ulang](recheck.log). Uji memeriksa hitungan panggilan gambar dan galat WebGL. Ini belum mengukur manfaat visual setiap segitiga.
- **Rig dan skinning** mencakup 106–327 tulang per karakter, termasuk 102–327 yang berbobot langsung. [Audit internal](audit.log) memeriksa 79.105.715 verteks, menemukan nol galat bobot dan menguji 24.063 tulang berbobot secara individual. Satu tulang dapat mewarisi gerak induk. Hasil ini belum menentukan kewajaran kontak kaki dan gerak jaringan lunak. [Data bobot](rig-weights.json) · [Contoh rig](rig.png) · [Kisi](kisi.png) · [Gerak](rigmove.log)
- **Cakupan ID** tersedia di [model.tsv](model.tsv), [spesies.tsv](spesies.tsv) dan [wilayah.tsv](wilayah.tsv). [Galeri per wilayah](galeri/README.md) berisi satu gambar dari WebGL untuk tiap ID. Uraian bentuk dalam galeri mengikuti target di katalog. Kolom duel mencatat adegan yang direkam. Simulasi perjumpaan memakai kondisi yang diatur oleh pengujian.

## Progres dan permainan luring

| Pemeriksaan | Hasil dan batas |
|---|---|
| Distribusi | Setiap sesi [perbandingan](compare.log), [galeri](sheets.log) dan [profil](profile.log) memuat satu salinan HTML dari direktori tersendiri. Hanya ada permintaan ke berkas lokal dan tidak terjadi galat JS atau WebGL yang tercatat. |
| Putusnya WebGL | Di tengah penjelajahan, ekstensi uji memutus konteks. Menu jeda terbuka otomatis dan permainan [kembali ke dermaga](restore.png) sesudah pemulihan. [Log](restore.log) |
| Cerita | Antarmuka distribusi menuntaskan tutorial ketiga rekan. Jalur Riaksa melewati tiga bab sampai epilog dan dimuat ulang. Rasterisasi dimatikan untuk [uji cerita](story.log). |
| Simpanan | [Satu simpanan Sembilu v3 dari HTML lama](progress.log) berhasil diimpor dan diekspor saat akses penyimpanan lokal ditolak. JSON rusak ditolak lebih dulu. Uji membandingkan versi, avatar, wilayah kunjungan, tim, penanda progres, jurnal, koleksi dan ID. |
| Simulasi | [Tiga seed](checkplay.log) 92161, 139 dan 4477 masing-masing lolos 1.034 pemeriksaan, termasuk rute, kemunculan dan tangkapan 120 spesies serta daftar jurus. Uji terpisah memanggil 480 dampak jurus dan memeriksa nilai HP tetap sah. Angka 30 dan 60 pada uji waktu jurus adalah laju simulasi. |

## Biaya render

Pengukuran memakai Linux cloud dengan kuota empat inti CPU bersama dan Chromium 143.0.7499.0 tanpa layar. ANGLE menggunakan Vulkan 1.3.0 SwiftShader. Tidak ada GPU fisik atau data daya baterai. Viewport sentuh emulasi 844 × 390, ukuran render 701 × 324, preset otomatis tingkat 1, skala 0,83, seed 92161. Waktu dari navigasi hingga siap pada sesi profil sebesar 20,03 detik.

| Adegan dan jam | Segitiga | Panggilan gambar | Geometri | Tekstur | Satu frame sinkron |
|---|---:|---:|---:|---:|---:|
| [Desa, cerah 08.15](release-desa.png) | 15.527.342 | 329 | 238 | 17 | 39.415 ms |
| [Punggung Damar, petir 10.00](release-hutan.png) | 9.051.970 | 307 | 336 | 17 | 21.519 ms |
| [Duel, mendung 10.00](release-duel.png) | 14.177.234 | 255 | 299 | 21 | 11.685 ms |

[Profil lengkap](profile.log) memakai satu pembacaan piksel yang menunggu selesainya setiap frame di atas. Ada uji lain berjalan bersamaan. Sesi ini berbeda dari pembanding desktop, termasuk jumlah tokoh yang tampak. Sesudah enam perjalanan pulang pergi antara Rimba Kaca dan Punggung Damar dengan pembersihan memori, ukuran penyimpanan penyangga yang dilaporkan Chromium pada tiap putaran tetap 659.853.153 byte. Angka tersebut hanya mencakup bagian memori yang dilaporkan sebagai `backingStorageSize`. Beban geometri tetap tinggi. Belum ada data 300 frame normal, median, p95 atau FPS pada perangkat sasaran.

## Pekerjaan yang masih terbuka

1. Pisahkan siluet dan pola gerak yang masih serupa pada 117 spesies parametrik. Mulai dengan [Kerupi](galeri/034.jpg), [Rumbana](galeri/035.jpg) dan [Selami](galeri/036.jpg). Uraian katalog menghendaki cumi, duyung dan belut dengan struktur tubuh berbeda. Periksa bentuk dari enam sudut, jejak, panggilan, perkembangan dan duel tiap ID.
2. Perbaiki kontak jari, selendang dan rambut pada pose ekstrem. Ukur selip telapak di lereng dan saat berputar. Tingkatkan material kulit, mata, rambut dan tangan orang pertama. Gaya visual masih memakai bentuk yang disederhanakan.
3. Rekam masuk dan keluar tiap gua, pilihan kebakaran alternatif, seluruh cuaca dan kunjungan ulang sesudah pemulihan. Bukti kamera permainan saat ini berfokus pada Desa Pelampung dan Punggung Damar. Sejumlah habitat dan kondisi tangkap masih berbagi mekanik.
4. Jalankan [pengukuran frame](../frames.js) pada laptop Windows 1080p dan Android fisik, termasuk jeda akibat pemanasan dan pemulihan saat berpindah aplikasi. Target 60 dan 30 FPS belum terbukti. Pertahankan geometri karakter saat menyelidiki biaya gambar, bayangan dan memori.
