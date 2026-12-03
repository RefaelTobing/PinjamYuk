# PinjamYuk

Sistem Informasi Peminjaman Inventaris, Sarana Prasarana, dan Ruangan Kampus oleh Mahasiswa.
Final Project Praktikum Pemrograman Berorientasi Objek, D3 Teknik Informatika PSDKU Lamongan.

Aplikasi desktop Java (Swing) untuk mengelola dua jenis sumber daya kampus:

1. **Barang inventaris** (proyektor, pengeras suara, kursi lipat, jas laboratorium, alat praktikum) yang dipinjam pada rentang tanggal, dengan pemeriksaan sisa stok otomatis.
2. **Ruangan** (ruang rapat, aula, ruang kelas) yang dipesan per slot jam, dengan deteksi bentrok jadwal, batas kapasitas, dan denda pembatalan.

## Fitur

- Login tiga peran: mahasiswa, petugas sarana prasarana, dosen pembina.
- Peminjaman barang: katalog + sisa stok per tanggal, keranjang multi-item, persetujuan pembina untuk barang tertentu, verifikasi petugas, serah terima, pengembalian, denda otomatis.
- Booking ruangan: papan jadwal slot 07.00-21.00, penolakan bentrok, batas kapasitas, pembatalan berdenda.
- Aturan kelayakan peminjam dijalankan sebagai sembilan kelas aturan terpisah (R1-R5, S1-S4).
- Riwayat, rekap peminjaman per kategori, tingkat keterlambatan, utilisasi ruangan per jam.
- Penyimpanan berkas teks berpemisah pada folder `data/`, dimuat otomatis saat aplikasi mulai.

## Peran Pengguna & Akun Contoh

PinjamYuk memiliki **3 peran pengguna** (`MAHASISWA`, `PEMBINA`, `PETUGAS`). Data akun contoh berikut dibuat otomatis saat aplikasi pertama kali dijalankan:

| Peran | Username | Kata sandi | Hak Akses Utama |
| --- | --- | --- | --- |
| **Petugas Sarana dan Prasarana** (`PETUGAS`) | `petugas` | `petugas123` | Verifikasi pengajuan & serah terima barang/ruangan, kelola master data, lihat laporan & monitoring |
| **Dosen Pembina** (`PEMBINA`) | `pembina` | `pembina123` | Menyetujui/menolak pengajuan barang khusus yang membutuhkan persetujuan pembina |
| **Mahasiswa** (`MAHASISWA`) | `mahasiswa` | `mahasiswa123` | Meminjam barang inventaris, booking ruangan, melihat riwayat & denda |
| **Mahasiswa kedua** (`MAHASISWA`) | `mahasiswa2` | `mahasiswa123` | Akun mahasiswa tambahan untuk simulasi bentrok jadwal/stok antar pengguna |

> Mahasiswa baru juga dapat mendaftar akun sendiri melalui tab **Daftar** di halaman login Mahasiswa (`/`).

## Cara Mengakses Halaman & Portal Login

Pada versi web (`http://localhost:5173`), masing-masing peran memiliki **portal login terpisah** berdasarkan URL path. Setiap akun hanya bisa masuk melalui portal yang sesuai dengan perannya:

| Peran | URL Portal Login | Halaman / Menu Setelah Login |
| --- | --- | --- |
| **Mahasiswa** | `http://localhost:5173/` | **Katalog Barang**, **Booking Ruangan**, **Riwayat** |
| **Petugas Sarpras** | `http://localhost:5173/login-petugas` | **Verifikasi & Sirkulasi**, **Master Data**, **Laporan & Monitoring** |
| **Dosen Pembina** | `http://localhost:5173/login-pembina` | **Antrean Persetujuan**, **Riwayat** |

> **Tips:** Jika ingin menguji alur persetujuan secara bersamaan (misalnya Mahasiswa mengajukan lalu Petugas/Pembina menyetujui), buka portal masing-masing di tab berbeda atau mode Incognito agar sesi login di `localStorage` tidak saling menimpa.

## Prasyarat

| Kebutuhan | Versi minimal | Cek dengan |
| --- | --- | --- |
| JDK (bukan hanya JRE) | Java 11 | `java -version` dan `javac -version` |
| Node.js + npm | Node 20.19 / 22.12 | `node -v` dan `npm -v` |

- Unduh JDK: <https://adoptium.net/>
- Unduh Node.js LTS: <https://nodejs.org/>
- Di Windows, pastikan opsi **Add to PATH** dicentang saat instalasi.

## Cara Menjalankan

### Opsi 1: Arsitektur Client-Server (Backend Java REST API + Frontend Web Reaktif)

1. **Jalankan Backend Server Java (Port 8080)**

   - **Windows (Command Prompt / double click)**:
     ```cmd
     run_server.bat
     ```
   - **Windows (PowerShell)**:
     ```powershell
     .\run_server.ps1
     ```
   - **Linux / macOS**:
     ```bash
     ./run_server.sh
     ```

   *Health check: `http://localhost:8080/api/health`*

   Alternatif dari folder `frontend/` (otomatis memilih jar / hasil kompilasi yang cocok
   dengan Java terpasang, dan mengompilasi ulang bila perlu):
   ```bash
   cd frontend
   npm run backend
   ```

2. **Jalankan Frontend Web Modern (Port 5173)**

   - **Windows (Command Prompt / double click)**:
     ```cmd
     run_frontend.bat
     ```
   - **Windows (PowerShell)**:
     ```powershell
     .\run_frontend.ps1
     ```
   - **Linux / macOS**:
     ```bash
     ./run_frontend.sh
     ```

   Atau manual:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

   *Buka antarmuka pengguna di peramban: `http://localhost:5173`*

   > **Penting:** folder `frontend/node_modules` bersifat platform-specific. Jangan
   > menyalin folder proyek beserta `node_modules` dari Linux/macOS ke Windows
   > (atau sebaliknya). Skrip `run_frontend.bat` / `run_frontend.ps1` sudah mendeteksi
   > hal ini dan memasang ulang dependensi secara otomatis. Jika menjalankan manual,
   > hapus `node_modules` lalu `npm install` (atau `npm ci`).

3. **Uji Otomatis Seluruh Endpoint REST API**

   - **Linux / macOS** (butuh `bash` + `curl`):
     ```bash
     ./test_api.sh
     ```

---

### Opsi 2: Desktop GUI Lama (Java Swing Monolit)

- **Windows**:
  ```cmd
  run.bat
  ```
- **Linux / macOS**:
  ```bash
  ./run.sh
  ```

Aplikasi harus dijalankan dari folder proyek karena folder `data/` dibaca relatif terhadap direktori kerja.

## Pengujian

Uji skenario unit test (TC-01 s.d. TC-18 + konsep OOP):

- **Windows**:
  ```cmd
  test.bat
  ```
  atau
  ```powershell
  .\test.ps1
  ```
- **Linux / macOS**:
  ```bash
  java -cp out sipinjam.uji.UjiSkenario data-uji
  ```

Program tersebut menjalankan skenario tanpa membuka antarmuka, lalu mencetak status LULUS atau GAGAL untuk setiap skenario. Kode keluar bernilai 1 bila ada skenario yang gagal.

## Troubleshooting

| Gejala | Penyebab | Solusi |
| --- | --- | --- |
| `UnsupportedClassVersionError: ... class file version 70.0` | Jar dibuat dengan JDK lebih baru daripada Java yang terpasang | Jalankan `build.bat` (Windows) atau `./build.sh` (Linux/macOS) untuk mengompilasi ulang, lalu jalankan lagi |
| `'javac' tidak ditemukan` | Hanya JRE yang terpasang, bukan JDK | Pasang JDK 11+ dan pastikan `javac` ada di PATH |
| `Port 8080 sudah dipakai proses lain` | Server lama masih berjalan | Hentikan prosesnya, atau jalankan `run_server.bat --port 8081` lalu set `VITE_API_BASE_URL=http://localhost:8081/api` |
| Login gagal / "Tidak dapat terhubung ke Backend Server Java" | Backend belum aktif atau port berbeda | Pastikan jendela backend masih terbuka dan alamatnya sama dengan `VITE_API_BASE_URL` (default `http://localhost:8080/api`) |
| `Cannot find module '@rolldown/binding-win32-x64-msvc'` | `node_modules` disalin dari Linux/macOS | Hapus `frontend/node_modules`, lalu `npm ci` |
| `npm run backend` langsung berhenti | Java tidak ada di PATH, atau port bentrok | Periksa pesan error; coba `npm run backend -- --port 8081` |

## Struktur paket

```
src/sipinjam/
  AplikasiSipinjam.java    kelas utama (GUI Swing)
  AplikasiServer.java      kelas utama (REST API server)
  KonteksAplikasi.java     perakitan repositori, layanan, penyimpanan
  model/                   entitas dan enum
  aturan/                  antarmuka AturanPeminjaman dan sembilan implementasinya
  layanan/                 logika alur bisnis
  repositori/              koleksi objek
  penyimpanan/             baca-tulis berkas
  api/                     HTTP server, router, handler REST, JSON
  exception/               kesalahan domain
  tampilan/                antarmuka Swing
  uji/                     pengujian skenario
```

## Batasan

- Booking ruangan memakai slot kelipatan satu jam dalam satu hari, 07.00-21.00, tanpa booking berulang dan tanpa integrasi jadwal kuliah.
- Pembayaran denda hanya dicatat sebagai status lunas atau belum lunas.
