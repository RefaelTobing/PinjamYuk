#!/usr/bin/env bash
set -e

PORT=8080
DATA_DIR="data"

while [[ "$#" -gt 0 ]]; do
    case $1 in
        --port) PORT="$2"; shift ;;
        --data) DATA_DIR="$2"; shift ;;
        *) echo "Unknown parameter: $1"; exit 1 ;;
    esac
    shift
done

echo "Menyusun (compile) backend Java SIPINJAM..."
mkdir -p out

# Target bytecode 11 supaya hasil kompilasi tetap portabel antar versi JDK.
JAVAC_MAJOR=$(javac -version 2>&1 | sed -E 's/^javac ([0-9]+).*/\1/')
RELEASE_FLAG=""
if [ "${JAVAC_MAJOR:-0}" -ge 11 ] 2>/dev/null; then
    RELEASE_FLAG="--release 11"
fi
javac ${RELEASE_FLAG} -encoding UTF-8 -d out $(find src -name "*.java")

echo "Menjalankan SIPINJAM Backend Server pada port ${PORT}..."
exec java -cp out sipinjam.AplikasiServer --port "${PORT}" --data "${DATA_DIR}"
