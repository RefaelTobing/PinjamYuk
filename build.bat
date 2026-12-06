@echo off
setlocal enabledelayedexpansion

REM Pindah ke direktori skrip ini berada
cd /d "%~dp0"

REM Argumen --no-pause dipakai saat build.bat dipanggil dari skrip lain
REM (run.bat / test.bat) supaya tidak berhenti menunggu tombol.
set "NO_PAUSE=0"
if /I "%~1"=="--no-pause" set "NO_PAUSE=1"

REM ============================================================
REM  SIPINJAM (PinjamYuk) - Build Script (Windows)
REM  CATATAN PENTING (jangan diubah):
REM  1. Tiap path WAJIB diberi tanda kutip ("...") karena javac memecah
REM     isi @argfile berdasarkan SPASI.
REM  2. Tiap backslash WAJIB diubah jadi '/' karena di dalam @argfile
REM     javac memperlakukan '\' sebagai karakter ESCAPE. Kalau tidak,
REM     path "D:\Kuliah Semester 3\...\AplikasiServer.java" akan dibaca
REM     sebagai "D:Kuliah Semester 3...AplikasiServer.java" dan muncul
REM     error: file not found.
REM  3. Kompilasi memakai --release 11 (bila JDK mendukung) supaya jar
REM     hasil build bisa dibuka di Java 11/17/21/25, bukan hanya di JDK
REM     yang dipakai saat build. Tanpa --release, build di JDK 26
REM     menghasilkan class version 70 yang TIDAK bisa dibuka di JDK 17/21.
REM ============================================================

echo ============================================================
echo   Memeriksa JDK...
echo ============================================================
where javac >nul 2>&1
if !ERRORLEVEL! neq 0 (
    echo ============================================================
    echo [ERROR] 'javac' ^(JDK^) tidak ditemukan di PATH!
    echo Pasang JDK minimal Java 11: https://adoptium.net/
    echo Pastikan opsi "Add to PATH" dicentang saat instalasi.
    echo ============================================================
    if "!NO_PAUSE!"=="0" pause
    exit /b 1
)

REM Deteksi versi javac untuk menentukan apakah --release didukung.
REM Contoh keluaran: "javac 21.0.5" atau "javac 1.8.0_401".
set "JAVAC_FULL=0"
for /f "tokens=2" %%V in ('javac -version 2^>^&1') do set "JAVAC_FULL=%%V"
set "JAVAC_MAJOR=0"
for /f "tokens=1 delims=." %%V in ("!JAVAC_FULL!") do set "JAVAC_MAJOR=%%V"
REM Java 1.x dilaporkan sebagai "1.8.0_xxx" -> anggap Java 8.
if "!JAVAC_MAJOR!"=="1" set "JAVAC_MAJOR=8"
if !JAVAC_MAJOR! LSS 11 (
    set "RELEASE_FLAG="
    echo [INFO] JDK !JAVAC_MAJOR! terdeteksi. Kompilasi tanpa --release.
    echo        Disarankan memakai JDK 11+ agar jar portabel.
) else (
    set "RELEASE_FLAG=--release 11"
    echo [INFO] JDK !JAVAC_MAJOR! terdeteksi. Kompilasi dengan --release 11.
)

echo ============================================================
echo   Membersihkan folder out...
echo ============================================================
if exist out rmdir /s /q out
mkdir out

echo Mengompilasi seluruh sumber Java...
if exist sources.txt del /q sources.txt
for /r "%~dp0src" %%F in (*.java) do (
    set "JSRC=%%~fF"
    set "JSRC=!JSRC:\=/!"
    echo "!JSRC!">>sources.txt
)

if not exist sources.txt (
    echo [ERROR] Tidak ada berkas .java di folder src!
    if "!NO_PAUSE!"=="0" pause
    exit /b 1
)

javac !RELEASE_FLAG! -encoding UTF-8 -d out @sources.txt
set COMPILE_STATUS=!ERRORLEVEL!
if exist sources.txt del /q sources.txt

if !COMPILE_STATUS! neq 0 (
    echo [ERROR] Kompilasi gagal! Periksa error di atas.
    echo         Bila error menyebut "release version 11 not supported",
    echo         pasang JDK 11 atau lebih baru.
    if "!NO_PAUSE!"=="0" pause
    exit /b !COMPILE_STATUS!
)

echo Membuat sipinjam.jar...
jar cfe sipinjam.jar sipinjam.AplikasiSipinjam -C out .

echo Membuat sipinjam-server.jar...
jar cfe sipinjam-server.jar sipinjam.AplikasiServer -C out .

echo ============================================================
echo   Kompilasi Sukses!
echo   - Backend REST API Server  : run_server.bat
echo   - Desktop GUI Lama (Swing) : run.bat
echo   - Frontend Web Reaktif     : cd frontend ^&^& npm run dev
echo ============================================================
if "!NO_PAUSE!"=="0" pause
