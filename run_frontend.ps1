# ============================================================
#  SIPINJAM (PinjamYuk) - Run Frontend Web (PowerShell)
# ============================================================
#  Pakai: ./run_frontend.ps1            -> backend dianggap di port 8080
#         ./run_frontend.ps1 -ApiPort 8081 -> backend di port 8081
# ============================================================
param (
    [int]$ApiPort = 8080
)

Set-Location -Path "$PSScriptRoot\frontend"

if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Host "============================================================" -ForegroundColor Red
    Write-Host "[ERROR] 'npm' / Node.js tidak ditemukan di komputer Anda!" -ForegroundColor Red
    Write-Host "Silakan unduh dan pasang Node.js di: https://nodejs.org/" -ForegroundColor Yellow
    Write-Host "(pilih versi LTS, minimal Node 20.19)" -ForegroundColor Yellow
    Write-Host "============================================================" -ForegroundColor Red
    Read-Host "Tekan Enter untuk keluar..."
    exit 1
}

# node_modules bersifat platform-specific (berisi binary native .node).
# Kalau folder proyek disalin dari Linux/macOS, node_modules lama TIDAK
# bisa dipakai di Windows. Deteksi lalu pasang ulang otomatis.
$perluInstall = $false
if (-not (Test-Path "node_modules")) { $perluInstall = $true }

$adaBinding = (Test-Path "node_modules\@rolldown\binding-win32-x64-msvc") -or
              (Test-Path "node_modules\@rolldown\binding-win32-ia32-msvc") -or
              (Test-Path "node_modules\@rolldown\binding-win32-arm64-msvc")
if (-not $adaBinding) { $perluInstall = $true }

if ($perluInstall) {
    Write-Host "============================================================" -ForegroundColor Cyan
    if (Test-Path "node_modules") {
        Write-Host "  node_modules terdeteksi tidak cocok dengan Windows" -ForegroundColor Yellow
        Write-Host "  (kemungkinan disalin dari Linux/macOS)." -ForegroundColor Yellow
        Write-Host "  Memasang ulang dependensi frontend..." -ForegroundColor Cyan
    } else {
        Write-Host "  Folder node_modules belum ada." -ForegroundColor Cyan
        Write-Host "  Mengunduh dan memasang dependensi frontend..." -ForegroundColor Cyan
    }
    Write-Host "============================================================" -ForegroundColor Cyan

    if (Test-Path "package-lock.json") {
        npm ci
    } else {
        npm install
    }

    if ($LASTEXITCODE -ne 0) {
        Write-Host "[ERROR] Gagal memasang dependensi frontend!" -ForegroundColor Red
        Write-Host "Coba hapus folder node_modules lalu jalankan ulang skrip ini." -ForegroundColor Yellow
        Read-Host "Tekan Enter untuk keluar..."
        exit $LASTEXITCODE
    }
}

# Alamat backend disuntikkan lewat environment variable yang dibaca
# frontend/src/services/api.js (import.meta.env.VITE_API_BASE_URL).
# Jadi port backend dan port yang dipanggil frontend tidak mungkin beda.
$env:VITE_API_BASE_URL = "http://localhost:$ApiPort/api"

Write-Host "============================================================" -ForegroundColor Green
Write-Host "  Menjalankan Frontend Web SIPINJAM (Vite)..." -ForegroundColor Green
Write-Host "  Buka di peramban : http://localhost:5173" -ForegroundColor Green
Write-Host "  Backend dipanggil: $env:VITE_API_BASE_URL" -ForegroundColor Green
Write-Host "  Tekan Ctrl+C untuk berhenti." -ForegroundColor Yellow
Write-Host "============================================================" -ForegroundColor Green

npm run dev
