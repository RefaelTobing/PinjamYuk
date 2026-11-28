# Panduan Menjalankan Proyek SIPINJAM (PinjamYuk) di Windows

Dokumen ini berisi panduan lengkap untuk menjalankan **Backend (Java REST API)** dan **Frontend (React + Vite)** pada sistem operasi Windows.

---

## 1. Prasyarat Sistem (Wajib Terpasang)

Sebelum menjalankan proyek, pastikan dua perangkat lunak berikut sudah terpasang di Windows dan masuk ke **Environment Variable (`PATH`)**:

1. **Java Development Kit (JDK) minimal versi 11** (disarankan JDK 17 atau JDK 21 LTS).
2. **Node.js minimal versi 20.19 LTS** (sudah termasuk `npm`).

Cek melalui PowerShell / CMD dengan perintah:
```powershell
java -version
javac -version
node -v
npm -v
```
> Jika salah satu perintah di atas tidak dikenali, pasang terlebih dahulu JDK (misalnya dari [Adoptium](https://adoptium.net/)) dan Node.js LTS dari [nodejs.org](https://nodejs.org/), lalu buka ulang jendela terminal.

---

## 2. Cara 1 — Menggunakan PowerShell Secara Langsung (Tanpa `.bat` / `.ps1`)

Buka **2 jendela PowerShell** di folder root proyek (misalnya `D:\Kuliah\PinjamYuk`).

### Langkah A: Menjalankan Backend Java (PowerShell 1)

**Opsi Tercepat (Langsung menjalankan file JAR bawaan):**
```powershell
java "-Dfile.encoding=UTF-8" -jar sipinjam-server.jar
```

**Opsi Compile Manual dari Source Code (`src/`):**
```powershell
New-Item -ItemType Directory -Force -Path out | Out-Null
(Get-ChildItem -Path src -Recurse -Filter *.java).FullName | ForEach-Object { '"' + ($_ -replace '\\', '/') + '"' } | Set-Content -Encoding ASCII sources.txt
javac --release 11 -encoding UTF-8 -d out "@sources.txt"
Remove-Item sources.txt
java "-Dfile.encoding=UTF-8" -cp out sipinjam.AplikasiServer
```
> **Catatan PowerShell:** Tanda kutip pada `"-Dfile.encoding=UTF-8"` dan `"@sources.txt"` **wajib dipertahankan** agar PowerShell tidak salah menafsirkan karakter `.` dan `@`.

Jika berhasil, server Backend akan aktif pada **`http://localhost:8080/api`**. Biarkan jendela PowerShell 1 ini tetap terbuka.

---

### Langkah B: Menjalankan Frontend Web (PowerShell 2)

1. Masuk ke direktori `frontend`:
   ```powershell
   cd frontend
   ```
2. Jika baru pertama kali dijalankan di Windows (atau `node_modules` belum ada / bekas salinan dari Linux/macOS), install dependensi terlebih dahulu:
   ```powershell
   npm install
   ```
3. Jalankan server pengembangan Vite:
   ```powershell
   npm run dev
   ```
4. Buka peramban (Chrome/Edge) dan akses alamat yang tampil di terminal, yaitu:
   **`http://localhost:5173`**

*(Tips: dari dalam folder `frontend`, Anda juga bisa menyalakan backend dengan `npm run backend` di terminal lain).*

---

## 3. Cara 2 — Praktis Lewat Skrip `.bat` (Dobel-Klik)

Jika tidak ingin mengetik perintah di PowerShell:

1. Buka folder proyek di File Explorer.
2. Dobel-klik **`run_server.bat`** untuk menyalakan Backend Java *(tunggu hingga muncul keterangan server berjalan, jangan tutup jendelanya)*.
3. Dobel-klik **`run_frontend.bat`** untuk menyalakan Frontend React *(otomatis memasang `node_modules` versi Windows jika belum ada)*.
4. Buka browser dan akses **`http://localhost:5173`**.

---

## 4. Menjalankan Pengujian Otomatis (`UjiSkenario`)

Untuk memverifikasi 23 skenario uji PBO dan logika bisnis tanpa membuka browser:

* **Lewat PowerShell** *(setelah folder `out` ter-compile)*:
  ```powershell
  java "-Dfile.encoding=UTF-8" -cp out sipinjam.uji.UjiSkenario
  ```
* **Lewat Skrip `.bat`**:
  Dobel-klik **`test.bat`**.

Hasil yang diharapkan: **`LULUS: 23   GAGAL: 0`**.

---

## 5. Akun Demo untuk Login Aplikasi

Pada halaman login (`http://localhost:5173`), tersedia tombol login cepat atau Anda dapat masuk secara manual menggunakan akun berikut:

| Peran | Username | Password |
|---|---|---|
| **Mahasiswa** | `mahasiswa` | `mahasiswa123` |
| **Petugas Sarpras** | `petugas` | `petugas123` |
| **Dosen Pembina** | `pembina` | `pembina123` |

---

## 6. Troubleshooting Masalah Umum di Windows

### A. Error `BindException: Address already in use` (Port 8080 bentrok)
Artinya masih ada proses Java lama yang berjalan di latar belakang atau aplikasi lain memakai port `8080`.
* **Solusi di PowerShell (matikan proses di port 8080):**
  ```powershell
  Get-Process -Id (Get-NetTCPConnection -LocalPort 8080).OwningProcess | Stop-Process -Force
  ```
* **Atau jalankan backend di port lain** (misal `8081`):
  ```powershell
  java "-Dfile.encoding=UTF-8" -jar sipinjam-server.jar --port 8081
  ```
  *(Jika ganti port, buat file `frontend/.env` berisi `VITE_API_BASE_URL=http://localhost:8081/api` lalu restart `npm run dev`).*

### B. Error `vite is not recognized` atau `@rolldown/binding` tidak ditemukan
Terjadi karena folder `node_modules` belum terpasang atau tersalin dari Linux/macOS.
* **Solusi di PowerShell (di dalam folder `frontend`):**
  ```powershell
  Remove-Item -Recurse -Force node_modules
  npm install
  npm run dev
  ```

### C. Koneksi Frontend ke Backend Gagal (`KONEKSI_GAGAL`)
Pastikan jendela terminal Backend Java (`sipinjam-server.jar` / `AplikasiServer`) masih aktif dan belum ditutup, serta berjalan di port `8080`.
