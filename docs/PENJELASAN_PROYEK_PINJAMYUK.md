# PENJELASAN LENGKAP PROYEK PINJAMYUK (SIPINJAM)

## Panduan Memahami Sistem, Alur Kerja, dan Cara Presentasi

| Atribut | Keterangan |
| --- | --- |
| Nama aplikasi | PinjamYuk (SIPINJAM) |
| Jenis aplikasi | Sistem informasi peminjaman inventaris, sarana prasarana, dan booking ruangan kampus |
| Mata kuliah | Praktikum Pemrograman Berorientasi Objek (PBO) |
| Program studi | D3 Teknik Informatika PSDKU Lamongan |
| Anggota kelompok | Refael Halomoan L Tobing (3125521015), Satriatama Bisma Yodha (3125521025), Muhammad Luthfan Zhafirin (3125521026) |
| Teknologi | Backend Java (REST API), Frontend React + Vite + Tailwind, penyimpanan berkas teks |
| Status dokumen | Dokumen penjelas — untuk memahami proyek dan persiapan presentasi |

> Dokumen ini ditulis dengan bahasa sederhana. Tujuannya agar seluruh anggota kelompok memahami cara kerja aplikasi, bukan hanya bagian yang dikerjakan sendiri.

---

# 1. APA ITU PINJAMYUK?

PinjamYuk adalah aplikasi yang digunakan untuk **meminjam barang kampus dan memesan ruangan kampus secara online**. Bayangkan aplikasi seperti "perpustakaan", tetapi yang dipinjam bukan buku, melainkan:

1. **Barang inventaris** — proyektor, pengeras suara, kursi lipat, meja, jas laboratorium, dan alat praktikum.
2. **Ruangan** — ruang kelas, ruang rapat, aula, dan laboratorium.

Inti aplikasi bukan sekadar mencatat siapa meminjam apa. Inti aplikasi adalah **menjawab pertanyaan: "barang atau ruangan ini masih tersedia atau tidak pada tanggal dan jam yang saya butuhkan?"** secara otomatis, tanpa perlu datang dan bertanya ke petugas.

### Analogi sederhana

| Bagian aplikasi | Analogi |
| --- | --- |
| Frontend (tampilan web) | Papan pengumuman dan formulir yang dilihat pengunjung |
| Backend (Java) | Petugas di belakang meja yang memeriksa aturan dan mencatat |
| Berkas teks (`data/*.txt`) | Buku besar tempat semua catatan disimpan |
| Aturan bisnis (R1–R5, S1–S7) | Standar operasional yang dipakai petugas untuk menerima atau menolak permintaan |

---

# 2. MASALAH YANG DISELESAIKAN

Sebelum aplikasi ini ada, proses peminjaman dilakukan secara manual. Masalah yang muncul:

1. **Stok barang tidak terpantau.** Mahasiswa harus datang ke ruang sarana prasarana untuk bertanya apakah proyektor masih tersedia pada tanggal kegiatan.
2. **Jadwal ruangan bentrok.** Dua kegiatan bisa memesan ruangan yang sama pada jam yang sama karena pencatatan dilakukan terpisah.
3. **Pengembalian terlambat tanpa denda yang jelas.** Tidak ada perhitungan denda otomatis, sehingga barang sering kembali melewati tenggat tanpa konsekuensi.
4. **Barang khusus belum punya alur persetujuan.** Barang bernilai tinggi (proyektor, pengeras suara, alat laboratorium) seharusnya memerlukan persetujuan dosen pembina, tetapi prosesnya masih manual.

**Solusi yang ditawarkan PinjamYuk:** satu aplikasi yang menyatukan katalog barang, pengecekan stok otomatis, papan jadwal ruangan, persetujuan berjenjang, dan perhitungan denda otomatis.

---

# 3. TIGA PENGGUNA APLIKASI (AKTOR)

Aplikasi memiliki tiga jenis pengguna. Setiap pengguna hanya melihat menu sesuai perannya. Ini disebut **RBAC (Role-Based Access Control)**.

| Aktor | Siapa dia | Yang dapat dilakukan |
| --- | --- | --- |
| Mahasiswa | Peminjam | Melihat katalog dan sisa stok, mengajukan peminjaman barang, melihat jadwal ruangan, mengajukan booking ruangan, melihat riwayat dan denda, membatalkan pengajuan sendiri, mendaftar akun |
| Petugas Sarpras | Pengelola inventaris | Mengelola data barang, ruangan, kategori, dan tarif; memverifikasi pengajuan peminjaman dan booking; mencatat serah terima; mencatat pengembalian dan kondisi barang; menandai denda lunas; melihat laporan |
| Dosen Pembina | Penyetuju barang khusus | Melihat antrean pengajuan yang memerlukan persetujuan, menyetujui atau menolak dengan catatan, melihat riwayat dan laporan |

### Alur persetujuan: siapa menyetujui apa?

| Jenis pengajuan | Alur persetujuan |
| --- | --- |
| Barang biasa (tidak bertanda khusus) | Mahasiswa mengajukan, lalu langsung diverifikasi Petugas |
| Barang khusus (proyektor, pengeras suara, alat lab) | Mahasiswa mengajukan, lalu disetujui Dosen Pembina, baru kemudian diverifikasi Petugas |
| Booking ruangan | Mahasiswa mengajukan, lalu diverifikasi Petugas |

Penanda "barang khusus" disimpan pada atribut `perluPersetujuan` di setiap barang.

---

# 4. ISTILAH TEKNIS YANG AKAN SERING MUNCUL

Bagian ini membantu Anda memahami istilah saat presentasi atau saat dosen bertanya.

| Istilah | Arti sederhana |
| --- | --- |
| Frontend | Bagian aplikasi yang dilihat dan diklik pengguna (tampilan web berwarna-warni di browser) |
| Backend | Bagian aplikasi yang bekerja di belakang layar: memeriksa aturan, menghitung denda, menyimpan data |
| REST API | Cara frontend dan backend berbicara. Frontend mengirim "permintaan" (request), backend membalas dengan data |
| Endpoint | Alamat tertentu di backend, contoh `/api/peminjaman` untuk urusan peminjaman |
| JSON | Format data berbentuk teks terstruktur, contoh `{ "status": "DISETUJUI" }` |
| Port | Nomor "pintu" tempat server berjalan. Backend memakai 8080, frontend memakai 5173 |
| Database | Tempat menyimpan data secara permanen. Proyek ini **tidak** memakai database, tetapi berkas teks `.txt` |
| Repository | Kelas yang menyimpan kumpulan objek di memori (seperti daftar/lista) |
| Layer (lapisan) | Pembagian tugas kode: tampilan, layanan, aturan, penyimpanan, model |
| Enum | Daftar nilai yang sudah pasti, misalnya status: DIAJUKAN, DISETUJUI, DIPINJAM |
| Exception | Kesalahan yang ditangani dengan rapi agar aplikasi tidak mati |
| OOP | Pemrograman Berorientasi Objek: cara menulis program dengan "objek" yang meniru benda nyata |

---

# 5. GAMBARAN BESAR SISTEM

Aplikasi ini terdiri atas tiga bagian yang saling terhubung.

```
[Browser: React]  ---HTTP/JSON--->  [Backend: Java REST API]  --->  [Berkas teks data/*.txt]
   localhost:5173                   localhost:8080                      6 berkas .txt
```

1. **Frontend (React + Vite + Tailwind)** — tampilan web. Berjalan di `http://localhost:5173`. Pengguna login, melihat katalog, memilih slot, dan mengirim pengajuan dari sini.
2. **Backend (Java)** — berjalan di `http://localhost:8080`. Menerima permintaan dari frontend, menjalankan seluruh aturan bisnis, menghitung denda, lalu menyimpan perubahan.
3. **Penyimpanan (file handling)** — enam berkas teks di folder `data/`. Berkas dibuat otomatis saat aplikasi pertama kali dijalankan.

### Alur satu permintaan (contoh: mahasiswa mengajukan peminjaman)

1. Mahasiswa menekan tombol "Ajukan" di halaman katalog.
2. Frontend mengirim data pengajuan ke backend melalui `POST /api/peminjaman`.
3. Backend memanggil `LayananPeminjaman.ajukanBarang(...)`.
4. `ValidatorPeminjaman` menjalankan sembilan aturan satu per satu (R1–R5, ketersediaan stok, dan seterusnya).
5. Jika semua aturan lolos, pengajuan disimpan ke `RepositoriPeminjaman` lalu ditulis ke `data/peminjaman.txt`.
6. Backend mengirim balasan JSON berisi status berhasil atau pesan kesalahan.
7. Frontend menampilkan notifikasi hijau (berhasil) atau merah (gagal).

Jika ada aturan yang dilanggar, langkah 5 tidak dijalankan dan pengguna menerima pesan kesalahan yang jelas, misalnya "Stok tidak cukup" atau "Pengajuan paling lambat H-1".

---

# 6. ALUR KERJA LENGKAP

## 6.1 Alur peminjaman barang

1. Mahasiswa memilih tanggal mulai dan tanggal selesai kegiatan.
2. Mahasiswa melihat katalog. Angka stok yang tampil adalah **stok tersisa pada rentang tanggal tersebut**, bukan stok total.
3. Mahasiswa mengklik **Detail & Pinjam** pada barang yang dipilih, menentukan jumlah unit, lalu mengisi keperluan.
4. Mahasiswa menekan "Ajukan Peminjaman". Sistem memeriksa kelengkapan input, kelayakan peminjam (R1–R5), dan ketersediaan stok.
5. Jika barang bertanda perlu persetujuan, pengajuan masuk ke antrean Dosen Pembina terlebih dahulu.
6. Dosen Pembina menyetujui atau menolak (penolakan wajib memakai catatan).
7. Pengajuan yang sudah disetujui pembina (atau barang biasa) masuk ke antrean Petugas.
8. Petugas memverifikasi, lalu mencatat serah terima beserta kondisi awal barang. Status berubah menjadi **DIPINJAM**.
9. Saat barang dikembalikan, Petugas mencatat tanggal kembali dan kondisi akhir setiap item.
10. Sistem menghitung denda keterlambatan dan/atau denda kondisi, lalu status berubah menjadi **DIKEMBALIKAN**.

### Perpindahan status peminjaman

```
DIAJUKAN ──> DISETUJUI ──> DIPINJAM ──> DIKEMBALIKAN
    │             │
    ├──> DITOLAK  ├──> DITOLAK
    └──> DIBATALKAN └──> DIBATALKAN
```

Status "terlambat" tidak disimpan sebagai status tersendiri. Status terlambat **dihitung** dari selisih tanggal selesai dengan tanggal kembali, agar tidak pernah bertentangan dengan data.

## 6.2 Alur booking ruangan

1. Mahasiswa memilih ruangan dan tanggal.
2. Sistem menampilkan papan jadwal jam operasional dari 07.00 sampai 21.00 (dikelompokkan Pagi, Siang, dan Sore & Malam; satu slot = satu jam), serta membedakan jam **Kuliah Tetap** dan jam yang sudah **Dibooking**.
3. Mahasiswa memilih jam mulai, jam selesai, jumlah peserta, dan keperluan.
4. Sistem memeriksa kelayakan peminjam (R1–R5), jam operasional, batas kapasitas, dan bentrok jadwal.
5. Jika lolos, booking berstatus **DIAJUKAN** dan slot langsung terkunci untuk orang lain.
6. Petugas memverifikasi. Setelah disetujui, slot tampil sebagai terisi.
7. Pada jam pemakaian, slot ditandai **TERPAKAI**. Setelah jam selesai terlewati, slot ditandai **SELESAI**.
8. Mahasiswa boleh membatalkan selama booking belum berjalan. Pembatalan kurang dari satu hari sebelum tanggal pemakaian dikenai denda Rp50.000.

### Perpindahan status booking

```
DIAJUKAN ──> DISETUJUI ──> TERPAKAI ──> SELESAI
    │             │
    ├──> DITOLAK  ├──> DITOLAK
    └──> DIBATALKAN └──> DIBATALKAN
```

## 6.3 Alur pengembalian dan denda

1. Petugas membuka menu sirkulasi dan memilih peminjaman berstatus DIPINJAM.
2. Petugas mengisi tanggal kembali dan kondisi akhir setiap barang: BAIK, RUSAK_RINGAN, RUSAK_BERAT, atau HILANG.
3. Sistem menghitung denda:
   - Denda keterlambatan = tarif harian jenis barang × jumlah hari terlambat.
   - Denda kondisi = biaya sesuai tingkat kerusakan.
   - Keduanya dijumlahkan menjadi total denda.
4. Petugas menandai denda lunas setelah mahasiswa membayar.
5. Selama masih ada denda yang belum lunas, mahasiswa tidak boleh mengajukan peminjaman baru (aturan R3).

## 6.4 Alur laporan

Petugas dan Dosen Pembina dapat membuka menu laporan untuk melihat:

1. Ringkasan jumlah peminjaman dan booking.
2. Rekap peminjaman per kategori barang.
3. Tingkat keterlambatan.
4. Utilisasi ruangan per jam (jam berapa ruangan paling sering dipakai).
5. Daftar peminjaman yang mendekati atau melewati tenggat.

---

# 7. APA SAJA YANG BISA DILAKUKAN DI APLIKASI

Setiap peran punya portal login sendiri. Sesi login disimpan di `localStorage` browser.

| Peran | Alamat portal | Menu setelah login |
| --- | --- | --- |
| Mahasiswa | `http://localhost:5173/` | Katalog Barang, Booking Ruangan, Riwayat |
| Petugas Sarpras | `http://localhost:5173/login-petugas` | Verifikasi & Sirkulasi, Master Data, Laporan & Monitoring |
| Dosen Pembina | `http://localhost:5173/login-pembina` | Antrean Persetujuan, Riwayat |

### Rincian menu Mahasiswa

| Menu | Yang dapat dilakukan |
| --- | --- |
| Katalog Barang | Memilih rentang tanggal, melihat sisa stok per tanggal, membuka halaman detail barang, dan langsung mengajukan peminjaman |
| Booking Ruangan | Memilih ruangan dan tanggal, melihat papan slot, memilih jam, mengajukan booking |
| Riwayat | Melihat status pengajuan, denda, dan membatalkan pengajuan yang masih boleh dibatalkan |

### Rincian menu Petugas Sarpras

| Menu | Yang dapat dilakukan |
| --- | --- |
| Verifikasi & Sirkulasi | Menyetujui atau menolak peminjaman dan booking, mencatat serah terima, mencatat pengembalian beserta kondisi barang, menandai denda lunas |
| Master Data | Menambah dan mengubah data barang, ruangan, dan kategori |
| Laporan & Monitoring | Melihat rekap, utilisasi ruangan, daftar jatuh tempo, dan mengekspor data |

### Rincian menu Dosen Pembina

| Menu | Yang dapat dilakukan |
| --- | --- |
| Antrean Persetujuan | Melihat pengajuan yang membutuhkan persetujuan, menyetujui atau menolak dengan catatan |
| Riwayat | Melihat riwayat pengajuan yang pernah diputuskan |

---

# 8. ATURAN BISNIS YANG BERJALAN OTOMATIS

Aturan ini yang membuat aplikasi "pintar". Semuanya diperiksa backend saat pengajuan dikirim.

## 8.1 Aturan kelayakan peminjam (R1–R5)

| Kode | Aturan | Ketentuan |
| --- | --- | --- |
| R1 | Status mahasiswa | Hanya mahasiswa berstatus aktif yang boleh mengajukan |
| R2 | Batas peminjaman aktif | Maksimal dua pengajuan aktif dalam satu waktu |
| R3 | Tunggakan denda | Pengajuan ditolak jika masih ada denda yang belum dibayar |
| R4 | Batas waktu pengajuan | Barang paling lambat H-1; ruangan paling lambat H-3 |
| R5 | Durasi | Barang maksimal empat hari; ruangan maksimal empat jam per pengajuan |

## 8.2 Aturan slot ruangan (S1–S7)

| Kode | Aturan | Ketentuan |
| --- | --- | --- |
| S1 | Jam operasional | Slot hanya antara 07.00 dan 21.00 pada hari yang sama |
| S2 | Satuan slot | Kelipatan satu jam, minimal satu jam |
| S3 | Tumpang tindih | Bentrok bila dua interval jam beririsan; slot yang bersebelahan tidak bentrok |
| S4 | Kapasitas | Jumlah peserta tidak boleh melebihi kapasitas ruangan |
| S5 | Kunci slot | Booking DIAJUKAN dan DISETUJUI mengunci slot; ditolak atau dibatalkan melepas slot |
| S6 | Pembatalan | Batal kurang dari H-1 dikenai denda Rp50.000 |
| S7 | Ruangan nonaktif | Tidak muncul di pilihan dan booking aktifnya ditolak otomatis |

## 8.3 Tabel denda

| Jenis | Denda per hari | Rusak ringan | Rusak berat | Hilang |
| --- | --- | --- | --- | --- |
| BarangElektronik | Rp10.000 | Rp100.000 | 40% harga satuan | 100% harga satuan |
| AlatLaboratorium | Rp15.000 | Rp75.000 | 50% harga satuan | 100% harga satuan |
| BarangFurnitur | Rp5.000 | Rp25.000 | 30% harga satuan | 100% harga satuan |
| Ruangan | Tidak ada | Tidak ada | Tidak ada | Denda pembatalan Rp50.000 (batal kurang dari H-1) |

Rumus denda barang:

```
denda = (tarif harian x jumlah hari terlambat) + biaya kondisi akhir
hari terlambat = maksimum(0, tanggal kembali - tanggal selesai)
```

---

# 9. STRUKTUR KODE DAN TUGAS SETIAP FOLDER

Kode backend berada di `src/sipinjam/`. Setiap folder punya satu tanggung jawab yang jelas.

| Folder | Isi | Tugas |
| --- | --- | --- |
| `model/` | 17 kelas + 4 enum | Entitas atau "benda" aplikasi: Pengguna, Barang, Peminjaman, Booking, SlotWaktu, dan status |
| `aturan/` | 1 interface + 9 aturan + validator | Semua aturan bisnis R1–R5 dan S1–S7, dijalankan dalam satu loop |
| `layanan/` | 5 kelas | Alur bisnis: ajukan, setujui, serah terima, kembalikan, hitung denda, rekap |
| `repositori/` | 4 kelas | Kumpulan objek di memori (seperti daftar) dan pencarian data |
| `penyimpanan/` | 2 kelas | Membaca dan menulis berkas teks |
| `exception/` | 8 kelas | Kesalahan domain: stok tidak cukup, bentrok jadwal, akses ditolak, dan lain-lain |
| `api/` | Server HTTP, router, 5 handler, JSON | Menghubungkan frontend dengan layanan Java |
| `tampilan/` | 8 kelas Swing | Antarmuka desktop lama (opsional, tidak dipakai di versi web) |
| `uji/` | 1 kelas | 23 skenario pengujian otomatis |

### Arah dependensi (siapa boleh memanggil siapa)

```
api  ->  layanan  ->  aturan / repositori / penyimpanan  ->  model
```

Paket `model` tidak mengimpor paket aplikasi lain. Artinya data dan aturan bisa diuji tanpa membuka tampilan. Inilah yang membuat kode rapi dan modular.

---

# 10. DI MANA KONSEP OOP BERADA (PALING PENTING — BOBOT 30%)

Bagian ini adalah inti nilai presentasi. Setiap konsep wajib bisa ditunjukkan lokasi kode dan alasan pemakaiannya.

## 10.1 Class dan Object

| Item | Keterangan |
| --- | --- |
| Lokasi | Seluruh `src/sipinjam/model/` |
| Contoh | `Peminjaman`, `BookingRuangan`, `SlotWaktu`, `DetailPeminjaman` |
| Bukti | Lebih dari 60 berkas `.java`; objek saling berinteraksi melalui `LayananPeminjaman` dan `KonteksAplikasi` |
| Alasan | Setiap kelas mewakili satu benda/entitas nyata sehingga kode mudah dipahami |

## 10.2 Constructor berparameter

| Item | Keterangan |
| --- | --- |
| Lokasi | `model/Barang.java` baris 15, `model/Pengguna.java` baris 13 |
| Contoh | `Barang(kode, nama, kategori, stok, hargaSatuan, perluPersetujuan)` |
| Overloading | `SlotWaktu(LocalTime, LocalTime)` dan `SlotWaktu(int, int)` |
| Alasan | Objek tidak bisa lahir dalam keadaan tidak valid; validasi dilakukan saat pembuatan |

## 10.3 Encapsulation (enkapsulasi)

| Item | Keterangan |
| --- | --- |
| Lokasi | Semua atribut di `model/` memakai `private` |
| Contoh | `stok`, `hargaSatuan`, `kapasitas`, `password` |
| Bukti | `setStok()` menolak nilai negatif; `setKapasitas()` menolak nol atau negatif; status hanya berubah lewat method transisi |
| Alasan | Mencegah data diubah sembarangan dari luar kelas |

## 10.4 Inheritance (pewarisan)

| Item | Keterangan |
| --- | --- |
| Lokasi | `model/Pengguna.java` dan `model/Barang.java` |
| Pengguna | `Pengguna` (abstract) menjadi induk `Mahasiswa`, `PetugasSarpras`, `DosenPembina` |
| Barang | `Barang` (abstract) menjadi induk `BarangElektronik`, `AlatLaboratorium`, `BarangFurnitur`, `Ruangan` |
| Alasan | Menghindari duplikasi kode: data dan perilaku umum ditulis sekali di induk |

## 10.5 Polymorphism (polimorfisme)

| Item | Keterangan |
| --- | --- |
| Lokasi 1 | `model/BarangElektronik.java`, `AlatLaboratorium.java`, `BarangFurnitur.java`, `Ruangan.java` — meng-override `tarifHarian()` dan `biayaKondisi()` |
| Lokasi 2 | `aturan/ValidatorPeminjaman.java` baris 44 — satu loop memanggil `aturan.periksa(konteks)` untuk semua aturan |
| Lokasi 3 | `model/Ruangan.java` baris 36 — `dikelolaPerSlot()` bernilai `true`, sedangkan barang `false` |
| Bukti | `Barang.hitungDenda()` memanggil `tarifHarian()` tanpa `if/else` jenis barang; hasilnya otomatis berbeda per subclass |
| Alasan | Menambah jenis barang baru cukup membuat subclass baru, tanpa mengubah perhitungan denda |

## 10.6 Abstraction (abstraksi)

| Item | Keterangan |
| --- | --- |
| Abstract class | `Pengguna` dengan method abstrak `getPeran()`; `Barang` dengan `getJenisBarang()`, `tarifHarian()`, `biayaKondisi()` |
| Interface | `aturan/AturanPeminjaman.java` dengan `getNamaAturan()` dan `periksa(KonteksPengajuan)` |
| Alasan | Tidak ada objek "Barang" generik yang berdiri sendiri; setiap aturan punya kontrak yang sama sehingga bisa ditambah tanpa mengubah validator |

## 10.7 Exception handling

| Item | Keterangan |
| --- | --- |
| Lokasi | `exception/` |
| Induk | `AturanDilanggarException` |
| Turunan | `StokTidakCukupException`, `BentrokJadwalException`, `DiLuarJamOperasionalException`, `KapasitasTerlampauiException` |
| Lainnya | `AksesDitolakException`, `DataTidakDitemukanException`, `FormatBerkasException` |
| Alasan | Kesalahan input ditampilkan sebagai pesan berbahasa Indonesia; aplikasi tidak berhenti |

## 10.8 Collection

| Item | Keterangan |
| --- | --- |
| Lokasi | `repositori/RepositoriBarang.java`, `RepositoriPeminjaman.java`, `RepositoriBooking.java`, `RepositoriPengguna.java`, `aturan/ValidatorPeminjaman.java` |
| Contoh | `List<Barang>`, `List<Peminjaman>`, `List<AturanPeminjaman>` |
| Alasan | Data bersifat dinamis: bisa ditambah, dihapus, dicari, dan difilter |

## 10.9 File handling

| Item | Keterangan |
| --- | --- |
| Lokasi | `penyimpanan/PenyimpananData.java` dan `PemisahBaris.java` |
| Berkas | `data/pengguna.txt`, `kategori.txt`, `barang.txt`, `peminjaman.txt`, `detail_peminjaman.txt`, `booking_ruangan.txt` |
| Cara kerja | Format teks dipisah tanda pipa; dimuat saat aplikasi mulai; disimpan setiap ada perubahan |
| Ketahanan | Penulisan memakai berkas sementara `.tmp` lalu diganti nama; baris rusak dilewati agar aplikasi tetap berjalan |

## 10.10 Pola desain pendukung

| Pola | Lokasi | Manfaat |
| --- | --- | --- |
| Strategy | `AturanPeminjaman` + sembilan implementasinya | Aturan bisa diganti atau ditambah tanpa mengubah kode pemanggil |
| Facade | `LayananPeminjaman` | Satu pintu untuk seluruh alur bisnis yang rumit |
| Repository | `Repositori*` | Memisahkan cara menyimpan data dari logika bisnis |

### Cara menjelaskan singkat saat presentasi

> "Kami memakai empat pilar OOP. Pewarisan ada pada `Pengguna` dan `Barang`. Polimorfisme terlihat saat `hitungDenda()` memanggil `tarifHarian()` yang berbeda untuk setiap jenis barang, tanpa `if/else`. Abstraksi ada pada abstract class dan interface. Enkapsulasi membuat semua atribut `private` dan hanya bisa diubah lewat method yang memvalidasi."

---

# 11. CARA MENJALANKAN APLIKASI

## 11.1 Prasyarat

| Kebutuhan | Versi minimal | Cara cek |
| --- | --- | --- |
| JDK (bukan hanya JRE) | Java 11 | `java -version` dan `javac -version` |
| Node.js + npm | Node 20.19 atau 22.12 | `node -v` dan `npm -v` |

## 11.2 Langkah menjalankan

1. Buka terminal di folder proyek `PinjamYuk/`.
2. Jalankan backend: `run_server.bat` (Windows). Tunggu sampai muncul pesan server berjalan di port 8080.
3. Buka terminal kedua, jalankan frontend: `run_frontend.bat`.
4. Buka browser ke `http://localhost:5173`.
5. Uji backend dengan membuka `http://localhost:8080/api/health`.

## 11.3 Akun demo

| Peran | Username | Kata sandi |
| --- | --- | --- |
| Petugas Sarpras | `petugas` | `petugas123` |
| Dosen Pembina | `pembina` | `pembina123` |
| Mahasiswa | `mahasiswa` | `mahasiswa123` |
| Mahasiswa kedua | `mahasiswa2` | `mahasiswa123` |

Akun dan data contoh dibuat otomatis saat aplikasi pertama kali dijalankan.

## 11.4 Menjalankan pengujian otomatis

```
test.bat
```

Perintah tersebut menjalankan 23 skenario tanpa membuka tampilan, lalu mencetak LULUS atau GAGAL untuk setiap skenario.

---

# 12. RENCANA DEMO PRESENTASI (URUTAN YANG DISARANKAN)

Total sekitar 5 sampai 8 menit. Siapkan dua tab browser: satu untuk Mahasiswa, satu untuk Petugas.

1. **Tunjukkan arsitektur** di slide 3: frontend React, backend Java, penyimpanan teks.
2. **Login sebagai Petugas** (`/login-petugas`). Buka Master Data untuk menunjukkan data barang dan ruangan yang dimuat dari berkas.
3. **Login sebagai Mahasiswa** (`/`). Pilih tanggal kegiatan dan tunjukkan sisa stok berubah sesuai tanggal.
4. **Ajukan peminjaman** dua unit proyektor. Tunjukkan validasi berjalan.
5. **Login sebagai Pembina** (`/login-pembina`) jika barang memerlukan persetujuan. Setujui pengajuan.
6. **Kembali ke Petugas**. Verifikasi, lalu catat serah terima.
7. **Buka Booking Ruangan**. Tunjukkan papan 14 slot. Ajukan booking 09.00–11.00.
8. **Coba booking bentrok** 10.00–12.00 pada ruangan yang sama. Tunjukkan penolakan dengan pesan bentrok.
9. **Batalkan booking H-0** untuk memperlihatkan denda Rp50.000.
10. **Catat pengembalian** dengan kondisi rusak ringan. Tunjukkan denda otomatis muncul.
11. **Buka Laporan**. Tunjukkan rekap per kategori dan utilisasi ruangan per jam.
12. **Tutup dan jalankan ulang** aplikasi untuk membuktikan data tersimpan (file handling).

> Catatan penting untuk demo: saat memilih durasi booking ruangan maupun peminjaman barang, maksimal **4 jam** (ruangan) dan **4 hari** (barang) sesuai validasi frontend dan backend.

---

# 13. PEMBAGIAN BICARA SETIAP ANGGOTA

Instruksi mewajibkan setiap anggota mendapat kesempatan menjelaskan. Pembagian yang disarankan:

| Anggota | Slide | Bagian yang dijelaskan |
| --- | --- | --- |
| Anggota 1 | 2, 4, 5 | Latar belakang, aktor dan use case, class diagram dan relasi kelas |
| Anggota 2 | 6, 7, 8 | Abstraction, Inheritance, Encapsulation, Polymorphism, Exception, Collection, File handling |
| Anggota 3 | 3, 9, 10, 12 | Arsitektur sistem, fitur utama, pengujian, kesimpulan |
| Semua | 11 | Demo dijalankan bergantian sesuai bagian |

> Dosen dapat menunjuk anggota secara acak. Karena itu setiap anggota tetap harus memahami alur keseluruhan, bukan hanya bagiannya.

---

# 14. KEMUNGKINAN PERTANYAAN DOSEN DAN JAWABAN SINGKAT

| Pertanyaan | Jawaban singkat |
| --- | --- |
| Di mana polymorphism-nya? | `Barang.hitungDenda()` memanggil `tarifHarian()` dan `biayaKondisi()` yang di-override oleh empat subclass. Juga `ValidatorPeminjaman` memanggil `periksa()` pada `List<AturanPeminjaman>` dalam satu loop. |
| Kenapa memakai interface `AturanPeminjaman`? | Agar aturan baru bisa ditambah tanpa mengubah validator. Ini pola Strategy. |
| Kenapa `Barang` abstract? | Karena tidak ada barang generik; setiap barang harus punya jenis dan tarif denda yang jelas. |
| Di mana enkapsulasinya? | Semua atribut `private`; perubahan lewat constructor dan setter yang memvalidasi nilai. |
| Exception apa saja? | Delapan kelas: induk `AturanDilanggarException` dan turunannya, ditambah `AksesDitolakException`, `DataTidakDitemukanException`, dan `FormatBerkasException`. |
| Bagaimana data disimpan? | File handling: enam berkas teks dipisah pipa di folder `data/`, dimuat saat mulai dan disimpan setiap ada perubahan. |
| Bagaimana mencegah double booking? | Setiap booking diperiksa `AturanBentrokJadwal`; interval dianggap bentrok bila `mulai1 < selesai2` dan `mulai2 < selesai1`. Slot DIAJUKAN langsung mengunci. |
| Bagaimana denda dihitung? | `(tarif harian x hari terlambat) + biaya kondisi akhir`. Tarif dan biaya kondisi berbeda per subclass. |
| Kalau stok habis pada tanggal tertentu? | `LayananKetersediaan` menjumlahkan unit yang dipakai pada rentang tanggal yang beririsan, lalu stok dikurangi jumlah itu. |
| Coba tambah aturan baru (live coding) | Buat kelas baru yang `implements AturanPeminjaman`, isi `getNamaAturan()` dan `periksa()`, lalu daftarkan di constructor `ValidatorPeminjaman`. |

---

# 15. CATATAN PENTING SEBELUM PRESENTASI

1. **Batas durasi booking & barang.** Baik frontend maupun backend kini konsisten membatasi booking ruangan maksimal **4 jam** berturut-turut (`AturanDurasiMaksimal`, `MAKS_JAM = 4`) dan peminjaman barang maksimal **4 hari** (`MAKS_HARI = 4`).
2. **Dua antarmuka.** Proyek memiliki antarmuka web (React) yang dipakai sekarang dan antarmuka desktop Swing lama yang masih ada di folder `tampilan/`. Jika ditanya, jelaskan bahwa versi web adalah versi utama, sedangkan Swing adalah versi awal.
3. **Data contoh.** Folder `data/` dibuat otomatis saat pertama kali dijalankan. Jika ingin mengulang demo dari awal, hentikan server, hapus isi folder `data/`, lalu jalankan ulang.
4. **Dua sesi login.** Sesi disimpan di `localStorage`. Untuk menguji alur mahasiswa dan petugas bersamaan, gunakan dua tab atau mode Incognito agar sesi tidak bertumpuk.
5. **Server harus hidup.** Frontend tidak bisa mengambil data jika backend belum berjalan. Pastikan port 8080 dan 5173 tidak dipakai aplikasi lain.

---

# 16. RINGKASAN SATU HALAMAN (CHEAT SHEET)

| Pertanyaan | Jawaban |
| --- | --- |
| Aplikasi ini apa? | Sistem peminjaman barang dan booking ruangan kampus |
| Siapa penggunanya? | Mahasiswa, Petugas Sarpras, Dosen Pembina |
| Teknologinya apa? | Java REST API, React + Vite, berkas teks |
| Bagaimana data disimpan? | Enam berkas `.txt` di folder `data/` |
| Berapa aturan bisnisnya? | Sembilan aturan pada validator (R1–R5 dan S1–S4) |
| Konsep OOP di mana? | `Pengguna` dan `Barang` (inheritance, abstraction), `hitungDenda()` (polymorphism), atribut private (encapsulation), `AturanPeminjaman` (interface/strategy) |
| Berapa skenario uji? | 23 skenario, semuanya lulus |
| Cara menjalankan? | `run_server.bat` lalu `run_frontend.bat`, buka `http://localhost:5173` |
| Akun demo? | `petugas/petugas123`, `pembina/pembina123`, `mahasiswa/mahasiswa123` |
| Apa yang harus dihindari saat demo? | Booking lebih dari 4 jam dan lupa menyalakan backend |

> Inti presentasi: tunjukkan bahwa aplikasi ini **bukan sekadar CRUD**, tetapi memiliki aturan otomatis, perhitungan denda, dan penerapan OOP yang jelas lokasinya di setiap berkas.
