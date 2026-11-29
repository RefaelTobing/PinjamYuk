# Plan Presentasi Final Project PBO — SIPINJAM (PinjamYuk)

> **Mata Kuliah:** Praktikum Pemrograman Berorientasi Objek (PBO)  
> **Program Studi:** D3 Teknik Informatika PSDKU Lamongan  
> **Bahasa:** Java (Backend REST API + File Handling) & React (Antarmuka Web)  
> **Target Durasi Presentasi + Demo:** ±10–12 menit (plus sesi tanya jawab & *live coding*)

---

## 1. Pembagian Peran Kelompok (Maksimal 3 Anggota)

Karena dosen menilai **pemahaman individu (10%)** dan **presentasi/demo (10%)**, setiap anggota wajib mendapat porsi bicara yang seimbang serta memahami kode yang dijelaskan:

| Anggota | Fokus Materi | Slide yang Dibawakan | Bagian Kode yang Dikuasai |
|---|---|---|---|
| **Anggota 1** | Latar belakang, Arsitektur, UML & Konsep OOP (Abstraction, Inheritance, Encapsulation, Polymorphism) | Slide 1 – 6 | `sipinjam.model` (`Barang`, `Pengguna`, `Ruangan`, `BookingRuangan`, `Peminjaman`) |
| **Anggota 2** | Logika Bisnis, 9 Aturan Validasi, Exception Handling, Collection & File Handling | Slide 7 – 9 | `sipinjam.aturan`, `sipinjam.layanan`, `sipinjam.exception`, `sipinjam.penyimpanan` |
| **Anggota 3** | Pengujian Otomatis (`UjiSkenario`), Demo Aplikasi Langsung & Penutup | Slide 10 – 12 + Live Demo | `sipinjam.uji.UjiSkenario`, `AplikasiServer`, dan alur UI Web |

---

## 2. Rincian Isi Slide PPT (12 Slide)

### Slide 1 — Judul & Identitas Kelompok
- **Judul:** SIPINJAM (PinjamYuk) — Sistem Informasi Peminjaman Inventaris & Booking Ruangan Kampus
- **Subjudul:** Final Project Praktikum Pemrograman Berorientasi Objek
- **Instansi:** Program Studi D3 Teknik Informatika — PSDKU Lamongan
- **Daftar Anggota:** Nama & NIM Anggota 1, 2, dan 3

---

### Slide 2 — Latar Belakang & Rumusan Masalah
- **Permasalahan di Kampus:**
  - Peminjaman barang inventaris (proyektor, pengeras suara, kursi, jas lab, mikroskop) dan pemesanan ruangan kampus (Laboratorium, Studio, Ruang Kelas) masih rawan **bentrok jadwal**, **stok tidak terpantau**, dan **keterlambatan pengembalian**.
  - Belum ada pembedaan alur persetujuan untuk barang biasa vs barang khusus yang membutuhkan persetujuan dosen pembina.
- **Tujuan Aplikasi:**
  - Membangun aplikasi berbasis Java dengan prinsip OOP yang modular untuk mengelola katalog inventaris, booking ruangan per slot jam, persetujuan berjenjang, serta perhitungan denda otomatis.

---

### Slide 3 — Solusi & Arsitektur Sistem
- **Arsitektur Aplikasi:**
  - **Backend Java (`AplikasiServer`):** HTTP REST API di port `8080`, logika bisnis OOP, validasi aturan, dan penyimpanan berkas teks (`data/*.txt`).
  - **Frontend Web (React + Vite):** Antarmuka pengguna modern untuk `Mahasiswa`, `DosenPembina`, dan `PetugasSarpras`.
- **Struktur Package Java (`src/sipinjam/`):**
  - `model` — Entitas domain & hierarki OOP
  - `aturan` — 9 kelas aturan validasi peminjaman
  - `layanan` — Logika bisnis peminjaman, booking, ketersediaan, denda, rekap
  - `repositori` — Pengelolaan koleksi objek di memori
  - `penyimpanan` — Baca/tulis berkas teks (`PenyimpananData`)
  - `exception` — Penanganan kesalahan spesifik domain
  - `api` — Router & handler HTTP JSON
  - `uji` — Pengujian otomatis (`UjiSkenario`)

---

### Slide 4 — Aktor & Use Case Utama
- **3 Peran Pengguna (`Peran`):**
  1. **Mahasiswa:** Melihat katalog barang & stok, mengajukan peminjaman barang, memeriksa jadwal 14 slot ruangan (`07.00–21.00 WIB`), mengajukan booking ruangan, melihat riwayat & denda.
  2. **Dosen Pembina:** Memeriksa dan menyetujui/menolak pengajuan peminjaman barang yang berlabel **perlu persetujuan** (contoh: proyektor, mikroskop, pengeras suara).
  3. **Petugas Sarpras:** Mengelola master data barang & ruangan, memverifikasi peminjaman/booking, mencatat serah terima, pengembalian, kondisi barang, serta pelunasan denda.

---

### Slide 5 — Desain Class Diagram & Relasi Utama
*(Sisipkan gambar Class Diagram dari dokumentasi proyek)*
- **Hierarki `Barang` (Abstract):**
  - `BarangElektronik`, `BarangFurnitur`, `AlatLaboratorium`, `Ruangan`
- **Hierarki `Pengguna` (Abstract):**
  - `Mahasiswa`, `DosenPembina`, `PetugasSarpras`
- **Transaksi & Jadwal:**
  - `Peminjaman` memiliki daftar `DetailPeminjaman`
  - `BookingRuangan` terhubung ke `Ruangan`, `Mahasiswa`, dan `SlotWaktu`
  - `Pengembalian` menghasilkan `RincianDenda`

---

### Slide 6 — Implementasi OOP (1): Abstraction & Inheritance (Bobot 30%)
- **Abstraction:**
  - `public abstract class Barang` mendefinisikan kontrak `getJenisBarang()`, `tarifHarian()`, dan `biayaKondisi(KondisiBarang)`.
  - `public abstract class Pengguna` mendefinisikan `getPeran()`.
  - `interface AturanPeminjaman` mendefinisikan `periksa(KonteksPengajuan)`.
- **Inheritance:**
  - `BarangElektronik`, `BarangFurnitur`, `AlatLaboratorium`, dan `Ruangan` mewarisi atribut dan method umum dari `Barang`.
  - `Mahasiswa`, `DosenPembina`, dan `PetugasSarpras` mewarisi atribut identitas dari `Pengguna`.

---

### Slide 7 — Implementasi OOP (2): Encapsulation & Polymorphism (Bobot 30%)
- **Encapsulation:**
  - Seluruh atribut entitas bersifat `private` (contoh: `kode`, `stok`, `hargaSatuan` pada `Barang`; `kapasitas` pada `Ruangan`; `password` pada `Pengguna`).
  - Perubahan data hanya melalui *constructor* dan *setter* dengan validasi (contoh: stok tidak boleh negatif, kapasitas ruangan harus `> 0`).
- **Polymorphism:**
  - **Overriding pada `Barang`:** `hitungDenda()` memanggil `tarifHarian()` dan `biayaKondisi()` yang perilakunya berbeda di tiap subclass tanpa `if/else` jenis barang.
  - **Overriding `dikelolaPerSlot()`:** mengembalikan `true` pada `Ruangan` dan `false` pada barang inventaris.
  - **Polimorfisme Interface pada `ValidatorPeminjaman`:** menjalankan `List<AturanPeminjaman>` (9 aturan) dalam satu perulangan `aturan.periksa(konteks)`.

---

### Slide 8 — Exception Handling, Collection & File Handling
- **Exception Handling (`sipinjam.exception`):**
  - Menggunakan *custom exception* turunan `AturanDilanggarException`: `StokTidakCukupException`, `BentrokJadwalException`, `DiLuarJamOperasionalException`, `KapasitasTerlampauiException`, `AksesDitolakException`, `DataTidakDitemukanException`, `FormatBerkasException`.
- **Collection Framework:**
  - Penggunaan `ArrayList` dan `List` di `RepositoriBarang`, `RepositoriPeminjaman`, `RepositoriBooking`, `RepositoriPengguna`, serta `ValidatorPeminjaman`.
- **File Handling (`PenyimpananData`):**
  - Menyimpan dan memuat 6 berkas teks di folder `data/`: `pengguna.txt`, `kategori.txt`, `barang.txt`, `peminjaman.txt`, `detail_peminjaman.txt`, dan `booking_ruangan.txt`.
  - Baris berkas yang rusak dilewati dengan aman agar aplikasi tetap berjalan.

---

### Slide 9 — Fitur Utama & Aturan Bisnis Kampus PSDKU Lamongan
- **Daftar Ruangan Kampus yang Diimplementasikan:**
  - **Laboratorium:** `PSDKU-LA.L-104` (Lab Pemrograman, Lt. 1), `PSDKU-LA.L-105` (Lab Multimedia, Lt. 1), `PSDKU-LA.L-205` (Lab Jaringan, Lt. 2)
  - **Studio:** `PSDKU-LA.S-204` (Studio Multimedia, Lt. 2)
  - **Kelas:** `PSDKU-LA.K-201`, `PSDKU-LA.K-202`, `PSDKU-LA.K-203` (Lt. 2)
- **Aturan Validasi Otomatis:**
  - Peminjaman barang minimal **H-1**, booking ruangan minimal **H-3**.
  - Jam operasional ruangan **07.00–21.00 WIB** (14 slot per jam), maksimal **6 jam** per pengajuan.
  - Maksimal **2 pengajuan aktif** per mahasiswa dan ditolak jika masih memiliki tunggakan denda.
  - Pembatalan booking kurang dari H-1 dikenai **denda Rp50.000**.

---

### Slide 10 — Pengujian Sistem (`UjiSkenario.java`)
- **Pengujian Otomatis (23 Skenario Uji — 100% Lulus):**
  - **TC-01 s.d. TC-18:** Login, pengecekan stok bertumpang tindih, batas 2 pengajuan aktif, persetujuan pembina, denda keterlambatan & kerusakan, batas H-1/H-3, bentrok slot & slot bersebelahan, jam operasional, kapasitas ruangan, denda pembatalan, simpan/muat ulang, dan ketahanan terhadap baris berkas rusak.
  - **OOP-1 s.d. OOP-4:** Verifikasi *polymorphism* `tarifHarian()`, *overriding* `dikelolaPerSlot()`, aturan tumpang tindih slot, dan eksekusi 9 aturan validator.
- **Screenshot UI Aplikasi:**
  *(Sisipkan screenshot halaman Login, Katalog Barang, Booking Ruangan PSDKU-LA, dan Dashboard Petugas)*

---

### Slide 11 — Skenario Live Demo (3–4 Menit)
1. **Login sebagai `mahasiswa`:**
   - Buka **Katalog Barang**, ajukan peminjaman proyektor (`PJK-01`).
   - Buka **Booking Ruangan**, filter kategori (`Laboratorium`, `Studio`, `Kelas`), pilih `PSDKU-LA.L-104`, pilih slot jam, lalu ajukan booking.
   - *(Opsional tunjukkan validasi)*: coba isi jumlah peserta melebihi kapasitas ruangan agar terlihat penanganan error.
2. **Login sebagai `pembina` / `petugas`:**
   - Setujui pengajuan barang & booking ruangan.
   - Kembali cek jadwal slot ruangan → slot yang disetujui otomatis berstatus **Terisi**.
3. **Verifikasi Terminal:**
   - Jalankan `java -cp out sipinjam.uji.UjiSkenario` → tampil `LULUS: 23   GAGAL: 0`.

---

### Slide 12 — Kesimpulan & Penutup
- **Kesimpulan:**
  - Aplikasi SIPINJAM berhasil mengimplementasikan seluruh konsep wajib PBO (*Class/Object, Constructor, Encapsulation, Inheritance, Polymorphism, Abstraction, Exception Handling, Collection,* dan *File Handling*) ke dalam studi kasus nyata peminjaman & booking ruangan kampus.
- **Saran Pengembangan:**
  - Migrasi penyimpanan ke database relasional (MySQL/PostgreSQL), notifikasi pengingat jadwal, dan integrasi SSO kampus.

---

## 3. Checklist Persiapan Sebelum Hari-H
- [ ] Pastikan backend (`AplikasiServer`) dan frontend (`npm run dev` / `dist`) berjalan lancar sebelum giliran presentasi.
- [ ] Siapkan **Video Demonstrasi (5–10 menit)** sesuai urutan Slide 1–11 sebagai cadangan & syarat pengumpulan.
- [ ] Pastikan **Laporan Final Project (BAB I–V)** sinkron dengan nama class dan diagram di PPT.
- [ ] Latihan **Tanya Jawab & Live Coding** per anggota:
  - Mampu menunjukkan file `Barang.java` (Abstract & Polymorphism), `ValidatorPeminjaman.java` (Interface & Collection), dan `PenyimpananData.java` (File Handling).
  - Siap melakukan perubahan sederhana jika diminta dosen (misal: menambah ruangan baru di `data/barang.txt` atau mengubah tarif denda di subclass `Barang`).
