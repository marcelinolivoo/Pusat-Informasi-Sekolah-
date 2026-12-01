export type UserRole = 'ADMIN_TU' | 'GURU' | 'SISWA' | 'STAF_KURIKULUM';

export interface UserSession {
  id: string;
  name: string;
  nipOrNis: string;
  role: UserRole;
  roleLabel: string;
  token: string;
  avatarUrl?: string;
}

export type HariMinggu = 'Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat' | 'Sabtu';

export interface KegiatanPagi {
  id: string;
  hari: HariMinggu;
  waktuMulai: string; // e.g. "06:45"
  waktuSelesai: string; // e.g. "07:30"
  namaKegiatan: string; // e.g. "Upacara Bendera Mingguan"
  jenis: 'Upacara' | 'Senam' | 'Literasi' | 'Rohani' | 'Apel & Disiplin' | 'Jumat Bersih';
  pembina: string; // e.g. "Drs. H. Mulyono, M.Pd"
  kelasPetugas: string; // e.g. "XII MIPA 1 (Paskibra & Padus)"
  seragam: string; // e.g. "Putih Abu-abu Lengkap (Topi & Dasi)"
  lokasi: string; // e.g. "Lapangan Utama"
  catatanSOP: string; // e.g. "Seluruh siswa tiba di lapangan pukul 06:40 WIB."
  status: 'Aktif' | 'Penyesuaian Cuaca' | 'Ditiadakan';
  diperbaruiPada: string;
}

export interface GarisWaktuSekolahItem {
  id: string;
  waktuMulai: string; // HH:mm
  waktuSelesai: string; // HH:mm
  namaKegiatan: string;
  kategori: 'Upacara / Apel' | 'KBM' | 'Istirahat' | 'Kepulangan' | 'Ekstrakurikuler';
  lokasi: string;
  keterangan: string;
  isRestPeriod?: boolean;
  restNumber?: 1 | 2;
  iconName?: 'flag' | 'book' | 'coffee' | 'sun' | 'home' | 'trophy';
}

export interface JadwalPelajaranItem {
  id: string;
  hari: HariMinggu;
  jamKe: string; // e.g. "1 - 2 (07:45 - 09:15)"
  mataPelajaran: string;
  guruPengampu: string;
  kodeGuru: string;
}

export interface PembagianKelas {
  id: string;
  namaKelas: string; // e.g. "X PPLG"
  tingkat: 'X' | 'XI' | 'XII';
  peminatan: 'PPLG' | 'DKV' | 'AKL' | 'MPLB' | 'BR' | 'Bisnis Retail' | string;
  waliKelas: string;
  nipWaliKelas: string;
  ruang: string; // e.g. "Lantai 2 (R. 206A)"
  kapasitas: number;
  siswaLakiLaki: number;
  siswaPerempuan: number;
  totalSiswa: number;
  fasilitas: string[]; // e.g. ["AC", "Proyektor LCD", "Smart Board"]
  jadwalMingguan?: JadwalPelajaranItem[];
}

export type EventKategori = 'Akademik' | 'Kesiswaan' | 'Keagamaan' | 'Seni & Olahraga' | 'Kedinasan & Rapat';
export type EventStatus = 'Direncanakan' | 'Dikonfirmasi' | 'Berlangsung' | 'Selesai' | 'Dibatalkan';

export interface EventSekolah {
  id: string;
  namaEvent: string;
  kategori: EventKategori;
  tanggalMulai: string; // YYYY-MM-DD
  tanggalSelesai: string; // YYYY-MM-DD
  waktu: string; // e.g. "08:00 - 12:00 WIB"
  lokasi: string;
  sasaranPeserta: string; // e.g. "Seluruh Siswa Kelas X - XII"
  penanggungJawab: string;
  anggaran: number; // in IDR
  status: EventStatus;
  deskripsi: string;
  mingguKe: number; // 1-52
}
