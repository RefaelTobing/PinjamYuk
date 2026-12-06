import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { 
  Calendar, Clock, Users, AlertTriangle, 
  ChevronRight, Check, Building2, Monitor, Mic, DoorOpen, ArrowLeft
} from 'lucide-react';
import { api, formatTanggal } from '../../services/api';

const KATEGORI_RUANGAN = [
  { id: 'SEMUA', label: 'Semua Ruangan' },
  { id: 'LABORATORIUM', label: 'Laboratorium', icon: Monitor },
  { id: 'STUDIO', label: 'Studio', icon: Mic },
  { id: 'KELAS', label: 'Kelas', icon: DoorOpen }
];

const GAMBAR_RUANGAN = {
  'PSDKU-LA.L-104': '/images/ruangan/104.jpeg',
  'PSDKU-LA.L-105': '/images/ruangan/105.jpeg',
  'PSDKU-LA.L-205': '/images/ruangan/205.jpeg',
  'PSDKU-LA.S-204': '/images/ruangan/204.jpeg',
  'PSDKU-LA.K-201': '/images/ruangan/201.jpeg',
  'PSDKU-LA.K-202': '/images/ruangan/202.jpeg',
  'PSDKU-LA.K-203': '/images/ruangan/203.jpeg'
};

const JADWAL_KULIAH_TETAP = {
  'PSDKU-LA.L-104': [
    { hari: 'Senin', jam: '11:20 – 15:30', matkul: 'Praktikum Pemrograman Berorientasi Obyek' },
    { hari: 'Rabu', jam: '13:00 – 14:40', matkul: 'Praktikum Basis Data Lanjut' },
    { hari: 'Kamis', jam: '08:00 – 10:30', matkul: 'Workshop Pemrograman Framework' }
  ],
  'PSDKU-LA.L-205': [
    { hari: 'Kamis', jam: '10:30 – 12:10', matkul: 'Praktikum Konsep Jaringan' }
  ],
  'PSDKU-LA.K-201': [
    { hari: 'Selasa', jam: '08:00 – 09:40', matkul: 'Etika Profesi dan Komunikasi' },
    { hari: 'Selasa', jam: '09:40 – 11:20', matkul: 'Sistem Pendukung Keputusan' },
    { hari: 'Selasa', jam: '13:00 – 14:40', matkul: 'Metodologi Agile' },
    { hari: 'Selasa', jam: '14:40 – 16:20', matkul: 'Pemrograman Berorientasi Obyek' },
    { hari: 'Kamis', jam: '13:00 – 14:40', matkul: 'Bahasa Inggris Teknik' }
  ],
  'PSDKU-LA.K-202': [
    { hari: 'Rabu', jam: '10:30 – 12:10', matkul: 'Konsep Jaringan' },
    { hari: 'Jumat', jam: '08:00 – 09:40', matkul: 'Basis Data Lanjut' },
    { hari: 'Jumat', jam: '09:40 – 11:20', matkul: 'Statistik dan Probabilitas' }
  ]
};

function getKategoriRuangan(r) {
  const kode = (r?.kode || '').toUpperCase();
  const nama = (r?.nama || '').toLowerCase();
  if (kode.includes('.L-') || nama.includes('laboratorium') || nama.includes('lab')) {
    return 'LABORATORIUM';
  }
  if (kode.includes('.S-') || nama.includes('studio')) {
    return 'STUDIO';
  }
  if (kode.includes('.K-') || nama.includes('kelas')) {
    return 'KELAS';
  }
  return 'LAINNYA';
}

function getLantaiRuangan(r) {
  const fasilitas = r?.fasilitas || '';
  const match = fasilitas.match(/Lantai\s+\d+/i);
  if (match) return match[0];
  const kode = (r?.kode || '').toUpperCase();
  const numMatch = kode.match(/(\d)\d{2}$/);
  if (numMatch) return `Lantai ${numMatch[1]}`;
  return null;
}

export default function BookingRuangan({
  user,
  ruanganList = [],
  selectedRuangan,
  setSelectedRuangan,
  tglBooking,
  setTglBooking,
  jadwalSlots = [],
  loadingJadwal = false,
  onSubmitBooking,
  showToast,
  setActiveTab
}) {
  const [selectedSlots, setSelectedSlots] = useState([]); // array of slot objects: [{ jamMulai, jamSelesai, ... }]
  const [jumlahPeserta, setJumlahPeserta] = useState(20);
  const [keperluan, setKeperluan] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [kategoriFilter, setKategoriFilter] = useState('SEMUA');
  const [semuaBooking, setSemuaBooking] = useState([]);
  const [isDetailView, setIsDetailView] = useState(false);

  const openDetailBooking = (ruangan) => {
    setSelectedRuangan(ruangan);
    setSelectedSlots([]);
    setIsDetailView(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const loadSemuaBooking = useCallback(async () => {
    try {
      const res = await api.getBooking();
      setSemuaBooking(res.data || []);
    } catch {
      // Abaikan jika gagal memuat ringkasan jadwal semua ruangan
    }
  }, []);

  useEffect(() => {
    loadSemuaBooking();
  }, [loadSemuaBooking]);

  const bookingPerRuangan = useMemo(() => {
    const map = {};
    semuaBooking.forEach((b) => {
      if (b.status !== 'DIAJUKAN' && b.status !== 'DISETUJUI') return;
      if (!map[b.kodeRuangan]) map[b.kodeRuangan] = [];
      map[b.kodeRuangan].push(b);
    });
    Object.keys(map).forEach((kode) => {
      map[kode].sort((a, b) => {
        const cmpTgl = (a.tanggal || '').localeCompare(b.tanggal || '');
        if (cmpTgl !== 0) return cmpTgl;
        return (a.jamMulai || '').localeCompare(b.jamMulai || '');
      });
    });
    return map;
  }, [semuaBooking]);

  const groupedRuangan = useMemo(() => {
    const groups = {
      LABORATORIUM: [],
      STUDIO: [],
      KELAS: [],
      LAINNYA: []
    };
    ruanganList.forEach((r) => {
      groups[getKategoriRuangan(r)].push(r);
    });
    return groups;
  }, [ruanganList]);

  const visibleGroups = useMemo(() => {
    const order = [
      { key: 'LABORATORIUM', title: 'Laboratorium', icon: Monitor },
      { key: 'STUDIO', title: 'Studio', icon: Mic },
      { key: 'KELAS', title: 'Ruang Kelas', icon: DoorOpen },
      { key: 'LAINNYA', title: 'Ruangan Lainnya', icon: Building2 }
    ];
    return order
      .filter((g) => (kategoriFilter === 'SEMUA' || kategoriFilter === g.key) && groupedRuangan[g.key].length > 0)
      .map((g) => ({ ...g, items: groupedRuangan[g.key] }));
  }, [groupedRuangan, kategoriFilter]);

  // Batas minimum tanggal booking sesuai aturan bisnis kampus (minimal H-3)
  const minDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().split('T')[0];
  }, []);

  // Preset tanggal cepat
  const setQuickDate = (offsetDays) => {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const dateStr = d.toISOString().split('T')[0];
    setTglBooking(dateStr);
    setSelectedSlots([]);
  };

  // Pilih slot jam (mendukung klik rentang berurutan, maks. 4 jam)
  const handleSlotClick = (slot) => {
    if (slot.status === 'TERISI') return;

    const sortedCurrent = [...selectedSlots].sort((a, b) => a.jamMulai.localeCompare(b.jamMulai));
    const exists = sortedCurrent.some((s) => s.jamMulai === slot.jamMulai);

    if (exists) {
      if (sortedCurrent.length === 1) {
        setSelectedSlots([]);
        return;
      }
      if (slot.jamMulai === sortedCurrent[0].jamMulai) {
        setSelectedSlots(sortedCurrent.slice(1));
        return;
      }
      if (slot.jamMulai === sortedCurrent[sortedCurrent.length - 1].jamMulai) {
        setSelectedSlots(sortedCurrent.slice(0, -1));
        return;
      }
      setSelectedSlots([slot]);
      return;
    }

    if (sortedCurrent.length === 0) {
      setSelectedSlots([slot]);
      return;
    }

    // Cek apakah klik bersebelahan dengan rentang saat ini
    const first = sortedCurrent[0];
    const last = sortedCurrent[sortedCurrent.length - 1];
    if (slot.jamSelesai === first.jamMulai || slot.jamMulai === last.jamSelesai) {
      if (sortedCurrent.length >= 4) {
        showToast('Batas maksimal booking adalah 4 jam berturut-turut dalam satu hari', 'error');
        return;
      }
      const updated = [...sortedCurrent, slot].sort((a, b) => a.jamMulai.localeCompare(b.jamMulai));
      setSelectedSlots(updated);
      return;
    }

    // Jika baru memilih 1 slot dan klik slot lain, coba pilih rentang di antaranya
    if (sortedCurrent.length === 1) {
      const idxA = jadwalSlots.findIndex((s) => s.jamMulai === first.jamMulai);
      const idxB = jadwalSlots.findIndex((s) => s.jamMulai === slot.jamMulai);
      if (idxA !== -1 && idxB !== -1) {
        const startIdx = Math.min(idxA, idxB);
        const endIdx = Math.max(idxA, idxB);
        const range = jadwalSlots.slice(startIdx, endIdx + 1);

        if (range.length > 4) {
          showToast('Batas maksimal booking adalah 4 jam berturut-turut dalam satu hari', 'error');
          return;
        }
        if (range.some((s) => s.status === 'TERISI')) {
          showToast('Rentang waktu melewati jam yang sudah terisi, silakan pilih jam lain', 'error');
          return;
        }
        setSelectedSlots(range);
        return;
      }
    }

    // Jika tidak berurutan, mulai pilihan baru dari slot yang diklik
    setSelectedSlots([slot]);
  };

  const slotGroups = useMemo(() => {
    const pagi = jadwalSlots.filter((s) => (s.jamMulai || '') < '12:00');
    const siang = jadwalSlots.filter((s) => (s.jamMulai || '') >= '12:00' && (s.jamMulai || '') < '17:00');
    const malam = jadwalSlots.filter((s) => (s.jamMulai || '') >= '17:00');
    return [
      { key: 'pagi', label: 'Pagi (07.00 – 12.00)', items: pagi },
      { key: 'siang', label: 'Siang (12.00 – 17.00)', items: siang },
      { key: 'malam', label: 'Sore & Malam (17.00 – 21.00)', items: malam }
    ].filter((g) => g.items.length > 0);
  }, [jadwalSlots]);

  // Hitung jam mulai dan jam selesai dari slot yang dipilih
  const timeSummary = useMemo(() => {
    if (selectedSlots.length === 0) return null;
    const sorted = [...selectedSlots].sort((a, b) => a.jamMulai.localeCompare(b.jamMulai));
    const jamMulai = sorted[0].jamMulai;
    const jamSelesai = sorted[sorted.length - 1].jamSelesai;
    const durasiJam = sorted.length;

    // Hitung nomor slot (Slot 1 = 07:00, Slot 2 = 08:00, ...)
    const slotMulaiNum = parseInt(jamMulai.split(':')[0], 10) - 6;
    const slotSelesaiNum = parseInt(jamSelesai.split(':')[0], 10) - 6;

    return { jamMulai, jamSelesai, durasiJam, slotMulaiNum, slotSelesaiNum };
  }, [selectedSlots]);

  // Validasi kapasitas ruangan
  const isKapasitasExceeded = useMemo(() => {
    if (!selectedRuangan || !selectedRuangan.kapasitas) return false;
    return Number(jumlahPeserta) > Number(selectedRuangan.kapasitas);
  }, [selectedRuangan, jumlahPeserta]);

  // Eksekusi Submit Booking
  const handleBookingSubmit = async (e) => {
    e.preventDefault();

    if (!selectedRuangan) {
      showToast('Pilih ruangan terlebih dahulu', 'error');
      return;
    }

    if (selectedSlots.length === 0) {
      showToast('Pilih minimal satu slot jam operasional yang tersedia', 'error');
      return;
    }

    if (!keperluan.trim()) {
      showToast('Deskripsi keperluan kegiatan wajib diisi', 'error');
      return;
    }

    if (isKapasitasExceeded) {
      showToast(`Jumlah peserta (${jumlahPeserta}) melebihi kapasitas ruangan (${selectedRuangan.kapasitas} orang)!`, 'error');
      return;
    }

    if (!timeSummary) return;

    setSubmitting(true);
    try {
      const payload = {
        nim: user?.nim || '220411100001',
        kodeRuangan: selectedRuangan.kode,
        tanggal: tglBooking,
        jamMulai: timeSummary.jamMulai,
        jamSelesai: timeSummary.jamSelesai,
        slotMulai: timeSummary.slotMulaiNum,
        slotSelesai: timeSummary.slotSelesaiNum,
        jumlahPeserta: Number(jumlahPeserta),
        keperluan: keperluan.trim()
      };

      await onSubmitBooking(payload);
      await loadSemuaBooking();
      showToast(`Pengajuan booking ${selectedRuangan.nama} berhasil diajukan!`);
      setSelectedSlots([]);
      setKeperluan('');
      if (setActiveTab) setActiveTab('riwayat');
    } catch (err) {
      showToast(err.message || 'Gagal mengajukan booking ruangan', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isDetailView || !selectedRuangan) {
    return (
      <div className="w-full">
        {/* ========================================================= */}
        {/* 1. HEADER HALAMAN DAFTAR RUANGAN                          */}
        {/* ========================================================= */}
        <div className="mb-6">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Booking Ruangan Kampus
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Pilih ruangan yang ingin digunakan, lalu klik pil <span className="font-semibold text-blue-700">Detail Booking</span> untuk melihat jadwal terpesan dan mengajukan pemesanan.
          </p>
        </div>

        {/* ========================================================= */}
        {/* 2. DAFTAR PILIHAN RUANGAN (CARDS SELECTION)               */}
        {/* ========================================================= */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
              Daftar Fasilitas Ruangan ({ruanganList.length} Ruangan):
            </label>
            <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
              {KATEGORI_RUANGAN.map((kat) => {
                const count = kat.id === 'SEMUA' ? ruanganList.length : (groupedRuangan[kat.id]?.length || 0);
                const active = kategoriFilter === kat.id;
                return (
                  <button
                    key={kat.id}
                    type="button"
                    onClick={() => setKategoriFilter(kat.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                      active
                        ? 'bg-white text-blue-700 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span>{kat.label}</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${active ? 'bg-blue-50 text-blue-700' : 'bg-slate-200/70 text-slate-500'}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-6">
            {visibleGroups.map((group) => {
              const GroupIcon = group.icon;
              return (
                <div key={group.key}>
                  <div className="flex items-center gap-2 mb-3">
                    <GroupIcon size={15} className="text-blue-600" />
                    <h2 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
                      {group.title}
                    </h2>
                    <span className="text-[11px] font-semibold text-slate-400">
                      ({group.items.length})
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {group.items.map((r) => {
                      const lantai = getLantaiRuangan(r);
                      const gambar = GAMBAR_RUANGAN[r.kode];
                      const jadwalRuang = bookingPerRuangan[r.kode] || [];
                      return (
                        <div
                          key={r.kode}
                          onClick={() => openDetailBooking(r)}
                          className="rounded-2xl border border-slate-200/80 bg-white hover:border-blue-400 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between overflow-hidden group"
                        >
                          <div>
                            {gambar && (
                              <div className="h-36 w-full overflow-hidden bg-slate-100 border-b border-slate-100">
                                <img
                                  src={gambar}
                                  alt={r.nama}
                                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                                />
                              </div>
                            )}
                            <div className="p-5 pb-0">
                              <div className="flex items-center justify-between gap-2 mb-2">
                                <span className="text-[11px] font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-mono">
                                  {r.kode}
                                </span>
                                <div className="flex items-center gap-1.5">
                                  {lantai && (
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                                      {lantai}
                                    </span>
                                  )}
                                  {jadwalRuang.length > 0 && (
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                                      {jadwalRuang.length} Terpesan
                                    </span>
                                  )}
                                </div>
                              </div>
                              <h3 className="font-extrabold text-base text-slate-900 mb-1">
                                {r.nama}
                              </h3>
                              <p className="text-xs text-slate-500 mb-3">
                                {r.fasilitas || 'Fasilitas standar pertemuan'}
                              </p>
                            </div>
                          </div>

                          <div className="mx-5 mb-5 pt-3 border-t border-slate-100/80 flex items-center justify-between gap-2 text-xs">
                            <span className="font-bold text-slate-700 flex items-center gap-1">
                              <Users size={14} className="text-slate-500" />
                              {r.kapasitas} Orang
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openDetailBooking(r);
                              }}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-bold bg-amber-300 text-amber-950 border border-amber-400/70 hover:bg-amber-400 transition cursor-pointer shadow-2xs"
                            >
                              <span>Detail Booking</span>
                              <ChevronRight size={13} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  const jadwalTerpesanRuangan = bookingPerRuangan[selectedRuangan.kode] || [];
  const jadwalKuliahRuangan = JADWAL_KULIAH_TETAP[selectedRuangan.kode] || [];
  const gambarSelected = GAMBAR_RUANGAN[selectedRuangan.kode];
  const lantaiSelected = getLantaiRuangan(selectedRuangan);

  return (
    <div className="w-full">
      {/* ========================================================= */}
      {/* 1. NAVIGASI KEMBALI & HEADER DETAIL BOOKING RUANGAN       */}
      {/* ========================================================= */}
      <div className="mb-6">
        <button
          type="button"
          onClick={() => {
            setIsDetailView(false);
            setSelectedSlots([]);
          }}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-blue-700 bg-white border border-slate-200 hover:border-blue-200 px-3.5 py-2 rounded-xl mb-4 transition cursor-pointer shadow-2xs"
        >
          <ArrowLeft size={15} />
          <span>Kembali ke Daftar Ruangan</span>
        </button>

        <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs flex flex-col md:flex-row">
          {gambarSelected && (
            <div className="md:w-72 h-48 md:h-auto shrink-0 bg-slate-100">
              <img
                src={gambarSelected}
                alt={selectedRuangan.nama}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <div className="p-6 flex-1 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-mono">
                  {selectedRuangan.kode}
                </span>
                {lantaiSelected && (
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                    {lantaiSelected}
                  </span>
                )}
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                Detail Booking — {selectedRuangan.nama}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                {selectedRuangan.fasilitas || 'Fasilitas standar pertemuan'}
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs">
              <span className="font-bold text-slate-700 flex items-center gap-1.5">
                <Users size={15} className="text-blue-600" />
                Kapasitas Maksimal: {selectedRuangan.kapasitas} Orang
              </span>
              <span className="font-bold text-amber-700 flex items-center gap-1.5">
                <Clock size={15} className="text-amber-600" />
                {jadwalTerpesanRuangan.length} Jadwal Terpesan
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. KOLOM TANGGAL & JAM YANG SUDAH DIBOOKING               */}
      {/* ========================================================= */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs mb-8">
        <div className="flex items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              1. Jadwal Tanggal & Jam yang Sudah Dibooking
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Daftar pemesanan aktif (Diajukan / Disetujui) untuk ruangan {selectedRuangan.nama}.
            </p>
          </div>
        </div>

        {jadwalTerpesanRuangan.length === 0 ? (
          <div className="text-center py-6 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <p className="text-xs sm:text-sm font-semibold text-slate-600">
              Belum ada tanggal & jam yang dibooking untuk ruangan ini.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 pr-4">Tanggal</th>
                  <th className="py-2.5 pr-4">Jam Pemakaian</th>
                  <th className="py-2.5 pr-4">Keperluan</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {jadwalTerpesanRuangan.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/80">
                    <td className="py-3 pr-4 font-bold text-slate-900 whitespace-nowrap">
                      {formatTanggal(b.tanggal)}
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 font-bold text-blue-700 bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded-lg">
                        <Clock size={12} />
                        {b.jamMulai} – {b.jamSelesai} WIB
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-slate-600">
                      {b.keperluan || '-'} ({b.jumlahPeserta} org)
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                          b.status === 'DISETUJUI'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {b.labelStatus || b.status}
                      </span>
                    </td>
                    <td className="py-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          setTglBooking(b.tanggal);
                          setSelectedSlots([]);
                        }}
                        className="text-xs font-bold text-blue-700 hover:underline cursor-pointer"
                      >
                        Lihat Slot
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {jadwalKuliahRuangan.length > 0 && (
          <div className="mt-5 pt-5 border-t border-slate-100">
            <h4 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-3">
              Jadwal Kuliah Tetap Mingguan (Terkunci Otomatis)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {jadwalKuliahRuangan.map((j, idx) => (
                <div
                  key={idx}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <span className="font-bold text-slate-900">{j.matkul}</span>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {j.hari} • {j.jam} WIB
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-600 shrink-0">
                    Kuliah Tetap
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* 3. PANEL PEMILIH TANGGAL KEGIATAN                         */}
      {/* ========================================================= */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs mb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Calendar size={18} className="text-blue-600" />
            <span>2. Tentukan Tanggal Pemakaian</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Jadwal diperbarui otomatis sesuai pemesanan yang disetujui pada hari bersangkutan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {/* Tombol Preset Cepat */}
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
            <button
              type="button"
              onClick={() => setQuickDate(3)}
              className="px-2.5 py-1 rounded-lg hover:bg-white text-slate-700 hover:shadow-2xs transition"
            >
              +3 Hari (H-3)
            </button>
            <button
              type="button"
              onClick={() => setQuickDate(4)}
              className="px-2.5 py-1 rounded-lg hover:bg-white text-slate-700 hover:shadow-2xs transition"
            >
              +4 Hari
            </button>
            <button
              type="button"
              onClick={() => setQuickDate(7)}
              className="px-2.5 py-1 rounded-lg hover:bg-white text-slate-700 hover:shadow-2xs transition"
            >
              +1 Minggu
            </button>
          </div>

          {/* Input Tanggal Kalender */}
          <input
            type="date"
            value={tglBooking}
            min={minDate}
            onChange={(e) => {
              setTglBooking(e.target.value);
              setSelectedSlots([]);
            }}
            className="px-3.5 py-2 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 bg-slate-50/70 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-600 transition"
          />
        </div>
      </div>

      {/* ========================================================= */}
      {/* 4. PAPAN PILIHAN JAM OPERASIONAL (07.00 - 21.00 WIB)      */}
      {/* ========================================================= */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-7 shadow-xs mb-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between pb-4 mb-5 border-b border-slate-100 gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              3. Pilih Jam Pemakaian (07.00 – 21.00 WIB)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Ruangan: <b>{selectedRuangan?.nama || 'Pilih Ruangan'}</b> • Tanggal: <b>{formatTanggal(tglBooking)}</b> • Maksimal <b>4 jam</b> berurutan
            </p>
          </div>

          {/* Legenda Warna Slot */}
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-md bg-emerald-100 border border-emerald-300"></span>
              <span className="text-slate-600">Tersedia</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-md bg-amber-400 border border-amber-500"></span>
              <span className="text-slate-600">Dipilih</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-md bg-rose-100 border border-rose-300"></span>
              <span className="text-rose-700">Kuliah Tetap</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-md bg-slate-200 border border-slate-300"></span>
              <span className="text-slate-500">Dibooking</span>
            </div>
          </div>
        </div>

        {loadingJadwal ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 py-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="h-20 bg-slate-100 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="space-y-5">
            {slotGroups.map((group) => (
              <div key={group.key}>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                  {group.label}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                  {group.items.map((s) => {
                    const isTerisi = s.status === 'TERISI';
                    const isKuliahTetap = s.statusBooking === 'JADWAL_KULIAH';
                    const isSelected = selectedSlots.some((sel) => sel.jamMulai === s.jamMulai);

                    return (
                      <button
                        key={s.jamMulai}
                        type="button"
                        disabled={isTerisi}
                        title={s.keperluan || (isKuliahTetap ? 'Jadwal Kuliah Tetap' : isTerisi ? 'Sudah dibooking' : 'Klik untuk memilih jam')}
                        onClick={() => handleSlotClick(s)}
                        className={`px-3 py-3 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-1.5 min-h-[76px] ${
                          isKuliahTetap
                            ? 'bg-rose-50/70 border-rose-200/80 text-rose-400 cursor-not-allowed'
                            : isTerisi
                            ? 'bg-slate-100/90 border-slate-200/90 text-slate-400 cursor-not-allowed opacity-75'
                            : isSelected
                            ? 'bg-amber-300 border-amber-500 text-amber-950 shadow-md shadow-amber-400/20 ring-2 ring-amber-400/40 cursor-pointer'
                            : 'bg-white border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 text-slate-800 shadow-2xs cursor-pointer'
                        }`}
                      >
                        <span className={`text-sm font-extrabold tracking-tight ${
                          isKuliahTetap ? 'text-rose-800/70' : isTerisi ? 'text-slate-500' : isSelected ? 'text-amber-950' : 'text-slate-900'
                        }`}>
                          {s.jamMulai} – {s.jamSelesai}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                            isKuliahTetap
                              ? 'bg-rose-100 text-rose-700 border border-rose-200/70'
                              : isTerisi
                              ? 'bg-slate-200 text-slate-600'
                              : isSelected
                              ? 'bg-amber-500 text-white'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                          }`}
                        >
                          {isKuliahTetap ? 'Kuliah Tetap' : isTerisi ? 'Dibooking' : isSelected ? 'Dipilih' : 'Tersedia'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Ringkasan Pilihan Jam */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          {timeSummary ? (
            <>
              <div className="flex items-center gap-2 text-slate-700">
                <Clock size={15} className="text-blue-600 shrink-0" />
                <span>
                  Jam dipilih: <b className="text-slate-900">{timeSummary.jamMulai} – {timeSummary.jamSelesai} WIB</b> ({timeSummary.durasiJam} jam)
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSlots([])}
                className="text-xs font-bold text-slate-500 hover:text-rose-600 self-start sm:self-auto cursor-pointer transition"
              >
                Reset Pilihan
              </button>
            </>
          ) : (
            <span className="text-slate-400">
              Tip: Klik jam mulai lalu klik jam selesai (maksimal 4 jam berurutan) untuk memilih rentang waktu otomatis.
            </span>
          )}
        </div>
      </div>

      {/* ========================================================= */}
      {/* 5. FORM DETAIL PEMESANAN & SUBMIT                         */}
      {/* ========================================================= */}
      {selectedSlots.length > 0 && timeSummary && (
        <form
          onSubmit={handleBookingSubmit}
          className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm space-y-6 animate-fade-in"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                4. Lengkapi Formulir Pengajuan Booking
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Pastikan seluruh data sesuai dengan rencana kegiatan organisasi / akademik.
              </p>
            </div>
            <div className="bg-blue-50 text-blue-800 px-3.5 py-1.5 rounded-xl border border-blue-100 text-xs font-bold flex items-center gap-2">
              <Clock size={16} className="text-blue-600" />
              <span>
                {timeSummary.jamMulai} – {timeSummary.jamSelesai} ({timeSummary.durasiJam} Jam)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Input Jumlah Peserta */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Estimasi Jumlah Peserta (Orang)
                </label>
                <span className="text-xs text-slate-400">
                  Maksimal: <b>{selectedRuangan?.kapasitas || 0} Orang</b>
                </span>
              </div>
              <input
                type="number"
                min="1"
                max={selectedRuangan?.kapasitas}
                value={jumlahPeserta}
                onChange={(e) => setJumlahPeserta(e.target.value)}
                className={`w-full px-4 py-2.5 rounded-xl border text-sm text-slate-800 focus:outline-none transition ${
                  isKapasitasExceeded
                    ? 'border-rose-400 bg-rose-50/30 focus:ring-2 focus:ring-rose-200 text-rose-800'
                    : 'border-slate-200 focus:ring-2 focus:ring-blue-100 focus:border-blue-600'
                }`}
                required
              />
              {isKapasitasExceeded && (
                <p className="text-xs text-rose-600 mt-1 font-semibold flex items-center gap-1">
                  <AlertTriangle size={13} />
                  <span>
                    Jumlah peserta ({jumlahPeserta}) melebihi daya tampung fisik ruangan ({selectedRuangan?.kapasitas} orang)!
                  </span>
                </p>
              )}
            </div>

            {/* Pemohon Informasi */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Penanggung Jawab / Pemohon
              </label>
              <div className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-700 font-medium flex items-center justify-between">
                <span>{user?.nama || 'Mahasiswa'}</span>
                <span className="text-xs text-slate-400 font-mono">NIM: {user?.nim || '-'}</span>
              </div>
            </div>
          </div>

          {/* Textarea Keperluan Kegiatan */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Deskripsi Keperluan Acara / Kegiatan
            </label>
            <textarea
              rows="3"
              value={keperluan}
              onChange={(e) => setKeperluan(e.target.value)}
              placeholder="Contoh: Pelaksanaan Rapat Kerja Tahunan Himpunan Mahasiswa Jurusan, membutuhkan fasilitas proyektor dan sound system..."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-600 transition"
              required
            ></textarea>
          </div>

          {/* Alert Box Denda Pembatalan (Aturan Bisnis) */}
          <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-amber-900">
            <AlertTriangle size={20} className="text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed">
              <span className="font-bold">Ketentuan & Denda Pembatalan: </span>
              Pengajuan booking yang telah disetujui petugas wajib digunakan dengan penuh tanggung jawab. 
              Pembatalan sepihak yang dilakukan kurang dari <b>H-1 tanggal kegiatan</b> akan dikenakan 
              <b> denda administratif sebesar Rp50.000</b> sesuai SOP Sarpras Kampus.
            </div>
          </div>

          {/* Tombol Aksi Submit */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setSelectedSlots([])}
              className="px-5 py-3 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
            >
              Reset Pilihan Slot
            </button>
            <button
              type="submit"
              disabled={submitting || isKapasitasExceeded}
              className="bg-blue-700 hover:bg-blue-800 text-white font-semibold py-3.5 px-7 rounded-xl text-sm transition-all shadow-md shadow-blue-700/20 flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>{submitting ? 'Mengirim...' : 'Ajukan Booking Ruangan'}</span>
              <ChevronRight size={18} />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
