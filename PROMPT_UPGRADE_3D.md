# JEJAK MUSON — Instruksi produksi untuk AI penerus

Salin dokumen ini ke agen pemrograman yang dapat membaca GitHub, menggunakan Blender, menulis berkas dan menjalankan Chromium. Jika kamu adalah agen tersebut, jalankan tugas di bawah sampai menghasilkan build yang bisa dimainkan. Mulai dari [repo cukurukuk803-png/asset, cabang jejak-muson](https://github.com/cukurukuk803-png/asset/tree/jejak-muson). Baca dokumen hingga lampiran. Simpan daftar tugas dan hasil pengukuran per aset di workspace agar sesi baru bisa melanjutkan.

## 01 · Tujuan utama dari pemilik

Saya menilai model dan dunia yang sekarang masih terlihat terlalu sederhana, kaku dan kartun. Saya meminta perombakan seni 3D besar-besaran dengan tampilan naturalistis, anatomi meyakinkan dan detail yang langsung terlihat di dalam permainan. Saya ingin melihat perbedaannya pada kamera gim biasa, dari jarak dua sampai delapan meter, ketika karakter berlari, mengangkat tangan, menghadapi angin, bersentuhan dengan makhluk, dan mengeluarkan jurus.

Bertindak sebagai direktur seni, pematung digital, perancang makhluk dan lingkungan, rigger, animator, pemrogram grafis dan gameplay, serta penguji performa. Gunakan bahasa Indonesia untuk dialog, antarmuka, dokumentasi dan laporan. Kerjakan aset dan kodenya. Tunjukkan bukti dari WebGL yang sungguh membangun dan merender model. Gambar konsep boleh dipakai untuk pencarian bentuk. Jangan mengganti adegan 3D dengan gambar datar, video, atau latar yang menutupi model lama.

**Keputusan yang harus dipertahankan**

- Satu game pemain tunggal berjudul JEJAK MUSON, dunia kepulauan terbuka sekitar 12 × 12 km, tiga bab yang bisa ditamatkan, pascatamat, 30 wilayah dan 120 spesies asli yang dapat dikoleksi. Pertahankan simpanan lama dan ID stabil.
- Setiap karakter utuh mempertahankan skala jutaan segitiga. Minimum 1.000.000 segitiga permukaan bermakna per karakter sumber dan per model utuh yang tampil dalam game, termasuk perangkat sentuh. Pertahankan jutaan segitiga untuk tiga bangunan atau kompleks besar. Jangan menggelembungkan angka dengan permukaan berimpit, salinan tak terlihat, pengulangan lintasan bayangan, kostum tak aktif atau subdivisi yang tidak memberi bentuk nyata.
- Setiap karakter memakai 100–400 tulang. Sedikitnya 100 tulang mempunyai bobot langsung yang terbukti memengaruhi geometri. Hitung tulang kontrol, pengubah bentuk dan tulang pembantu secara transparan. Tulang tambahan harus memiliki fungsi anatomi, ekspresi, distribusi puntiran, gerak jaringan lunak, rambut, pakaian, insang, ekor atau anggota tubuh.
- Satu file distribusi bernama `JejakMuson.html`. Bisa dibuka dari penyimpanan lokal dengan WebGL 2 pada laptop Windows dan HP Android, tanpa server, cache awal, CDN, token, unduhan pertama, instalasi, atau pengaturan keamanan khusus. Simpan kode modular dan aset kerja secara terpisah di repo. Jangan memuat .blend saat runtime.
- Dalam duel, kamera dan input gerak pindah ke tubuh makhluk aktif. Penjelajah tetap terlihat di dunia jika berada di bidang kamera. Pemain sendiri bergerak, membidik, menghindar dan menggunakan jurus. Saat duel usai, pulihkan mode kamera dan kendali semula.
- Hindari menurunkan detail model karakter secara diam-diam demi mencapai angka FPS. Bila target perangkat bertentangan dengan kepadatan model, ukur hambatannya, lakukan optimasi yang mempertahankan model, dan jelaskan kompromi yang masih perlu diputuskan pemilik.
- Pertahankan identitas orisinal. Jangan memakai karakter, model, simbol, musik, suara, atau adegan siap pakai dari waralaba lain. Catat sumber, izin distribusi, modifikasi, dan kredit setiap aset tambahan.

## 02 · Buka proyek dan dokumentasikan kondisi awal

Jika workspace belum berisi repo, jalankan perintah berikut.

```bash
git clone --branch jejak-muson --single-branch https://github.com/cukurukuk803-png/asset.git
cd asset
git switch -c visual-overhaul
cd work
npm ci
npm run build
sha256sum ../output/JejakMuson.html
```

Jika repo sudah terbuka, periksa status dan cabang, lindungi perubahan pengguna dan gunakan cabang kerja yang tersedia. Baca `work/README.md`, `work/ref/keputusan.md`, `work/build.cjs` dan seluruh modul di `work/src`. Periksa versi Blender, Python, Node, GPU dan batas memori. Versi sebelumnya memakai Blender 4.3.2, Three.js 0.180.0, fflate dan esbuild dengan keluaran IIFE. Unity Editor tidak tersedia saat audit sebelumnya. Ekspor Godot Compatibility single-thread gagal mengambil WASM dan PCK melalui file lokal. Pertahankan pipeline Three.js yang sudah dapat bekerja luring.

Buka HTML di profil bersih dengan jaringan dimatikan. Gunakan browser sungguhan dan baca galat JS serta shader. Pastikan perubahan diuji pada file yang dibangun. Buat salinan bukti awal di luar folder distribusi. Jalankan Galeri 3D, Rig, Gerak, Kisi, mode utuh dan wajah. Coba ketiga rekan awal, editor, pembuka dan duel. Kunci jam, seed, cuaca, sudut kamera, jarak dan resolusi pada perbandingan sebelum dan sesudah.

### Berkas yang wajib dilihat

| Materi | Lokasi | Diagnosis awal yang perlu dibuktikan |
|---|---|---|
| Judul | [Gambar](work/test/hd/r3start.png) | Riaksa terlihat ditopang secara kurang alami. Periksa titik kontak telapak, tatapan, perspektif dan asal cahaya. |
| Wajah Aruna | [Gambar](work/test/hd/closefinal.png) | Rambut tampak seperti helm. Mata, garis tepi bulu mata, alis, selendang dan transisi leher perlu pemeriksaan jarak dekat. |
| Rekan utama | [Riaksa](work/test/hd/finalmodel1.png), [Ranggas](work/test/hd/finalmodel5.png), [Sembilu](work/test/hd/finalmodel9.png) | Bentuk sambungan, pola tekstur dan volume mata masih terbaca sebagai rakitan geometri sederhana. |
| Satwa lain | [Pelipi](work/test/hd/finalmodel13.png), [Musonara](work/test/hd/finalmodel120.png) | Periksa kesamaan struktur antarspesies, proporsi kepala dan bagaimana berat tubuh ditopang. |
| Desa | [Gambar](work/test/hd/release-desa.png) | Tiang, pagar, tas, jendela, tanah dan air terlalu polos. Bayangan kontak, tekstur dan skala bangunan belum konsisten. |
| Kebakaran | [Gambar](work/test/hd/release-hutan.png) | Api berupa kerucut, asap tampak seperti bongkahan. Tanah, tebing, bekas hangus dan peneduh butuh detail. |
| Duel | [Gambar](work/test/hd/release-duel.png) | Indikator Arus Balik berupa balok padahal daerah pengaruhnya kipas. Perbaiki batas area, waktu dan interaksi air. |
| Audit | [Tabel](work/test/hd/model.tsv), [bobot](work/test/hd/rig-weights.json), [Blender](work/test/hd/blender-check.json) | Gunakan untuk mendeteksi kemunduran dan pengaruh tulang. Angka geometri saja tidak membuktikan kualitas seni. |

### Kondisi terukur versi serah terima

HTML semula berukuran 60.895.253 byte. SHA-256 awal tercantum di `work/test/release.sha256`. Ada 123 model karakter utuh dalam galeri. Tiga model lingkungan dicatat terpisah. Rentang 1.119.912–1.506.704 segitiga per karakter aktif, 106–316 tulang total dan 102–316 tulang berbobot. Sebanyak 78.706.421 verteks berbobot telah diperiksa di build uji. Pengujian rotasi individual dilakukan pada 23.836 tulang berbobot. Periksa ulang setiap kali mesh atau rangka berubah.

| Model | Segitiga Blender | Segitiga galeri | Tulang total | Tulang berbobot di game |
|---|---:|---:|---:|---:|
| Aruna | 1.437.664 | 1.469.120 | 163 | 102 |
| Nara | 1.402.880 | 1.424.624 | 163 | 102 |
| Ibu Suri | 1.484.960 | 1.506.704 | 163 | 102 |
| Riaksa | 1.246.216 | 1.246.216 | 106 | 106 |
| Ranggas | 1.253.072 | 1.253.072 | 141 | 141 |
| Sembilu | 1.249.248 | 1.249.248 | 106 | 106 |

Aksesori aktif menambah geometri tokoh manusia. Riaksa memiliki 104 tulang berbobot pada sumber lama dan 106 setelah pencampuran bobot saat pemuatan di game. Selaraskan kedua jalur tersebut pada rig baru. Sebanyak 117 spesies lain dibentuk secara parametrik oleh JavaScript. Jangan mengklaim semuanya telah dipahat unik di Blender.

## 03 · Peta teknis perubahan

| File dari folder work | Apa yang harus diperiksa atau diganti |
|---|---|
| `art/hd/*.blend` | Enam model sumber aktif dan armature. Buka model yang benar. Berkas Blender versi lama di proyek terdahulu tidak menentukan tampilan build ini. |
| `art/anatomy/build.py` | Fitting basis MakeHuman CC0, pakaian, UV, transfer bobot, modifier, triangulasi, kuantisasi dan ekspor. Cek jalur gambar setelah clone. Hubungkan ulang tekstur dari `art/anatomy/parts` bila diperlukan. |
| `art/hd/fauna.py`, `bake_models.py` | Pembentukan tiga spesies utama, permukaan polar, penggelapan lokal, rig, data .mesh.gz. Ganti teknik pembentukan yang membatasi anatomi. Lindungi pahatan manual agar generator lama tidak menimpanya. |
| `art/hd/validate_blends.py` | Evaluasi geometri dan pose uji. Skrip lama menyimpan ulang .blend dan mengatur animasi. Jalankan pada salinan atau pisahkan mode baca dari mode menulis sebelum menyunting aset baru. |
| `art/place.py`, `art/hd/sites.py` | Pusat kota, mercusuar dan gua. Perbarui ekspor bila topologi baru tidak lagi berbentuk kisi lama. |
| `src/anatomy.js` | Pembacaan mesh manusia, shader pakaian dan kulit, pembuatan skeleton, aksesori, penyesuaian avatar dan pose manusia. |
| `src/dense.js`, `src/zoology.js` | Dekode, cache, bentuk satwa, bobot, animasi, hitungan geometri, tangan FPP dan pemeriksa rig. |
| `src/actors.js`, `src/studio.js` | Komposisi kamera, perilaku aktor, perpindahan kendali, galeri, latar judul dan cahaya studio. |
| `src/world.js`, `src/relief.js` | Medan, petak, rumah, air, awan, pencahayaan, kebakaran, cuaca dan perlindungan. |
| `src/duel.js`, `src/quest.js` | Jangkauan, bentuk serangan, waktu benturan, status, tangkapan, cerita serta kondisi pemulihan. |
| `src/state.js`, `src/atlas.js`, `src/species` | Struktur save versi 3, ID, koneksi wilayah dan data spesies yang harus tetap kompatibel. |
| `src/ui.html`, `src/menus.js`, `src/input.js`, `src/loop.js`, `src/audio.js` | HUD, tombol layar, siklus hidup, kualitas, sinkronisasi audio dan simulasi 60 langkah per detik. |
| `build.cjs` | Daftar modul, lisensi, pemuatan data lokal dan satu keluaran mandiri. Sertakan setiap modul atau tekstur baru di sini. |

Penting sekali untuk memperbaiki jalur ekspor. Menyimpan ulang file .blend saja tidak mengubah HTML. Build sekarang mengambil pasangan JSON dan mesh.gz dari `art/hd`, peta WebP dari `art/anatomy/tex` dan MP3 dari `voice`. Beberapa rumus permukaan saat ini merekonstruksi indeks dari jumlah cincin. Buat jalur ekspor mesh bebas yang mempertahankan indeks, UV seam, material per submesh, tangent, inverse bind matrix, bone parent, skin weights, shape key dan animasi. Gunakan format biner lokal versi baru atau GLB mandiri yang diproses dari ArrayBuffer. Jaga kompatibilitas dengan model lama selama migrasi. Buktikan perubahan kecil pada siluet di Blender benar-benar muncul di galeri dan gameplay sesudah build.

## 04 · Arah seni dan standar penilaian

Buat dunia terasa seperti ekspedisi kepulauan Asia Tenggara yang dipengaruhi musim hujan, pasang, garam, abu gunung api dan arus migrasi. Gunakan foto rujukan alam, dokumentasi anatomi satwa dan teknik kerajinan pesisir yang sah. Catat rujukan setiap kelompok. Nuansa dramatis boleh muncul melalui cuaca dan perilaku satwa. Jaga proporsi, gravitasi, tekstur dan respons cahaya seperti benda nyata.

1. Mulai dari siluet hitam ukuran 96 piksel. Kepala, punggung, alat gerak, ekor dan pusat massa harus terbaca tanpa warna dan nama.
2. Uji model dengan material abu-abu, cahaya besar dari samping dan sorot tipis dari belakang. Perbaiki bentuk besar terlebih dahulu, lalu massa otot, tulang, lipatan, bidang transisi dan detail mikro. Hilangkan siluet bola bertumpuk, tabung bersambung, kerucut hiasan, mata boneka, sendi berlubang dan bagian tubuh melayang.
3. Uji di sudut depan, tiga perempat, samping, punggung, atas dan bawah. Putar penuh dalam cahaya bergerak. Amati daerah leher, bahu, telapak, pangkal sayap, panggul, ujung ekor dan hubungan wajah dengan mata.
4. Gunakan tekstur sesuai skala fisik. Pori kulit berada pada skala yang berbeda dari tenunan, sisik, alur kayu dan retakan batu. Hindari pola sinus berulang yang terlihat seperti kain menempel pada semua objek.
5. Bandingkan kondisi kering, basah, berdebu dan hangus. Basah memengaruhi warna dasar, refleksi, kekasaran dan bentuk tetes. Ujung pakaian menyerap air lebih lama. Beri perlindungan yang tepat di bawah atap dan gua.
6. Semua perbaikan harus tampak dari kamera bermain. Jika hanya gambar studio yang berubah sedangkan punggung pemain, lantai, cuaca dan serangan tetap polos, lanjutkan pengerjaan.

## 05 · Tokoh manusia dan personalisasi

**Aruna.** Rancang penjelajah dewasa yang terbiasa berjalan dan menaiki perahu. Bangun tulang pipi, alis, kelopak, kelengkungan kornea, garis air mata, bibir, cuping telinga, rahang, tendon leher, tulang selangka dan tangan dengan lipatan sesuai pose. Jaga pertemuan kelopak dengan bola mata saat berkedip atau melirik. Hilangkan garis hitam tebal dan tatapan kosong. Beri variasi warna kulit yang halus, minyak di hidung dan dahi, serta pantulan kecil pada mata. Pertahankan ekspresi yang ramah dan waspada.

Gunakan rambut berlapis dengan garis tumbuh yang tidak sempurna, belahan, helai pelipis, siluet kepang dan rambut halus yang menangkap cahaya. Perbaiki sorting dan tepi transparan. Pasang akar rambut di kulit kepala, beri rantai sekunder pada kepang dan benturan terhadap bahu, ransel, topi dan kerah. Saat angin berbalik, ujung rambut mengikuti dengan kelembaman.

Rancang jaket lapangan hijau gelap yang memudar di siku, kemeja berlapis, selendang anyaman berwarna bata, celana cepat kering, sepatu beralur dengan jahitan dan lumpur, serta ransel kanvas dengan flap, gesper kuningan, ikat dada dan kantong samping. Ganti tas berbentuk telur dan selendang cincin dengan panel kain nyata. Tarikan tali menekan bahu dan memengaruhi lipatan. Pastikan garis pakaian menyatu saat karakter berjongkok.

**Nara.** Berikan bentuk wajah, postur, gaya rambut dan kebiasaan gerak khas rival. Gunakan kain biru nila kusam, tali pengikat yang dirawat dan peralatan survei dengan bekas penggunaan. Pada awal cerita gerak Nara cepat dan terburu-buru. Saat duel akhir gerak lebih hemat dan tatapannya mengikuti rekan yang akan ditukar.

**Ibu Suri.** Buat penjaga mercusuar berpengalaman dengan wajah matang, rambut beruban, lipatan wajah yang mengikuti ekspresi dan gestur mengarahkan pandangan ke laut. Beri mantel tahan hujan, pakaian dalam bertekstur, pengait lentera dan catatan pasang. Pastikan ketiganya dikenali dari punggung dan siluet dalam kabut.

Gunakan satu sumber avatar untuk editor, eksplorasi, dialog, mimpi, epilog dan setelah muat ulang. Uji kombinasi minimum, tengah dan maksimum untuk tinggi, bentuk kepala, rahang, pipi, hidung, iris, mata, alis, bibir, rambut, topi, baju, sepatu dan tas. Buktikan tiap kontrol menghasilkan perubahan berbeda. Ganti tangan FPP sederhana dengan lengan dan jari bertekstur yang sesuai warna kulit, pakaian dan genggaman item milik avatar.

## 06 · Tiga rekan utama harus dipahat ulang

**Riaksa, ID 001.** Gunakan logika anatomi amfibi yang bisa berjalan dan berenang. Badan menyempit ke ekor pipih lateral. Bentuk gelang bahu dan panggul yang sanggup menahan beban saat naik ke dermaga. Buat lipatan sambungan lengan, jari melebar berselaput dan bantalan basah. Kelopak menutup ke arah permukaan mata. Sirip kipas tumbuh dari pangkal yang menyatu di belakang kepala, dihubungkan membran tipis dengan rusuk, cabang kapiler dan variasi translusensi. Kulit berpigmen biru kehijauan, perut pucat, bercak kecil yang mengikuti alur gerak dan lapisan lembap dengan pantulan terarah. Bedakan langkah bergantian, renang gelombang badan, berhenti menyelam, dua riak, sirip meredup, merapat ke telapak dan melepaskan Arus Balik.

**Ranggas, ID 005.** Buat penggali bertumpu rendah dengan otot leher, bahu kuat, siku, pergelangan kokoh, kuku untuk mengais, moncong sensitif, kelopak dan telinga yang merespons bunyi. Susun pelat punggung keratin berpori seperti sisik saling menindih, berubah ukuran sepanjang tulang belakang. Gunakan pinggir aus, debu, mikroretak dan warna arang. Pijaran panas muncul dari celah pelat saat memanas, lalu mengecil saat didinginkan. Cek bahwa pelat tidak bertabrakan ketika membungkuk, berguling dan menggali. Pijar Tanah berawal dari tumpuan keempat kaki, bahu turun, tekanan ke tanah dan dorongan balik.

**Sembilu, ID 009.** Bangun serangga daun dengan kepala, dada tiga ruas, perut bersegmen, enam kaki dengan arah engsel tepat, ruas tarsus dan cakar pencengkeram. Kaki depan dapat melipat, kaki tengah menyangga, kaki belakang memberi dorongan. Bentuk mata majemuk dengan struktur halus dan pantulan luas, dua antena melentur dari pangkal. Sayap memiliki tulang daun, urat penguat, ketebalan tipis, tepi tak rata dan kerusakan lokal. Gunakan warna daun tua dan pucuk muda. Saat diam, tiga kaki selalu menopang tubuh. Animasi jalan memakai dua kelompok tiga kaki berselang. Saat mencium pemain, antena menegang lebih dulu lalu kepala berputar. Simpul Daun tumbuh dari permukaan yang bisa ditumbuhi.

### Skala produksi untuk 117 spesies berikutnya

Buat lembar desain tiap ID sebelum ekspor. Isinya mencakup garis aksi, struktur penopang, referensi anatomi, fungsi organ unik, dua ciri yang tetap terbaca dari jarak jauh, bentuk tapak atau riak, gerak diam, gerak cepat, tanda siaga, keadaan boleh ditangkap, serta asal jurus pada tubuh. Gunakan kembali komponen yang benar-benar homolog. Pisahkan rig untuk burung, ikan, pari, krustasea, amfibi, moluska, artropoda, reptil memanjang, mamalia berkuku, predator dan kelelawar. Periksa jumlah jari, letak engsel, garis tulang belakang dan orientasi sirip.

- Kertip harus mencengkeram dengan capit sisir yang punya sendi dan gerigi. Badan gepeng melintang, kaki jalan menyamping, mata bertangkai dan tekstur karapas dengan bekas garam.
- Bintala harus mempunyai badan hidrodinamis, tutup insang, sirip dada untuk melayang, ekor pendorong serta gerakan lateral yang menyambung ke punggung.
- Pelipi harus berpijak stabil dengan jari terbuka pada papan dermaga. Tunjukkan urutan mengangkat satu kaki, keseimbangan leher, gerak paruh melihat ikan dan sayap terlipat bertingkat.
- Musonara harus dapat dikenali dari mahkota bercabang, tulang dada, arah sisik angin, susunan sayap atau sirip sesuai fungsi, serta cara menurunkan pusat massanya sebelum menyerang.

Lanjutkan semua ID pada lampiran. Setiap empat spesies yang berasal dari satu habitat harus berbeda dalam struktur tulang, cara bergerak dan cara mendekat. Tinjau dalam skala abu-abu dan dari sisi belakang saat pemain mengendalikannya.

## 07 · Rig, bobot dan animasi

Pertahankan tulang yang menjalankan sistem permainan atau buat tabel pemetaan dari nama lama. Dokumentasikan hierarki, sumbu lokal, skala dan bind pose. Samakan satuan Blender dengan meter dunia. Konversi koordinat dilakukan sekali. Di atlas, x positif ke timur dan z positif ke utara. Perhatikan pembalikan z saat membuat posisi Three.js.

- Manusia memerlukan panggul, tulang belakang bertingkat, klavikula, skapula, kepala, rahang, mata, kelopak, alis, bibir, pipi, lengan, puntiran lengan bawah, telapak, ruas jari, paha, lutut, betis, pergelangan kaki, jari kaki, rambut, kain dan perlengkapan. Pertahankan rentang 100–400 tulang per karakter dan tetapkan fungsi nyata setiap tulang.
- Distribusikan bobot dengan gradien yang mengikuti aliran otot. Periksa bagian dalam siku, tekukan lutut 120 derajat, tangan menyilang di dada, bahu terangkat, kepala menoleh, jongkok penuh, pendaratan dan genggaman. Tambahkan koreksi bentuk pada pose yang merusak volume. Bila memakai empat pengaruh per verteks, pangkas pengaruh terkecil secara deterministis lalu normalisasi ulang. Untuk bobot delapan bit, jumlah tepat 255 per titik.
- Tulis uji yang memutar setiap tulang berbobot secara terisolasi lalu mengukur perubahan posisi verteks terkait setelah skinning. Kembalikan pose awal setiap kali. Laporkan tulang yang tidak memengaruhi permukaan, verteks tanpa bobot, indeks di luar batas, matriks tak valid dan bobot yang tidak ternormalisasi. Pisahkan pengaruh langsung dari warisan gerak induk.
- Buat kumpulan klip dan transisi untuk diam, bernapas, berkedip, tatapan, bicara, berjalan, joging, sprint, mundur, melangkah samping, berputar, merunduk, mengendap, melompat, jatuh pendek dan tinggi, mendarat, tersandung, bangkit, berenang, mendaki, mengelak, membidik, melempar, menahan angin, duduk, tidur, terluka, pingsan dan pulih. Rekan juga perlu gerak pindah, persiapan jurus, benturan, reaksi, kelelahan, ganti anggota dan interaksi ikatan.
- Sinkronkan jarak langkah dengan jarak di dunia. Tandai interval telapak terkunci. Gunakan IK dua tulang, penyesuaian panggul dan orientasi kaki mengikuti normal permukaan. Sasaran awal slip telapak kurang dari 2 cm selama interval diam di permukaan datar. Uji di tangga dan lereng 10, 20 serta 30 derajat. Ukur dan laporkan deviasi.
- Pastikan tangan Aruna menahan berat Riaksa di judul dan adegan ikatan pertama. Tentukan titik dukung dada dan perut, bengkokkan jari bertahap, sesuaikan pandangan dan beri reaksi kecil ketika Riaksa berpindah berat. Hindari jari menembus insang.
- Rambut dan kain menggunakan gerak sekunder berbatas sudut dengan peredaman serta proksi tabrakan bahu, kepala dan tas. Perbarui menggunakan waktu simulasi tetap. Hentikan akumulasi energi ketika tab disembunyikan atau perangkat berputar.

## 08 · Material, kamera dan pencahayaan

Bangun pustaka material PBR dengan peta warna dasar, normal ruang tangen, kekasaran, oklusi dan metalness yang tepat. Gunakan ruang sRGB untuk warna dan ruang linear untuk data. Tangani UV seam, tangent, arah kanal hijau, mipmap dan padding sesuai resolusi. Panggang normal serta oklusi dari model sumber. Periksa artefak di ketiak, sudut kuku, celah pelat, akar rambut dan batas kelopak. Hindari mengalikan bayangan bake dengan pencahayaan dinamis hingga area gelap kehilangan detail.

Gunakan nilai awal berikut sebagai titik uji dalam pencahayaan netral. Ukur kembali setelah tone mapping.

| Bahan | Kekasaran awal | Ciri yang harus terbaca |
|---|---|---|
| Kulit | 0,40–0,65 | Pori halus, variasi lokal, pantulan lembut, tepi telinga hangat |
| Kornea | 0,04–0,15 | Pantulan langit bergerak mengikuti kamera dan kelopak |
| Kanvas | 0,65–0,91 | Arah serat, tegangan jahitan, noda garam dan bagian basah |
| Keratin | 0,34–0,63 | Goresan searah pertumbuhan, ujung aus, relief tumpang tindih |
| Kuningan | 0,22–0,56 | Dasar logam, oksidasi dan tepi yang tersentuh tangan |
| Batu basah | 0,15–0,43 | Cekungan gelap, kilap mengikuti ketebalan lapisan air |

Gunakan langit sebagai sumber pantulan beresolusi sesuai kemampuan perangkat. Periksa pantulan kornea dan air pada pagi berawan, tengah hari, senja serta malam. Bayangan kontak harus mengikat kaki ke papan, perut satwa ke tanah, perahu ke permukaan dan tali ke bahu. Sesuaikan bias untuk mencegah benda terlihat mengambang. Beri transisi eksposur saat memasuki gua. Jaga rentang warna kulit dan detail awan. Batasi bloom dan kilatan ketika duel berlangsung.

Gunakan kamera bahu dengan pengujian volume untuk dinding, atap, tebing dan batang pohon. Haluskan jarak saat penghalang hilang. Saat berpindah ke FPP, jaga momentum dan arah bidik. Saat mengendalikan makhluk, letakkan kamera dengan mempertimbangkan tinggi mata, panjang ekor dan lebar sayap. Uji peralihan dari Riaksa ke Sembilu, pari raksasa dan hewan mungil. Sediakan mode galeri yang netral agar material buruk tidak tersembunyi oleh lampu berwarna.

## 09 · Dunia yang harus dibangun ulang

Gunakan atlas pada lampiran. Beri setiap lokasi titik orientasi yang terbaca dari jauh, dua jalur masuk yang berbeda, objek dekat yang mengungkap riwayat tempat, tanda satwa dan perubahan setelah misi. Pertahankan perjalanan pulang pergi, transportasi, panel peta, penyimpanan perubahan dan koordinat. Gunakan petak deterministis, siapkan tetangga sebelum melintasi batas, dan keluarkan buffer yang tidak dibutuhkan. Uji batas di jalan, sungai dan lorong gua.

**Desa Pelampung.** Ubah papan seragam menjadi kayu yang dipotong, beralur sejajar serat, ujung retak, sambungan paku, bekas gesekan tali dan garis lembap. Beri tiang bekas pasang, teritip di bawah garis air dan beban pengikat. Tambahkan bubu, tambalan jaring, pemberat, gulungan tali, ikan jemur, keranjang, lampu minyak, perahu yang benar-benar tertambat, serta kios yang berubah menurut waktu. Jaga jalur awal dan ruang duel tetap terbuka. Beri rumah struktur penahan yang logis, jendela berongga, penutup, kasau dan kedalaman interior. Hindari warna jendela menyala merata di siang hari.

**Muara dan pesisir.** Buat garis pasang surut, endapan lumpur, akar nipah, keruh sedimen air tawar, pantulan pendek saat hujan, buih tepi, jejak perahu, riak yang berasal dari kaki dan pembiasan ringan. Gunakan kedalaman dasar untuk perubahan warna. Jangan membiarkan laut memotong gunung, menembus gua kering atau tampak di atas dermaga.

**Hutan.** Bentuk tajuk berlapis, batang dengan pangkal melebar, cabang mengecil menuju ujung, pakis, serasah, jamur, akar permukaan, tunas dan lorong yang dibentuk lalu lintas satwa. Populasi vegetasi harus dipengaruhi cahaya, air dan kemiringan. Geometri daun dekat perlu urat utama, bentuk melengkung, ketebalan dan tepi rusak. Terapkan instancing pada struktur jauh dan pertahankan jalur yang jelas di layar ponsel.

**Tiga kebakaran.** Punggung Damar memiliki pinus hangus di lereng, bekas petir, bara menanjak dan sisi aman di belakang batu. Gambut Merah memiliki kerak tanah rapuh, retakan yang berpijar dari dalam, rembesan, jejak lumpur basah dan dua pintu kanal yang benar-benar mengubah permukaan. Pulau Serpih memiliki abu, basalt panas berpori, lontaran berkala, dinding pelindung dan jalur ke gua surut. Setelah diselamatkan, masing-masing lokasi menampilkan perubahan fisik yang bertahan setelah simpan dan muat.

**Gua dan bawah tanah.** Beri rongga kapur bentuk erosi, stalaktit yang tersambung, noda air mineral, genangan, pantulan cahaya, jalur udara dan ruang bunyi berbeda. Gua pasang harus mempunyai jalan keluar kering. Kota Terpendam perlu rel, platform, kabel dan panel generator. Akar Purba mempunyai jalinan akar besar dan spora yang terlihat terutama dalam berkas cahaya.

**Salju, vulkanik dan stasiun.** Salju menumpuk pada sisi terlindung dan melunak di sekitar jejak. Gletser memperlihatkan retakan dalam dan tepi tembus cahaya. Lava dingin memiliki aliran membeku dan endapan mineral. Mata Muson harus terbaca dari pendekatan terakhir. Tiga balkon menunjukkan arah hutan yang terdampak serta perubahan cuaca sesudah penutup cerita.

## 10 · Cuaca, api, air dan efek duel

Mulai dengan jam lokal 1 banding 1. Jaga pilihan percepatan, tidur hingga jam tertentu dan offset dalam save. Uji cerah, mendung, kabut, gerimis, hujan lebat, petir, hujan es, salju, badai salju, gelombang panas, angin kuat dan badai laut. Ketinggian, kelembapan, suhu dan musim harus memengaruhi visual serta interaksi. Verifikasi bahwa hujan berhenti di bawah atap dan di terowongan.

Gunakan satu medan angin untuk rambut, kain, rumput, daun, ombak, hujan, asap, bara dan penyebaran aroma. Pada 2 m/s gerakkan ujung daun. Pada 7 m/s arah kain dan asap terbaca. Pada 13 m/s karakter mulai menahan angin dalam 0,4 detik, merendahkan kepala, melebarkan tumpuan, melindungi mata dan memperpendek langkah melawan angin 20 persen. Lepas pose setelah kecepatan di bawah 10 m/s selama satu detik. Pada 22 m/s pandangan berkurang dan jalur perlindungan masih terbaca. Uji pembalikan 180 derajat di dua posisi relatif terhadap satwa.

Ganti `fire()` dan gerak lama di `atmosphere()` yang memakai kerucut dan bongkahan. Pakai sumber panas menempel di bahan bakar, lapisan inti terang, lidah api volumetrik atau lembar silang bertekstur dengan deformasi aliran, asap lembut yang melebar dan kehilangan opasitas saat naik, serta percikan berkecepatan bervariasi. Gunakan kedalaman untuk memperhalus persinggungan. Batasi cahaya dinamis pada sumber terdekat. Hindari partikel keluar dari tanah, melewati atap atau mengikuti kamera secara kaku. Bekas terbakar tetap ada setelah hujan dan perbaikan.

Perbaiki indikator dan hasil jurus melalui definisi bentuk bersama yang dipakai renderer dan pemeriksaan benturan. Uji titik di pusat, di tepi, di luar, di belakang penghalang, pada lereng dan ketika lawan mengelak. Beri kode bentuk selain warna.

| Jurus | Persiapan dan bentuk | Efek dan uji |
|---|---|---|
| Arus Balik | 0,35 detik, kipas 6 m, samakan dengan batas sudut fungsi inShape | Gelombang naik dari tubuh, bibir buih, dorongan, pemadaman bara dan uap. Cooldown 6 detik. Hapus balok indikator yang sekarang. |
| Pijar Tanah | 0,8 detik, retakan 8 m mengikuti tanah | Tanda awal terpisah dari retakan aktif. Bara bertahan 3 detik. Cooldown 9 detik. |
| Simpul Daun | 0,5 detik, lingkaran radius 2,5 m | Urat akar mengencang dari luar, hambat gerak 2 detik. Cooldown 8 detik. Lawan dapat keluar sebelum penutupan. |

Uji Ranggas pada detik 0 dan Riaksa pada detik 1. Bara muncul pada 0,8. Bara dalam kipas padam pada 1,35 dan sisanya hilang pada 3,8. Jurus tersedia lagi pada detik 9 dan 7. Jalankan pada 30 dan 60 FPS dengan toleransi satu langkah simulasi. Pertahankan semua pola tambahan, termasuk penghalang, lompatan, pemulihan, tarikan dan penandaan. Hindari efek yang menyembunyikan arah ancaman.

## 11 · Pertahankan gameplay dan identitas cerita

- Pembuka berlangsung di dermaga. Kain berbalik arah, ikan kecil melompat menjauhi muara, bunyi lonceng berhenti, kawanan berenang ke hulu, lalu Ibu Suri berbicara. Buat perubahan itu terbaca melalui urutan pandangan, gerak dan jeda audio. Hormati waktu lokal walau tengah malam.
- Dalam sepuluh menit pertama pemain dapat membuat avatar, memilih salah satu rekan, mengamati jejak, mengendap, melempar anyaman, melawan Nara dan beristirahat. Cuaca atau tangkapan gagal mempunyai jalur pemulihan. Pertahankan tiga mimpi, jurnal petunjuk dan lewati adegan yang menerapkan hasil tepat sekali.
- Bab Muara yang Sunyi, Tiga Hutan Membara dan Mata Muson harus tetap terhubung. Jaga pilihan penyelamatan, pintu kanal, bukti gua, petunjuk mimpi, duel rival dan perubahan habitat setelah epilog. Pertahankan eksplorasi bebas serta pelatih tambahan.
- Jika menangkap, verifikasi kondisi spesies, jarak, lintasan, objek penghalang, status, pemilik dan kapasitas sebelum mengambil wadah. Pertahankan rumus peluang `clamp(b + 0.25 × (1 − HP/maxHP) + 0.12 × tenang + 0.10 × tepat + 0.08 × wadahCocok − 0.15 × siaga, 0.05, 0.95)` dengan b berurutan 0,45, 0,30, 0,18 dan 0,10 per habitat. Tenang dan siaga saling eksklusif. Contoh kedua pada HP 40 persen, tenang, tepat dan wadah biasa menghasilkan 67 persen. Lakukan satu undian saat benturan. Jaga individu yang sama, satu ID per wadah, tim maksimal enam dan penyimpanan cadangan tanpa duplikasi.
- Uji pelarian, pergantian rekan tanpa reset cooldown, penjelajah kehabisan HP, rekan pingsan, penyelamatan, penyembuhan, latihan, ikatan, penundaan evolusi, toko, katalog dan tantangan pascatamat.
- Pertahankan kendali WASD, mouse atau seret, Shift, Ctrl, Spasi, V, E, 1–4, Q, klik kanan dan kiri, M serta Esc. Android harus mendukung gerak, kamera dan aksi bersamaan. Gunakan target sentuh minimal 48 piksel CSS, area aman, penghentian input saat kehilangan fokus dan pemulihan setelah rotasi layar.
- Pertahankan subtitle dan audio lokal berbahasa Indonesia. Gunakan amplitudo untuk rahang jika waktu fonem belum tersedia. Tutup mulut tepat saat jeda. Sesuaikan bunyi pijakan kayu, lumpur, salju dan batu, gema gua serta penurunan volume musik selama dialog. Semua aset baru harus boleh didistribusikan.

## 12 · Optimasi dan bukti

Build lama sangat berat. Pada pengujian satu frame dengan Chromium Linux, SwiftShader dan pembacaan piksel secara sinkron, tercatat 15.122.922 segitiga di desa, 7.392.574 di hutan saat petir serta 13.769.206 saat duel. Lingkungan uji memakai CPU bersama. Waktu tersebut tidak memprediksi FPS laptop atau HP. Jangan mengambil angka FPS dari uji yang menonaktifkan penggambaran.

1. Catat perangkat, GPU, browser, driver, ukuran viewport, resolusi internal, preset, kondisi listrik, seed, jam, cuaca, waktu muat awal, penggunaan memori jika tersedia dan hash HTML.
2. Targetkan laptop 1080p 60 FPS dan Android 30 FPS. Setelah pemanasan, ukur setidaknya 300 frame per adegan jika perangkat memungkinkan. Ukur median serta p95 waktu frame, FPS efektif, draw call, segitiga lintasan warna, biaya bayangan, jumlah tekstur, geometri dan memori. Pisahkan pengukuran render normal dari pembacaan piksel yang menunggu GPU. Laporkan jumlah sampel kecil secara jujur.
3. Prioritaskan frustum culling yang aman, penghapusan objek sepenuhnya tertutup, batching, instancing, berbagi buffer, cache berskala terbatas, pengurangan penggambaran berulang, pembatasan partikel dan pengaturan resolusi dinamis. Hentikan render galeri ketika diam. Periksa draw call per material dan biaya skinning, terutama tulang yang mengubah sedikit verteks.
4. Hindari menyimpan seluruh base64, data terkompresi, hasil decode dan buffer sementara besar lebih lama dari yang diperlukan. Uji perjalanan pulang pergi enam kali, pembukaan 126 model galeri, memori sesudah pengumpulan sampah, jeda, kehilangan konteks WebGL dan kembali ke permainan.
5. Uji file tunggal di direktori kosong dengan jaringan mati dan profil baru. Pastikan permintaan hanya untuk file HTML itu sendiri. Nyalakan suara setelah menekan Mulai. Uji localStorage yang ditolak, simpan manual, simpan otomatis, data cadangan, ekspor dan impor JSON rusak. Jika format berubah, migrasikan save versi 3 tanpa kehilangan tim, koleksi, avatar, jam, catatan, perubahan habitat atau lokasi aman.

### Urutan eksekusi dan tolok ukur persetujuan

**Tahap A.** Simpan baseline, perbaiki pipeline dan buat satu adegan Aruna, Riaksa, dermaga, air dan cahaya pagi. Perlihatkan frame baru dari sudut lama, jarak dekat dan saat bergerak. Lanjutkan revisi sampai siluet, wajah, kulit, rambut, bobot tubuh dan papan dermaga memperlihatkan kemajuan yang dapat dijelaskan tanpa menyebut jumlah poligon.

**Tahap B.** Rombak Nara, Suri, Ranggas dan Sembilu. Uji interaksi tangan, pakaian, angin, semua postur utama, animasi ganti tim dan tiga jurus dalam duel sungguhan. Pertahankan jalur tutorial.

**Tahap C.** Kerjakan 117 spesies lainnya dalam kelompok menurut habitat. Buat lembar pembanding empat spesies per wilayah. Periksa siluet, pose ekstrem, rig, gerak, panggilan, jejak, kondisi tangkap, serangan, perkembangan dan status katalog. Catat tiap ID sebagai belum dikerjakan, dibuat, diuji di galeri, diuji di dunia dan diuji dalam duel.

**Tahap D.** Perbarui semua wilayah, cuaca dan efek. Jalankan misi dari awal hingga epilog dengan satu starter dan tutorial lengkap dua lainnya. Periksa pilihan alternatif kebakaran, pintu masuk dan keluar di setiap gua, serta kunjungan ulang setelah pemulihan. Jangan berhenti ketika satu adegan bagus.

**Tahap E.** Bangun HTML final dan ulangi pengujian pada salinan distribusi yang persis sama. Gunakan skrip di bawah dari folder work. Siapkan Python, Playwright dan Chromium yang kompatibel sebelum menjalankannya.

```bash
npm run build
sha256sum ../output/JejakMuson.html
SOLO=test/standalone bash run test/recheck.py
bash run test/rigmove.py
bash run test/rigs.py mob full
bash run test/storyhd.py
SOLO=test/release_only bash run test/profile3.py
SUITE=1 node build.cjs
bash run test/audit_motion.py
bash run test/checkplay.py
```

Periksa terlebih dahulu skrip yang menyimpan ulang aset atau memperbarui bukti. Simpan hasil baru di direktori versi tersendiri. Pertahankan bukti lama untuk perbandingan. Perbarui pengujian bila skema mesh berubah. Jangan melonggarkan ambang karena tes gagal. `storyhd.py` memeriksa jalur cerita dengan rasterisasi dinonaktifkan. `profile3.py` hanya memberi satu sampel per keadaan. Tambahkan pengujian waktu frame pada perangkat fisik. Gunakan seed 92161, 139 dan 4477.

**Paket serah terima.** Sertakan tautan HTML, commit sumber, cara main, ukuran dan hash. Lampirkan bukti sebelum dan sesudah dari kamera yang sama di repo, klip gerak asli jika tersedia, hasil uji per model, data performa dan daftar masalah tersisa. Pisahkan klaim yang dibuktikan di Blender, di WebGL, dalam simulasi logika, di emulasi sentuh dan di perangkat fisik. Bila sesi terputus, tinggalkan build terakhir yang berfungsi, status per ID, perintah untuk mereproduksi dan langkah berikutnya yang konkret.

## Lampiran · Daftar kerja per wilayah dan spesies

Daftar ini mengikuti ID dari build awal. Pertahankan nama dan identitas mekanik sambil merombak bentuk. Gunakan uraian setiap satwa sebagai dasar anatomi, jejak lingkungan, animasi siaga dan perilaku jurus. Rincian ini adalah target desain. Verifikasi implementasinya satu per satu.

### 01 · Muara Dua Arus

Muara · posisi x, z, tinggi dalam meter (-1250, -3290, 2) · terhubung ke 4, 3, 12, 15.

**Buka pintu air.** Dua aliran bertemu. Di gosong yang kering, dengarkan dua dentang rendah.

- [ ] **001 Riaksa** · Air · amfibi bersirip kipas. Saat surut, tunggu dua riak selesai dan sirip redup. **Arus Balik** (kipas) · padamkan bara dan dorong.
- [ ] **002 Kertip** · Batu/Air · kepiting capit sisir. Letakkan kerang kosong dekat lubang, mundur tiga langkah hingga kedua capit terangkat. **Capit Karang** (zona) · perlambat di lumpur.
- [ ] **003 Bintala** · Angin/Air · ikan terbang ekor komet. Ikuti bayangan ke tepi dangkal lalu lempar pada lompatan kedua. **Ekor Komet** (luncuran) · tinggalkan jejak licin.
- [ ] **004 Lumpira** · Gema/Batu · kura muara bercangkang lonceng. Pulihkan pintu air, balas dua dentang rendah, tunggu kepala muncul. **Genta Lumpur** (gelombang) · batalkan persiapan panjang.

### 02 · Punggung Damar

Pinus · posisi x, z, tinggi dalam meter (-3720, 860, 610) · terhubung ke 18, 3, 11, 20.

**Evakuasi penjaga menara.** Petir menyambar menara. Lewati batu besar di sebelah barat saat asap mendaki.

- [ ] **005 Ranggas** · Api/Tanah · mamalia penggali berpelat panas. Dinginkan tanah liangnya dengan air, tunggu pelat tubuh menutup. **Pijar Tanah** (garis) · bara tiga detik.
- [ ] **006 Salira** · Api · kadal ekor arang bercabang. Ikuti garis jelaga, buat teduhan dan tunggu ekor berhenti berpijar. **Cabang Bara** (proyektil) · pecah sekali saat membentur tanah.
- [ ] **007 Pijana** · Batu/Angin · burung pematuk berparuh batu. Ketuk batang mati mengikuti tiga ketukan paruh tanpa membuatnya terbang. **Paruh Pahat** (lompatan) · retakkan pelindung.
- [ ] **008 Damaruk** · Api/Daun · rusa bertanduk damar cair. Selamatkan dua anakan, dekati dari jalur batu saat induk menunduk. **Batas Damar** (dinding) · perlambat yang melintas.

### 03 · Rimba Kaca

Hutan · posisi x, z, tinggi dalam meter (-1890, -2200, 210) · terhubung ke 1, 19, 2, 29.

**Rentangkan titian tajuk.** Daun bening di jalur tinggi memperlihatkan siluet serangga saat diterangi.

- [ ] **009 Sembilu** · Daun/Serangga · serangga daun bertungkai panjang. Dekati dari hilir angin, berhenti saat antena terangkat dan lempar saat melipat. **Simpul Daun** (zona) · hambat langkah dua detik.
- [ ] **010 Bunira** · Air/Daun · siput bercangkang embun. Teteskan air pada pakis kering dan tunggu cangkang terbuka. **Embun Teduh** (pemulihan) · hapus terbakar.
- [ ] **011 Tikora** · Angin · tupai berekor payung. Letakkan dua biji pada akar berbeda, tangkap saat melayang ke biji kedua. **Payung Angin** (pertahanan) · belokkan proyektil ringan.
- [ ] **012 Prismaja** · Cahaya/Bayang · kucing tutul berambut tembus cahaya. Matikan lentera, sejajarkan tiga bercak pantulan pada daun lalu dekati tanpa sprint. **Pola Pendar** (penandaan) · tampakkan target di kabut.

### 04 · Desa Pelampung

Desa · posisi x, z, tinggi dalam meter (-1140, -3450, 5) · terhubung ke 1, 8, 15, 9.

**Bunyikan bel jaga.** Anyaman yang gelap di tiang menandai pasang terakhir. Balai dan pasar buka setiap hari.

- [ ] **013 Pelipi** · Angin · burung dermaga berkaki panjang. Berhenti bergerak di sisi jaring sampai satu kaki dilipat. **Langkah Pematang** (luncuran) · menghindar ke samping.
- [ ] **014 Anyara** · Netral · cicak bersisik anyaman. Buka tirai bambu perlahan, dekati saat pola kulit menyerupai tikar. **Samar Tikar** (pertahanan) · kurangi serangan jarak jauh.
- [ ] **015 Kepung** · Air/Batu · landak laut bermantel gabus. Dorong pelampung hanyut kembali ke tiang dan tunggu duri menutup. **Baju Gabus** (gelombang) · pantulkan dorongan.
- [ ] **016 Gantari** · Gema/Angin · kelelawar bersayap kain layar. Susun bendera dermaga menurut arah angin, lalu bunyikan bel jaga satu kali. **Layar Malam** (tarikan) · tarik ringan ke pusat.

### 05 · Gambut Merah

Rawa · posisi x, z, tinggi dalam meter (1780, -1990, 12) · terhubung ke 16, 7, 12, 14.

**Buka dua pintu kanal.** Kanal kering menyembunyikan bara. Ikuti batu berlumut yang basah.

- [ ] **017 Gambila** · Tanah/Air · berang rawa berhidung pipa. Buka pintu kanal pertama dan ikuti gelembung hingga hidung muncul. **Parit Cepat** (garis) · cegah nyala kecil.
- [ ] **018 Jelarut** · Serangga/Api · ulat bercangkang jelaga. Singkirkan abu dari daun makanannya, tunggu ia keluar dari gulungan. **Pita Jelaga** (proyektil) · kurangi akurasi AI.
- [ ] **019 Asmarut** · Bayang · musang bertopeng asap. Ikuti jejak kaki basah dari sisi teduh dan tawarkan buah rawa. **Jejak Asap** (luncuran) · putus pelacakan sesaat.
- [ ] **020 Baraung** · Api/Racun · kodok besar berpunggung tungku. Buka kedua pintu air, hindari dua semburan, tunggu kantong leher mendingin. **Hela Tungku** (kipas) · uap singkat di tanah basah.

### 06 · Pulau Serpih

Abu · posisi x, z, tinggi dalam meter (4300, -3730, 106) · terhubung ke 10, 24, 27.

**Antar warga pulau.** Lontaran kawah memicu kebakaran. Ada perahu dan gua saat laut surut.

- [ ] **021 Kerakal** · Batu · trenggiling lempeng basal. Tunggu ia selesai menggulung menuruni lereng dan membuka kuku. **Roda Basal** (luncuran) · pecah penghalang rapuh.
- [ ] **022 Aburih** · Serangga/Angin · ngengat sayap abu berlubang. Lindungi bunga pesisir dari abu dengan naungan perahu. **Debu Sayap** (gelombang) · buyarkan kabut di sekitar.
- [ ] **023 Tandera** · Tanah/Api · kerbau mini bertanduk batu apung. Pancing ke batu dingin dengan umbi, lewati serudukan pertama dari samping. **Tapak Pijar** (lompatan) · tinggalkan lingkar panas.
- [ ] **024 Kalderaun** · Naga/Api · reptil berjambul daun hangus. Evakuasi koloni kecil, dinginkan satu sisi sarang dan bertahan sampai sisik meredup. **Bibir Kawah** (dinding) · tahan gelombang ringan.

### 07 · Kota Talang

Kota · posisi x, z, tinggi dalam meter (1720, -570, 34) · terhubung ke 5, 14, 17, 28.

**Naikkan jembatan pasar.** Lorong servis ada di bawah pasar. Ikuti bunyi air di atap seng.

- [ ] **025 Taliri** · Petir · tokek ekor kabel spiral. Padamkan lampu kios kosong dan tunggu pola cahaya ekor menyala tiga kali. **Sambung Arus** (proyektil) · lompat ke sasaran basah kedua.
- [ ] **026 Corongga** · Logam/Air · keong berumah talang. Putar talang ke tong kosong hingga cangkangnya mengapung. **Aliran Seng** (garis) · dorong mengikuti kemiringan.
- [ ] **027 Relumi** · Jiwa/Logam · burung hantu bermata jam. Samakan lonceng pasar dengan jam menara lalu dekati dari atap. **Mata Menara** (penandaan) · perpanjang tanda lokasi.
- [ ] **028 Tremara** · Logam/Petir · kaki seribu berlapis kuningan. Nyalakan rel servis tanpa menggerakkan trem, tunggu seluruh ruas terhubung. **Badan Gerbong** (dinding) · tahan satu hantaman berat.

### 08 · Tanjung Lonceng

Tebing · posisi x, z, tinggi dalam meter (-2410, -4290, 48) · terhubung ke 4, 9, 26.

**Setel tiga pelampung.** Gema lonceng menunjukkan jalan ke gua di utara.

- [ ] **029 Keluna** · Gema/Air · kepiting pertapa bercangkang spiral. Tutup satu lubang batu agar siulan berhenti, lalu tunggu capit menyentuh pasir. **Panggil Kerang** (tarikan) · giring ke kiri.
- [ ] **030 Pelara** · Angin/Es · burung laut bermahkota garam. Dekati lewat sisi tebing yang terlindung ketika ia sedang membersihkan sayap. **Garam Dingin** (kipas) · kurangi laju putar.
- [ ] **031 Siraya** · Cahaya/Angin · pari udara berekor lentera. Ikuti berkas mercusuar dan sentuh penanda bayangannya dua kali. **Sinar Sapu** (garis) · singkap jejak tak terlihat.
- [ ] **032 Gongala** · Gema · anjing laut bertenggorokan gong. Bunyikan pelampung tengah, kiri lalu kanan ketika dua sirip terangkat. **Rongga Gong** (gelombang) · patahkan penguncian.

### 09 · Padang Lamun

Laut · posisi x, z, tinggi dalam meter (-3560, -4770, -4) · terhubung ke 8, 4, 10, 27.

**Kendurkan tali kawanan.** Bilah lamun membungkuk mengikuti arus balik.

- [ ] **033 Lalumi** · Daun/Air · naga laut berumbai lamun. Hadapkan perahu melintang arus dan tunggu satu rumpun berenang menjauh. **Sisir Lamun** (zona) · lilit target di air.
- [ ] **034 Kerupi** · Bayang/Air · cumi sirip kerucut. Biarkan tinta hilang sepenuhnya, lalu beri umpan dari luar batas tinta. **Selubung Tinta** (pertahanan) · samarkan posisi.
- [ ] **035 Rumbana** · Air/Daun · duyung berpunggung lumut. Lepaskan tali yang melilit lamun, jaga jarak sampai ia naik bernapas. **Taman Apung** (pemulihan) · pulihkan sedikit energi.
- [ ] **036 Selami** · Petir/Air · belut pita bergaris biru. Ikuti nyala garis dari ekor ke kepala, lempar saat seluruh pola gelap. **Simpul Arus** (tarikan) · alirkan listrik singkat.

### 10 · Laut Ceruk Biru

Karang · posisi x, z, tinggi dalam meter (2220, -4730, -18) · terhubung ke 9, 6, 27.

**Tambatkan perahu.** Cari gelembung di atas palung. Karang besar memecah gelombang.

- [ ] **037 Cerila** · Gema/Air · ikan karang bermulut terompet. Ikuti tiga gelembung berbentuk cincin dan balas dengan peluit pendek. **Nada Karang** (proyektil) · pantul sekali dari batu.
- [ ] **038 Karumba** · Batu/Logam · lobster kristal bercapit pipih. Masukkan mineral ke celah dan matikan lampu selam hingga capit turun. **Pintu Terumbu** (dinding) · hambat arus maju.
- [ ] **039 Langpari** · Air/Angin · pari raksasa bersayap bulan. Sejajarkan perahu dengan kawanan lalu ikuti satu putaran tanpa mendahului. **Busur Pasang** (lompatan) · sebar riak saat mendarat.
- [ ] **040 Palunara** · Naga/Air · ular laut bermahkota karang. Temukan tiga sumber gelembung, lalu hindari pusaran hingga mahkota tertutup. **Mata Palung** (tarikan) · tarik lebih kuat di air.

### 11 · Hulu Perak

Sungai · posisi x, z, tinggi dalam meter (-2930, 2260, 990) · terhubung ke 2, 13, 22, 18.

**Perbaiki jembatan gantung.** Deru tiga terjunan menyamarkan suara kaki.

- [ ] **041 Pecira** · Silat/Air · katak berkaki pegas. Lompati dua batu sesuai urutan katak, berhenti di batu ketiga. **Kaki Pegas** (lompatan) · dorong ke belakang.
- [ ] **042 Derik** · Serangga/Logam · kumbang penyelam berpunggung perak. Balik batu sungai yang ditandai busa dan tunggu kaki dayung melambat. **Dayung Perak** (luncuran) · abaikan perlambatan air.
- [ ] **043 Gulita** · Air/Batu · ikan pemanjat berbibir pengisap. Amati titik lekat di balik air terjun dan lempar saat ia berpindah sisi. **Paut Tebing** (zona) · tahan pergeseran.
- [ ] **044 Jeramuk** · Es/Silat · beruang berambut putih berpilin. Perbaiki jembatan lalu menangkan uji ketahanan tanpa terjatuh dari batu. **Siku Jeram** (kipas) · pecah efek bertahan.

### 12 · Sungai Anyam

Sungai · posisi x, z, tinggi dalam meter (-120, -1230, 65) · terhubung ke 1, 5, 19, 14.

**Angkat sumbatan sungai.** Cabang barat mengaliri muara, cabang timur membasahi gambut.

- [ ] **045 Rakitik** · Daun/Air · kadal bersirip bambu. Bawa rakit ke sisi yang searah aliran daun dan diamkan dayung. **Luncur Ruas** (luncuran) · bersihkan akar pengikat.
- [ ] **046 Belituk** · Air/Tanah · belut berjanggut serabut. Tarik ranting keluar dari pusaran sampai air menjadi jernih. **Tarik Alur** (tarikan) · balik arah lawan ringan.
- [ ] **047 Pusari** · Angin/Air · burung pemancing berekor spiral. Berikan umpan di hulu, tunggu ekor berhenti berputar sebelum menyambar. **Paruh Pusaran** (proyektil) · belok mengikuti arus.
- [ ] **048 Anyambu** · Tanah/Daun · biawak bertulang punggung rotan. Buka kedua cabang sungai pada debit seimbang dan ikuti jejak di rakit lama. **Pagar Rotan** (dinding) · tahan dorongan kedua.

### 13 · Danau Cermin

Danau · posisi x, z, tinggi dalam meter (-1080, 3020, 1340) · terhubung ke 11, 22, 23, 30.

**Sambung dermaga.** Celah menuju stasiun salju tampak pada pantulan gunung.

- [ ] **049 Benira** · Es · siput es bercangkang bening. Hangatkan batu kecil di pinggir air, tunggu dua antena menjulur. **Embun Beku** (zona) · perlambat di permukaan basah.
- [ ] **050 Silauka** · Cahaya/Air · burung danau bersayap cermin. Arahkan kamera ke pantulan, tandai lalu dekati tanpa membuat riak. **Sayap Cermin** (pertahanan) · kurangi satu efek cahaya.
- [ ] **051 Lunara** · Jiwa/Air · ikan pipih bermata kembar. Cocokkan bayangan dua puncak dengan mata pada sisinya ketika air tenang. **Pandang Ganda** (penandaan) · tandai jalur kabur.
- [ ] **052 Gunawara** · Batu/Es · kambing gunung berjubah embun. Perbaiki dermaga, letakkan garam mineral di tanah kering dan tunggu ia berlutut. **Lompatan Kabut** (lompatan) · bekukan genangan kecil.

### 14 · Telaga Lentera

Danau · posisi x, z, tinggi dalam meter (1230, 410, 110) · terhubung ke 7, 5, 12, 17.

**Putar kincir lentera.** Di antara cahaya toko, sarang menunggu di tepi waduk.

- [ ] **053 Suliri** · Cahaya · ikan kecil berekor sumbu. Beri bayangan pada satu lentera terapung dan tunggu ikan mengisinya dengan cahaya. **Sumbu Lintas** (proyektil) · sinari sasaran.
- [ ] **054 Kicira** · Air/Logam · berang bertelinga roda. Putar roda kincir ke kecepatan rendah sampai ia menjatuhkan ranting. **Putar Kincir** (gelombang) · buang status lambat.
- [ ] **055 Tedurna** · Daun/Batu · kura paviliun bercangkang kayu. Kembalikan sarang ke titik teduh dan tunggu kepala menghadap danau. **Naung Atap** (pemulihan) · kurangi efek panas.
- [ ] **056 Lantera** · Cahaya/Jiwa · rusa bertanduk untaian cahaya. Susun tiga lentera dari redup ke terang tanpa menginjak pantulan rusa. **Tirai Cahaya** (dinding) · buka penyamaran di sekitar.

### 15 · Bakau Senyap

Rawa · posisi x, z, tinggi dalam meter (160, -3490, 3) · terhubung ke 1, 4, 16.

**Tandai sarang kepiting.** Saat pasang, kepiting berhenti mengetuk akar di dekat sarang.

- [ ] **057 Cipak** · Tanah/Air · ikan lumpur bermata tangkai. Jongkok dekat akar dan tunggu kedua mata menghadap ke arah berbeda. **Sembur Lumpur** (kipas) · tutupi bekas langkah.
- [ ] **058 Bakaura** · Serangga/Racun · laba-laba jangkar bakau. Putuskan ranting hanyut dari jaring tanpa menyentuh pusatnya. **Simpul Tambat** (zona) · tahan lompatan.
- [ ] **059 Sampiri** · Netral/Angin · monyet berselaput siku. Dorong sampan di bawah akar melengkung, letakkan buah di haluan dan mundur. **Siku Layar** (luncuran) · ikuti sisi sasaran.
- [ ] **060 Akarum** · Naga/Tanah · buaya akar berlumut panjang. Tandai tiga sarang aman, lalu lewati ekor dan tunggu ia membuka mata. **Gulung Akar** (tarikan) · tarik ke tanah dangkal.

### 16 · Rawa Seribu Mata

Rawa · posisi x, z, tinggi dalam meter (2860, -2520, 16) · terhubung ke 15, 5, 7, 24.

**Tambal pipa rembesan.** Ikuti kilatan serangga hingga gelembung terakhir pecah.

- [ ] **061 Mentarik** · Serangga/Cahaya · capung lensa majemuk. Matikan obor, pantulkan sinar ke daun bulat dan tunggu sayap terlipat. **Lensa Seribu** (penandaan) · tandai target berpindah.
- [ ] **062 Buihara** · Racun/Air · katak berkantung gelembung. Hentikan kebocoran pipa rawa dan biarkan gelembung terakhir pecah. **Kubah Buih** (pertahanan) · tahan kabut racun.
- [ ] **063 Lembora** · Angin/Daun · bangau berkaki buluh. Lalui tiga bidang lumut tanpa terperosok sampai paruh kembali ke air. **Sabet Buluh** (garis) · angkat daun penghalang.
- [ ] **064 Matarum** · Jiwa/Racun · salamander bercorak mata. Cocokkan kedip tiga pola sisik dengan kelompok kunang-kunang di sarang. **Kilau Semu** (gelombang) · putus penargetan AI.

### 17 · Kota Sela

Kota · posisi x, z, tinggi dalam meter (2950, 1200, 390) · terhubung ke 7, 14, 21, 25, 28.

**Nyalakan lift kota lama.** Bayangan menara menyentuh pasar saat pintu ke kota lama terbuka.

- [ ] **065 Seling** · Logam · musang berekor pegas lift. Naikkan lift satu lantai dan tawarkan sekrup bekas saat pintu sudah aman. **Pegas Baja** (lompatan) · pecah lapisan rapuh.
- [ ] **066 Batutur** · Batu/Angin · merpati berleher kerikil. Ikuti arah jatuh debu dari tiga gargoyle hingga burung mendarat. **Kipas Kapur** (kipas) · kikis perisai.
- [ ] **067 Tresna** · Silat/Batu · kambing tebing bertanduk melingkar. Lintasi tangga luar tanpa menyalip pemimpin kawanan. **Tumpu Tangga** (pertahanan) · tahan dua sentakan.
- [ ] **068 Suralaya** · Bayang/Cahaya · kupu malam berpola jendela. Kurangi cahaya papan toko yang menyilaukan dan temukan bayangan sayap asli. **Jendela Senja** (penandaan) · pantau pergantian target.

### 18 · Desa Kincir

Desa · posisi x, z, tinggi dalam meter (-4100, 2080, 870) · terhubung ke 2, 11, 20, 22.

**Alihkan air sawah.** Ikuti bel ternak di antara petak saat kabut turun.

- [ ] **069 Kincika** · Netral/Angin · hamster pipi baling-baling. Rem kincir kecil sampai pipinya mengempis dan letakkan gandum. **Putar Pipi** (gelombang) · sebar biji pemulih energi.
- [ ] **070 Sawirani** · Daun/Angin · burung sawah bermahkota padi. Pungut tiga bulir tercecer dan tinggalkan di petak tanpa orang-orangan. **Bulir Balik** (proyektil) · kembali ke pemilik.
- [ ] **071 Kelinting** · Gema/Netral · anak kambing berekor bel. Bunyikan lonceng induk dari belakang pagar sampai anakan mendekat. **Nada Pulang** (pemulihan) · hapus gangguan suara.
- [ ] **072 Panenur** · Tanah/Silat · kerbau bajak berpunuk terasering. Pulihkan pengairan sawah paling atas dan tuntun kawanan ke petak kering. **Garis Bajak** (garis) · buka tanah gembur.

### 19 · Hutan Bambu Nada

Bambu · posisi x, z, tinggi dalam meter (-1150, -380, 340) · terhubung ke 3, 12, 26, 29.

**Buka ventilasi akar.** Serbuk menempel di jalur yang senyap dekat pondok peneliti.

- [ ] **073 Serunai** · Gema/Serangga · belalang bersayap seruling. Tirukan nada batang berlubang lalu diam selama jeda ketiga. **Nada Ruas** (proyektil) · panjang lintasan bertambah di lorong.
- [ ] **074 Rebungga** · Daun · landak punggung bambu. Singkirkan dua batang tumbang dari jalurnya tanpa memijak tunas. **Ruas Bertahan** (pertahanan) · tenang setelah benturan.
- [ ] **075 Kelanaut** · Silat/Angin · kera berpergelangan lentur. Tiru gerak mengayun pada palang rendah dan mendarat di tumpukan daun. **Ayun Silang** (lompatan) · ubah sisi pendaratan.
- [ ] **076 Bamburaya** · Naga/Daun · ular pucuk bertubuh beruas. Buka ventilasi peneliti dan ikuti desis melalui empat ruas yang benar. **Ruas Menjalar** (dinding) · tumbuhkan dinding mengikuti kontur.

### 20 · Savana Layar

Kering · posisi x, z, tinggi dalam meter (-4940, -380, 290) · terhubung ke 2, 18, 21, 26.

**Buka jalur tepi jurang.** Rumput yang rebah mengarah ke mata air.

- [ ] **077 Savanaik** · Angin · kelinci telinga layar. Bergerak hanya saat rumput rebah dan berhenti ketika kedua telinga tegak. **Layar Lari** (luncuran) · dapat dorongan searah angin.
- [ ] **078 Rumputik** · Serangga/Tanah · kumbang penggulung jerami. Dorong gulungan jerami kecil melewati batu menuju lubang makannya. **Bola Jerami** (proyektil) · serap genangan dangkal.
- [ ] **079 Kibara** · Netral/Silat · kijang berjanggut pita. Ikuti jejak kawanan hingga mata air tanpa menyalip penjaga belakang. **Lintas Rumpun** (garis) · buka jalan di semak.
- [ ] **080 Terikala** · Api/Cahaya · kucing padang bermantel panas. Bertahan menghadapi dua serbuan lalu tunggu ia minum di balik batu. **Lensa Panas** (zona) · keringkan area kecil.

### 21 · Pantai Bukit Kapur

Kapur · posisi x, z, tinggi dalam meter (4640, 450, 92) · terhubung ke 17, 20, 24, 25.

**Panggil kapal pos.** Jejak di gumuk cepat hilang. Kapal menuju sabana berangkat dari sini.

- [ ] **081 Kapuri** · Batu/Tanah · tokek bertelapak kapur. Tutup bekas langkah sendiri dengan berjalan di atas batu datar sampai ia bersiul. **Cap Putih** (penandaan) · tampakkan gerak di pasir.
- [ ] **082 Desiru** · Angin/Batu · kepiting layar berkulit tipis. Pasang cangkang kosong di sisi bawah angin ketika kakinya terbenam. **Hembus Pasir** (kipas) · dorong lebih jauh di gumuk.
- [ ] **083 Garamira** · Es/Air · flamingo berparuh kristal. Seimbangkan air asin dan tawar pada kolam kecil sampai paruh menyentuh air. **Kristal Payau** (dinding) · perlambat setelah melintas.
- [ ] **084 Pasirang** · Tanah/Naga · pari pasir bertanduk lebar. Ikuti tonjolan pasir dari sisi batu, lalu tunggu ia mengitari bukit dua kali. **Gumuk Bergerak** (tarikan) · geser lawan ke sisi lereng.

### 22 · Punggung Salju

Salju · posisi x, z, tinggi dalam meter (-3110, 4600, 2320) · terhubung ke 11, 13, 18, 23.

**Perbaiki penanda merah.** Tiang kain membawa pendaki pulang ke pos hangat.

- [ ] **085 Syalju** · Es/Angin · kelinci telinga selendang. Bentangkan kain merah, ikuti telinga yang rebah ketika angin turun. **Selendang Putih** (kipas) · tiup debu salju.
- [ ] **086 Tandukri** · Es/Batu · kijang bertanduk es biru. Bersihkan lumut di antara tanduk yang tanggal, diam saat induk kembali. **Tanduk Embun** (lompatan) · retakkan lapisan es.
- [ ] **087 Tapara** · Gema/Es · burung pipit kaki salju. Balas dua siulan pos, tunggu jejak ketiga muncul di salju. **Cuit Beku** (proyektil) · pantul di dinding es.
- [ ] **088 Lindara** · Es/Silat · beruang mantol kristal. Pulihkan penanda punggung, susun batu pelindung ketika angin kencang. **Mantol Kutub** (pertahanan) · serap dorongan.

### 23 · Gletser Biru

Es · posisi x, z, tinggi dalam meter (-130, 4800, 2790) · terhubung ke 13, 22, 30.

**Putar cermin es.** Dengarkan retakan di bawah serambi sebelum melangkah.

- [ ] **089 Kilkis** · Cahaya/Es · kumbang perut prisma. Putar serpihan es ke arah matahari, tunggu perut menyala. **Pendar Retak** (penandaan) · tandai retakan.
- [ ] **090 Bekura** · Es/Air · kura bercangkang gletser. Alirkan air hangat ke cekungan, tunggu cakar keluar dari cangkang. **Teras Biru** (dinding) · tutup laju maju.
- [ ] **091 Serpita** · Naga/Es · ular pita es. Susuri garis embun di serambi, berhenti ketika riak membeku. **Gelang Kutub** (tarikan) · tarik ke celah.
- [ ] **092 Nivara** · Jiwa/Es · pari tanduk aurora. Pantulkan tiga warna langit di es, tunggu tanduk membentuk lingkaran. **Aurora Utara** (gelombang) · sapuan dingin.

### 24 · Kaldera Timur

Lava · posisi x, z, tinggi dalam meter (4620, -1610, 1030) · terhubung ke 6, 16, 21, 25.

**Aktifkan kereta tambang.** Pita kain memisahkan jalur abu dari teras lava dingin.

- [ ] **093 Poraka** · Api/Batu · kadal kulit batu apung. Tiup debu di liang, teteskan air pada sisik yang membara. **Lidah Basal** (garis) · nyalakan celah.
- [ ] **094 Laharum** · Logam/Api · kumbang sayap tembaga. Tahan kereta tambang lalu taruh serpih tembaga di rel. **Kepak Bijih** (luncuran) · luncur di rel.
- [ ] **095 Krakata** · Batu/Silat · kambing tanduk obsidian. Temukan garam hitam di lereng, biarkan ia menjilat dua kali. **Sundul Kaca** (lompatan) · pecahkan kristal.
- [ ] **096 Kepulan** · Api/Angin · burung ekor asap ganda. Tandai dua kepulan, tunggu paruh turun di ujung awan. **Sayap Arang** (kipas) · sebar bara.

### 25 · Lembah Sembur

Lava · posisi x, z, tinggi dalam meter (4000, 2920, 850) · terhubung ke 17, 21, 24, 30.

**Salurkan air ke turbin.** Tunggu jeda antara dua semburan sebelum menyeberang.

- [ ] **097 Tiris** · Air/Racun · katak pundi belerang. Bersihkan tepian kolam kecil, tunggu gelembung kuning menghilang. **Uap Pahit** (zona) · perlambat di kolam.
- [ ] **098 Bungara** · Batu/Daun · siput cerobong mineral. Dinginkan endapan hijau, beri lumut di sisi kolam. **Selimut Mineral** (pemulihan) · pulihkan lapisan.
- [ ] **099 Uapik** · Petir/Serangga · capung roda uap. Putar katup turbin, amati dua putaran sayap sebelum melempar. **Jarum Uap** (proyektil) · lontarkan tetes panas.
- [ ] **100 Geisara** · Air/Api · naga punggung mata air. Hitung tiga semburan, turunkan tekanan katup ketika sirip menutup. **Sembur Balik** (gelombang) · dorong ke tepi.

### 26 · Gua Tiga Nada

Gua · posisi x, z, tinggi dalam meter (-3010, -1980, -12) · terhubung ke 8, 19, 20, 29.

**Balas gema lonceng.** Ikuti nada dari mimpi. Celah kering di samping katrol tetap terbuka.

- [ ] **101 Pemalu** · Gema/Bayang · kelelawar telinga terompet. Redam jejak sepatu, tunggu gema pendek berakhir. **Sonar Balik** (penandaan) · baca gerakan.
- [ ] **102 Batikus** · Batu/Netral · tikus ekor stalaktit. Tumpuk batu kapur dekat sarang, diam saat ekor bergetar. **Kapur Jatuh** (zona) · kurangi kecepatan.
- [ ] **103 Tingting** · Serangga/Gema · laba-laba benang dawai. Petik dawai pendek dua kali, tunggu jaring mengendur. **Nada Jerat** (tarikan) · tarik ke benang.
- [ ] **104 Karstala** · Naga/Gema · ular leher lonceng. Balas nada mimpi dari pintu kering, dekati saat kepalanya merunduk. **Dengung Karst** (garis) · putus persiapan.

### 27 · Gua Pasang

Gua · posisi x, z, tinggi dalam meter (2720, -4110, -9) · terhubung ke 6, 9, 10, 28.

**Tarik katrol keluar.** Rute timur terbuka saat surut. Katrol menuju celah kering.

- [ ] **105 Pijari** · Cahaya/Air · ikan berpelita kembar. Matikan lampu di kantong udara, ikuti dua titik yang berkedip. **Pelita Sifon** (proyektil) · terangi lorong.
- [ ] **106 Lumutri** · Air/Daun · kepiting kelopak ganggang. Tawarkan ganggang pada sisi kering, tunggu kedua capit turun. **Jepit Lumut** (pertahanan) · tahan ombak.
- [ ] **107 Timbula** · Air/Gema · anjing laut jambul gelembung. Tarik tali katrol, ikuti suara gelembung menuju kantong udara. **Layang Buih** (lompatan) · angkat percikan.
- [ ] **108 Sifona** · Bayang/Jiwa · cumi berjubah bintang. Selaraskan empat kilatan, tunggu tinta di sifon memudar. **Tirai Dalam** (dinding) · buat batas tinta.

### 28 · Kota Terpendam

Bawah · posisi x, z, tinggi dalam meter (2480, -50, -64) · terhubung ke 7, 17, 27, 29.

**Bangunkan generator.** Nyalakan lampu peron agar lift menemukan lantai di atasnya.

- [ ] **109 Girigi** · Logam · tikus telinga roda gigi. Putar roda peron, letakkan baut di jalan pulang. **Gigi Peron** (luncuran) · geser pelindung.
- [ ] **110 Perondu** · Petir/Gema · burung leher kabel. Bunyikan bel keberangkatan, padamkan lampu ketika sayap menutup. **Kabel Nada** (garis) · setrum alur.
- [ ] **111 Kusuma** · Cahaya/Bayang · kucing mantel lumut neon. Pindahkan papan toko, biarkan ia mendekati bayanganmu. **Bayang Pasar** (penandaan) · buka penyamaran.
- [ ] **112 Mesinur** · Logam/Tanah · kerbau tanduk turbin. Bangunkan generator lama, tunggu roda di tanduk berhenti. **Gerbang Rel** (dinding) · tahan dorongan.

### 29 · Akar Purba

Akar · posisi x, z, tinggi dalam meter (-1480, -1230, -94) · terhubung ke 3, 19, 26, 28, 30.

**Buka kisi cahaya.** Langkah yang berat membangunkan penghuni akar.

- [ ] **113 Spora** · Daun/Racun · kumbang payung jamur. Basahi jamur payung, jangan bergerak ketika spora turun. **Payung Spora** (zona) · hambat langkah.
- [ ] **114 Tunjak** · Silat/Daun · monyet lengan sulur. Gantung buah di antara akar, mundur saat lengan terjulur. **Ayun Akar** (tarikan) · tarik ke akar.
- [ ] **115 Kusirih** · Daun/Jiwa · siput selubung sirih. Buka kisi cahaya, ikuti pola lipatan daun. **Balut Sirih** (pemulihan) · pulihkan luka.
- [ ] **116 Rungkara** · Naga/Daun · rusa tanduk akar tua. Susun akar patah menjadi lengkungan, dekati sisi yang teduh. **Langkah Purba** (gelombang) · bentangkan akar.

### 30 · Mata Muson

Puncak · posisi x, z, tinggi dalam meter (2070, 3930, 2100) · terhubung ke 13, 23, 25, 29.

**Setel menara cuaca.** Baca arah tiga bendera dan catatan hujan di balkon.

- [ ] **117 Baruga** · Angin/Logam · burung sayap barometer. Seimbangkan jarum barometer, tunggu kedua sayap sejajar. **Tekanan Balik** (kipas) · dorong dari balkon.
- [ ] **118 Rintika** · Air/Petir · katak berkaki penakar hujan. Isi tiga tabung penakar, tunggu air terakhir jatuh. **Hujan Jarum** (proyektil) · pantulkan arus.
- [ ] **119 Sirkala** · Angin/Jiwa · pari ekor pusaran. Putar penunjuk mengikuti pusaran, tunggu ujung ekor melintas. **Putaran Langit** (luncuran) · luncur mengikuti angin.
- [ ] **120 Musonara** · Naga/Angin · naga mahkota awan bercabang. Pulihkan arus di tiga balkon, balas tiga nada saat awan mengitari puncak. **Mata Angin** (gelombang) · hentikan tekanan.

Mulai sekarang dari audit build dan pengambilan gambar awal, lalu langsung kerjakan perubahan pertama di sumber. Jaga satu build yang dapat dibuka sepanjang proses.
