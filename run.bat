@echo off
setlocal enabledelayedexpansion

REM Pindah ke direktori skrip ini berada
cd /d "%~dp0"

REM ============================================================
REM  SIPINJAM (PinjamYuk) - Run Desktop GUI (Windows)
REM ============================================================

if exist sipinjam.jar (
    java -Dfile.encoding=UTF-8 -jar sipinjam.jar
    set "RUN_STATUS=!ERRORLEVEL!"
) else (
    if not exist out (
        echo Folder out tidak ditemukan. Menjalankan build.bat...
        call build.bat --no-pause
        if !ERRORLEVEL! neq 0 exit /b !ERRORLEVEL!
    )
    java -Dfile.encoding=UTF-8 -cp out sipinjam.AplikasiSipinjam
    set "RUN_STATUS=!ERRORLEVEL!"
)

if !RUN_STATUS! neq 0 (
    echo.
    echo ============================================================
    echo [ERROR] Aplikasi desktop gagal dijalankan ^(kode !RUN_STATUS!^).
    echo Bila muncul "UnsupportedClassVersionError", jar dibuat dengan
    echo Java yang lebih baru dari Java terpasang. Jalankan:
    echo     build.bat
    echo untuk mengompilasi ulang dengan JDK yang ada.
    echo ============================================================
    pause
)

endlocal & exit /b %RUN_STATUS%
