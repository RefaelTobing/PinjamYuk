package sipinjam.repositori;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import sipinjam.model.Mahasiswa;
import sipinjam.model.Pengguna;

/** Koleksi pengguna dan autentikasi. */
public class RepositoriPengguna {
    private final List<Pengguna> daftar = new ArrayList<Pengguna>();

    public void tambah(Pengguna pengguna) {
        if (pengguna == null) {
            throw new IllegalArgumentException("Pengguna tidak boleh kosong");
        }
        if (cariUsername(pengguna.getUsername()) != null) {
            throw new IllegalArgumentException("Username " + pengguna.getUsername() + " sudah dipakai");
        }
        daftar.add(pengguna);
    }

    public Pengguna cariUsername(String username) {
        for (Pengguna pengguna : daftar) {
            if (pengguna.getUsername().equalsIgnoreCase(username)) {
                return pengguna;
            }
        }
        return null;
    }

    public Mahasiswa cariNim(String nim) {
        for (Pengguna pengguna : daftar) {
            if (pengguna instanceof Mahasiswa && ((Mahasiswa) pengguna).getNim().equalsIgnoreCase(nim)) {
                return (Mahasiswa) pengguna;
            }
        }
        return null;
    }

    /** Mengembalikan null bila username/NIM tidak ada atau kata sandi salah. */
    public Pengguna login(String identifier, String password) {
        Pengguna pengguna = cariUsername(identifier);
        if (pengguna == null) {
            pengguna = cariNim(identifier);
        }
        if (pengguna != null && pengguna.cekPassword(password)) {
            return pengguna;
        }
        return null;
    }

    public List<Mahasiswa> daftarMahasiswa() {
        List<Mahasiswa> hasil = new ArrayList<Mahasiswa>();
        for (Pengguna pengguna : daftar) {
            if (pengguna instanceof Mahasiswa) {
                hasil.add((Mahasiswa) pengguna);
            }
        }
        return hasil;
    }

    public List<Pengguna> semua() {
        return Collections.unmodifiableList(daftar);
    }

    public String idBerikutnya() {
        int maks = 0;
        for (Pengguna u : daftar) {
            String id = u.getId();
            if (id != null && id.length() > 1) {
                try {
                    int angka = Integer.parseInt(id.substring(1));
                    if (angka > maks) {
                        maks = angka;
                    }
                } catch (NumberFormatException ignored) {
                }
            }
        }
        return String.format("U%03d", maks + 1);
    }
}
