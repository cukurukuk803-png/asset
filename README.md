# JEJAK MUSON

Game RPG aksi 3D pemain tunggal di kepulauan tropis. Versi ini adalah titik awal untuk perombakan visual. Simpan salinan build yang bisa dimainkan sebelum mengerjakan versi berikutnya.

**[Unduh JejakMuson.html](https://github.com/cukurukuk803-png/asset/raw/refs/heads/jejak-muson/output/JejakMuson.html)** · **[Prompt lengkap untuk AI berikutnya](PROMPT_UPGRADE_3D.md)** · **[Panduan pengembangan](work/README.md)**

## Mainkan lokal

Unduh berkas HTML saja, buka di Chrome atau Edge dengan WebGL 2, lalu tekan Mulai. Di Android gunakan mode lanskap dan browser yang bisa membuka HTML dari penyimpanan. GitHub hanya menampilkan informasi berkas sebesar ini. Gunakan tombol unduh. Perangkat fisik Windows dan Android belum diuji. Render jutaan segitiga membutuhkan perangkat yang kuat.

WASD bergerak, seret untuk mengarahkan kamera, Shift berlari, Ctrl mengendap, E berinteraksi, V mengubah sudut pandang, M membuka peta. Dalam duel, gerakkan rekan secara langsung. Gunakan 1–4 untuk jurus, Spasi untuk menghindar dan Q untuk beralih rekan.

## Lanjutkan pengerjaan

Buka [prompt](PROMPT_UPGRADE_3D.md) dan [hasil audit](work/test/hd/model.tsv). Kode dan sumber aset yang dipakai ada di `work`. Jalankan `npm ci` lalu `npm run build` dari folder itu. Hasil tunggal ada di `output/JejakMuson.html`. Buka Galeri 3D dan coba Rig, Gerak serta Kisi. Angka di galeri mengukur geometri dan tulang. Kualitas visual perlu ditinjau langsung dari adegan permainan.

![Versi awal di dermaga](work/test/hd/release-desa.png)

[Catatan sumber dan lisensi](work/ref/keputusan.md) · [Bukti uji](work/test/hd)
