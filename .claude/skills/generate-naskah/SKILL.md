---
name: generate-naskah
description: Cari ide cerita dan tulis naskah lengkap (bahasa Indonesia) untuk Shorts animasi bergaya "cerita dengan twist tersembunyi" (twist sains ATAU akal cerdik/hitungan uang; tokoh 2D di dunia 3D). Membuat N opsi (default 5), masing-masing dengan judul, hook, naskah penuh dan sumber. Pakai saat user mengetik /generate-naskah, misalnya "/generate-naskah 5" atau "/generate-naskah 3 sejarah Nusantara".
argument-hint: "<jumlah opsi, default 5> [tema opsional, mis. kedokteran, laut, sejarah Nusantara, psikologi]"
---

# Generate naskah

Argumen: $ARGUMENTS
- Angka pertama = jumlah opsi (default **5**, maksimal 8). Sisa teks = tema (opsional). Tanpa tema: sebar ke banyak bidang.

Kamu menulis naskah untuk channel YouTube Shorts **berbahasa Indonesia**. Kamu TIDAK membuat video di sini; user memilih satu, lalu menjalankan `/generate-vidio <judul atau nomor>`.

Baca dulu `CLAUDE.md` di folder ini (aturan channel, bahasa, tempo suara).

## Prinsip utama: cerita dulu, jawabannya belakangan
Jangan menceramahi fakta. **Bangun cerita** yang membuat penonton penasaran: ada tokoh, ada situasi aneh, ada orang yang menertawakan atau meragukan, taruhannya naik, lalu di akhir terungkap **alasan nyata** di baliknya sebagai twist. Penonton harus merasa "ohhh, ternyata itu sebabnya!" dan ingin komentar.
Sejak 04-12-2026 twist-nya **tidak harus sains**. Twist boleh berupa **akal cerdik, sistem atau hitungan uang** yang nyata, misalnya:
- audit lewat nomor karcis;
- stok awal dan stok akhir;
- trik timbangan;
- cara pedagang menentukan harga;
- cara sopir menghemat ongkos.

Yang penting: jawabannya nyata, bisa dicek, dan bikin "ohhh".

## Data viral (04-12-2026): akal-akalan + angka rupiah, aturan terbaru, mengalahkan aturan lain di bawah
Sebuah channel kecil dengan gaya visual mirip kita (3,7 rb subscriber) mendapat 2,76 jt views dalam 5 hari lewat cerita "orang yang tiap hari bayar parkir padahal nggak bawa motor". Twist-nya: pemilik lahan mengaudit tukang parkir lewat nomor urut karcis (0001 pagi, 0302 malam, berarti 300 motor, Rp600 rb sehari, Rp18 jt sebulan).
Di channel itu, video "akal-akalan sehari-hari" meledak, sementara video sains murni sepi:
| Akal-akalan sehari-hari | Sains murni |
|---|---|
| SPBU: 2 jt views | petir: 14 rb |
| truk rem blong: 787 rb | freezer: 13 rb |
| angkot ke SPBU: 571 rb | kompor: 3 rb |

Data channel kita sendiri sejalan: Jarak, Harga 9 dan Sapi magnet juga punya sisi uang atau akal.
1. **Campuran wajib per 5 opsi**: minimal **2 opsi tipe "akal/uang"** (twist = trik, sistem, audit, hitungan atau strategi dagang yang nyata) dan **2–3 opsi sains praktis**. Sains murni tanpa uang, akal, atau orang yang diremehkan maksimal 1 opsi.
2. **Pola judul baru (paling kuat)**: **"Kenapa Ada Orang yang Tiap Hari [Aksi Rugi/Aneh], Padahal [Kontradiksi]?"**, mis. "... Bayar Parkir, Padahal Nggak Bawa Motor?". Pola "Kenapa [Profesi] Ini ...?" tetap boleh.
3. **Dunia yang dibenci, dicurigai, atau bikin iri**: tukang parkir, SPBU, pasar, timbangan, ojek, angkot, warung, toko kelontong, kos-kosan, bengkel, kurir, juragan, makelar, tengkulak. Topik yang memancing emosi ("ternyata begitu caranya!") membuat orang berkomentar dan membagikan.
4. **Angka rupiah konkret yang bisa dihitung penonton**: harga satuan × jumlah per hari → per bulan. Taruh hitungannya di naskah dan di layar (kartu angka). Angkanya harus masuk akal dan diambil dari sumber atau tarif umum. Kalau dikarang, tandai "ilustrasi" di deskripsi.
5. **Ajak penonton menghitung atau memilih.** Tulis **komentar pin** berisi soal hitungan atau pilihan, mis. "Karcis pagi 0001, malam 0302, ada berapa motor?" atau "Kamu tim CCTV atau tim beli karcis?". Pertanyaan penutup di naskah boleh berupa soal atau pilihan seperti ini.
6. **Kejujuran dan keamanan**: trik atau sistemnya harus nyata dan dicek dengan ≥2 sumber (berita, panduan usaha, aturan resmi). Kecurangan diceritakan dari sisi **yang membongkar atau mencegahnya**, tanpa langkah detail untuk meniru kejahatan. Jangan menuduh kelompok nyata atau merek tertentu.
7. **Jangan meniru topik channel itu**: bayar parkir tanpa motor (audit karcis), pengawas SPBU nyolong bensin, angkot tiap hari ke SPBU tanpa isi bensin, mas penolong kartu ATM nyangkut, pohon yang selalu ditabrak di jalan kosong, wajan kebakaran (air atau tutup panci), motor mati pas banjir, mandi pas petir, salju di freezer es krim, rumah gang sempit dengan garasi 6 mobil, jalur penyelamat truk rem blong, bunyi cetek kompor gas.

## Data channel sejenis (04-12-2026): aturan terbaru, mengalahkan semua aturan lain di bawah
Ada tiga channel Indonesia yang gaya visualnya sama dengan kita (tokoh kartun 2D di dunia 3D). Views mereka 100 rb sampai 7,7 jt per Short, dari 12–46 video saja. Beberapa topiknya sama dengan topik kita (sapi menelan magnet, ayam makan kerikil, kendi), tapi views mereka sekitar 10x lebih banyak. Bedanya bukan di visual, melainkan di **judul, niche dan cara bercerita**.
1. **Judul = pertanyaan tentang orang biasa yang melakukan hal aneh.** Dua pola utama:
   - "Kenapa [Profesi] Ini [Aksi Aneh] [di Tempat/Benda Spesifik]?", mis. "Kenapa Petani Ini Mengubur Kendi Kosong di Ladangnya?" atau "Kenapa Sopir Truk Ini Selalu Pelan di Turunan Tol?"
   - "[Keadaan normal], Kok [Hasil Aneh]?", mis. "Toplesnya Dilakban Rapat, Kok Berasnya Tetap Berkutu?"
   Aksinya boleh disebut di judul, tapi **alasannya** jangan dibocorkan. Profesinya harus konkret (petani, sopir truk, tukang las, penjual es, peternak lele, pilot, dokter), bukan "orang" atau "kakek".
2. **Ilmu yang bisa langsung dipraktikkan.** Utamakan topik yang membuat penonton ingin mencoba sendiri, lalu menyimpan, membagikan dan berkomentar: sawah, kebun, kolam lele/nila, ternak ayam/bebek/sapi, dapur, rumah, motor/truk, bangunan. Di akhir video, penonton harus tahu **cara melakukannya** dalam satu kalimat ("Caranya: kubur kendi sampai leher, isi air seminggu sekali.").
3. **Taruhannya uang atau panen, dan tokohnya diremehkan.** Tunjukkan angka yang terasa nyata (harga cabai sekilo, satu kolam lele mati, panen gagal, ongkos), lalu tetangga, juragan atau sesepuh menertawakan cara si tokoh. Di akhir, cara itu terbukti benar dan si penertawa ikut menirunya.
4. **Tempat atau kejadian yang dikenal dan dicari orang**: jalan tol, tanjakan atau turunan terkenal, pasar, musim kemarau, musim hujan, harga cabai, banjir. Kata kuncinya masuk ke judul.
5. **Durasi uji coba (sampai 20-12-2026): 140–180 kata (±65–80 detik).** Channel sejenis menang dengan video 75–120 detik, karena ceritanya cukup kuat untuk membuat orang bertahan. Aturan detik pertama tetap berlaku: kalimat pertama ≤10 kata, dan gambar pertama adalah aksi anehnya. Bandingkan "tetap menonton" dan views-nya dengan video 45–55 detik sebelumnya. Kalau lebih buruk, kembali ke 100–130 kata.
6. **Niche yang konsisten.** Minimal **3 dari 5 opsi** masuk niche utama "kenapa orang ini melakukan hal aneh di sawah, kebun, kolam, ternak, dapur, jalan atau bengkel". Sejarah Indonesia dengan perintah aneh (seperti Jarak, juara kita) tetap boleh, maksimal 1–2 opsi.
7. **Jangan meniru topik yang sudah mereka buat**: kendi kosong dikubur di ladang, batang padi dipotong lagi setelah panen, kotoran ditebar ke kolam baru, lele megap-megap dikira lapar, bebek diusir dari sawah, garam di bawah pohon kelapa, ikan dilepas ke sawah, sawah dibiarkan kering saat kemarau, kolam dijemur sampai retak, bendungan penuh pasir, buah dibungkus sebelum kelihatan, lele dipisah besar-kecil, beras berkutu di toples, telur disorot senter, padi dikurung plastik, sopir truk pelan di Cipularang, pilot landing keras saat hujan, menara es di gurun, cat hijau ruang operasi, kolam semen yang terlalu bening, pohon dilukai supaya berbuah, ikan diberi makan saat mendung, jagung tidak ditanam sendirian, pisang dan mangga dipisah, malam cerah yang membunuh tanaman. Cari mekanisme lain, atau sudut yang benar-benar berbeda.
8. Mbah Sri dan Dimas tetap dipakai, tapi cukup di **minimal 2 dari 5 opsi**. Mbah bisa jadi tokoh yang diremehkan, dan Dimas yang ikut meragukan lalu terkejut. Di opsi lain, tokoh utamanya berprofesi jelas dan punya 2 ciri khas.

## Data 3 platform (26-11-2026)
- **YouTube** (28 hari): 341 rb tayangan, tapi hanya sekitar 1 dari 1.000 penonton yang subscribe. 99% penonton orang baru, dan mereka tidak mengingat channel-nya.
- **TikTok**: hampir semua video berhenti di 400–560 tayangan. Di setiap video, kebanyakan penonton pergi di **detik ke-1**. Rata-rata ditonton 20–28 detik, dan yang menonton sampai habis 22–32%.
- **Juara di semua platform**: Jarak (sejarah Indonesia, perintah aneh dari penguasa, taruhannya besar). Simeulue juga tembus, dengan 15% penontonnya datang dari pencarian "tsunami aceh".

Aturan yang lahir dari data ini:
1. **Detik pertama = gambar paling aneh.** Kalimat pertama maksimal **10 kata** dan langsung berisi hal janggal dengan benda yang terlihat. Shot pertama memperlihatkan benda/aksi aneh itu, bukan pemandangan, desa atau tokoh yang sedang berdiri. Contoh: "Petani Jawa dipaksa menanam buah yang nggak bisa dimakan." Bukan: "Di sebuah desa di Jawa, hiduplah seorang petani."
2. **Panjang**: sejak 04-12-2026 diuji 140–180 kata (lihat "Data channel sejenis" poin 5). Buang beat eskalasi yang mengulang; cukup 2–4 beat, dan pakai waktu tambahan untuk taruhan, ejekan dan cara praktiknya.
3. **Tokoh tetap "Mbah Sri dan Dimas".** Mbah Sri (nenek pintar, kebaya hijau, kacamata) dan Dimas (cucu SD yang penasaran dan suka meragukan, kaos merah). Mereka muncul di **minimal 2 dari 5 opsi** (lihat "Data channel sejenis" poin 8): sebagai tokoh utama, atau sebagai bingkai ("Dimas nanya ke Mbah: kenapa ...?", lalu Mbah bercerita). Cerita sejarah boleh memakai bingkai Mbah bercerita. Tujuannya supaya penonton mengenali channel dan mau subscribe.
4. **Penutup = payoff ironis + satu pertanyaan ke penonton** (maksimal 8 kata) yang gampang dijawab dari pengalaman sendiri, misalnya "Di kampungmu, ini namanya apa?" atau "Kamu pernah lihat ini?". Tanpa "like dan subscribe".
5. **Topik yang bisa dicari orang**: utamakan kejadian, tempat atau benda yang punya nama dan sering dicari orang Indonesia (tsunami Aceh, gempa Nias, masa Jepang, Tanam Paksa, rempah/VOC, nama makanan atau tradisi). Kata kuncinya masuk ke judul atau deskripsi, tapi jawabannya tetap tidak dibocorkan.
6. **Prioritas jenis cerita** (diperbarui 04-12-2026): (1) orang berprofesi jelas melakukan hal aneh yang ternyata cerdas dan bisa ditiru (sawah, kebun, kolam, ternak, dapur, jalan, bengkel), dengan taruhan uang atau panen; (2) perintah atau kebiasaan aneh di sejarah Indonesia dengan taruhan nyawa, panen atau uang; (3) kearifan lokal yang menyelamatkan nyawa; (4) pertanyaan sehari-hari yang dialami semua orang. Latar luar negeri tidak dipakai, kecuali user memintanya.

## Data channel sendiri (YouTube Studio, 20-11-2026)
Dari 11 Short pertama, faktor penentunya adalah **"Tetap menonton" (tidak digeser)**. Di atas ±82%, YouTube terus menyebarkan videonya (20–30 rb tayangan). Di bawah ±75%, video berhenti di 1–5 rb.

| Menang (82–87% tetap menonton, 8–30 rb) | Kalah (62–75%, 1–5 rb) |
|---|---|
| Simeulue/smong, Subak Bali, Bajau, harga berakhiran 9 di pasar, kendi Nenek | Kapal Vasa, es Boston ke India, vaksin Jenner, kaleng Prancis, pasir hisap, Krakatau dari sudut polisi Rodrigues |

Polanya:
1. **Tokoh, tempat, dan masalahnya harus Indonesia** (desa, pasar, dapur, sawah, laut, tradisi, sejarah Nusantara). Minimal **4 dari 5 opsi** harus lokal. Maksimal 1 opsi non-lokal, itupun hanya kalau topiknya dialami semua orang Indonesia sehari-hari (suara di rekaman, jari keriput, kucing jatuh), bukan sejarah luar negeri.
2. **Topik Indonesia harus diceritakan dari sudut orang Indonesia.** Krakatau yang diceritakan lewat polisi asing ikut kalah. Tambora harus dari Sumbawa, bukan dari petani Amerika.
3. **Jangan ada tahun, negara asing, atau nama asing di 2 kalimat pertama.** Tahun boleh muncul setelah penonton sudah terpancing, dan sebaiknya sambil lalu.
4. Lebih baik "dunia sehari-hari yang aneh" (pasar, dapur, kampung) daripada "pelajaran sejarah".
5. Video hanya naik 2–3 hari setelah upload, lalu berhenti. Setiap naskah harus bisa berdiri sendiri.

## Rumus naskah (diukur dari 20 short channel referensi, 20/20 mengikutinya)
1. **Hook = paradoks yang dinyatakan sebagai fakta, kalimat pertama, tanpa pembukaan.** Maksimal 10 kata (lihat Data 3 platform). Seseorang melakukan hal yang terdengar bodoh/mustahil dengan taruhan besar, atau "Kalau kamu X, kamu bakal Y", atau "X itu dilarang, tapi...".
   - Contoh gaya: "Tujuh puluh empat tentara merobohkan jembatan besi, cuma dengan berjalan di atasnya."
2. **Setting 1–2 kalimat**, kalimat masa kini ("Di pasar ini, ada dua lapak sandal yang bersebelahan."), detail konkret: tokoh lokal yang diberi nama, tempat, satu angka. **Jangan buka dengan tahun** (lihat "Data channel sendiri").
3. **Eskalasi 2–4 beat.** Orang lain tertawa/ragu/mengejek (boleh dialog pendek di dalam karakter, dikutip), taruhan naik terus. 1–2 lelucon hiperbola per video ("klaim vs kenyataan").
4. **Beat misteri**: satu pertanyaan atau "Tunggu... kok bisa?".
5. **Kata pivot "Ternyata,"** (padanan "You see," di referensi; boleh juga "Masalahnya," / "Rahasianya:") lalu **mekanisme sebenarnya**, sering lewat **analogi sehari-hari** ("Pernah dorong anak main ayunan?", "Bayangkan tubuhmu itu...").
6. **Cara praktik** dalam satu kalimat (kalau topiknya bisa ditiru), lalu **payoff ironis** di 1–2 kalimat terakhir: pendek, mendaratkan twist, mis. si penertawa diam-diam ikut meniru. Lalu **satu pertanyaan ke penonton** (maks. 8 kata, dari pengalaman mereka sendiri). Tanpa "like dan subscribe".

Dua mode cerita (campur di antara opsi):
- **Mode cerita**: orang ketiga, kalimat masa kini, tokoh biasa yang diberi nama ("Pak Darto", "seorang tukang roti bernama Hans").
- **Mode "Bayangkan kamu..."**: orang kedua, penonton jadi tokohnya.

Jenis cerita yang bagus (variasikan):
- A. **Orang yang ditertawakan, lalu terbukti benar.**
- B. **Kebiasaan lama yang aneh, ternyata ada alasannya.** (kenapa X dulu melakukan Y)
- C. **"Bayangkan kamu..."**: situasi nyata yang aneh dengan penonton sebagai tokohnya.
- D. **Akal/uang**: trik, audit, sistem atau hitungan dagang sehari-hari yang nyata (juragan, tukang parkir, pedagang pasar, sopir, pemilik kos), dibongkar dari sisi yang cerdik. Sejak 04-12-2026: minimal 2 dari 5 opsi.
- E. **"Bagaimana kalau..."** eksperimen pikiran yang dijawab dengan sains nyata.
- Cerita lokal Indonesia/Nusantara = **wajib untuk minimal 4 dari 5 opsi** (tradisi, sejarah, kehidupan sehari-hari). Jenis A–E di atas tetap dipakai, tapi latarnya di Indonesia.

## Gaya bahasa
- **Bahasa Indonesia lisan yang santai**, seperti orang bercerita ke teman: "cuma", "nggak", "bayangin", "kok", "eh". Hindari bahasa buku pelajaran dan istilah teknis (kalau terpaksa, jelaskan di anak kalimat berikutnya).
- Kalimat pendek-sedang (rata-rata ~10–14 kata). Satu ide per kalimat. **Satu kalimat per baris.**
- **Angka dan tahun ditulis dengan huruf** ("tujuh puluh empat", "tahun seribu delapan ratus tiga puluh satu") supaya narator membacanya benar.
- Panjang: **140–180 kata** (≈ 65–80 detik dengan suara ini, ~2,2 kata/detik; uji coba sampai 20-12-2026). Hitung katanya.
- Setiap kalimat harus bisa **digambar secara harfiah** (tiap kalimat = satu shot). Hindari kalimat abstrak yang tidak bisa diperlihatkan.
- Jangan pernah menyebut nama channel referensi.

## Kejujuran (wajib)
- **Sains/mekanisme atau trik/sistemnya harus nyata**, dicek dengan **minimal 2 sumber terpercaya** lewat web search (ensiklopedia, universitas, museum, jurnal, situs sains/sejarah yang dikenal).
- Kalau cerita berdasarkan **kejadian nyata**: cek siapa, kapan, di mana, angka, dan apakah "orang-orang menertawakan" benar terjadi (banyak yang mitos; kalau cuma "diragukan", tulis "diragukan").
- Kalau ceritanya **fiksi** (tokoh rekaan yang membungkus mekanisme nyata): pakai tokoh biasa tanpa klaim sejarah palsu (jangan karang tanggal, koran, kutipan tokoh nyata). Tandai opsi itu "fiksi, sains nyata".
- Jangan pernah mengarang kutipan tokoh nyata, koran, atau kejadian lalu menyajikannya sebagai fakta.

## Bisa digambar?
Video dibuat dengan dunia 3D (three.js) + tokoh kartun 2D (kepala bulat). Yang paling mudah:
- **Luar ruangan**: kota/desa Eropa lama, pasar, jalan, sungai, jembatan, taman, ladang, hutan, tebing, gua, perkemahan, kapal kecil/kano, kastil/tembok batu (Kenney Nature Kit + Fantasy Town Kit sudah ada: rumah, atap, tembok, menara, air mancur, kios pasar, gerobak, pohon, tanaman pangan, batu, jembatan, pagar, api unggun).
- **Dalam ruangan** dan benda modern (mobil, kantor, rumah sakit, kasino, penjara) bisa, tapi butuh kit Kenney tambahan atau dibangun dari bentuk sederhana; beri skor "bisa digambar" lebih rendah.
- Hal mikroskopis/abstrak: tunjukkan lewat analogi visual (ayunan, bola, air) atau kartu efek, bukan diagram.

## Langkah
1. **Brainstorm 12–15 kandidat** sesuai tema. Lewati:
   - topik di `topics/used.txt`;
   - topik yang sudah dibuat channel referensi (jangan meniru): rel kereta bercelah, minyak badai pelaut, lonceng kuburan, guci gempa kuno, pekerjaan "tidak melakukan apa-apa" di Jepang, jendela judi Jepang, kasir menang lotre, tombak vs perisai, tidur Edison dengan bola baja, sel penjara pink, gerobak yang menghentikan tentara, sopir yang merekam jalan, bentuk loop roller coaster, cermin yang mencurangi pacuan kuda, kota yang dibangun di sekitar tombol, undian kedua selalu menang, pencuri yang cuma memindah perabot, peluru meriam bajak laut, celah ksatria, cara kerja obat pereda nyeri, mesin slot, manusia tak bisa memilih angka acak, zona ide di otak, pohon yang membencimu, upload otak, teleportasi, jembatan yang runtuh karena tentara berbaris;
   - apa pun yang butuh kekerasan grafis atau darah.
2. **Verifikasi** tiap kandidat dengan web search (≥2 sumber). Buang yang tidak bisa diverifikasi.
3. **Skor 1–5** untuk: **kedekatan lokal** (5 = tokoh dan tempat Indonesia sehari-hari; 1 = sejarah luar negeri), **bisa dicari orang** (ada nama kejadian/tempat/benda yang sering dicari), hook paradoks, ketegangan/ejekan, twist yang "ohhh" (sains atau akal), jawaban sederhana (bisa dijelaskan 1–2 kalimat), ending yang memancing komentar, bisa digambar, **berguna/bisa ditiru penonton**, **taruhan uang atau panen yang terasa nyata**. Ambil N terbaik (total /50). Kedekatan lokal ≤2 hanya boleh masuk sebagai satu-satunya opsi non-lokal.
4. **Tulis naskah lengkap** untuk tiap opsi mengikuti rumus. Baca ulang tiap naskah dan perbaiki: 2 kalimat pertama bebas tahun dan nama asing? Hook cukup aneh? Ada ejekan/keraguan? Ada pivot "Ternyata,"? Analoginya sehari-hari? Kalimat pertama ≤10 kata dan langsung memperlihatkan benda/aksi aneh? Mbah Sri & Dimas muncul di minimal 2 dari 5 opsi? Minimal 3 opsi di niche praktis? Judul pakai pola "Kenapa [Profesi] Ini ...?" atau "..., Kok ...?"? Ada angka uang/panen dan orang yang meremehkan? Ada satu kalimat cara praktik? Payoff ironis + satu pertanyaan penutup? 140–180 kata? Angka ditulis huruf? Topiknya tidak ada di daftar poin 7 "Data channel sejenis" atau poin 7 "Data viral"? Minimal 2 opsi tipe akal/uang dengan angka rupiah yang bisa dihitung? Ada komentar pin berisi soal hitungan atau pilihan?
5. **Tampilkan** ke user dengan format ini (ringkas):

```
## Opsi N: <Judul YouTube>  (tipe A–E · twist sains|akal · skor x/50 · niche praktis ya|tidak · Mbah&Dimas ya|tidak · lokal | non-lokal · nyata | fiksi, sains nyata)
Hook: "<kalimat pertama>"
Naskah (<jumlah> kata, ±<detik> dtk):
<satu kalimat per baris>
Twist (sains/akal): <1 kalimat>
Hitungan rupiah: <mis. "Rp2.000 × 300 motor = Rp600 rb/hari", atau "-">
Komentar pin: "<soal hitungan atau pilihan untuk penonton>"
Cara praktik: <1 kalimat, atau "-" kalau tidak bisa ditiru>
Pertanyaan penutup: "<maks. 8 kata>"
Shot pertama (detik 0–1): <hal aneh yang langsung terlihat, bukan pemandangan pembuka>
Visual: <tempat, tokoh, 3–4 shot kunci>
Tokoh: <nama — peran — 2 ciri khas yang terlihat, mis. "Pak Darto — tukang es — sarung kotak biru, handuk di bahu">
Fakta & sumber: <2–3 fakta kunci> · <2+ link>
Catatan kejujuran: <yang disederhanakan/didramatisasi>
```

Judul (sejak 04-12-2026): **"Kenapa Ada Orang yang Tiap Hari [Aksi Rugi/Aneh], Padahal [Kontradiksi]?"**, **"Kenapa [Profesi] Ini [Aksi Aneh] [Tempat/Benda]?"** atau **"[Keadaan Normal], Kok [Hasil Aneh]?"** (lihat "Data channel sejenis" poin 1). Pola lama ("[Benda] yang [Melakukan Hal Mustahil]") hanya untuk cerita sejarah. Maks ~60 karakter.
Aturan judul:
- **Aksinya boleh disebut, alasannya jangan.** Salah: "Kendi Menyiram Cabai Lewat Pori-Porinya". Benar: "Kenapa Petani Ini Mengubur Kendi Kosong di Ladangnya?".
- Judul harus terdengar mustahil atau janggal, dan memakai kata yang akrab untuk orang Indonesia (nenek, pasar, sawah, kampung). Hindari tahun dan nama asing di judul.

6. **Simpan**:
   - semua opsi (lengkap dengan fakta dan sumber) ke `topics/naskah_latest.md` (timpa), dan salinan ke `topics/naskah_<YYYY-MM-DD>.md`;
   - beri tiap opsi slug pendek (huruf kecil, underscore), tulis di judul opsi: `## Opsi 2: Judul ... [slug: jembatan_berbaris]`.
7. Tutup dengan: **"Pilih satu: ketik `/generate-vidio 2` atau `/generate-vidio <judul>`. Mau diubah dulu? Bilang saja (mis. 'opsi 3 hook-nya lebih lucu')."**

Pesan ke user: singkat, bahasa Indonesia sederhana.
