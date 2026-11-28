import { spawn, spawnSync } from 'child_process';
import path from 'path';
import fs from 'fs';
import os from 'os';
import zlib from 'zlib';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const jarPath = path.join(rootDir, 'sipinjam-server.jar');
const outDir = path.join(rootDir, 'out');
const mainClass = 'sipinjam.AplikasiServer';
const mainClassFile = path.join(outDir, 'sipinjam', 'AplikasiServer.class');
const srcDir = path.join(rootDir, 'src');
const TARGET_RELEASE = 11;

console.log('============================================================');
console.log('  Memulai SIPINJAM Backend Server (Java)...');
console.log('============================================================');

// ---------------------------------------------------------------------------
// Utilitas: deteksi versi Java dan versi bytecode (.class)
// ---------------------------------------------------------------------------

/** "openjdk version \"25.0.4\"" / "java version \"17.0.9\"" / "javac 21.0.5" -> 25 / 17 / 21 */
function majorFromVersionText(text) {
  const m = text.match(/(?:openjdk|java|javac)\s+version\s+"?(\d+)(?:\.(\d+))?/i)
    || text.match(/javac\s+"?(\d+)(?:\.(\d+))?/i);
  if (!m) return null;
  const utama = Number(m[1]);
  // Java 1.8.0_xxx -> 8
  return utama === 1 ? Number(m[2]) : utama;
}

function javaMajor() {
  const hasil = spawnSync('java', ['-version'], {
    encoding: 'utf8',
    windowsHide: true,
  });
  if (hasil.error) return null;
  return majorFromVersionText(`${hasil.stderr || ''}${hasil.stdout || ''}`);
}

function javacMajor() {
  const hasil = spawnSync('javac', ['-version'], {
    encoding: 'utf8',
    windowsHide: true,
  });
  if (hasil.error) return null;
  return majorFromVersionText(`${hasil.stderr || ''}${hasil.stdout || ''}`);
}

/** Membaca major version dari header berkas .class. Null bila bukan .class valid. */
function classFileMajor(berkas) {
  try {
    const fd = fs.openSync(berkas, 'r');
    const buf = Buffer.alloc(8);
    fs.readSync(fd, buf, 0, 8, 0);
    fs.closeSync(fd);
    if (buf.readUInt32BE(0) !== 0xcafebabe) return null;
    // major version 55 = Java 11, 61 = Java 17, 69 = Java 25, 70 = Java 26
    return buf.readUInt16BE(6) - 44;
  } catch {
    return null;
  }
}

/**
 * Membaca major version Java dari kelas utama di dalam berkas .jar.
 * Jar adalah arsip ZIP. Ukuran data di header lokal bisa 0 (data descriptor),
 * jadi pembacaan memakai Central Directory di akhir arsip. Cukup modul zlib
 * bawaan Node, tanpa dependensi eksternal.
 */
function classMajorFromJar(jar, entryName) {
  let buf;
  try {
    buf = fs.readFileSync(jar);
  } catch {
    return null;
  }

  const SIG_EOCD = 0x06054b50;
  const SIG_CENTRAL = 0x02014b50;
  const SIG_LOKAL = 0x04034b50;

  // End of Central Directory: cari mundur karena bisa ada komentar di belakang.
  let eocd = -1;
  const batasAwal = Math.max(0, buf.length - 22 - 0xffff);
  for (let i = buf.length - 22; i >= batasAwal; i--) {
    if (buf.readUInt32LE(i) === SIG_EOCD) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) return null;

  const jumlahEntri = buf.readUInt16LE(eocd + 10);
  let posisi = buf.readUInt32LE(eocd + 16);

  for (let n = 0; n < jumlahEntri; n++) {
    if (posisi + 46 > buf.length || buf.readUInt32LE(posisi) !== SIG_CENTRAL) return null;

    const metode = buf.readUInt16LE(posisi + 10);
    const ukuranTerkompresi = buf.readUInt32LE(posisi + 20);
    const panjangNama = buf.readUInt16LE(posisi + 28);
    const panjangExtra = buf.readUInt16LE(posisi + 30);
    const panjangKomentar = buf.readUInt16LE(posisi + 32);
    const offsetLokal = buf.readUInt32LE(posisi + 42);
    const nama = buf.toString('utf8', posisi + 46, posisi + 46 + panjangNama);

    posisi += 46 + panjangNama + panjangExtra + panjangKomentar;

    if (nama !== entryName) continue;
    if (offsetLokal + 30 > buf.length || buf.readUInt32LE(offsetLokal) !== SIG_LOKAL) return null;

    const panjangNamaLokal = buf.readUInt16LE(offsetLokal + 26);
    const panjangExtraLokal = buf.readUInt16LE(offsetLokal + 28);
    const mulaiData = offsetLokal + 30 + panjangNamaLokal + panjangExtraLokal;
    if (mulaiData + ukuranTerkompresi > buf.length) return null;

    const potongan = buf.subarray(mulaiData, mulaiData + ukuranTerkompresi);
    let data;
    try {
      if (metode === 0) {
        data = potongan;
      } else if (metode === 8) {
        data = zlib.inflateRawSync(potongan);
      } else {
        return null;
      }
    } catch {
      return null;
    }

    if (data.length < 8 || data.readUInt32BE(0) !== 0xcafebabe) return null;
    return data.readUInt16BE(6) - 44;
  }
  return null;
}

function kumpulkanBerkasJava(folder) {
  const hasil = [];
  const tumpukan = [folder];
  while (tumpukan.length > 0) {
    const sekarang = tumpukan.pop();
    for (const entri of fs.readdirSync(sekarang, { withFileTypes: true })) {
      const lokasi = path.join(sekarang, entri.name);
      if (entri.isDirectory()) {
        tumpukan.push(lokasi);
      } else if (entri.name.endsWith('.java')) {
        hasil.push(lokasi);
      }
    }
  }
  return hasil;
}

// ---------------------------------------------------------------------------
// 1. Pastikan Java tersedia
// ---------------------------------------------------------------------------
const versiJava = javaMajor();
if (versiJava === null) {
  console.error('[ERROR] Perintah "java" tidak ditemukan di PATH!');
  console.error('Pasang JDK/JRE minimal Java 11 lalu buka terminal baru.');
  console.error('Unduh: https://adoptium.net/');
  process.exit(1);
}

// ---------------------------------------------------------------------------
// 2. Pilih cara menjalankan: jar, folder out, atau kompilasi dulu
// ---------------------------------------------------------------------------
const versiJar = fs.existsSync(jarPath)
  ? classMajorFromJar(jarPath, 'sipinjam/AplikasiServer.class')
  : null;
const versiOut = fs.existsSync(mainClassFile) ? classFileMajor(mainClassFile) : null;

const jarBisaDipakai = versiJar !== null && versiJar <= versiJava;
const outBisaDipakai = versiOut !== null && versiOut <= versiJava;

if (versiJar !== null && !jarBisaDipakai) {
  console.warn(
    `[PERINGATAN] sipinjam-server.jar dibuat untuk Java ${versiJar}, ` +
    `sedangkan Java terpasang versi ${versiJava}.`
  );
}

let args;
let cara;

if (jarBisaDipakai) {
  cara = `jar (${path.basename(jarPath)})`;
  args = ['-Dfile.encoding=UTF-8', '-jar', jarPath];
} else if (outBisaDipakai) {
  cara = 'folder out (hasil kompilasi lokal)';
  args = ['-Dfile.encoding=UTF-8', '-cp', outDir, mainClass];
} else {
  // Tidak ada jar/out yang cocok dengan Java terpasang -> kompilasi ulang dari src.
  const versiJavac = javacMajor();
  if (versiJavac === null) {
    console.error('[ERROR] Tidak ada sipinjam-server.jar / folder out yang cocok,');
    console.error('        dan perintah "javac" (JDK) tidak ditemukan untuk kompilasi ulang.');
    console.error('Pasang JDK (bukan hanya JRE) minimal Java 11: https://adoptium.net/');
    process.exit(1);
  }

  const berkasJava = kumpulkanBerkasJava(srcDir);
  if (berkasJava.length === 0) {
    console.error(`[ERROR] Tidak ada berkas .java di folder ${srcDir}`);
    process.exit(1);
  }

  console.log(`[INFO] Mengompilasi ${berkasJava.length} berkas Java dari src/ ...`);
  fs.mkdirSync(outDir, { recursive: true });

  const argFile = path.join(os.tmpdir(), `sipinjam-sources-${process.pid}.txt`);
  // javac membaca @argfile: setiap path diberi kutip dan '\' diubah ke '/'
  // supaya path berspasi (mis. "D:\Kuliah Semester 3\...") tidak terpecah.
  const isiArgFile = berkasJava
    .map((berkas) => `"${berkas.replace(/\\/g, '/')}"`)
    .join('\n');
  fs.writeFileSync(argFile, isiArgFile + '\n', 'utf8');

  const argKompilasi = [];
  if (versiJavac >= TARGET_RELEASE) {
    argKompilasi.push('--release', String(TARGET_RELEASE));
  }
  argKompilasi.push('-encoding', 'UTF-8', '-d', outDir, `@${argFile}`);

  const kompilasi = spawnSync('javac', argKompilasi, {
    stdio: 'inherit',
    windowsHide: true,
  });
  fs.rmSync(argFile, { force: true });

  if (kompilasi.status !== 0) {
    console.error('[ERROR] Kompilasi Java gagal. Periksa pesan error di atas.');
    process.exit(kompilasi.status || 1);
  }

  cara = 'folder out (baru dikompilasi)';
  args = ['-Dfile.encoding=UTF-8', '-cp', outDir, mainClass];
}

// ---------------------------------------------------------------------------
// 3. Jalankan server
// ---------------------------------------------------------------------------
console.log(`[INFO] Java ${versiJava} terdeteksi. Menjalankan backend dari ${cara}.`);
console.log('');

const proc = spawn('java', [...args, ...process.argv.slice(2)], {
  cwd: rootDir,
  stdio: 'inherit',
  shell: false,
  windowsHide: false,
});

proc.on('error', (err) => {
  console.error('[ERROR] Gagal mengeksekusi Java:', err.message);
  console.error('Pastikan Java (JRE / JDK) sudah terpasang dan ada di PATH sistem.');
  process.exit(1);
});

proc.on('exit', (code, signal) => {
  if (signal) {
    console.log(`\n[INFO] Backend dihentikan (sinyal ${signal}).`);
    return;
  }
  if (code !== 0) {
    console.error(`\n[ERROR] Backend berhenti dengan kode ${code}.`);
    console.error('Periksa pesan di atas. Bila port bentrok, coba: npm run backend -- --port 8081');
  } else {
    console.log('\n[INFO] Backend telah berhenti.');
  }
  process.exitCode = code ?? 0;
});
