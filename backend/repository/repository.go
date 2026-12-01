package repository

import (
	"context"
	"fmt"
	"pusat-informasi-sekolah-backend/config"
	"pusat-informasi-sekolah-backend/models"

	"github.com/google/uuid"
)

type SchoolRepository struct {
	db *config.DatabaseConfig
}

func NewSchoolRepository(db *config.DatabaseConfig) *SchoolRepository {
	return &SchoolRepository{db: db}
}

// -----------------------------------------------------------------------------
// FITUR 1: KEGIATAN PAGI DI LAPANGAN (Parameterized Queries Anti SQL-Injection)
// -----------------------------------------------------------------------------

func (r *SchoolRepository) GetAllKegiatanPagi(ctx context.Context) ([]models.KegiatanPagi, error) {
	// Query berparameter aman tanpa konkatenasi string liar
	query := `
		SELECT id, hari, TO_CHAR(waktu_mulai, 'HH24:MI'), TO_CHAR(waktu_selesai, 'HH24:MI'),
		       nama_kegiatan, jenis_kegiatan, pembina, kelas_petugas, seragam, lokasi, catatan_sop, status,
		       created_at, updated_at
		FROM kegiatan_pagi
		ORDER BY CASE 
			WHEN hari = 'Senin' THEN 1
			WHEN hari = 'Selasa' THEN 2
			WHEN hari = 'Rabu' THEN 3
			WHEN hari = 'Kamis' THEN 4
			WHEN hari = 'Jumat' THEN 5
			ELSE 6
		END ASC, waktu_mulai ASC
	`
	rows, err := r.db.Pool.Query(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("error query kegiatan_pagi: %w", err)
	}
	defer rows.Close()

	var result []models.KegiatanPagi
	for rows.Next() {
		var item models.KegiatanPagi
		if err := rows.Scan(
			&item.ID, &item.Hari, &item.WaktuMulai, &item.WaktuSelesai,
			&item.NamaKegiatan, &item.JenisKegiatan, &item.Pembina, &item.KelasPetugas,
			&item.Seragam, &item.Lokasi, &item.CatatanSOP, &item.Status,
			&item.CreatedAt, &item.UpdatedAt,
		); err != nil {
			return nil, err
		}
		result = append(result, item)
	}
	return result, nil
}

func (r *SchoolRepository) CreateKegiatanPagi(ctx context.Context, item *models.KegiatanPagi) error {
	query := `
		INSERT INTO kegiatan_pagi (
			id, hari, waktu_mulai, waktu_selesai, nama_kegiatan, jenis_kegiatan,
			pembina, kelas_petugas, seragam, lokasi, catatan_sop, status
		) VALUES ($1, $2, $3::TIME, $4::TIME, $5, $6, $7, $8, $9, $10, $11, $12)
		RETURNING created_at, updated_at
	`
	if item.ID == uuid.Nil {
		item.ID = uuid.New()
	}

	return r.db.Pool.QueryRow(
		ctx, query,
		item.ID, item.Hari, item.WaktuMulai, item.WaktuSelesai, item.NamaKegiatan, item.JenisKegiatan,
		item.Pembina, item.KelasPetugas, item.Seragam, item.Lokasi, item.CatatanSOP, item.Status,
	).Scan(&item.CreatedAt, &item.UpdatedAt)
}

func (r *SchoolRepository) UpdateKegiatanPagi(ctx context.Context, item *models.KegiatanPagi) error {
	query := `
		UPDATE kegiatan_pagi SET
			hari = $2,
			waktu_mulai = $3::TIME,
			waktu_selesai = $4::TIME,
			nama_kegiatan = $5,
			jenis_kegiatan = $6,
			pembina = $7,
			kelas_petugas = $8,
			seragam = $9,
			lokasi = $10,
			catatan_sop = $11,
			status = $12
		WHERE id = $1
	`
	cmd, err := r.db.Pool.Exec(
		ctx, query,
		item.ID, item.Hari, item.WaktuMulai, item.WaktuSelesai, item.NamaKegiatan, item.JenisKegiatan,
		item.Pembina, item.KelasPetugas, item.Seragam, item.Lokasi, item.CatatanSOP, item.Status,
	)
	if err != nil {
		return err
	}
	if cmd.RowsAffected() == 0 {
		return fmt.Errorf("data kegiatan pagi dengan ID %s tidak ditemukan", item.ID)
	}
	return nil
}

func (r *SchoolRepository) DeleteKegiatanPagi(ctx context.Context, id uuid.UUID) error {
	query := `DELETE FROM kegiatan_pagi WHERE id = $1`
	cmd, err := r.db.Pool.Exec(ctx, query, id)
	if err != nil {
		return err
	}
	if cmd.RowsAffected() == 0 {
		return fmt.Errorf("data kegiatan pagi tidak ditemukan")
	}
	return nil
}

// -----------------------------------------------------------------------------
// FITUR 2: PEMBAGIAN KELAS & RUANGAN (Anti SQL-Injection)
// -----------------------------------------------------------------------------

func (r *SchoolRepository) GetAllPembagianKelas(ctx context.Context) ([]models.PembagianKelas, error) {
	query := `
		SELECT id, nama_kelas, tingkat, peminatan, wali_kelas_nama, nip_wali_kelas,
		       ruang, kapasitas, siswa_laki_laki, siswa_perempuan, total_siswa, fasilitas,
		       created_at, updated_at
		FROM pembagian_kelas
		ORDER BY tingkat ASC, nama_kelas ASC
	`
	rows, err := r.db.Pool.Query(ctx, query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var result []models.PembagianKelas
	for rows.Next() {
		var k models.PembagianKelas
		if err := rows.Scan(
			&k.ID, &k.NamaKelas, &k.Tingkat, &k.Peminatan, &k.WaliKelasNama, &k.NipWaliKelas,
			&k.Ruang, &k.Kapasitas, &k.SiswaLakiLaki, &k.SiswaPerempuan, &k.TotalSiswa, &k.Fasilitas,
			&k.CreatedAt, &k.UpdatedAt,
		); err != nil {
			return nil, err
		}
		result = append(result, k)
	}
	return result, nil
}

// -----------------------------------------------------------------------------
// FITUR 3: EVENT SEKOLAH MINGGUAN (Anti SQL-Injection)
// -----------------------------------------------------------------------------

func (r *SchoolRepository) GetAllEventSekolah(ctx context.Context) ([]models.EventSekolah, error) {
	query := `
		SELECT id, nama_event, kategori, TO_CHAR(tanggal_mulai, 'YYYY-MM-DD'),
		       TO_CHAR(tanggal_selesai, 'YYYY-MM-DD'), waktu, lokasi, sasaran_peserta,
		       penanggung_jawab, anggaran, status, deskripsi, minggu_ke,
		       created_at, updated_at
		FROM event_sekolah
		ORDER BY tanggal_mulai ASC
	`
	rows, err := r.db.Pool.Query(ctx, query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var result []models.EventSekolah
	for rows.Next() {
		var e models.EventSekolah
		if err := rows.Scan(
			&e.ID, &e.NamaEvent, &e.Kategori, &e.TanggalMulai,
			&e.TanggalSelesai, &e.Waktu, &e.Lokasi, &e.SasaranPeserta,
			&e.PenanggungJawab, &e.Anggaran, &e.Status, &e.Deskripsi, &e.MingguKe,
			&e.CreatedAt, &e.UpdatedAt,
		); err != nil {
			return nil, err
		}
		result = append(result, e)
	}
	return result, nil
}
