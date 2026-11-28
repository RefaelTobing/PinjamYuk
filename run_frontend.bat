@echo off
setlocal enabledelayedexpansion

REM ============================================================
REM  SIPINJAM (PinjamYuk) - Run Frontend Web (Windows)
REM ============================================================

cd /d "%~dp0frontend"

where npm >nul 2>&1
if !ERRORLEVEL! neq 0 (
    echo ============================================================
    echo [ERROR] 'npm' / Node.js tidak ditemukan di sistem Anda!
    echo Silakan unduh dan pasang Node.js terlebih dahulu di:
    echo https://nodejs.org/ ^(pilih versi LTS, minimal Node 20.19^)
    echo ============================================================
    pause
    exit /b 1
)

REM node_modules bersifat platform-specific (berisi binary native .node).
REM Kalau folder proyek disalin dari Linux/macOS, node_modules lama TIDAK
REM bisa dipakai di Windows. Deteksi lalu pasang ulang otomatis.
set "NEED_INSTALL=0"
if not exist "node_modules" set "NEED_INSTALL=1"

set "ADA_BINDING=0"
if exist "node_modules\@rolldown\binding-win32-x64-msvc" set "ADA_BINDING=1"
if exist "node_modules\@rolldown\binding-win32-ia32-msvc" set "ADA_BINDING=1"
if exist "node_modules\@rolldown\binding-win32-arm64-msvc" set "ADA_BINDING=1"
if "!ADA_BINDING!"=="0" set "NEED_INSTALL=1"

if "!NEED_INSTALL!"=="1" (
    echo ============================================================
    if exist "node_modules" (
        echo   node_modules terdeteksi tidak cocok dengan Windows
        echo   ^(kemungkinan disalin dari Linux/macOS^).
        echo   Memasang ulang dependensi frontend...
    ) else (
        echo   Folder node_modules belum ada.
        echo   Mengunduh dan memasang dependensi frontend...
    )
    echo ============================================================

    if exist "package-lock.json" (
        call npm ci
    ) else (
        call npm install
    )

    if !ERRORLEVEL! neq 0 (
        echo [ERROR] Gagal memasang dependensi frontend!
        echo Coba hapus folder node_modules lalu jalankan ulang skrip ini.
        pause
        exit /b !ERRORLEVEL!
    )
)

echo ============================================================
echo   Menjalankan Frontend Web SIPINJAM (Vite)...
echo   Buka di peramban: http://localhost:5173
echo   Tekan Ctrl+C untuk berhenti.
echo ============================================================

call npm run dev
if !ERRORLEVEL! neq 0 (
    pause
)
