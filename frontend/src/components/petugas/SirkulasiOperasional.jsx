import React, { useState, useMemo } from 'react';
import {
  Clock, CheckCircle2, PackageCheck, ArrowRight,
  Building2, Package, Handshake, ClipboardCheck, X, Image as ImageIcon, AlertCircle
} from 'lucide-react';
import { formatTanggal, formatRentang, resolveApiAssetUrl } from '../../services/api';
import InspeksiPengembalianModal from './InspeksiPengembalianModal';

export default function SirkulasiOperasional({
  peminjamanList = [],
  bookingList = [],
  barangList = [],
  onReviewPeminjaman,
  onReviewBooking,
  onSerahTerima,
  onCatatPengembalian
}) {
  const [filterTab, setFilterTab] = useState('ALL'); // 'ALL' | 'VERIFIKASI' | 'SERAH_TERIMA' | 'DIPINJAM' | 'BOOKING'
  const [inspeksiTarget, setInspeksiTarget] = useState(null);
  const [serahTarget, setSerahTarget] = useState(null);
  const [submittingSerah, setSubmittingSerah] = useState(false);
  const [previewFotoUrl, setPreviewFotoUrl] = useState('');

  // Hitung statistik sirkulasi
  const stats = useMemo(() => {
    const needVerifyBarang = peminjamanList.filter(
      (p) => p.status === 'DIAJUKAN' && (!p.butuhPembina || p.idPembina)
    );
    const needVerifyBooking = bookingList.filter((b) => b.status === 'DIAJUKAN');
    const waitHandover = peminjamanList.filter((p) => p.status === 'DISETUJUI');
    const currentlyBorrowed = peminjamanList.filter((p) => p.status === 'DIPINJAM');

    return {
      perluVerifikasi: needVerifyBarang.length + needVerifyBooking.length,
      menungguSerahTerima: waitHandover.length,
      sedangDipinjam: currentlyBorrowed.length
    };
  }, [peminjamanList, bookingList]);

  // Daftar terpadu transaksi operasional aktif petugas
  const unifiedRows = useMemo(() => {
    const barangRows = peminjamanList
      .filter((p) => {
        if (p.status === 'DIAJUKAN') {
          return !p.butuhPembina || Boolean(p.idPembina);
        }
        return p.status === 'DISETUJUI' || p.status === 'DIPINJAM';
      })
      .map((p) => ({
        key: `P-${p.id}`,
        id: p.id,
        type: 'BARANG',
        status: p.status,
        raw: p
      }));

    const bookingRows = bookingList
      .filter((b) => b.status === 'DIAJUKAN' || b.status === 'DISETUJUI')
      .map((b) => ({
        key: `B-${b.id}`,
        id: b.id,
        type: 'RUANGAN',
        status: b.status,
        raw: b
      }));

    return [...barangRows, ...bookingRows];
  }, [peminjamanList, bookingList]);

  const filteredRows = useMemo(() => {
    if (filterTab === 'VERIFIKASI') {
      return unifiedRows.filter((r) => r.status === 'DIAJUKAN');
    }
    if (filterTab === 'SERAH_TERIMA') {
      return unifiedRows.filter((r) => r.type === 'BARANG' && r.status === 'DISETUJUI');
    }
    if (filterTab === 'DIPINJAM') {
      return unifiedRows.filter((r) => r.type === 'BARANG' && r.status === 'DIPINJAM');
    }
    if (filterTab === 'BOOKING') {
      return unifiedRows.filter((r) => r.type === 'RUANGAN');
    }
    return unifiedRows;
  }, [unifiedRows, filterTab]);

  const getStatusPill = (row) => {
    switch (row.status) {
      case 'DIAJUKAN':
        return 'bg-sky-50 text-sky-700 border-sky-200';
      case 'DISETUJUI':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'DIPINJAM':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="w-full">
      {/* ========================================================= */}
      {/* 1. HEADER HALAMAN                                         */}
      {/* ========================================================= */}
      <div className="mb-7">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Operasional Sirkulasi &amp; Verifikasi
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Verifikasi kelayakan pengajuan, serah-terima fisik di loket, dan inspeksi pengembalian barang.
        </p>
      </div>

      {/* ========================================================= */}
      {/* 2. KARTU STATISTIK SIRKULASI                              */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex items-start justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
              Perlu Verifikasi
            </p>
            <p className="text-2xl font-extrabold text-slate-900">
              {stats.perluVerifikasi}{' '}
              <span className="text-sm font-bold text-slate-500">Pengajuan</span>
            </p>
            <p className="text-xs text-slate-500 mt-1.5">Barang &amp; booking ruangan baru</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
            <Clock size={22} />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex items-start justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
              Menunggu Serah Terima
            </p>
            <p className="text-2xl font-extrabold text-slate-900">
              {stats.menungguSerahTerima}{' '}
              <span className="text-sm font-bold text-slate-500">Siap Ambil</span>
            </p>
            <p className="text-xs text-slate-500 mt-1.5">Telah disetujui, siap serah fisik</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <CheckCircle2 size={22} />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex items-start justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
              Sedang Dipinjam
            </p>
            <p className="text-2xl font-extrabold text-slate-900">
              {stats.sedangDipinjam}{' '}
              <span className="text-sm font-bold text-slate-500">Aktif</span>
            </p>
            <p className="text-xs text-slate-500 mt-1.5">Menunggu inspeksi pengembalian</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <PackageCheck size={22} />
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 3. FILTER TABS                                            */}
      {/* ========================================================= */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap items-center bg-white border border-slate-200/90 p-1 rounded-xl shadow-2xs gap-1">
          {[
            { id: 'ALL', label: 'Semua Aktif' },
            { id: 'VERIFIKASI', label: 'Perlu Verifikasi' },
            { id: 'SERAH_TERIMA', label: 'Serah Terima' },
            { id: 'DIPINJAM', label: 'Dipinjam (Kembali)' },
            { id: 'BOOKING', label: 'Booking Ruangan' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterTab(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                filterTab === tab.id
                  ? 'bg-emerald-800 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="text-xs font-semibold text-slate-500">
          Menampilkan <strong className="text-slate-800">{filteredRows.length}</strong> Antrean
        </span>
      </div>

      {/* ========================================================= */}
      {/* 4. TABEL SIRKULASI OPERASIONAL                            */}
      {/* ========================================================= */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/70">
                <th className="py-3.5 px-5 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                  ID &amp; Tipe
                </th>
                <th className="py-3.5 px-5 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                  Pemohon
                </th>
                <th className="py-3.5 px-5 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                  Item / Ruangan
                </th>
                <th className="py-3.5 px-5 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                  Jadwal
                </th>
                <th className="py-3.5 px-5 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="py-3.5 px-5 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider text-right">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 px-6 text-center">
                    <p className="text-sm font-bold text-slate-700">
                      Tidak ada antrean operasional saat ini
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      Semua pengajuan dan sirkulasi fisik pada filter ini telah selesai diproses.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => {
                  const raw = row.raw;
                  const isBarang = row.type === 'BARANG';

                  return (
                    <tr key={row.key} className="hover:bg-slate-50/70 transition">
                      <td className="py-4 px-5 align-middle whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                              isBarang
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-indigo-50 text-indigo-700'
                            }`}
                          >
                            {isBarang ? <Package size={15} /> : <Building2 size={15} />}
                          </div>
                          <div>
                            <span className="font-mono text-xs font-extrabold text-slate-900">
                              {raw.id}
                            </span>
                            <p className="text-[10px] font-bold uppercase text-slate-400">
                              {isBarang ? 'Inventaris' : 'Ruangan'}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-5 align-middle">
                        <p className="text-xs font-bold text-slate-900">{raw.namaMahasiswa}</p>
                        <p className="text-[11px] text-slate-500">NIM {raw.nim}</p>
                      </td>

                      <td className="py-4 px-5 align-middle">
                        {isBarang ? (
                          <div className="space-y-1">
                            <div className="flex flex-wrap gap-1">
                              {raw.items?.map((it, idx) => (
                                <span
                                  key={idx}
                                  className="text-[11px] bg-slate-100 text-slate-800 px-2 py-0.5 rounded-md font-semibold"
                                >
                                  {it.namaBarang} ({it.jumlah}x)
                                </span>
                              ))}
                            </div>
                            <p className="text-[11px] text-slate-500 line-clamp-1">
                              {raw.keperluan}
                            </p>
                            {raw.namaRuangan && (
                              <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-2 py-0.5 font-semibold inline-block">
                                Kelas dibuka: {raw.namaRuangan} ({raw.kodeRuangan})
                              </p>
                            )}
                          </div>
                        ) : (
                          <div>
                            <p className="text-xs font-bold text-slate-900">
                              {raw.namaRuangan} ({raw.kodeRuangan})
                            </p>
                            <p className="text-[11px] text-slate-500 line-clamp-1">
                              {raw.keperluan} ({raw.jumlahPeserta} org)
                            </p>
                          </div>
                        )}
                      </td>

                      <td className="py-4 px-5 align-middle whitespace-nowrap text-xs font-semibold text-slate-700">
                        {isBarang
                          ? formatRentang(raw.tanggalMulai, raw.tanggalSelesai)
                          : `${formatTanggal(raw.tanggal)} • ${raw.jamMulai}–${raw.jamSelesai}`}
                      </td>

                      <td className="py-4 px-5 align-middle whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full border text-[11px] font-bold ${getStatusPill(
                            row
                          )}`}
                        >
                          {raw.labelStatus || raw.status}
                        </span>
                      </td>

                      <td className="py-4 px-5 align-middle text-right whitespace-nowrap">
                        {row.status === 'DIAJUKAN' && (
                          <button
                            type="button"
                            onClick={() =>
                              isBarang ? onReviewPeminjaman(raw) : onReviewBooking(raw)
                            }
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-2xs transition cursor-pointer"
                          >
                            Verifikasi
                            <ArrowRight size={13} />
                          </button>
                        )}

                        {isBarang && row.status === 'DISETUJUI' && (
                          <div className="inline-flex items-center gap-2">
                            <span
                              className={`text-[10px] font-bold px-2 py-1 rounded-lg border ${
                                raw.fotoSerahTerima
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : 'bg-amber-50 text-amber-700 border-amber-200'
                              }`}
                            >
                              {raw.fotoSerahTerima ? 'Foto Siap' : 'Belum Foto'}
                            </span>
                            <button
                              type="button"
                              onClick={() => setSerahTarget(raw)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-2xs transition cursor-pointer"
                            >
                              <Handshake size={14} />
                              Serah Terima
                            </button>
                          </div>
                        )}

                        {isBarang && row.status === 'DIPINJAM' && (
                          <div className="inline-flex items-center gap-2">
                            {raw.fotoSerahTerima && (
                              <button
                                type="button"
                                onClick={() => setPreviewFotoUrl(resolveApiAssetUrl(raw.fotoSerahTerima))}
                                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
                                title="Lihat foto serah terima"
                              >
                                <ImageIcon size={14} />
                                Foto
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setInspeksiTarget(raw)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold shadow-2xs transition cursor-pointer"
                            >
                              <ClipboardCheck size={14} />
                              Proses Kembali
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 5. MODAL SERAH TERIMA & FOTO BUKTI                        */}
      {/* ========================================================= */}
      {serahTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Serah Terima Barang</h3>
                <p className="text-xs text-slate-500">
                  Cocokkan kode peminjaman &amp; lampirkan foto bersama peminjam
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSerahTarget(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="p-3.5 rounded-2xl bg-indigo-50/80 border border-indigo-200/80 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 block">
                    Kode Peminjaman
                  </span>
                  <span className="font-mono text-base font-black text-indigo-950">
                    {serahTarget.id}
                  </span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-slate-900 block">{serahTarget.namaMahasiswa}</span>
                  <span className="text-slate-500">{serahTarget.nim}</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                <span className="text-[11px] font-bold text-slate-500 uppercase block">Barang Diserahkan</span>
                {(serahTarget.items || []).map((it, i) => (
                  <div key={i} className="flex justify-between font-semibold text-slate-800">
                    <span>{it.namaBarang} ({it.kodeBarang})</span>
                    <span>{it.jumlah} unit</span>
                  </div>
                ))}
              </div>

              {serahTarget.namaRuangan && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2">
                  <Building2 size={15} className="text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 block">
                      Kelas yang Perlu Dibuka Satpam
                    </span>
                    <span className="font-bold text-amber-900">
                      {serahTarget.namaRuangan} ({serahTarget.kodeRuangan})
                    </span>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  Foto Bukti dari Mahasiswa (Bersama Pak Ridwan)
                </label>
                {serahTarget.fotoSerahTerima ? (
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-2.5">
                    <img
                      src={resolveApiAssetUrl(serahTarget.fotoSerahTerima)}
                      alt="Foto bukti serah terima dari mahasiswa"
                      className="w-full max-h-56 object-contain rounded-xl border border-slate-200 bg-white"
                    />
                    <p className="text-[11px] font-semibold text-emerald-700 mt-2">
                      Foto bukti sudah diunggah mahasiswa. Silakan konfirmasi serah terima.
                    </p>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-2.5 text-amber-900">
                    <AlertCircle size={18} className="text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Mahasiswa belum mengunggah foto bukti</p>
                      <p className="text-[11px] text-amber-800 mt-0.5">
                        Minta mahasiswa membuka menu <b>Riwayat → Detail</b> pada kode <b>{serahTarget.id}</b> untuk mengirim foto bersama Pak Ridwan terlebih dahulu.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSerahTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold hover:bg-slate-100 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={!serahTarget.fotoSerahTerima || submittingSerah}
                onClick={async () => {
                  setSubmittingSerah(true);
                  try {
                    await onSerahTerima(serahTarget.id);
                    setSerahTarget(null);
                  } finally {
                    setSubmittingSerah(false);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white text-xs font-bold shadow-xs cursor-pointer transition"
              >
                {submittingSerah ? 'Menyimpan...' : 'Konfirmasi Serah Terima'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PREVIEW FOTO SERAH TERIMA */}
      {previewFotoUrl && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewFotoUrl('')}
        >
          <div
            className="bg-white rounded-3xl p-4 max-w-lg w-full shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-extrabold text-slate-900">Bukti Foto Serah Terima</h4>
              <button
                type="button"
                onClick={() => setPreviewFotoUrl('')}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <img
              src={previewFotoUrl}
              alt="Bukti Serah Terima"
              className="w-full max-h-[70vh] object-contain rounded-2xl border border-slate-100 bg-slate-50"
            />
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 6. MODAL INSPEKSI PENGEMBALIAN FISIK                      */}
      {/* ========================================================= */}
      {inspeksiTarget && (
        <InspeksiPengembalianModal
          peminjaman={inspeksiTarget}
          barangList={barangList}
          onClose={() => setInspeksiTarget(null)}
          onSubmit={async (id, payload) => {
            await onCatatPengembalian(id, payload);
            setInspeksiTarget(null);
          }}
        />
      )}
    </div>
  );
}
