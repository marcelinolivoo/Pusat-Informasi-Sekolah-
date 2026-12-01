-- ==============================================================================
-- SCHEMA BASIS DATA POSTGRESQL (NEON.TECH)
-- PUSAT INFORMASI DAN JADWAL SEKOLAH TERPADU
-- Port: 5432 | SSL Mode: require | Standar Keamanan: UUID, Parameterized, RBAC
-- ==============================================================================

-- Aktifkan ekstensi UUID untuk identitas aman tanpa auto-increment integer
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Tabel Pengguna & Autentikasi (JWT + Bcrypt Hash)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nip_or_nis VARCHAR(50) UNIQUE NOT NULL,
    nama_lengkap VARCHAR(150) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL, -- Di-hash dengan Bcrypt cost 12
    role VARCHAR(30) NOT NULL CHECK (role IN ('ADMIN_TU', 'GURU', 'SISWA', 'STAF_KURIKULUM')),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indeks untuk pencarian cepat kredensial pengguna
CREATE INDEX IF NOT EXISTS idx_users_nip_or_nis ON users(nip_or_nis);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- 2. Fitur 1: Tabel Informasi & Jadwal Kegiatan Pagi di Lapangan
CREATE TABLE IF NOT EXISTS kegiatan_pagi (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hari VARCHAR(15) NOT NULL CHECK (hari IN ('Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu')),
    waktu_mulai TIME NOT NULL,
    waktu_selesai TIME NOT NULL,
    nama_kegiatan VARCHAR(200) NOT NULL,
    jenis_kegiatan VARCHAR(50) NOT NULL CHECK (jenis_kegiatan IN ('Upacara', 'Senam', 'Literasi', 'Rohani', 'Apel & Disiplin', 'Jumat Bersih')),
    pembina VARCHAR(150) NOT NULL,
    kelas_petugas VARCHAR(150) NOT NULL,
    seragam VARCHAR(200) NOT NULL,
    lokasi VARCHAR(150) NOT NULL,
    catatan_sop TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'Aktif' CHECK (status IN ('Aktif', 'Penyesuaian Cuaca', 'Ditiadakan')),
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_kegiatan_pagi_hari ON kegiatan_pagi(hari);
CREATE INDEX IF NOT EXISTS idx_kegiatan_pagi_status ON kegiatan_pagi(status);

-- 3. Fitur 2: Tabel Laporan & Pembagian Kelas
CREATE TABLE IF NOT EXISTS pembagian_kelas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nama_kelas VARCHAR(50) UNIQUE NOT NULL,
    tingkat VARCHAR(10) NOT NULL CHECK (tingkat IN ('X', 'XI', 'XII')),
    peminatan VARCHAR(50) NOT NULL,
    wali_kelas_id UUID REFERENCES users(id) ON DELETE SET NULL,
    wali_kelas_nama VARCHAR(150) NOT NULL,
    nip_wali_kelas VARCHAR(50) NOT NULL,
    ruang VARCHAR(100) NOT NULL,
    kapasitas INT NOT NULL CHECK (kapasitas > 0),
    siswa_laki_laki INT NOT NULL DEFAULT 0 CHECK (siswa_laki_laki >= 0),
    siswa_perempuan INT NOT NULL DEFAULT 0 CHECK (siswa_perempuan >= 0),
    total_siswa INT GENERATED ALWAYS AS (siswa_laki_laki + siswa_perempuan) STORED,
    fasilitas TEXT[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_pembagian_kelas_tingkat ON pembagian_kelas(tingkat);

-- Sub-tabel: Jadwal Pelajaran Mingguan per Kelas
CREATE TABLE IF NOT EXISTS jadwal_pelajaran (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    kelas_id UUID NOT NULL REFERENCES pembagian_kelas(id) ON DELETE CASCADE,
    hari VARCHAR(15) NOT NULL CHECK (hari IN ('Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu')),
    jam_ke VARCHAR(50) NOT NULL,
    mata_pelajaran VARCHAR(100) NOT NULL,
    guru_pengampu VARCHAR(150) NOT NULL,
    kode_guru VARCHAR(30) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_jadwal_pelajaran_kelas_hari ON jadwal_pelajaran(kelas_id, hari);

-- 4. Fitur 3: Tabel Kalender Event Sekolah Mingguan
CREATE TABLE IF NOT EXISTS event_sekolah (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nama_event VARCHAR(255) NOT NULL,
    kategori VARCHAR(50) NOT NULL CHECK (kategori IN ('Akademik', 'Kesiswaan', 'Keagamaan', 'Seni & Olahraga', 'Kedinasan & Rapat')),
    tanggal_mulai DATE NOT NULL,
    tanggal_selesai DATE NOT NULL,
    waktu VARCHAR(50) NOT NULL,
    lokasi VARCHAR(150) NOT NULL,
    sasaran_peserta VARCHAR(200) NOT NULL,
    penanggung_jawab VARCHAR(150) NOT NULL,
    anggaran NUMERIC(15, 2) NOT NULL DEFAULT 0.00 CHECK (anggaran >= 0),
    status VARCHAR(30) NOT NULL DEFAULT 'Direncanakan' CHECK (status IN ('Direncanakan', 'Dikonfirmasi', 'Berlangsung', 'Selesai', 'Dibatalkan')),
    deskripsi TEXT NOT NULL,
    minggu_ke INT NOT NULL CHECK (minggu_ke BETWEEN 1 AND 53),
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_event_sekolah_tanggal ON event_sekolah(tanggal_mulai, tanggal_selesai);
CREATE INDEX IF NOT EXISTS idx_event_sekolah_minggu ON event_sekolah(minggu_ke);
CREATE INDEX IF NOT EXISTS idx_event_sekolah_kategori ON event_sekolah(kategori);

-- Trigger untuk otomatisasi pembaruan field updated_at
CREATE OR REPLACE FUNCTION update_timestamp_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER trg_update_users_timestamp BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();
CREATE TRIGGER trg_update_kegiatan_pagi_timestamp BEFORE UPDATE ON kegiatan_pagi FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();
CREATE TRIGGER trg_update_pembagian_kelas_timestamp BEFORE UPDATE ON pembagian_kelas FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();
CREATE TRIGGER trg_update_event_sekolah_timestamp BEFORE UPDATE ON event_sekolah FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();
