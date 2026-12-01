import * as XLSX from 'xlsx';
import { KegiatanPagi, PembagianKelas, EventSekolah } from '../types';

/**
 * Format currency in Indonesian Rupiah
 */
const formatRupiah = (val: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(val);
};

/**
 * Helper to auto-fit column widths based on contents
 */
const autoFitColumns = (dataRows: Record<string, unknown>[]) => {
  if (dataRows.length === 0) return [];
  const keys = Object.keys(dataRows[0]);
  return keys.map((key) => {
    let maxLen = key.length;
    for (const row of dataRows) {
      const val = row[key];
      if (val !== null && val !== undefined) {
        const strVal = String(val);
        if (strVal.length > maxLen) {
          maxLen = Math.min(strVal.length, 50); // limit max width
        }
      }
    }
    return { wch: Math.max(maxLen + 3, 10) };
  });
};

/**
 * Fitur 1: Export Jadwal Kegiatan Pagi di Lapangan ke Excel (.xlsx)
 */
export const exportKegiatanPagiExcel = (data: KegiatanPagi[], filename = 'Jadwal_Kegiatan_Pagi_Lapangan.xlsx') => {
  const formattedRows = data.map((item, index) => ({
    'No': index + 1,
    'Hari': item.hari,
    'Waktu Pelaksanaan': `${item.waktuMulai} - ${item.waktuSelesai} WIB`,
    'Nama Kegiatan': item.namaKegiatan,
    'Jenis Kegiatan': item.jenis,
    'Pembina / Penanggung Jawab': item.pembina,
    'Petugas Lapangan / Piket': item.kelasPetugas,
    'Ketentuan Seragam': item.seragam,
    'Lokasi Lapangan': item.lokasi,
    'Standar Operasional (SOP)': item.catatanSOP,
    'Status Pelaksanaan': item.status,
    'Terakhir Diperbarui': item.diperbaruiPada,
  }));

  const worksheet = XLSX.utils.json_to_sheet(formattedRows);
  worksheet['!cols'] = autoFitColumns(formattedRows);

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Kegiatan Pagi Lapangan');

  XLSX.writeFile(workbook, filename);
};

/**
 * Fitur 2: Export Laporan & Jadwal Pembagian Kelas ke Excel (.xlsx)
 * Menghasilkan multi-sheet: Rekap Kelas dan Jadwal Pelajaran Mingguan
 */
export const exportPembagianKelasExcel = (data: PembagianKelas[], filename = 'Laporan_Pembagian_Kelas_dan_Jadwal.xlsx') => {
  const rekapKelasRows = data.map((kelas, index) => {
    const okupansi = ((kelas.totalSiswa / kelas.kapasitas) * 100).toFixed(1) + '%';
    return {
      'No': index + 1,
      'Nama Kelas': kelas.namaKelas,
      'Tingkat': `Kelas ${kelas.tingkat}`,
      'Peminatan': kelas.peminatan,
      'Wali Kelas': kelas.waliKelas,
      'NIP Wali Kelas': kelas.nipWaliKelas,
      'Alokasi Ruang': kelas.ruang,
      'Kapasitas Maks': kelas.kapasitas,
      'Siswa (L)': kelas.siswaLakiLaki,
      'Siswa (P)': kelas.siswaPerempuan,
      'Total Siswa': kelas.totalSiswa,
      'Okupansi Ruang': okupansi,
      'Fasilitas Ruang': kelas.fasilitas.join(', '),
    };
  });

  // Flat array for Jadwal Pelajaran per kelas
  const jadwalRows: Record<string, unknown>[] = [];
  let jadwalCounter = 1;
  data.forEach((kelas) => {
    if (kelas.jadwalMingguan && kelas.jadwalMingguan.length > 0) {
      kelas.jadwalMingguan.forEach((jdw) => {
        jadwalRows.push({
          'No': jadwalCounter++,
          'Kelas': kelas.namaKelas,
          'Hari': jdw.hari,
          'Jam Ke-': jdw.jamKe,
          'Mata Pelajaran': jdw.mataPelajaran,
          'Guru Pengampu': jdw.guruPengampu,
          'Kode Guru': jdw.kodeGuru,
          'Ruang Belajar': kelas.ruang,
        });
      });
    }
  });

  const workbook = XLSX.utils.book_new();

  // Sheet 1: Rekap Pembagian Kelas
  const wsKelas = XLSX.utils.json_to_sheet(rekapKelasRows);
  wsKelas['!cols'] = autoFitColumns(rekapKelasRows);
  XLSX.utils.book_append_sheet(workbook, wsKelas, 'Rekap Pembagian Kelas');

  // Sheet 2: Jadwal Pelajaran Mingguan
  if (jadwalRows.length > 0) {
    const wsJadwal = XLSX.utils.json_to_sheet(jadwalRows);
    wsJadwal['!cols'] = autoFitColumns(jadwalRows);
    XLSX.utils.book_append_sheet(workbook, wsJadwal, 'Jadwal Pelajaran Mingguan');
  }

  XLSX.writeFile(workbook, filename);
};

/**
 * Fitur 3: Export Kalender Event Sekolah Mingguan ke Excel (.xlsx)
 */
export const exportEventSekolahExcel = (data: EventSekolah[], filename = 'Kalender_Event_Sekolah_Mingguan.xlsx') => {
  const formattedRows = data.map((evt, index) => ({
    'No': index + 1,
    'Minggu Ke': `Minggu ${evt.mingguKe}`,
    'Nama Event': evt.namaEvent,
    'Kategori': evt.kategori,
    'Tanggal Mulai': evt.tanggalMulai,
    'Tanggal Selesai': evt.tanggalSelesai,
    'Waktu Pelaksanaan': evt.waktu,
    'Lokasi Event': evt.lokasi,
    'Sasaran Peserta': evt.sasaranPeserta,
    'Penanggung Jawab (PIC)': evt.penanggungJawab,
    'Anggaran Kegiatan': formatRupiah(evt.anggaran),
    'Status Persiapan': evt.status,
    'Deskripsi Agenda': evt.deskripsi,
  }));

  const worksheet = XLSX.utils.json_to_sheet(formattedRows);
  worksheet['!cols'] = autoFitColumns(formattedRows);

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Kalender Event Mingguan');

  XLSX.writeFile(workbook, filename);
};

/**
 * Comprehensive Master Export (All 3 modules in single Excel workbook)
 */
export const exportMasterLaporanSekolah = (
  kegiatan: KegiatanPagi[],
  kelas: PembagianKelas[],
  events: EventSekolah[],
  filename = 'Master_Laporan_SMKN_46_Jakarta.xlsx'
) => {
  const workbook = XLSX.utils.book_new();

  // Sheet 1: Kegiatan Pagi
  const kgRows = kegiatan.map((item, idx) => ({
    'No': idx + 1,
    'Hari': item.hari,
    'Jam': `${item.waktuMulai} - ${item.waktuSelesai}`,
    'Nama Kegiatan': item.namaKegiatan,
    'Jenis': item.jenis,
    'Pembina': item.pembina,
    'Petugas': item.kelasPetugas,
    'Seragam': item.seragam,
    'Lokasi': item.lokasi,
    'Status': item.status,
  }));
  const ws1 = XLSX.utils.json_to_sheet(kgRows);
  ws1['!cols'] = autoFitColumns(kgRows);
  XLSX.utils.book_append_sheet(workbook, ws1, 'Kegiatan Pagi Lapangan');

  // Sheet 2: Distribusi Kelas
  const klsRows = kelas.map((k, idx) => ({
    'No': idx + 1,
    'Kelas': k.namaKelas,
    'Tingkat': k.tingkat,
    'Wali Kelas': k.waliKelas,
    'Ruang': k.ruang,
    'L': k.siswaLakiLaki,
    'P': k.siswaPerempuan,
    'Total': k.totalSiswa,
    'Kapasitas': k.kapasitas,
    'Fasilitas': k.fasilitas.join(', '),
  }));
  const ws2 = XLSX.utils.json_to_sheet(klsRows);
  ws2['!cols'] = autoFitColumns(klsRows);
  XLSX.utils.book_append_sheet(workbook, ws2, 'Pembagian Kelas');

  // Sheet 3: Kalender Event
  const evtRows = events.map((e, idx) => ({
    'No': idx + 1,
    'Minggu': e.mingguKe,
    'Nama Agenda': e.namaEvent,
    'Kategori': e.kategori,
    'Periode': `${e.tanggalMulai} s/d ${e.tanggalSelesai}`,
    'Lokasi': e.lokasi,
    'PIC': e.penanggungJawab,
    'Status': e.status,
    'Anggaran': formatRupiah(e.anggaran),
  }));
  const ws3 = XLSX.utils.json_to_sheet(evtRows);
  ws3['!cols'] = autoFitColumns(evtRows);
  XLSX.utils.book_append_sheet(workbook, ws3, 'Kalender Event');

  XLSX.writeFile(workbook, filename);
};
