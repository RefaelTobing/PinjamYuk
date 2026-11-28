@echo off
setlocal enabledelayedexpansion

REM Pindah ke direktori skrip ini berada
cd /d "%~dp0"

echo ============================================================
echo   SIPINJAM (PinjamYuk) - Pengujian Otomatis (Windows)
echo   Menguji 23 Skenario Unit Test dan Logika PBO
echo ============================================================

REM Periksa apakah Java terpasang
where java >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Perintah 'java' tidak ditemukan di PATH!
    echo Silakan pasang JDK (minimal Java 11) terlebih dahulu.
    pause
    exit /b 1
)

REM Jika folder out belum ada atau belum dicompile, compile dulu
if not exist "out\sipinjam\uji\UjiSkenario.class" (
    echo Menyiapkan dan mengompilasi program uji...
    call build.bat --no-pause
    if !ERRORLEVEL! neq 0 (
        echo [ERROR] Gagal mengompilasi!
        pause
        exit /b 1
    )
)

echo.
echo Menjalankan Uji Skenario...
java -Dfile.encoding=UTF-8 -cp out sipinjam.uji.UjiSkenario
echo.

pause
