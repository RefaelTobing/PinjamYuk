import React, { useState, useMemo } from 'react';
import {
  ChevronRight, ArrowLeft, Tv,
  Microscope, Speaker, Armchair, Mic, Camera, Package,
  AlertTriangle, ShieldCheck, KeyRound
} from 'lucide-react';
import { formatRupiah, formatRentang } from '../../services/api';

/**
 * Resolusi Ikon Visual Berdasarkan Kode / Kategori / Nama Barang
 */
function getBarangIcon(barang, size = 26) {
  const str = `${barang.kode} ${barang.nama} ${barang.kategori} ${barang.jenis}`.toLowerCase();
  if (str.includes('proy') || str.includes('projector') || str.includes('layar') || str.includes('tv')) {
    return <Tv size={size} strokeWidth={2} className="text-blue-600" />;
  }
  if (str.includes('mikro') || str.includes('lab') || str.includes('jas')) {
    return <Microscope size={size} strokeWidth={2} className="text-blue-600" />;
  }
  if (str.includes('pengeras') || str.includes('speaker') || str.includes('sound')) {
    return <Speaker size={size} strokeWidth={2} className="text-blue-600" />;
  }
  if (str.includes('kursi') || str.includes('meja') || str.includes('furnitur')) {
    return <Armchair size={size} strokeWidth={2} className="text-blue-600" />;
  }
  if (str.includes('mic') || str.includes('audio') || str.includes('suara')) {
    return <Mic size={size} strokeWidth={2} className="text-blue-600" />;
  }
  if (str.includes('kamera') || str.includes('camera') || str.includes('foto') || str.includes('video')) {
    return <Camera size={size} strokeWidth={2} className="text-blue-600" />;
  }
  return <Package size={size} strokeWidth={2} className="text-blue-600" />;
}

const GAMBAR_BARANG = {
  'MMB-01': '/images/barang/kamera.jpg',
  'MMB-02': '/images/barang/tripod.jpg',
  'MMB-03': '/images/barang/ledlighting.jpg',
  'MMB-04': '/images/barang/wirelesmicrophone.png',
  'MMB-05': '/images/barang/capturecard.jpg',
  'MMB-06': '/images/barang/proyektor.png',
  'TI-01': '/images/barang/mikrotik.png',
  'TI-02': '/images/barang/kabella.jpg',
  'TI-03': '/images/barang/crimpingtool.jpg',
  'TI-04': '/images/barang/kabelhdmi.jpg'
};

function isSharedProyektor(b) {
  return b?.kode === 'MMB-06' || (b?.nama || '').trim().toLowerCase() === 'proyektor';
}

function getKategoriLabelBarang(b) {
  if (isSharedProyektor(b)) return 'Umum (MMB & TI)';
  return b?.kategori || b?.jenis || 'Umum';
}

function addDaysStr(dateStr, days) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function diffDays(startStr, endStr) {
  if (!startStr || !endStr) return 0;
  return Math.round((new Date(endStr) - new Date(startStr)) / (1000 * 60 * 60 * 24));
}

export default function KatalogInventaris({
  user,
  barangList = [],
  ruanganList = [],
  ruanganKelas = '',
  onRuanganChange,
  tglMulai,
  tglSelesai,
  onDateChange,
  onSubmitPeminjaman,
  showToast,
  activeLoanCount = 0,
  totalUnpaidFines = 0,
  loading = false
}) {
  const [kategoriFilter, setKategoriFilter] = useState('ALL');
  const [selectedKode, setSelectedKode] = useState(null);
  const [jumlahPinjam, setJumlahPinjam] = useState(1);
  const [keperluan, setKeperluan] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Ambil daftar kategori unik dari inventaris barang (kecuali ruangan)
  const kategoriOptions = useMemo(() => {
    const set = new Set();
    barangList.forEach((b) => {
      if (b.jenis === 'RUANGAN' || b.dikelolaPerSlot) return;
      if (b.kategori) set.add(b.kategori);
    });
    return Array.from(set);
  }, [barangList]);

  // Filter barang secara lokal dan reaktif
  const filteredBarang = useMemo(() => {
    return barangList.filter((b) => {
      if (b.jenis === 'RUANGAN' || b.dikelolaPerSlot) return false;
      if (kategoriFilter !== 'ALL') {
        if (isSharedProyektor(b)) return true;
        const matchKat = b.kategori?.toLowerCase() === kategoriFilter.toLowerCase();
        if (!matchKat) return false;
      }
      return true;
    });
  }, [barangList, kategoriFilter]);

  // Selalu sinkronkan barang terpilih dengan stok terbaru dari barangList
  const selectedBarang = useMemo(() => {
    if (!selectedKode) return null;
    return barangList.find((b) => b.kode === selectedKode) || null;
  }, [barangList, selectedKode]);

  const openDetailBarang = (barang) => {
    setSelectedKode(barang.kode);
    setJumlahPinjam(1);
    setKeperluan('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDetailSubmit = async (e) => {
    e.preventDefault();
    if (!selectedBarang) return;

    const durasi = diffDays(tglMulai, tglSelesai);
    if (durasi < 0) {
      if (showToast) showToast('Tanggal kembali tidak boleh sebelum tanggal mulai', 'error');
      return;
    }
    if (durasi > 4) {
      if (showToast) showToast('Durasi peminjaman barang maksimal 4 hari', 'error');
      return;
    }

    const sisaStok = selectedBarang.stokTersedia !== undefined ? selectedBarang.stokTersedia : selectedBarang.stok;
    if (sisaStok <= 0 || jumlahPinjam > sisaStok) {
      if (showToast) showToast('Stok barang tidak mencukupi untuk tanggal yang dipilih', 'error');
      return;
    }

    if (!keperluan.trim()) {
      if (showToast) showToast('Harap isi deskripsi keperluan peminjaman', 'error');
      return;
    }

    if (!ruanganKelas) {
      if (showToast) showToast('Pilih ruangan/kelas yang akan dibuka satpam', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitPeminjaman({
        kodeBarang: selectedBarang.kode,
        jumlah: Number(jumlahPinjam),
        keperluan: keperluan.trim(),
        tanggalMulai: tglMulai,
        tanggalSelesai: tglSelesai,
        kodeRuangan: ruanganKelas
      });
      setSelectedKode(null);
      setKeperluan('');
      setJumlahPinjam(1);
    } catch (err) {
      if (showToast) showToast(err.message || 'Gagal mengajukan peminjaman barang', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // =========================================================
  // TAMPILAN 2: HALAMAN DETAIL BARANG & FORM PEMINJAMAN
  // =========================================================
  if (selectedBarang) {
    const sisaStok = selectedBarang.stokTersedia !== undefined ? selectedBarang.stokTersedia : selectedBarang.stok;
    const totalStok = selectedBarang.stok || 1;
    const isBlocked = totalUnpaidFines > 0 || activeLoanCount >= 2 || sisaStok <= 0;

    return (
      <div className="w-full">
        <button
          type="button"
          onClick={() => setSelectedKode(null)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-blue-700 bg-white border border-slate-200 hover:border-blue-200 px-3.5 py-2 rounded-xl mb-5 transition cursor-pointer shadow-2xs"
        >
          <ArrowLeft size={15} />
          <span>Kembali ke Katalog Barang</span>
        </button>

        {/* Kartu Ringkasan Detail Barang */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs mb-8 flex flex-col md:flex-row gap-6 items-start">
          <div className="w-full md:w-56 aspect-square bg-white rounded-2xl border border-slate-100 flex items-center justify-center shrink-0 relative overflow-hidden">
            {selectedBarang.perluPersetujuan && (
              <span className="absolute top-3 right-3 z-10 bg-amber-50 text-amber-800 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-amber-200">
                Perlu Pembina
              </span>
            )}
            {GAMBAR_BARANG[selectedBarang.kode] ? (
              <img
                src={GAMBAR_BARANG[selectedBarang.kode]}
                alt={selectedBarang.nama}
                className="w-full h-full object-contain p-3"
              />
            ) : (
              <div className="w-16 h-16 bg-white rounded-2xl shadow-xs border border-slate-200/70 flex items-center justify-center">
                {getBarangIcon(selectedBarang, 32)}
              </div>
            )}
          </div>

          <div className="flex-1 w-full">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-mono">
                {selectedBarang.kode}
              </span>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
                {getKategoriLabelBarang(selectedBarang)}
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight mb-2">
              {selectedBarang.nama}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mb-5">
              {selectedBarang.perluPersetujuan
                ? 'Barang ini memerlukan persetujuan Dosen Pembina sebelum diverifikasi oleh Petugas Sarpras.'
                : 'Barang ini langsung diverifikasi oleh Petugas Sarpras tanpa persetujuan Dosen Pembina.'}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-100 text-xs">
              <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-100">
                <span className="text-slate-400 block mb-0.5">Sisa Stok ({formatRentang(tglMulai, tglSelesai)})</span>
                <span className={`text-sm font-extrabold ${sisaStok > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {sisaStok} / {totalStok} Unit
                </span>
              </div>
              <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-100">
                <span className="text-slate-400 block mb-0.5">Denda Keterlambatan</span>
                <span className="text-sm font-extrabold text-slate-800">
                  {formatRupiah(selectedBarang.tarifHarian || 10000)} / hari
                </span>
              </div>
              <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-100">
                <span className="text-slate-400 block mb-0.5">Alur Persetujuan</span>
                <span className="text-sm font-extrabold text-slate-800 flex items-center gap-1">
                  <ShieldCheck size={15} className="text-blue-600" />
                  {selectedBarang.perluPersetujuan ? 'Pembina → Petugas' : 'Langsung Petugas'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Form Pengajuan Peminjaman Langsung */}
        <form
          onSubmit={handleDetailSubmit}
          className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6"
        >
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-base font-extrabold text-slate-900">
              Formulir Peminjaman Barang
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Tentukan rentang tanggal pinjam (minimal H-1), jumlah unit, dan keperluan kegiatan.
            </p>
          </div>

          {totalUnpaidFines > 0 && (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-center gap-3 text-xs text-rose-800 font-semibold">
              <AlertTriangle size={18} className="text-rose-600 shrink-0" />
              <span>
                Anda masih memiliki tunggakan denda sebesar {formatRupiah(totalUnpaidFines)}. Lunasi terlebih dahulu di Petugas Sarpras untuk mengajukan pinjaman baru.
              </span>
            </div>
          )}

          {activeLoanCount >= 2 && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-3 text-xs text-amber-900 font-semibold">
              <AlertTriangle size={18} className="text-amber-600 shrink-0" />
              <span>
                Batas maksimal 2 pengajuan aktif sudah tercapai ({activeLoanCount}/2).
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Tanggal Mulai Pinjam
              </label>
              <input
                type="date"
                value={tglMulai}
                onChange={(e) => {
                  const newStart = e.target.value;
                  const maxEnd = addDaysStr(newStart, 4);
                  let newEnd = tglSelesai < newStart ? newStart : tglSelesai;
                  if (newEnd > maxEnd) newEnd = maxEnd;
                  onDateChange(newStart, newEnd);
                }}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-600"
                required
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Tanggal Batas Kembali
                </label>
                <span className="text-[11px] font-semibold text-blue-700">
                  {Math.max(1, diffDays(tglMulai, tglSelesai))} hari (Maks. 4 hari)
                </span>
              </div>
              <input
                type="date"
                value={tglSelesai}
                min={tglMulai}
                max={addDaysStr(tglMulai, 4)}
                onChange={(e) => onDateChange(tglMulai, e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-600"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Jumlah Unit (Maks. {sisaStok} Unit)
              </label>
              <div className="flex items-center justify-between border border-slate-200 rounded-xl overflow-hidden bg-white">
                <button
                  type="button"
                  disabled={jumlahPinjam <= 1}
                  onClick={() => setJumlahPinjam((q) => Math.max(1, q - 1))}
                  className="px-4 py-2 text-blue-700 hover:bg-blue-50 font-bold text-base disabled:opacity-40 cursor-pointer"
                >
                  －
                </button>
                <span className="text-sm font-extrabold text-slate-900">
                  {sisaStok <= 0 ? 0 : jumlahPinjam} Unit
                </span>
                <button
                  type="button"
                  disabled={jumlahPinjam >= sisaStok || sisaStok <= 0}
                  onClick={() => setJumlahPinjam((q) => Math.min(sisaStok, q + 1))}
                  className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white font-bold text-base disabled:opacity-40 cursor-pointer"
                >
                  ＋
                </button>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Ruangan / Kelas yang Akan Dibuka
            </label>
            <div className="relative">
              <KeyRound
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-amber-600 pointer-events-none"
              />
              <select
                value={ruanganKelas}
                onChange={(e) => onRuanganChange && onRuanganChange(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-600 cursor-pointer"
                required
              >
                <option value="">— Pilih ruangan / kelas —</option>
                {(ruanganList || []).map((r) => (
                  <option key={r.kode} value={r.kode}>
                    {r.nama} ({r.kode})
                  </option>
                ))}
              </select>
            </div>
            <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-2 font-medium">
              Setelah petugas menyetujui, tunjukkan info ruangan ini ke satpam untuk membuka kelas.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Keperluan Kegiatan / Peminjaman
            </label>
            <textarea
              rows="3"
              value={keperluan}
              onChange={(e) => setKeperluan(e.target.value)}
              placeholder="Contoh: Dokumentasi kegiatan UKM / Praktikum Jaringan Komputer..."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-600"
              required
            ></textarea>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <span className="text-xs text-slate-500">
              Pemohon: <b>{user?.nama || 'Mahasiswa'}</b> ({user?.nim || '-'})
            </span>
            <button
              type="submit"
              disabled={submitting || isBlocked}
              className="bg-blue-700 hover:bg-blue-800 text-white font-semibold py-3 px-6 rounded-xl text-sm transition shadow-md shadow-blue-700/20 flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>{submitting ? 'Mengirim...' : sisaStok <= 0 ? 'Stok Habis' : 'Ajukan Peminjaman'}</span>
              <ChevronRight size={17} />
            </button>
          </div>
        </form>
      </div>
    );
  }

  // =========================================================
  // TAMPILAN 1: DAFTAR KATALOG BARANG
  // =========================================================
  return (
    <div className="w-full">
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Katalog Inventaris
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Pilih barang yang ingin dipinjam, lalu klik pil <span className="font-semibold text-blue-700">Detail &amp; Pinjam</span> untuk melihat detail dan mengajukan peminjaman.
        </p>
      </div>

      {/* ========================================================= */}
      {/* FILTER KATEGORI (MMB & TI)                                */}
      {/* ========================================================= */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
          Daftar Inventaris ({filteredBarang.length} Barang):
        </span>
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setKategoriFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              kategoriFilter === 'ALL' ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Semua Kategori
          </button>
          {kategoriOptions.map((kat) => (
            <button
              key={kat}
              type="button"
              onClick={() => setKategoriFilter(kat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                kategoriFilter === kat ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {kat}
            </button>
          ))}
        </div>
      </div>

      {/* ========================================================= */}
      {/* KARTU INVENTARIS (3-COLUMN RESPONSIVE GRID)               */}
      {/* ========================================================= */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div key={idx} className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs animate-pulse">
              <div className="bg-slate-100 rounded-2xl h-44 mb-4"></div>
              <div className="h-5 bg-slate-100 rounded-md w-3/4 mb-2"></div>
              <div className="h-3 bg-slate-100 rounded-md w-1/2 mb-4"></div>
              <div className="h-10 bg-slate-100 rounded-xl"></div>
            </div>
          ))}
        </div>
      ) : filteredBarang.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center max-w-md mx-auto shadow-xs">
          <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Package size={32} />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-1">
            Barang Tidak Ditemukan
          </h3>
          <p className="text-xs text-slate-500 mb-6">
            Tidak ada inventaris pada kategori yang dipilih.
          </p>
          <button
            type="button"
            onClick={() => setKategoriFilter('ALL')}
            className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white font-semibold text-xs rounded-xl shadow-xs transition"
          >
            Tampilkan Semua
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBarang.map((b) => {
            const sisaStok = b.stokTersedia !== undefined ? b.stokTersedia : b.stok;
            const totalStok = b.stok || 1;

            return (
              <div
                key={b.kode}
                onClick={() => openDetailBarang(b)}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:border-blue-400 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group"
              >
                <div>
                  <div className="bg-white rounded-2xl aspect-square w-full flex items-center justify-center relative mb-4 border border-slate-100/80 overflow-hidden">
                    {b.perluPersetujuan && (
                      <span className="absolute top-3 right-3 z-10 bg-amber-50 text-amber-800 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border border-amber-200/60 shadow-2xs">
                        Perlu Pembina
                      </span>
                    )}
                    {GAMBAR_BARANG[b.kode] ? (
                      <img
                        src={GAMBAR_BARANG[b.kode]}
                        alt={b.nama}
                        className="w-full h-full object-contain p-3 group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-14 h-14 bg-white rounded-2xl shadow-xs border border-slate-200/60 flex items-center justify-center group-hover:scale-105 transition-transform">
                        {getBarangIcon(b)}
                      </div>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-slate-900 leading-snug line-clamp-1 mb-1">
                    {b.nama}
                  </h3>
                  <p className="text-xs font-semibold text-slate-400 mb-4">
                    {b.kode} • {getKategoriLabelBarang(b)}
                  </p>

                  <div className="space-y-1.5 text-xs mb-4">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 font-medium">Sisa Stok:</span>
                      <span className={`font-bold ${sisaStok > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {sisaStok} / {totalStok} Unit
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 font-medium">Denda Telat:</span>
                      <span className="text-slate-700 font-medium">
                        {formatRupiah(b.tarifHarian || 10000)}/hari
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100/80 flex items-center justify-between gap-2">
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      sisaStok > 0
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}
                  >
                    {sisaStok > 0 ? 'Tersedia' : 'Stok Habis'}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openDetailBarang(b);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-bold bg-amber-300 text-amber-950 border border-amber-400/70 hover:bg-amber-400 transition cursor-pointer shadow-2xs"
                  >
                    <span>Detail &amp; Pinjam</span>
                    <ChevronRight size={13} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
