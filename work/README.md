# Pengembangan Jejak Muson

[Distribusi luring](../output/JejakMuson.html) · [Cara main](../README.md) · [Bukti dan batas pengujian](test/muson/README.md) · [Keputusan seni dan lisensi](ref/keputusan.md)

## Membangun HTML

Jalankan dari direktori `work`. Sumber yang telah diekspor tersedia di repo. Pembuatan HTML hanya membutuhkan Node dan npm. Uji aset menggunakan Python 3.

```bash
npm ci
npm run build
npm run test:assets
sha256sum ../output/JejakMuson.html
```

Node 24, Three.js 0.180.0, fflate dan esbuild menghasilkan satu skrip IIFE. `build.cjs` menyematkan font, WebP, MP3, katalog, geometri terkompresi, modul pemuat dan lisensi ke dalam HTML. Aset Blender tetap di repo. Pemain hanya memerlukan WebGL 2. Pengaturan penyimpanan untuk URL lokal bergantung pada browser.

## Peta kode

| Berkas di src | Tanggung jawab |
|---|---|
| atlas.js, species, state.js | ID, koneksi wilayah, katalog, progres dan simpanan v3 |
| relief.js, world.js, climate.js, habitats.js | Ketinggian, bangunan, permukaan tanah dan air, angin, kebakaran, properti lokal |
| dense.js, surfaces.js | Rekonstruksi geometri dan pemasangan bagian GLB ke tulang berdasarkan nama |
| anatomy.js, wardrobe.js, zoology.js | Tubuh, pakaian, perlengkapan dan morfologi satwa |
| actors.js, studio.js | Pergerakan, kamera, judul dan galeri |
| telegraph.js, duel.js | Batas serangan di atas medan, waktu persiapan, dampak dan pergantian rekan |
| quest.js, audio.js, lines.json | Perjumpaan, misi, bunyi dan dialog. Klip dibuat dengan voice/make.py, eSpeak NG Indonesia dan ffmpeg |
| ui.html, theme.css, menus.js, input.js, loop.js | Antarmuka, kendali, simulasi dan pemulihan konteks WebGL |

## Sumber 3D

Tiga manusia memakai basis di `art/anatomy`. Ransel, gulungan, topi dan selendang dipasang oleh kode. Berkas di `art/hd` berisi mesh utama dan metadata. Untuk tiga rekan awal, GLB berisi tambahan seperti selaput, sirip, pelat dan sayap dengan UV, normal, tangen dan bobot. Ketika dimuat, `surfaces.js` memetakan ulang urutan sendi, menguantisasi bobot dan menyatukan bagian itu dengan rig utama. Data GLB tertanam dibuang sesudah dibaca. Sebanyak 117 satwa lain dibangun dari parameter spesies. `art/hd/sites.py` menangani tiga kompleks utama.

Perintah berikut membuka enam berkas sumber dengan Blender 4.3.2, menghitung segitiga sesudah modifier, memeriksa bobot dan menulis hasil di `test/muson/blender-check.json`. Dua gaya rambut yang tidak aktif dikeluarkan dari hitungan. Gunakan `-- --write-preview` hanya untuk menyimpan ulang adegan beserta contoh gerak dua detik.

```bash
blender -b -t 2 --python-exit-code 1 --python art/hd/validate_blends.py
```

Untuk **membuat ulang aset**, perintah berikut menimpa hasil ekspor terkait. Jalankan hanya baris untuk sumber yang berubah. Pembuatan tekstur membutuhkan ImageMagick. Setelah itu ulangi validasi Blender dan pembuatan HTML.

```bash
blender -b -t 2 --python-exit-code 1 --python art/anatomy/build.py
blender -b -t 2 --python-exit-code 1 --python art/hd/bake_models.py
```

## Mereproduksi pengujian

Pengujian ini memakai Python 3.12, Playwright 1.62 dan Chromium 143 dengan SwiftShader. Skrip `run` menggunakan `MUSON_CHROME` bila tersedia, lalu Chromium cloud di `/workspace/scratch/browser/chromium`, atau Chromium Playwright. Pada mesin pengembangan baru gunakan `python -m pip install playwright` dan `python -m playwright install chromium`. Mode uji hanya untuk berkas lokal tepercaya.

`npm test` menjalankan build, pemeriksaan aset, simulasi, cerita dan pembanding kamera. Untuk mereproduksi bukti selengkapnya jalankan perintah di bawah setelah build. Perintah ini memperbarui hasil di `test/muson`. Gunakan salinan kerja terpisah jika perlu mempertahankan bukti. Jangan mengarahkan keluaran ke `test/hd`, yang menyimpan revisi awal.

```bash
set -e
logs=test/muson
mkdir -p "$logs"
blender -b -t 2 --python-exit-code 1 --python art/hd/validate_blends.py > "$logs/validate.log" 2>&1
SOLO=test/gallery bash run test/rigs.py mob full > "$logs/finalrigs.log" 2>&1
SOLO=test/standalone bash run test/recheck.py > "$logs/recheck.log" 2>&1
SOLO=test/rigmove bash run test/rigmove.py > "$logs/rigmove.log" 2>&1
SOLO=test/compare_only bash run test/compare.py > "$logs/compare.log" 2>&1
SOLO=test/duels_only bash run test/starters.py > "$logs/starters.log" 2>&1
SOLO=test/restore_only PAGI=1 bash run test/restore.py > "$logs/restore.log" 2>&1
SOLO=test/release_only PAGI=1 bash run test/profile3.py > "$logs/profile.log" 2>&1
SOLO=test/story_only bash run test/storyhd.py > "$logs/story.log" 2>&1
old=$(mktemp -d)
git show fb66e5a:output/JejakMuson.html > "$old/JejakMuson.html"
SOLO=test/backup bash run test/progress.py "$old/JejakMuson.html" > "$logs/progress.log" 2>&1
SUITE=1 node build.cjs
bash run test/check_area.py > "$logs/area.log" 2>&1
bash run test/audit_motion.py > "$logs/audit.log" 2>&1
bash run test/checkplay.py > "$logs/checkplay.log" 2>&1
python test/metrics.py
python test/ledger.py
SOLO=test/atlas_only PAGI=1 bash run test/sheets.py > "$logs/sheets.log" 2>&1
```

Setiap sesi browser memakai profil baru tanpa jaringan. `SOLO` menentukan direktori untuk salinan distribusi. `SUITE=1` membuat `test/suite.html` terpisah dengan akses internal untuk simulasi. `test/storyhd.py` menguji antarmuka distribusi dengan panggilan gambar dimatikan. Abaikan angka FPS yang tercetak di log cerita. `test/profile3.py` menunggu pembacaan piksel untuk satu sampel per keadaan. Untuk target perangkat, ukur secara terpisah pada perangkat fisik dengan render normal setelah pemanasan.

Di galeri, hitungan per model mengecualikan garis rig, kisi, rambut nonaktif dan bayangan. Hitungan satu frame memasukkan latar serta geometri tertutup yang dikirim ke GPU. Jumlah tulang mencakup seluruh hierarki. Kolom berbobot menghitung sendi berbeda yang memiliki bobot positif. Menggerakkan sampel verteks membuktikan pengaruh, sedangkan kewajaran gerak harus ditinjau pada pose sebenarnya.

## Pengukuran di perangkat fisik

Gunakan [frames.js](test/frames.js) sebagai cuplikan di konsol pengembang pada browser yang membuka HTML rilis. Jalankan saat menjelajah atau berduel. Pertahankan tab aktif di wilayah yang sama. Skrip melewatkan 60 frame pemanasan dan mencatat 300 selang `requestAnimationFrame` tanpa memanggil `readPixels`. Objek JSON keluaran memuat median, p95, FPS efektif, viewport, GPU jika tersedia, cuaca, perubahan resolusi dan beban gambar. Perubahan adegan atau pembukaan menu membatalkan pengukuran. Catat juga hash, model perangkat, driver, status daya dan suhu. Simpan hasil terpisah untuk dermaga pagi, kebakaran saat petir dan duel. Perhitungan statistik telah diuji dengan interval sintetis. Pengukuran pada GPU fisik masih diperlukan.
