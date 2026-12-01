package models

import (
	"time"

	"github.com/google/uuid"
)

type User struct {
	ID           uuid.UUID `json:"id" db:"id"`
	NipOrNis     string    `json:"nip_or_nis" db:"nip_or_nis"`
	NamaLengkap  string    `json:"nama_lengkap" db:"nama_lengkap"`
	Email        string    `json:"email" db:"email"`
	PasswordHash string    `json:"-" db:"password_hash"` // Password sensitif disembunyikan dari JSON
	Role         string    `json:"role" db:"role"`
	IsActive     bool      `json:"is_active" db:"is_active"`
	CreatedAt    time.Time `json:"created_at" db:"created_at"`
	UpdatedAt    time.Time `json:"updated_at" db:"updated_at"`
}

type LoginRequest struct {
	NipOrNis string `json:"nip_or_nis" validate:"required"`
	Password string `json:"password" validate:"required"`
}

type LoginResponse struct {
	Token    string `json:"token"`
	Role     string `json:"role"`
	FullName string `json:"full_name"`
	UserID   string `json:"user_id"`
}

// 1. Model Kegiatan Pagi di Lapangan
type KegiatanPagi struct {
	ID            uuid.UUID `json:"id" db:"id"`
	Hari          string    `json:"hari" db:"hari"`
	WaktuMulai    string    `json:"waktu_mulai" db:"waktu_mulai"`
	WaktuSelesai  string    `json:"waktu_selesai" db:"waktu_selesai"`
	NamaKegiatan  string    `json:"nama_kegiatan" db:"nama_kegiatan"`
	JenisKegiatan string    `json:"jenis_kegiatan" db:"jenis_kegiatan"`
	Pembina       string    `json:"pembina" db:"pembina"`
	KelasPetugas  string    `json:"kelas_petugas" db:"kelas_petugas"`
	Seragam       string    `json:"seragam" db:"seragam"`
	Lokasi        string    `json:"lokasi" db:"lokasi"`
	CatatanSOP    string    `json:"catatan_sop" db:"catatan_sop"`
	Status        string    `json:"status" db:"status"`
	CreatedAt     time.Time `json:"created_at" db:"created_at"`
	UpdatedAt     time.Time `json:"updated_at" db:"updated_at"`
}

// 2. Model Pembagian Kelas & Ruangan
type PembagianKelas struct {
	ID             uuid.UUID         `json:"id" db:"id"`
	NamaKelas      string            `json:"nama_kelas" db:"nama_kelas"`
	Tingkat        string            `json:"tingkat" db:"tingkat"`
	Peminatan      string            `json:"peminatan" db:"peminatan"`
	WaliKelasNama  string            `json:"wali_kelas_nama" db:"wali_kelas_nama"`
	NipWaliKelas   string            `json:"nip_wali_kelas" db:"nip_wali_kelas"`
	Ruang          string            `json:"ruang" db:"ruang"`
	Kapasitas      int               `json:"kapasitas" db:"kapasitas"`
	SiswaLakiLaki  int               `json:"siswa_laki_laki" db:"siswa_laki_laki"`
	SiswaPerempuan int               `json:"siswa_perempuan" db:"siswa_perempuan"`
	TotalSiswa     int               `json:"total_siswa" db:"total_siswa"`
	Fasilitas      []string          `json:"fasilitas" db:"fasilitas"`
	JadwalMingguan []JadwalPelajaran `json:"jadwal_mingguan,omitempty"`
	CreatedAt      time.Time         `json:"created_at" db:"created_at"`
	UpdatedAt      time.Time         `json:"updated_at" db:"updated_at"`
}

type JadwalPelajaran struct {
	ID            uuid.UUID `json:"id" db:"id"`
	KelasID       uuid.UUID `json:"kelas_id" db:"kelas_id"`
	Hari          string    `json:"hari" db:"hari"`
	JamKe         string    `json:"jam_ke" db:"jam_ke"`
	MataPelajaran string    `json:"mata_pelajaran" db:"mata_pelajaran"`
	GuruPengampu  string    `json:"guru_pengampu" db:"guru_pengampu"`
	KodeGuru      string    `json:"kode_guru" db:"kode_guru"`
}

// 3. Model Kalender Event Sekolah Mingguan
type EventSekolah struct {
	ID              uuid.UUID `json:"id" db:"id"`
	NamaEvent       string    `json:"nama_event" db:"nama_event"`
	Kategori        string    `json:"kategori" db:"kategori"`
	TanggalMulai    string    `json:"tanggal_mulai" db:"tanggal_mulai"`
	TanggalSelesai  string    `json:"tanggal_selesai" db:"tanggal_selesai"`
	Waktu           string    `json:"waktu" db:"waktu"`
	Lokasi          string    `json:"lokasi" db:"lokasi"`
	SasaranPeserta  string    `json:"sasaran_peserta" db:"sasaran_peserta"`
	PenanggungJawab string    `json:"penanggung_jawab" db:"penanggung_jawab"`
	Anggaran        float64   `json:"anggaran" db:"anggaran"`
	Status          string    `json:"status" db:"status"`
	Deskripsi       string    `json:"deskripsi" db:"deskripsi"`
	MingguKe        int       `json:"minggu_ke" db:"minggu_ke"`
	CreatedAt       time.Time `json:"created_at" db:"created_at"`
	UpdatedAt       time.Time `json:"updated_at" db:"updated_at"`
}
