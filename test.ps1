# SIPINJAM (PinjamYuk) - Pengujian Otomatis (PowerShell)
Set-Location -Path $PSScriptRoot

Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  SIPINJAM (PinjamYuk) - Pengujian Otomatis (Windows)" -ForegroundColor Cyan
Write-Host "  Menguji 23 Skenario Unit Test dan Logika PBO" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan

if (-not (Get-Command java -ErrorAction SilentlyContinue)) {
    Write-Host "[ERROR] Java tidak ditemukan di PATH!" -ForegroundColor Red
    Write-Host "Silakan pasang JDK (minimal Java 11)." -ForegroundColor Yellow
    Exit 1
}

if (-not (Test-Path "out\sipinjam\uji\UjiSkenario.class")) {
    Write-Host "Mengompilasi project terlebih dahulu..." -ForegroundColor Yellow
    & .\build.bat --no-pause
}

Write-Host "`nMenjalankan Uji Skenario...`n" -ForegroundColor Green
java "-Dfile.encoding=UTF-8" -cp out sipinjam.uji.UjiSkenario
