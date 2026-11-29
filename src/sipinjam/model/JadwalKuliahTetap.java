package sipinjam.model;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Jadwal kuliah tetap mingguan (Senin-Jumat) yang otomatis mengunci slot
 * ruangan agar tidak dapat dipesan oleh mahasiswa pada jam perkuliahan.
 */
public class JadwalKuliahTetap {
    private final DayOfWeek hari;
    private final String labelHari;
    private final String kodeRuangan;
    private final SlotWaktu slot;
    private final String mataKuliah;

    private static final List<JadwalKuliahTetap> DAFTAR_TETAP;

    static {
        List<JadwalKuliahTetap> list = new ArrayList<JadwalKuliahTetap>();

        // Senin
        list.add(buat(DayOfWeek.MONDAY, "Senin", "PSDKU-LA.L-104", 11, 20, 15, 30,
                "Praktikum Pemrograman Berorientasi Obyek"));

        // Selasa
        list.add(buat(DayOfWeek.TUESDAY, "Selasa", "PSDKU-LA.K-201", 8, 0, 9, 40,
                "Etika Profesi dan Komunikasi"));
        list.add(buat(DayOfWeek.TUESDAY, "Selasa", "PSDKU-LA.K-201", 9, 40, 11, 20,
                "Sistem Pendukung Keputusan"));
        list.add(buat(DayOfWeek.TUESDAY, "Selasa", "PSDKU-LA.K-201", 13, 0, 14, 40,
                "Metodologi Agile"));
        list.add(buat(DayOfWeek.TUESDAY, "Selasa", "PSDKU-LA.K-201", 14, 40, 16, 20,
                "Pemrograman Berorientasi Obyek"));

        // Rabu
        list.add(buat(DayOfWeek.WEDNESDAY, "Rabu", "PSDKU-LA.K-202", 10, 30, 12, 10,
                "Konsep Jaringan"));
        list.add(buat(DayOfWeek.WEDNESDAY, "Rabu", "PSDKU-LA.L-104", 13, 0, 14, 40,
                "Praktikum Basis Data Lanjut"));

        // Kamis
        list.add(buat(DayOfWeek.THURSDAY, "Kamis", "PSDKU-LA.L-104", 8, 0, 10, 30,
                "Workshop Pemrograman Framework"));
        list.add(buat(DayOfWeek.THURSDAY, "Kamis", "PSDKU-LA.L-205", 10, 30, 12, 10,
                "Praktikum Konsep Jaringan"));
        list.add(buat(DayOfWeek.THURSDAY, "Kamis", "PSDKU-LA.K-201", 13, 0, 14, 40,
                "Bahasa Inggris Teknik"));

        // Jumat
        list.add(buat(DayOfWeek.FRIDAY, "Jumat", "PSDKU-LA.K-202", 8, 0, 9, 40,
                "Basis Data Lanjut"));
        list.add(buat(DayOfWeek.FRIDAY, "Jumat", "PSDKU-LA.K-202", 9, 40, 11, 20,
                "Statistik dan Probabilitas"));

        DAFTAR_TETAP = Collections.unmodifiableList(list);
    }

    private static JadwalKuliahTetap buat(DayOfWeek hari, String labelHari, String kodeRuangan,
            int jamMulai, int menitMulai, int jamSelesai, int menitSelesai, String mataKuliah) {
        return new JadwalKuliahTetap(
                hari,
                labelHari,
                kodeRuangan,
                new SlotWaktu(LocalTime.of(jamMulai, menitMulai), LocalTime.of(jamSelesai, menitSelesai)),
                mataKuliah);
    }

    public JadwalKuliahTetap(DayOfWeek hari, String labelHari, String kodeRuangan, SlotWaktu slot, String mataKuliah) {
        this.hari = hari;
        this.labelHari = labelHari;
        this.kodeRuangan = kodeRuangan;
        this.slot = slot;
        this.mataKuliah = mataKuliah;
    }

    public DayOfWeek getHari() {
        return hari;
    }

    public String getLabelHari() {
        return labelHari;
    }

    public String getKodeRuangan() {
        return kodeRuangan;
    }

    public SlotWaktu getSlot() {
        return slot;
    }

    public String getMataKuliah() {
        return mataKuliah;
    }

    /** Mencari jadwal kuliah tetap yang bertumpang tindih dengan tanggal dan slot yang diajukan. */
    public static JadwalKuliahTetap cariBentrok(String kodeRuangan, LocalDate tanggal, SlotWaktu slot) {
        if (kodeRuangan == null || tanggal == null || slot == null) {
            return null;
        }
        DayOfWeek hari = tanggal.getDayOfWeek();
        for (JadwalKuliahTetap j : DAFTAR_TETAP) {
            if (j.kodeRuangan.equalsIgnoreCase(kodeRuangan)
                    && j.hari == hari
                    && j.slot.bertumpangTindih(slot)) {
                return j;
            }
        }
        return null;
    }

    /** Mengembalikan seluruh jadwal kuliah tetap untuk kode ruangan tertentu. */
    public static List<JadwalKuliahTetap> untukRuangan(String kodeRuangan) {
        List<JadwalKuliahTetap> hasil = new ArrayList<JadwalKuliahTetap>();
        if (kodeRuangan == null) {
            return hasil;
        }
        for (JadwalKuliahTetap j : DAFTAR_TETAP) {
            if (j.kodeRuangan.equalsIgnoreCase(kodeRuangan)) {
                hasil.add(j);
            }
        }
        return hasil;
    }
}
