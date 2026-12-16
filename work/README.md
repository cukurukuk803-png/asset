# Jejak Muson

Berkas tunggal ada di ../output/JejakMuson.html. Buka di peramban WebGL 2 dan tekan Mulai. Galeri 3D tersedia dari layar judul atau jeda. Tekan Rig untuk melihat rangka dan Gerak untuk menjalankan contoh pose. Tombol Kisi memperlihatkan garis segitiga. Gerak sengaja dimatikan saat galeri dibuka agar model yang sedang diam tidak perlu dirender berulang kali.

## Membangun

Gunakan npm ci lalu node build.cjs di direktori ini. Three.js 0.180.0, fflate, font lokal, WebP, audio MP3, definisi karakter, geometri dan sumber permainan dibundel menjadi HTML dengan skrip IIFE. Sumber yang dibutuhkan untuk menyusun ulang berkas sudah tersedia. Tidak ada unduhan pada saat bermain. Simpanan file lokal mengikuti kebijakan browser. Cadangan JSON ada di menu jeda.

Modul atlas.js berisi koneksi pos, state.js mengurus katalog dan simpanan, audio.js mengurus musik dan efek. world.js dan relief.js menangani medan, landmark, cuaca dan angin. actors.js mengurus kendali, penempatan aktor dan kamera. dense.js, anatomy.js, zoology.js dan studio.js menangani geometri, skinning, animasi dan galeri. duel.js, quest.js, menus.js, input.js dan loop.js mengurus pertarungan, perburuan, misi, antarmuka dan simulasi. Teks suara ada di src/lines.json. Klip dibuat dengan voice/make.py, eSpeak NG bahasa Indonesia dan ffmpeg. Mulut mengikuti amplitudo.

## Pembuatan ulang sumber Blender

Jalankan dari direktori ini dengan Blender 4.3.2 dan ImageMagick. Basis yang telah diunduh ada di art/anatomy. Berkas .blend dan paket mesh terdapat di art/hd.

1. blender -b -t 2 --python-exit-code 1 --python art/anatomy/build.py
2. blender -b -t 2 --python-exit-code 1 --python art/hd/bake_models.py
3. blender -b -t 2 --python-exit-code 1 --python art/hd/validate_blends.py
4. node build.cjs

Langkah ketiga mengukur geometri setelah modifier pada pose acuan, menyembunyikan dua gaya rambut alternatif dalam dokumen kerja, lalu memberi pratinjau gerak selama dua detik di Blender. Di mesin permainan, gerak dihitung dari fase langkah dan keadaan karakter. Skrip art/hd/sites.py menghasilkan sumber lingkungan utama. Model selain tiga rekan utama dibentuk langsung oleh src/zoology.js. Berkas lama model.py dan keluaran GLB terdahulu disimpan sebagai riwayat dan sumber palet.

## Arti angka

Angka di galeri dihitung dari indeks segitiga permukaan yang aktif, termasuk pakaian dan perlengkapan yang terlihat. Gaya rambut lain tidak menambah hitungan. Segitiga dalam frame merupakan jumlah yang dirender Three.js pada lintasan utama. Jumlah ini termasuk bidang latar dan bagian yang tertutup oleh benda lain. Tampilan per model tidak menjumlahkan garis rangka, kisi, atau lintasan bayangan.

Untuk setiap karakter, jumlah tulang berasal dari hierarki THREE.Bone. Jumlah berbobot mengacu pada indeks berbeda yang memiliki bobot positif pada mesh yang dipakai. Kontrol induk dapat menggerakkan anaknya tanpa punya bobot langsung. Pemeriksaan dua pose membandingkan posisi verteks berbobot di ruang lokal. Gerak diwarisi dari induk sehingga angka ini tidak menyatakan jumlah kanal animasi independen.

## Pengujian

- Audit engine terdapat di audit, godot.log dan test/probe.log. Unity Editor tidak ditemukan. Ekspor Godot Compatibility single-thread gagal mengambil WASM dan PCK dari file lokal. Uji kecil Three.js berhasil.
- test/hd/blender-check.json mencatat pengukuran sumber. test/hd/rig-dist.json mencatat nama, segitiga, tulang dan tulang berbobot dari galeri distribusi. Tiga baris lingkungan hanya memiliki nama dan segitiga.
- Jalankan bash run test/recheck.py untuk menghitung semua entri dalam peramban tanpa jaringan serta memeriksa sejumlah gambar dengan pembacaan WebGL. Gunakan bash run test/rigmove.py untuk melihat rangka dan gerak, atau bash run test/rigs.py mob full untuk memeriksa gambar setiap model. Folder tes mandiri hanya berisi salinan HTML.
- Jalankan SUITE=1 node build.cjs kemudian bash run test/audit_motion.py dan bash run test/checkplay.py. Paket uji ini hanya tersimpan di test/suite.html. Pengujian memanggil fungsi internal, mengatur kondisi perjumpaan, dan memeriksa bobot, pengaruh pada verteks, misi serta interaksi jurus. Rasterisasi dinonaktifkan dalam pengujian logika.
- bash run test/storyhd.py menggunakan antarmuka dari HTML distribusi untuk memainkan rute Riaksa sampai epilog dan dua tutorial lainnya. Tes ini juga menonaktifkan rasterisasi. Tidak boleh memakai angka FPS cetakan dari tes ini.
- bash run test/profile3.py mengukur waktu satu frame tersinkron per adegan. bash run test/hd_gl.py perf mob melakukan lima sampel per adegan dengan pembacaan piksel. Chromium headless menggunakan SwiftShader. Viewport sentuh adalah emulasi. Perangkat fisik belum diukur.
- Hasil untuk revisi ini disimpan di test/hd. Log release-* di direktori test dan hasil GLB lama merupakan riwayat versi sebelum penggantian model. Daftar rujukan dan keputusan desain ada di ref.

## Batas produksi

Kampanye ringkas, interaksi habitat dan sebagian syarat spesies memakai mekanik bersama. Transportasi antartitik jauh berlangsung instan. Medan di antara pos dibuat dari seed. Evolusi meningkatkan atribut dan memberi hiasan. Sebagian pola gerak dan bentuk anatomi dibagi antarspesies. Belum semua lipatan, aksesori dan pose ekstrem diperiksa. Kontak telapak pada lereng dan penghalang kain bersifat pendekatan. Tangan orang pertama menggunakan model terpisah. Tubuh manusia memakai kulit dan tekstil bertekstur. Material, lingkungan, efek serta animasi tetap memiliki unsur stilisasi. Tidak ada integrasi DLSS. Kualitas otomatis mengatur resolusi dan lingkungan sambil mempertahankan geometri karakter penuh, yang sangat berat pada perangkat terbatas.
