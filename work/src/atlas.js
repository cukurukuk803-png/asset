const Z=[null,...`Muara Dua Arus|-1250 -3290 2|4 3 12 15|muara|Buka pintu air|Dua aliran bertemu. Di gosong yang kering, dengarkan dua dentang rendah.
Punggung Damar|-3720 860 610|18 3 11 20|pinus|Evakuasi penjaga menara|Petir menyambar menara. Lewati batu besar di sebelah barat saat asap mendaki.
Rimba Kaca|-1890 -2200 210|1 19 2 29|hutan|Rentangkan titian tajuk|Daun bening di jalur tinggi memperlihatkan siluet serangga saat diterangi.
Desa Pelampung|-1140 -3450 5|1 8 15 9|desa|Bunyikan bel jaga|Anyaman yang gelap di tiang menandai pasang terakhir. Balai dan pasar buka setiap hari.
Gambut Merah|1780 -1990 12|16 7 12 14|rawa|Buka dua pintu kanal|Kanal kering menyembunyikan bara. Ikuti batu berlumut yang basah.
Pulau Serpih|4300 -3730 106|10 24 27|abu|Antar warga pulau|Lontaran kawah memicu kebakaran. Ada perahu dan gua saat laut surut.
Kota Talang|1720 -570 34|5 14 17 28|kota|Naikkan jembatan pasar|Lorong servis ada di bawah pasar. Ikuti bunyi air di atap seng.
Tanjung Lonceng|-2410 -4290 48|4 9 26|tebing|Setel tiga pelampung|Gema lonceng menunjukkan jalan ke gua di utara.
Padang Lamun|-3560 -4770 -4|8 4 10 27|laut|Kendurkan tali kawanan|Bilah lamun membungkuk mengikuti arus balik.
Laut Ceruk Biru|2220 -4730 -18|9 6 27|karang|Tambatkan perahu|Cari gelembung di atas palung. Karang besar memecah gelombang.
Hulu Perak|-2930 2260 990|2 13 22 18|sungai|Perbaiki jembatan gantung|Deru tiga terjunan menyamarkan suara kaki.
Sungai Anyam|-120 -1230 65|1 5 19 14|sungai|Angkat sumbatan sungai|Cabang barat mengaliri muara, cabang timur membasahi gambut.
Danau Cermin|-1080 3020 1340|11 22 23 30|danau|Sambung dermaga|Celah menuju stasiun salju tampak pada pantulan gunung.
Telaga Lentera|1230 410 110|7 5 12 17|danau|Putar kincir lentera|Di antara cahaya toko, sarang menunggu di tepi waduk.
Bakau Senyap|160 -3490 3|1 4 16|rawa|Tandai sarang kepiting|Saat pasang, kepiting berhenti mengetuk akar di dekat sarang.
Rawa Seribu Mata|2860 -2520 16|15 5 7 24|rawa|Tambal pipa rembesan|Ikuti kilatan serangga hingga gelembung terakhir pecah.
Kota Sela|2950 1200 390|7 14 21 25 28|kota|Nyalakan lift kota lama|Bayangan menara menyentuh pasar saat pintu ke kota lama terbuka.
Desa Kincir|-4100 2080 870|2 11 20 22|desa|Alihkan air sawah|Ikuti bel ternak di antara petak saat kabut turun.
Hutan Bambu Nada|-1150 -380 340|3 12 26 29|bambu|Buka ventilasi akar|Serbuk menempel di jalur yang senyap dekat pondok peneliti.
Savana Layar|-4940 -380 290|2 18 21 26|kering|Buka jalur tepi jurang|Rumput yang rebah mengarah ke mata air.
Pantai Bukit Kapur|4640 450 92|17 20 24 25|kapur|Panggil kapal pos|Jejak di gumuk cepat hilang. Kapal menuju sabana berangkat dari sini.
Punggung Salju|-3110 4600 2320|11 13 18 23|salju|Perbaiki penanda merah|Tiang kain membawa pendaki pulang ke pos hangat.
Gletser Biru|-130 4800 2790|13 22 30|es|Putar cermin es|Dengarkan retakan di bawah serambi sebelum melangkah.
Kaldera Timur|4620 -1610 1030|6 16 21 25|lava|Aktifkan kereta tambang|Pita kain memisahkan jalur abu dari teras lava dingin.
Lembah Sembur|4000 2920 850|17 21 24 30|lava|Salurkan air ke turbin|Tunggu jeda antara dua semburan sebelum menyeberang.
Gua Tiga Nada|-3010 -1980 -12|8 19 20 29|gua|Balas gema lonceng|Ikuti nada dari mimpi. Celah kering di samping katrol tetap terbuka.
Gua Pasang|2720 -4110 -9|6 9 10 28|gua|Tarik katrol keluar|Rute timur terbuka saat surut. Katrol menuju celah kering.
Kota Terpendam|2480 -50 -64|7 17 27 29|bawah|Bangunkan generator|Nyalakan lampu peron agar lift menemukan lantai di atasnya.
Akar Purba|-1480 -1230 -94|3 19 26 28 30|akar|Buka kisi cahaya|Langkah yang berat membangunkan penghuni akar.
Mata Muson|2070 3930 2100|13 23 25 29|puncak|Setel menara cuaca|Baca arah tiga bendera dan catatan hujan di balkon.`.split('\n').map((r,i)=>{let [name,c,l,b,act,hint]=r.split('|'),[x,z,y]=c.split(' ').map(Number);return {id:i+1,name,x,z,y,links:l.split(' ').map(Number),b,act,hint}})]
for(let a of Z.slice(1))for(let k of a.links)if(!Z[k].links.includes(a.id))Z[k].links.push(a.id)
const trainers={4:['Nara','Melangkah ke samping',13],1:['Biru','Menjaga jarak',2],3:['Ranti','Mengikat langkah',9],5:['Surya','Serangan mendadak',20],8:['Mika','Memutus kuncian',32],11:['Danu','Melompat dari dekat',41],17:['Laras','Memancing serangan',67],22:['Intan','Mengitari sasaran',86],24:['Bagas','Bertahan di bara',93],30:['Nara','Pergantian elemen',5,9,1]}
