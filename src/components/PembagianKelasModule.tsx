import React, { useState, useMemo } from 'react';
import { PembagianKelas, JadwalPelajaranItem, HariMinggu, UserSession } from '../types';
import { exportPembagianKelasExcel } from '../utils/excelExport';
import { canUser } from '../utils/jwt';
import { DATA_RUANGAN_SMKN46, RuanganSekolahInfo } from '../data/initialData';
import { BatikParangRibbon, BatikKawungPattern } from './BatikMotifs';
import {
  Plus,
  FileSpreadsheet,
  Search,
  Users,
  Building2,
  Calendar,
  Edit2,
  Trash2,
  X,
  Clock,
  Sparkles,
  BookOpen,
  Layers,
  GraduationCap,
  MapPin,
  CheckCircle2,
  Info,
  Navigation,
  LayoutGrid,
  ListFilter,
  Check,
  ChevronRight,
  AlertCircle,
  Monitor,
  Briefcase,
} from 'lucide-react';

interface PembagianKelasModuleProps {
  data: PembagianKelas[];
  currentUser: UserSession;
  onAddKelas: (item: Omit<PembagianKelas, 'id'>) => void;
  onUpdateKelas: (item: PembagianKelas) => void;
  onDeleteKelas: (id: string) => void;
  onShowToast: (type: 'success' | 'error' | 'info', title: string, message: string) => void;
  initialTabMode?: 'rombel' | 'denah' | 'rekap';
}

export const PembagianKelasModule: React.FC<PembagianKelasModuleProps> = ({
  data,
  currentUser,
  onAddKelas,
  onUpdateKelas,
  onDeleteKelas,
  onShowToast,
  initialTabMode,
}) => {
  const [activeTabMode, setActiveTabMode] = useState<'rombel' | 'denah' | 'rekap'>(initialTabMode || 'rombel');

  React.useEffect(() => {
    if (initialTabMode) {
      setActiveTabMode(initialTabMode);
    }
  }, [initialTabMode]);

  const [selectedTingkat, setSelectedTingkat] = useState<string>('Semua');
  const [selectedJurusan, setSelectedJurusan] = useState<string>('Semua');
  const [selectedLantai, setSelectedLantai] = useState<string>('Semua');
  const [denahLantaiFilter, setDenahLantaiFilter] = useState<'Semua' | '1' | '2' | '3' | 'Khusus'>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewLayout, setViewLayout] = useState<'table' | 'cards'>('table');

  // Modal Kelas States
  const [isKelasModalOpen, setIsKelasModalOpen] = useState(false);
  const [editingKelas, setEditingKelas] = useState<PembagianKelas | null>(null);
  const [deletingKelasId, setDeletingKelasId] = useState<string | null>(null);

  // Jadwal Detail Modal State
  const [viewingJadwalKelas, setViewingJadwalKelas] = useState<PembagianKelas | null>(null);
  const [newJadwalItem, setNewJadwalItem] = useState<{
    hari: HariMinggu;
    jamKe: string;
    mataPelajaran: string;
    guruPengampu: string;
    kodeGuru: string;
  }>({
    hari: 'Senin',
    jamKe: '1 - 2 (07:30 - 09:45)',
    mataPelajaran: '',
    guruPengampu: '',
    kodeGuru: '',
  });

  // Selected Room for Denah Modal Detail
  const [selectedRuanganDetail, setSelectedRuanganDetail] = useState<{
    ruangan: RuanganSekolahInfo;
    kelasPenghuni?: PembagianKelas;
  } | null>(null);

  // Form State for Kelas
  const [kelasForm, setKelasForm] = useState<{
    namaKelas: string;
    tingkat: 'X' | 'XI' | 'XII';
    peminatan: PembagianKelas['peminatan'];
    waliKelas: string;
    nipWaliKelas: string;
    ruang: string;
    kapasitas: number;
    siswaLakiLaki: number;
    siswaPerempuan: number;
    fasilitasStr: string;
  }>({
    namaKelas: '',
    tingkat: 'X',
    peminatan: 'PPLG',
    waliKelas: '',
    nipWaliKelas: '',
    ruang: 'Lantai 2 (Ruang 206A)',
    kapasitas: 36,
    siswaLakiLaki: 16,
    siswaPerempuan: 18,
    fasilitasStr: 'Proyektor LCD, AC Split 2 PK, Wi-Fi',
  });

  const canEdit = canUser(currentUser.role, 'pembagian_kelas:update');
  const canCreate = canUser(currentUser.role, 'pembagian_kelas:create');
  const canDelete = canUser(currentUser.role, 'pembagian_kelas:delete');

  // Map each room code to its corresponding active class
  const roomToClassMap = useMemo(() => {
    const map = new Map<string, PembagianKelas>();
    data.forEach((k) => {
      DATA_RUANGAN_SMKN46.forEach((r) => {
        if (
          k.ruang.includes(r.kode) ||
          k.ruang.includes(`R. ${r.kode}`) ||
          k.ruang.includes(`Ruang ${r.kode}`) ||
          (r.kode === 'MASJID' && k.ruang.toLowerCase().includes('masjid')) ||
          (r.kode === 'PANGGUNG' && k.ruang.toLowerCase().includes('panggung')) ||
          (r.kode === 'PERPUS' && k.ruang.toLowerCase().includes('perpustakaan'))
        ) {
          map.set(r.kode, k);
        }
      });
    });
    return map;
  }, [data]);

  const filteredKelas = useMemo(() => {
    return data.filter((item) => {
      const matchTingkat = selectedTingkat === 'Semua' || item.tingkat === selectedTingkat;
      const matchJurusan =
        selectedJurusan === 'Semua' ||
        item.peminatan.toLowerCase().includes(selectedJurusan.toLowerCase()) ||
        (selectedJurusan === 'BR' && (item.peminatan.toLowerCase().includes('retail') || item.peminatan.toLowerCase().includes('br')));
      const matchLantai =
        selectedLantai === 'Semua' ||
        (selectedLantai === '1' && (item.ruang.includes('103') || item.ruang.includes('104') || item.ruang.includes('105') || item.ruang.includes('106') || item.ruang.includes('107') || item.ruang.includes('Lantai 1'))) ||
        (selectedLantai === '2' && (item.ruang.includes('20') || item.ruang.includes('Lantai 2'))) ||
        (selectedLantai === '3' && (item.ruang.includes('30') || item.ruang.includes('Lantai 3'))) ||
        (selectedLantai === 'Khusus' && (item.ruang.toLowerCase().includes('masjid') || item.ruang.toLowerCase().includes('panggung') || item.ruang.toLowerCase().includes('perpustakaan')));
      const q = searchQuery.toLowerCase();
      const matchSearch =
        !q ||
        item.namaKelas.toLowerCase().includes(q) ||
        item.waliKelas.toLowerCase().includes(q) ||
        item.ruang.toLowerCase().includes(q) ||
        item.peminatan.toLowerCase().includes(q);
      return matchTingkat && matchJurusan && matchLantai && matchSearch;
    });
  }, [data, selectedTingkat, selectedJurusan, selectedLantai, searchQuery]);

  // Aggregate stats
  const totalSiswaAll = useMemo(() => data.reduce((acc, curr) => acc + curr.totalSiswa, 0), [data]);
  const totalKapasitasAll = useMemo(() => data.reduce((acc, curr) => acc + curr.kapasitas, 0), [data]);
  const avgOkupansi = totalKapasitasAll > 0 ? ((totalSiswaAll / totalKapasitasAll) * 100).toFixed(1) : '0';

  // Filtered rooms for denah
  const filteredRuangan = useMemo(() => {
    if (denahLantaiFilter === 'Semua') return DATA_RUANGAN_SMKN46;
    if (denahLantaiFilter === 'Khusus') {
      return DATA_RUANGAN_SMKN46.filter((r) => r.kode === 'MASJID' || r.kode === 'PANGGUNG' || r.kode === 'PERPUS');
    }
    const l = Number(denahLantaiFilter) as 1 | 2 | 3;
    return DATA_RUANGAN_SMKN46.filter((r) => r.lantai === l && !['MASJID', 'PANGGUNG', 'PERPUS'].includes(r.kode));
  }, [denahLantaiFilter]);

  const handleOpenAddKelas = () => {
    if (!canCreate) {
      onShowToast('info', 'Akses Dibatasi', 'Izin tambah pembagian kelas hanya untuk Staf TU dan Kurikulum.');
      return;
    }
    setEditingKelas(null);
    setKelasForm({
      namaKelas: '',
      tingkat: 'X',
      peminatan: 'PPLG',
      waliKelas: '',
      nipWaliKelas: '',
      ruang: 'Lantai 2 (Ruang 206A)',
      kapasitas: 36,
      siswaLakiLaki: 16,
      siswaPerempuan: 18,
      fasilitasStr: 'Proyektor LCD, AC Split 2 PK, Wi-Fi Kelas',
    });
    setIsKelasModalOpen(true);
  };

  const handleOpenEditKelas = (item: PembagianKelas) => {
    if (!canEdit) {
      onShowToast('info', 'Akses Dibatasi', 'Anda hanya memiliki izin melihat data pembagian kelas.');
      return;
    }
    setEditingKelas(item);
    setKelasForm({
      namaKelas: item.namaKelas,
      tingkat: item.tingkat,
      peminatan: item.peminatan,
      waliKelas: item.waliKelas,
      nipWaliKelas: item.nipWaliKelas,
      ruang: item.ruang,
      kapasitas: item.kapasitas,
      siswaLakiLaki: item.siswaLakiLaki,
      siswaPerempuan: item.siswaPerempuan,
      fasilitasStr: item.fasilitas.join(', '),
    });
    setIsKelasModalOpen(true);
  };

  const handleSubmitKelas = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kelasForm.namaKelas.trim() || !kelasForm.waliKelas.trim()) {
      onShowToast('error', 'Form Belum Lengkap', 'Nama kelas dan wali kelas wajib diisi.');
      return;
    }

    const totalSiswa = Number(kelasForm.siswaLakiLaki) + Number(kelasForm.siswaPerempuan);
    const fasilitas = kelasForm.fasilitasStr
      .split(',')
      .map((f) => f.trim())
      .filter(Boolean);

    if (editingKelas) {
      onUpdateKelas({
        ...editingKelas,
        namaKelas: kelasForm.namaKelas,
        tingkat: kelasForm.tingkat,
        peminatan: kelasForm.peminatan,
        waliKelas: kelasForm.waliKelas,
        nipWaliKelas: kelasForm.nipWaliKelas,
        ruang: kelasForm.ruang,
        kapasitas: Number(kelasForm.kapasitas),
        siswaLakiLaki: Number(kelasForm.siswaLakiLaki),
        siswaPerempuan: Number(kelasForm.siswaPerempuan),
        totalSiswa,
        fasilitas,
      });
      onShowToast('success', 'Data Kelas Disimpan', `Data kelas ${kelasForm.namaKelas} berhasil diperbarui.`);
    } else {
      onAddKelas({
        namaKelas: kelasForm.namaKelas,
        tingkat: kelasForm.tingkat,
        peminatan: kelasForm.peminatan,
        waliKelas: kelasForm.waliKelas,
        nipWaliKelas: kelasForm.nipWaliKelas,
        ruang: kelasForm.ruang,
        kapasitas: Number(kelasForm.kapasitas),
        siswaLakiLaki: Number(kelasForm.siswaLakiLaki),
        siswaPerempuan: Number(kelasForm.siswaPerempuan),
        totalSiswa,
        fasilitas,
        jadwalMingguan: [],
      });
      onShowToast('success', 'Kelas Baru Ditambahkan', `Kelas ${kelasForm.namaKelas} berhasil didaftarkan.`);
    }
    setIsKelasModalOpen(false);
  };

  const handleConfirmDeleteKelas = () => {
    if (!deletingKelasId) return;
    if (!canDelete) {
      onShowToast('info', 'Akses Ditolak', 'Hanya Admin TU yang berhak menghapus data rombongan belajar.');
      setDeletingKelasId(null);
      return;
    }
    onDeleteKelas(deletingKelasId);
    setDeletingKelasId(null);
    onShowToast('success', 'Kelas Dihapus', 'Data kelas dan jadwal terkait berhasil dihapus.');
  };

  const handleExportExcel = () => {
    exportPembagianKelasExcel(filteredKelas);
    onShowToast(
      'success',
      'Excel Berhasil Diunduh',
      `Laporan distribusi ${filteredKelas.length} kelas dan jadwal pelajaran berhasil diekspor.`
    );
  };

  const handleAddJadwalRow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!viewingJadwalKelas) return;
    if (!newJadwalItem.mataPelajaran || !newJadwalItem.guruPengampu) {
      onShowToast('error', 'Lengkapi Isian', 'Mata pelajaran dan nama guru harus diisi.');
      return;
    }

    const newItem: JadwalPelajaranItem = {
      id: 'jdw_' + Date.now(),
      hari: newJadwalItem.hari,
      jamKe: newJadwalItem.jamKe,
      mataPelajaran: newJadwalItem.mataPelajaran,
      guruPengampu: newJadwalItem.guruPengampu,
      kodeGuru: newJadwalItem.kodeGuru || 'GUR-' + Math.floor(Math.random() * 90 + 10),
    };

    const currentJadwal = viewingJadwalKelas.jadwalMingguan || [];
    const updatedKelas: PembagianKelas = {
      ...viewingJadwalKelas,
      jadwalMingguan: [...currentJadwal, newItem],
    };

    onUpdateKelas(updatedKelas);
    setViewingJadwalKelas(updatedKelas);
    setNewJadwalItem({
      hari: 'Senin',
      jamKe: '1 - 2 (07:30 - 09:45)',
      mataPelajaran: '',
      guruPengampu: '',
      kodeGuru: '',
    });
    onShowToast('success', 'Jadwal Ditambahkan', `Mata pelajaran ${newItem.mataPelajaran} berhasil dicatat.`);
  };

  const handleDeleteJadwalRow = (jadwalId: string) => {
    if (!viewingJadwalKelas) return;
    const currentJadwal = viewingJadwalKelas.jadwalMingguan || [];
    const updatedJadwal = currentJadwal.filter((j) => j.id !== jadwalId);
    const updatedKelas: PembagianKelas = {
      ...viewingJadwalKelas,
      jadwalMingguan: updatedJadwal,
    };
    onUpdateKelas(updatedKelas);
    setViewingJadwalKelas(updatedKelas);
    onShowToast('success', 'Jadwal Dihapus', 'Satu slot mata pelajaran dihapus dari kelas ini.');
  };

  return (
    <div className="space-y-6">
      {/* Primary Tab Switcher & Actions Bar with Batik Theme */}
      <div className="relative overflow-hidden flex flex-wrap items-center justify-between gap-3 p-2 bg-[#fdfcf9] rounded-2xl border border-amber-900/15 shadow-xs">
        <BatikKawungPattern opacity={0.025} className="text-amber-900" />

        <div className="relative z-10 flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setActiveTabMode('rombel')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-display font-bold transition-all cursor-pointer ${
              activeTabMode === 'rombel'
                ? 'bg-gradient-to-r from-[#09152e] to-[#0d2146] text-white shadow-xs border border-amber-500/40'
                : 'text-slate-700 hover:text-amber-900 hover:bg-amber-50/70 border border-transparent'
            }`}
          >
            <BookOpen className="w-4 h-4 text-amber-500" />
            <span>Daftar Rombel &amp; Jadwal</span>
            <span className={`px-1.5 py-0.2 rounded-md text-[10px] font-mono ${
              activeTabMode === 'rombel' ? 'bg-amber-400 text-slate-950 font-bold' : 'bg-slate-100 text-slate-600'
            }`}>
              {data.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTabMode('denah')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-display font-bold transition-all cursor-pointer ${
              activeTabMode === 'denah'
                ? 'bg-gradient-to-r from-[#09152e] to-[#0d2146] text-white shadow-xs border border-amber-500/40'
                : 'text-slate-700 hover:text-amber-900 hover:bg-amber-50/70 border border-transparent'
            }`}
          >
            <Building2 className="w-4 h-4 text-amber-500" />
            <span>Direktori Tata Letak Ruangan</span>
            <span className={`px-1.5 py-0.2 rounded-md text-[10px] font-mono ${
              activeTabMode === 'denah' ? 'bg-amber-400 text-slate-950 font-bold' : 'bg-slate-100 text-slate-600'
            }`}>
              {DATA_RUANGAN_SMKN46.length} Ruang
            </span>
          </button>

          <button
            onClick={() => setActiveTabMode('rekap')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-display font-bold transition-all cursor-pointer ${
              activeTabMode === 'rekap'
                ? 'bg-gradient-to-r from-[#09152e] to-[#0d2146] text-white shadow-xs border border-amber-500/40'
                : 'text-slate-700 hover:text-amber-900 hover:bg-amber-50/70 border border-transparent'
            }`}
          >
            <Layers className="w-4 h-4 text-amber-500" />
            <span>Rekapitulasi &amp; Matriks</span>
          </button>
        </div>

        {/* Right side actions */}
        <div className="relative z-10 flex items-center gap-2 pr-1">
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold font-display text-slate-700 bg-white hover:bg-amber-50 border border-slate-200 rounded-xl transition-all shadow-2xs whitespace-nowrap cursor-pointer"
            title="Download Data Pembagian Kelas (.xlsx)"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span className="hidden sm:inline">Export Excel</span>
          </button>

          <button
            onClick={handleOpenAddKelas}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold font-display text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-all shadow-2xs whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4 text-amber-400" />
            <span>Tambah Kelas</span>
          </button>
        </div>
      </div>

      {/* Clean Cultural Summary Strip */}
      <div className="relative overflow-hidden flex flex-wrap items-center justify-between gap-3 p-3.5 bg-white border border-amber-900/15 rounded-xl text-xs shadow-xs">
        <div className="flex flex-wrap items-center gap-4 text-slate-600">
          <div>
            <span className="text-slate-500 font-display">Total Rombel:</span>{' '}
            <strong className="text-slate-900 font-mono font-bold">{data.length} Kelas</strong>
          </div>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <div>
            <span className="text-slate-500 font-display">Total Siswa:</span>{' '}
            <strong className="text-slate-900 font-mono font-bold">{totalSiswaAll} Siswa</strong>
          </div>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <div>
            <span className="text-slate-500 font-display">Okupansi Rata-rata:</span>{' '}
            <strong className="text-emerald-700 font-mono font-bold">{avgOkupansi}%</strong>
          </div>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <div>
            <span className="text-slate-500 font-display">Kapasitas Kursi:</span>{' '}
            <strong className="text-slate-900 font-mono font-bold">{totalKapasitasAll} Kursi</strong>
          </div>
        </div>
        <div className="text-[11px] text-amber-800 font-display font-semibold flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-amber-500" />
          <span>22 Ruangan Gedung + 3 Fasilitas Khusus Belajar</span>
        </div>
      </div>

      {/* ==================== TAB MODE 1: DAFTAR ROMBEL & JADWAL ==================== */}
      {activeTabMode === 'rombel' && (
        <div className="space-y-4">
          {/* Filter and Search Bar with Batik Prestige Theme */}
          <div className="relative overflow-hidden flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 p-3 bg-[#fdfcf9] border border-amber-900/15 rounded-2xl shadow-xs">
            <BatikKawungPattern opacity={0.02} className="text-amber-900" />

            {/* Filters Group */}
            <div className="relative z-10 flex flex-wrap items-center gap-2">
              {/* Tingkat Filter Buttons */}
              <div className="flex items-center gap-1 bg-amber-100/50 p-1 rounded-xl border border-amber-200/60">
                {['Semua', 'X', 'XI', 'XII'].map((tingkat) => (
                  <button
                    key={tingkat}
                    onClick={() => setSelectedTingkat(tingkat)}
                    className={`px-3 py-1.5 text-xs font-display rounded-lg transition-all cursor-pointer ${
                      selectedTingkat === tingkat
                        ? 'bg-gradient-to-r from-[#09152e] to-[#0d2146] text-amber-300 shadow-2xs font-bold border border-amber-500/30'
                        : 'text-slate-700 hover:text-amber-900 font-semibold'
                    }`}
                  >
                    {tingkat === 'Semua' ? 'Semua Tingkat' : `Kelas ${tingkat}`}
                  </button>
                ))}
              </div>

              {/* Jurusan Filter Dropdown */}
              <select
                value={selectedJurusan}
                onChange={(e) => setSelectedJurusan(e.target.value)}
                className="px-3 py-1.5 text-xs font-display font-semibold bg-white border border-amber-900/20 rounded-xl text-slate-800 focus:outline-hidden focus:border-amber-600 focus:ring-1 focus:ring-amber-500/30 cursor-pointer"
              >
                <option value="Semua">Semua Jurusan (5 Program)</option>
                <option value="PPLG">PPLG (Perangkat Lunak &amp; Gim)</option>
                <option value="DKV">DKV (Desain Komunikasi Visual)</option>
                <option value="AKL">AKL (Akuntansi)</option>
                <option value="MPLB">MPLB (Manajemen Perkantoran)</option>
                <option value="BR">Bisnis Retail (BR)</option>
              </select>

              {/* Lantai Filter */}
              <select
                value={selectedLantai}
                onChange={(e) => setSelectedLantai(e.target.value)}
                className="px-3 py-1.5 text-xs font-display font-semibold bg-white border border-amber-900/20 rounded-xl text-slate-800 focus:outline-hidden focus:border-amber-600 focus:ring-1 focus:ring-amber-500/30 cursor-pointer"
              >
                <option value="Semua">Semua Lantai &amp; Area</option>
                <option value="1">Lantai 1 (R. 103 - 107)</option>
                <option value="2">Lantai 2 (R. 201 - 208)</option>
                <option value="3">Lantai 3 (R. 301 - 308)</option>
                <option value="Khusus">Fasilitas Khusus (Masjid, Panggung, Perpus)</option>
              </select>
            </div>

            {/* Right: Search & View Toggle */}
            <div className="relative z-10 flex items-center gap-2">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-3.5 h-3.5 text-amber-600/70 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Cari kelas, wali kelas, ruang..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-amber-900/20 rounded-xl focus:outline-hidden focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-500/30 transition-all font-sans"
                />
              </div>

              <div className="flex items-center bg-amber-100/60 p-0.5 rounded-xl shrink-0 border border-amber-300/50">
                <button
                  onClick={() => setViewLayout('table')}
                  className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                    viewLayout === 'table'
                      ? 'bg-gradient-to-r from-[#09152e] to-[#0d2146] text-amber-300 shadow-2xs border border-amber-500/30'
                      : 'text-slate-600 hover:text-amber-900'
                  }`}
                  title="Tampilan Tabel Berbatik"
                >
                  <ListFilter className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewLayout('cards')}
                  className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                    viewLayout === 'cards'
                      ? 'bg-gradient-to-r from-[#09152e] to-[#0d2146] text-amber-300 shadow-2xs border border-amber-500/30'
                      : 'text-slate-600 hover:text-amber-900'
                  }`}
                  title="Tampilan Grid Kartu"
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* TABLE VIEW: Authentic Indonesian Batik Table */}
          {viewLayout === 'table' && (
            <div className="relative rounded-2xl bg-[#fdfcf9] border border-amber-900/15 overflow-hidden shadow-sm">
              {/* Straight horizontal Batik Parang Ribbon */}
              <BatikParangRibbon height={5} />

              {/* Subtle Batik Kawung Watermark */}
              <BatikKawungPattern opacity={0.02} className="text-amber-900" />

              <div className="overflow-x-auto relative z-10">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gradient-to-r from-[#09152e] via-[#0d2146] to-[#071328] text-white border-b-2 border-amber-500/30 text-[11px] font-display font-bold uppercase tracking-wider">
                    <tr>
                      <th className="py-3.5 px-4 text-amber-300">Nama Kelas &amp; Jurusan</th>
                      <th className="py-3.5 px-4 text-white">Wali Kelas &amp; NIP</th>
                      <th className="py-3.5 px-4 text-white">Alokasi Ruang</th>
                      <th className="py-3.5 px-4 text-white">Jumlah Siswa (L / P)</th>
                      <th className="py-3.5 px-4 text-white">Okupansi &amp; Kapasitas</th>
                      <th className="py-3.5 px-4 text-white">Fasilitas Ruang</th>
                      <th className="py-3.5 px-4 text-right text-amber-300">Aksi &amp; Jadwal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-amber-900/10">
                    {filteredKelas.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-slate-500">
                          <p className="font-display font-semibold">Tidak ada kelas yang sesuai dengan filter atau kata kunci pencarian.</p>
                        </td>
                      </tr>
                    ) : (
                      filteredKelas.map((item) => {
                        const okupansiPercent = Math.round((item.totalSiswa / item.kapasitas) * 100);
                        return (
                          <tr key={item.id} className="hover:bg-amber-50/60 transition-colors bg-white/60">
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <div className="font-display font-black text-slate-900 text-sm flex items-center gap-2">
                                <span>{item.namaKelas}</span>
                                {item.peminatan.includes('Retail') && (
                                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300/60 font-display">
                                    BR
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-amber-800 font-display font-bold flex items-center gap-1 mt-0.5">
                                <span className="px-1.5 py-0.2 rounded bg-amber-100/70 text-amber-900 text-[10px]">Tingkat {item.tingkat}</span>
                                <span>· {item.peminatan}</span>
                              </div>
                            </td>

                            <td className="py-3.5 px-4 text-slate-800 min-w-[170px]">
                              <div className="font-bold text-slate-900 font-display">{item.waliKelas}</div>
                              <div className="text-[11px] text-slate-500 font-mono">NIP: {item.nipWaliKelas}</div>
                            </td>

                            <td className="py-3.5 px-4 text-slate-700 min-w-[160px]">
                              <div className="flex items-center gap-1.5 font-medium">
                                <Building2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                                <span className="font-semibold text-slate-900 font-display">{item.ruang}</span>
                              </div>
                              {item.ruang.includes('Aula') && (
                                <span className="inline-block mt-0.5 text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.2 rounded-md border border-emerald-300/60 font-display">
                                  Aula Serbaguna (Dipakai Kelas)
                                </span>
                              )}
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap font-mono tabular-nums">
                              <div className="text-slate-900 font-bold text-xs">{item.totalSiswa} Siswa</div>
                              <div className="text-[11px] text-slate-500 font-sans">
                                L: {item.siswaLakiLaki} · P: {item.siswaPerempuan}
                              </div>
                            </td>

                            <td className="py-3.5 px-4 min-w-[140px]">
                              <div className="flex items-center justify-between text-[11px] mb-1">
                                <span className="font-bold text-slate-700 font-mono tabular-nums">
                                  {item.totalSiswa} / {item.kapasitas} Kursi
                                </span>
                                <span className="font-mono font-bold text-amber-800">{okupansiPercent}%</span>
                              </div>
                              <div className="w-full bg-slate-200/70 h-2 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all ${
                                    okupansiPercent >= 95
                                      ? 'bg-gradient-to-r from-amber-500 to-amber-600'
                                      : okupansiPercent >= 80
                                      ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
                                      : 'bg-gradient-to-r from-sky-500 to-blue-600'
                                  }`}
                                  style={{ width: `${Math.min(okupansiPercent, 100)}%` }}
                                ></div>
                              </div>
                            </td>

                            <td className="py-3.5 px-4 text-slate-600 max-w-[220px]">
                              <div className="truncate text-[11px]" title={item.fasilitas.join(', ')}>
                                {item.fasilitas.join(' · ')}
                              </div>
                            </td>

                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => setViewingJadwalKelas(item)}
                                  className="flex items-center gap-1 px-3 py-1.5 text-amber-900 bg-amber-100/70 hover:bg-amber-200/80 border border-amber-300/80 rounded-xl text-xs font-display font-bold transition-all shadow-2xs cursor-pointer"
                                  title="Lihat &amp; Kelola Jadwal Mingguan Kelas"
                                >
                                  <Calendar className="w-3.5 h-3.5 text-amber-700" />
                                  <span>Jadwal ({item.jadwalMingguan?.length || 0})</span>
                                </button>

                                <button
                                  onClick={() => handleOpenEditKelas(item)}
                                  className="p-1.5 text-slate-600 hover:text-amber-800 hover:bg-amber-100/60 rounded-lg transition-colors cursor-pointer"
                                  title="Edit Kelas"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>

                                <button
                                  onClick={() => setDeletingKelasId(item.id)}
                                  className="p-1.5 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                  title="Hapus Kelas"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* CARDS GRID VIEW: Authentic Indonesian Batik Cards */}
          {viewLayout === 'cards' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredKelas.map((item) => {
                const okupansiPercent = Math.round((item.totalSiswa / item.kapasitas) * 100);
                return (
                  <div
                    key={item.id}
                    className="relative rounded-2xl bg-[#fdfcf9] border border-amber-900/15 shadow-xs hover:border-amber-500/40 hover:shadow-md transition-all flex flex-col justify-between overflow-hidden group"
                  >
                    <BatikParangRibbon height={4} />
                    <BatikKawungPattern opacity={0.03} className="text-amber-900" />

                    <div className="relative z-10 p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2 pb-3 border-b border-amber-900/10">
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-display font-black text-slate-900 text-base">{item.namaKelas}</h4>
                              <span className="px-2 py-0.5 rounded-md bg-amber-100/70 text-amber-900 border border-amber-300/60 font-display font-bold text-[10px]">
                                Tingkat {item.tingkat}
                              </span>
                            </div>
                            <p className="text-xs text-amber-800 font-display font-medium mt-0.5">{item.peminatan}</p>
                          </div>
                          <span className="px-2.5 py-1 bg-white border border-amber-900/20 rounded-lg text-slate-800 font-mono font-bold text-[11px] shadow-2xs">
                            {item.ruang.replace('Lantai ', 'Lt. ')}
                          </span>
                        </div>

                        <div className="mt-3.5 space-y-2 text-xs">
                          <div className="flex items-center justify-between text-slate-700">
                            <span className="text-slate-500 font-display">Wali Kelas:</span>
                            <span className="font-bold text-slate-900 font-display truncate max-w-[180px]">{item.waliKelas}</span>
                          </div>
                          <div className="flex items-center justify-between text-slate-700">
                            <span className="text-slate-500 font-display">Jumlah Siswa:</span>
                            <span className="font-mono font-bold text-slate-900">
                              {item.totalSiswa} Siswa (L: {item.siswaLakiLaki} · P: {item.siswaPerempuan})
                            </span>
                          </div>

                          {/* Progress */}
                          <div className="pt-1">
                            <div className="flex justify-between text-[11px] mb-1 text-slate-500">
                              <span className="font-display">Okupansi Kursi</span>
                              <span className="font-mono font-bold text-amber-800">
                                {item.totalSiswa}/{item.kapasitas} ({okupansiPercent}%)
                              </span>
                            </div>
                            <div className="w-full bg-slate-200/70 h-2 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${
                                  okupansiPercent >= 95
                                    ? 'bg-gradient-to-r from-amber-500 to-amber-600'
                                    : 'bg-gradient-to-r from-emerald-500 to-teal-500'
                                }`}
                                style={{ width: `${Math.min(okupansiPercent, 100)}%` }}
                              ></div>
                            </div>
                          </div>

                          <div className="pt-2 text-[11px] text-slate-500 line-clamp-1" title={item.fasilitas.join(', ')}>
                            <strong className="font-display text-slate-700">Fasilitas:</strong> {item.fasilitas.join(', ')}
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-amber-900/10 flex items-center justify-between">
                        <button
                          onClick={() => setViewingJadwalKelas(item)}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-display font-bold text-amber-900 bg-amber-100/70 hover:bg-amber-200/80 border border-amber-300/80 rounded-xl transition-colors cursor-pointer"
                        >
                          <Calendar className="w-3.5 h-3.5 text-amber-700" />
                          <span>Jadwal Pelajaran ({item.jadwalMingguan?.length || 0})</span>
                        </button>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleOpenEditKelas(item)}
                            className="p-1.5 text-slate-500 hover:text-amber-800 hover:bg-amber-50 rounded-lg cursor-pointer"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeletingKelasId(item.id)}
                            className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB MODE 2: PETA & DENAH RUANGAN KAMPUS ==================== */}
      {activeTabMode === 'denah' && (
        <div className="space-y-5">
          {/* Panduan Sistem Penomoran Ruang SMKN 46 - Indonesian Batik Prestige Executive Panel */}
          <div className="relative rounded-2xl bg-[#fdfcf9] border border-amber-900/15 overflow-hidden shadow-sm">
            <BatikParangRibbon height={5} />
            <BatikKawungPattern opacity={0.02} className="text-amber-900" />

            <div className="relative z-10 p-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-amber-900/10">
                <div>
                  <div className="flex items-center gap-2 text-xs font-display font-bold text-amber-800 uppercase tracking-wider mb-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    <span>Pedoman Tata Ruang Gedung</span>
                    <span aria-hidden="true" className="text-amber-300">·</span>
                    <span>SMKN 46 Jakarta</span>
                  </div>
                  <h3 className="font-display text-base sm:text-lg font-black text-slate-900">
                    Direktori Tata Letak Ruangan (R. 103 s.d. R. 308)
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
                    Kode digit awal ruangan menunjukkan lantai gedung: <strong className="text-slate-900">1xx = Lantai 1</strong>, <strong className="text-slate-900">2xx = Lantai 2</strong>, dan <strong className="text-slate-900">3xx = Lantai 3</strong>.
                    Ruangan ganda hanya pada <strong className="text-slate-900">206 (206A &amp; 206B)</strong> dan <strong className="text-slate-900">301 (301A &amp; 301B)</strong>.
                  </p>
                </div>

                {/* Quick Key Badges */}
                <div className="flex flex-wrap items-center gap-2 text-xs font-display font-bold text-slate-800">
                  <span className="px-2.5 py-1 rounded-xl bg-white border border-amber-900/20 shadow-2xs">
                    Lt. 1: 103 - 107
                  </span>
                  <span className="px-2.5 py-1 rounded-xl bg-white border border-amber-900/20 shadow-2xs">
                    Lt. 2: 201 - 208 (Lab &amp; Kaprog)
                  </span>
                  <span className="px-2.5 py-1 rounded-xl bg-white border border-amber-900/20 shadow-2xs">
                    Lt. 3: 301 - 308 (Teori &amp; CBT)
                  </span>
                </div>
              </div>

              {/* 3 Structured Summary Panels with Warm Gold Accents */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mt-4 text-xs">
                <div className="p-3.5 bg-white/80 rounded-xl border border-amber-900/15 shadow-2xs">
                  <div className="font-display font-bold text-slate-900 mb-1 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-2xs"></span>
                    Lantai 1 (Ruang 103 s.d. 107)
                  </div>
                  <ul className="text-slate-600 space-y-1 text-[11px] leading-relaxed">
                    <li>• <strong className="text-slate-900">R. 103 - 105</strong>: Aula Serbaguna (ruang kelas KBM X AKL 1, X AKL 2, X MPLB 1).</li>
                    <li>• <strong className="text-slate-900">R. 106 &amp; 107</strong>: Ruang kelas reguler (X MPLB 2 dan X BR 1).</li>
                    <li>• Akses langsung koridor utama, AC standing/split, dan sarana KBM.</li>
                  </ul>
                </div>

                <div className="p-3.5 bg-white/80 rounded-xl border border-amber-900/15 shadow-2xs">
                  <div className="font-display font-bold text-slate-900 mb-1 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-600 shadow-2xs"></span>
                    Lantai 2 (Ruang 201 s.d. 208)
                  </div>
                  <ul className="text-slate-600 space-y-1 text-[11px] leading-relaxed">
                    <li>• <strong className="text-slate-900">R. 201</strong>: Ruang kerja Kepala Program (Kaprog 5 Jurusan).</li>
                    <li>• <strong className="text-slate-900">R. 202 - 205</strong>: Lab Akuntansi, Lab DKV, Lab PPLG, Lab MPLB.</li>
                    <li>• <strong className="text-slate-900">R. 206 (A &amp; B)</strong>: Lab Bahasa &amp; Bisnis · <strong className="text-slate-900">R. 207 &amp; 208</strong>: Rombel &amp; Lab BR.</li>
                  </ul>
                </div>

                <div className="p-3.5 bg-white/80 rounded-xl border border-amber-900/15 shadow-2xs">
                  <div className="font-display font-bold text-slate-900 mb-1 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-700 shadow-2xs"></span>
                    Lantai 3 (Ruang 301 s.d. 308)
                  </div>
                  <ul className="text-slate-600 space-y-1 text-[11px] leading-relaxed">
                    <li>• <strong className="text-slate-900">R. 301 (A &amp; B)</strong>: Ruang ganda untuk XI PPLG dan XI DKV.</li>
                    <li>• <strong className="text-slate-900">R. 302 s.d. 307</strong>: Ruang teori reguler kelas XI AKL, XI MPLB, dan XI BR.</li>
                    <li>• <strong className="text-slate-900">R. 308</strong>: Ruang kelas XII PPLG 1 &amp; Pusat CBT Ujian.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Floor Selector Filter - Cultural Segmented Buttons */}
          <div className="flex items-center gap-1.5 p-1 bg-amber-100/50 rounded-2xl overflow-x-auto border border-amber-200/60">
            <button
              onClick={() => setDenahLantaiFilter('Semua')}
              className={`px-3.5 py-1.5 text-xs font-display rounded-xl transition-all whitespace-nowrap cursor-pointer ${
                denahLantaiFilter === 'Semua'
                  ? 'bg-gradient-to-r from-[#09152e] to-[#0d2146] text-amber-300 font-bold shadow-2xs border border-amber-500/30'
                  : 'text-slate-700 hover:text-amber-900 font-semibold'
              }`}
            >
              Semua Ruang &amp; Fasilitas
            </button>
            <button
              onClick={() => setDenahLantaiFilter('1')}
              className={`px-3.5 py-1.5 text-xs font-display rounded-xl transition-all whitespace-nowrap cursor-pointer ${
                denahLantaiFilter === '1'
                  ? 'bg-gradient-to-r from-[#09152e] to-[#0d2146] text-amber-300 font-bold shadow-2xs border border-amber-500/30'
                  : 'text-slate-700 hover:text-amber-900 font-semibold'
              }`}
            >
              Lantai 1 · R. 103 s.d. 107
            </button>
            <button
              onClick={() => setDenahLantaiFilter('2')}
              className={`px-3.5 py-1.5 text-xs font-display rounded-xl transition-all whitespace-nowrap cursor-pointer ${
                denahLantaiFilter === '2'
                  ? 'bg-gradient-to-r from-[#09152e] to-[#0d2146] text-amber-300 font-bold shadow-2xs border border-amber-500/30'
                  : 'text-slate-700 hover:text-amber-900 font-semibold'
              }`}
            >
              Lantai 2 · R. 201 s.d. 208 (Lab 5 Jurusan &amp; Kaprog)
            </button>
            <button
              onClick={() => setDenahLantaiFilter('3')}
              className={`px-3.5 py-1.5 text-xs font-display rounded-xl transition-all whitespace-nowrap cursor-pointer ${
                denahLantaiFilter === '3'
                  ? 'bg-gradient-to-r from-[#09152e] to-[#0d2146] text-amber-300 font-bold shadow-2xs border border-amber-500/30'
                  : 'text-slate-700 hover:text-amber-900 font-semibold'
              }`}
            >
              Lantai 3 · R. 301 s.d. 308 (Ruang Teori &amp; CBT)
            </button>
            <button
              onClick={() => setDenahLantaiFilter('Khusus')}
              className={`px-3.5 py-1.5 text-xs font-display rounded-xl transition-all whitespace-nowrap cursor-pointer ${
                denahLantaiFilter === 'Khusus'
                  ? 'bg-gradient-to-r from-[#09152e] to-[#0d2146] text-amber-300 font-bold shadow-2xs border border-amber-500/30'
                  : 'text-slate-700 hover:text-amber-900 font-semibold'
              }`}
            >
              Fasilitas Khusus Belajar (Masjid, Panggung, Perpus)
            </button>
          </div>

          {/* Ruangan Grid Cards - Authentic Indonesian Batik Room Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
            {filteredRuangan.map((ruang) => {
              const kelasPenghuni = roomToClassMap.get(ruang.kode);
              const isKaprog = ruang.kode === '201';
              const isGanda = ruang.kode.includes('A') || ruang.kode.includes('B');

              return (
                <div
                  key={ruang.kode}
                  onClick={() => setSelectedRuanganDetail({ ruangan: ruang, kelasPenghuni })}
                  className="relative rounded-2xl bg-[#fdfcf9] border border-amber-900/15 overflow-hidden shadow-xs transition-all cursor-pointer hover:border-amber-500/40 hover:shadow-md flex flex-col justify-between group"
                >
                  <BatikParangRibbon height={3} />

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      {/* Header: Room Code Badge & Floor Badge */}
                      <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-amber-900/10">
                        <div className="flex items-center gap-2">
                          <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#09152e] to-[#0d2146] text-amber-300 flex items-center justify-center font-mono font-black text-xs shadow-2xs shrink-0 border border-amber-500/30">
                            {ruang.kode}
                          </span>
                          <div>
                            <div className="text-xs font-display font-bold text-slate-900 group-hover:text-amber-900 transition-colors">
                              {ruang.nama}
                            </div>
                            <span className="text-[10px] text-amber-800 font-display font-medium block">
                              Lantai {ruang.lantai} · {ruang.tipe}
                            </span>
                          </div>
                        </div>

                        {isGanda && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300/60 font-display">
                            Ganda
                          </span>
                        )}
                      </div>

                      {/* Room Usage Status */}
                      <div className="mt-3 space-y-2 text-xs">
                        {isKaprog ? (
                          <div className="p-2.5 bg-amber-50/80 rounded-xl border border-amber-300/60 text-slate-800">
                            <span className="font-display font-bold flex items-center gap-1 text-[11px] text-amber-950">
                              <Briefcase className="w-3.5 h-3.5 text-amber-700" />
                              Ruang Kepala Program
                            </span>
                            <p className="text-[10px] text-slate-600 mt-0.5 leading-snug">
                              BUKAN KELAS. Kantor koordinasi 5 Kaprog (PPLG, DKV, AKL, MPLB, Bisnis Retail).
                            </p>
                          </div>
                        ) : kelasPenghuni ? (
                          <div className="p-2.5 bg-white/80 rounded-xl border border-amber-900/15">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-display font-bold text-amber-800 uppercase tracking-wider">
                                Ditempati Kelas:
                              </span>
                              <span className="px-2 py-0.5 bg-gradient-to-r from-amber-500 to-amber-600 text-white font-display font-black text-[11px] rounded-md shadow-2xs">
                                {kelasPenghuni.namaKelas}
                              </span>
                            </div>
                            <div className="mt-1.5 text-[11px] text-slate-800 font-display">
                              <strong>Wali:</strong> {kelasPenghuni.waliKelas}
                            </div>
                            <div className="mt-0.5 text-[10px] text-slate-500 font-mono">
                              {kelasPenghuni.totalSiswa} Siswa (L: {kelasPenghuni.siswaLakiLaki} · P: {kelasPenghuni.siswaPerempuan})
                            </div>
                          </div>
                        ) : (
                          <div className="p-2.5 bg-white/80 rounded-xl border border-amber-900/15 text-slate-600 text-[11px]">
                            <span className="font-display font-bold text-slate-800 block">
                              {ruang.jurusan ? `Laboratorium Khusus ${ruang.jurusan}` : 'Ruang Pembelajaran'}
                            </span>
                            <span className="text-[10px] text-slate-500">
                              Praktikum kejuruan &amp; simulasi industri.
                            </span>
                          </div>
                        )}

                        {/* Main Facilities Preview */}
                        <div className="text-[10px] text-slate-500 line-clamp-1 pt-1">
                          <strong className="font-display text-slate-700">Fasilitas:</strong> {ruang.fasilitas.slice(0, 2).join(', ')}
                          {ruang.fasilitas.length > 2 && '...'}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-amber-900/10 flex items-center justify-between text-[11px]">
                      <span className="text-slate-400 group-hover:text-amber-800 transition-colors font-display">
                        Klik untuk informasi ruang
                      </span>
                      <span className="font-display font-bold text-amber-800 flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                        Detail <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== TAB MODE 3: REKAP PEMBAGIAN KELAS & MATRIKS ==================== */}
      {activeTabMode === 'rekap' && (
        <div className="space-y-5">
          {/* Header Rekap Vokasi */}
          <div className="relative rounded-2xl bg-[#fdfcf9] border border-amber-900/15 overflow-hidden shadow-sm">
            <BatikParangRibbon height={5} />
            <BatikKawungPattern opacity={0.02} className="text-amber-900" />

            <div className="relative z-10 p-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-amber-900/10">
                <div>
                  <span className="text-xs font-display font-bold text-amber-800 uppercase tracking-wider block mb-0.5">
                    Rekapitulasi Struktur Pembagian Kelas 2026/2027
                  </span>
                  <h3 className="font-display text-base sm:text-lg font-black text-slate-900">
                    Matriks Distribusi {data.length} Rombongan Belajar SMKN 46 Jakarta
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
                    Siswa terbagi dalam 5 program keahlian: PPLG, DKV, AKL, MPLB, dan Bisnis Retail (BR).
                    Penempatan rombel diselaraskan dengan 22 ruang gedung utama (Lt. 1 s.d. 3) dan 3 fasilitas khusus.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleExportExcel}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-xl text-xs font-display font-bold transition-all shadow-2xs border border-amber-400/50 cursor-pointer"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-white" />
                    <span>Download Matriks (.xlsx)</span>
                  </button>
                </div>
              </div>

              {/* Matrix Breakdown by Grade */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">
                {/* Kelas X */}
                <div className="p-4 bg-white/80 border border-amber-900/15 rounded-xl shadow-2xs">
                  <div className="flex items-center justify-between pb-2 border-b border-amber-900/10">
                    <div>
                      <h4 className="font-display font-black text-slate-900 text-sm">KELAS X (Fase E)</h4>
                      <span className="text-[10px] text-amber-800 font-display">Dasar Program Keahlian</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-gradient-to-r from-[#09152e] to-[#0d2146] text-amber-300 font-mono font-bold text-xs border border-amber-500/30">
                      {data.filter((k) => k.tingkat === 'X').length} Rombel
                    </span>
                  </div>
                  <div className="mt-3 space-y-2 text-xs">
                    {data
                      .filter((k) => k.tingkat === 'X')
                      .map((k) => (
                        <div
                          key={k.id}
                          className="p-2 bg-[#fdfcf9] rounded-lg border border-amber-900/10 flex items-center justify-between hover:bg-amber-50/50 transition-colors"
                        >
                          <div>
                            <div className="font-display font-bold text-slate-900">{k.namaKelas}</div>
                            <div className="text-[10px] text-slate-500 font-sans">{k.ruang}</div>
                          </div>
                          <span className="text-[11px] font-mono font-bold text-amber-900">
                            {k.totalSiswa} Siswa
                          </span>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Kelas XI */}
                <div className="p-4 bg-white/80 border border-amber-900/15 rounded-xl shadow-2xs">
                  <div className="flex items-center justify-between pb-2 border-b border-amber-900/10">
                    <div>
                      <h4 className="font-display font-black text-slate-900 text-sm">KELAS XI (Fase F)</h4>
                      <span className="text-[10px] text-amber-800 font-display">Konsentrasi Keahlian &amp; Praktik</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-gradient-to-r from-emerald-600 to-teal-700 text-white font-mono font-bold text-xs shadow-2xs">
                      {data.filter((k) => k.tingkat === 'XI').length} Rombel
                    </span>
                  </div>
                  <div className="mt-3 space-y-2 text-xs">
                    {data
                      .filter((k) => k.tingkat === 'XI')
                      .map((k) => (
                        <div
                          key={k.id}
                          className="p-2 bg-[#fdfcf9] rounded-lg border border-amber-900/10 flex items-center justify-between hover:bg-amber-50/50 transition-colors"
                        >
                          <div>
                            <div className="font-display font-bold text-slate-900">{k.namaKelas}</div>
                            <div className="text-[10px] text-slate-500 font-sans">{k.ruang}</div>
                          </div>
                          <span className="text-[11px] font-mono font-bold text-emerald-800">
                            {k.totalSiswa} Siswa
                          </span>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Kelas XII */}
                <div className="p-4 bg-white/80 border border-amber-900/15 rounded-xl shadow-2xs">
                  <div className="flex items-center justify-between pb-2 border-b border-amber-900/10">
                    <div>
                      <h4 className="font-display font-black text-slate-900 text-sm">KELAS XII (Fase F Lanjut)</h4>
                      <span className="text-[10px] text-amber-800 font-display">UKK, LSP-P1 &amp; TEFA Industri</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-gradient-to-r from-amber-500 to-amber-600 text-white font-mono font-bold text-xs shadow-2xs">
                      {data.filter((k) => k.tingkat === 'XII').length} Rombel
                    </span>
                  </div>
                  <div className="mt-3 space-y-2 text-xs">
                    {data
                      .filter((k) => k.tingkat === 'XII')
                      .map((k) => (
                        <div
                          key={k.id}
                          className="p-2 bg-[#fdfcf9] rounded-lg border border-amber-900/10 flex items-center justify-between hover:bg-amber-50/50 transition-colors"
                        >
                          <div>
                            <div className="font-display font-bold text-slate-900">{k.namaKelas}</div>
                            <div className="text-[10px] text-slate-500 font-sans">{k.ruang}</div>
                          </div>
                          <span className="text-[11px] font-mono font-bold text-amber-800">
                            {k.totalSiswa} Siswa
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Breakdown per 5 Program Keahlian */}
          <div className="relative rounded-2xl bg-[#fdfcf9] border border-amber-900/15 p-5 shadow-xs overflow-hidden">
            <BatikKawungPattern opacity={0.02} className="text-amber-900" />
            <div className="relative z-10">
              <h4 className="font-display text-sm font-black text-slate-900 mb-3 flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-amber-600" />
                <span>Rekapitulasi Menurut 5 Program Keahlian SMKN 46</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
                {[
                  { kode: 'PPLG', nama: 'Pengembangan Perangkat Lunak & Gim', lab: 'Lab PPLG (R. 204)', rombel: ['X PPLG', 'XI PPLG', 'XII PPLG'] },
                  { kode: 'DKV', nama: 'Desain Komunikasi Visual', lab: 'Studio DKV (R. 203)', rombel: ['X DKV', 'XI DKV', 'XII DKV'] },
                  { kode: 'AKL', nama: 'Akuntansi & Keuangan Lembaga', lab: 'Lab AKL (R. 202)', rombel: ['X AKL 1', 'X AKL 2', 'XI AKL 1', 'XI AKL 2', 'XII AKL'] },
                  { kode: 'MPLB', nama: 'Manajemen Perkantoran & Bisnis', lab: 'Lab MPLB (R. 205)', rombel: ['X MPLB 1', 'X MPLB 2', 'XI MPLB 1', 'XI MPLB 2', 'XII MPLB'] },
                  { kode: 'BR', nama: 'Bisnis Retail (BR)', lab: 'Lab BR / Business Center (R. 208)', rombel: ['X BR 1', 'X BR 2', 'XI BR 1', 'XI BR 2', 'XII BR'] },
                ].map((jur, idx) => (
                  <div key={idx} className="p-3.5 bg-white/90 rounded-xl border border-amber-900/15 flex flex-col justify-between shadow-2xs">
                    <div>
                      <span className="font-display font-black text-amber-900 text-sm block">{jur.kode}</span>
                      <span className="text-[11px] font-display font-bold text-slate-800 block mt-0.5 leading-snug">{jur.nama}</span>
                      <span className="text-[10px] text-emerald-800 font-display font-semibold block mt-1">{jur.lab}</span>
                    </div>
                    <div className="mt-3 pt-2 border-t border-amber-900/10">
                      <span className="text-[10px] text-slate-500 font-display font-bold block mb-1">Rombel ({jur.rombel.length}):</span>
                      <div className="flex flex-wrap gap-1">
                        {jur.rombel.map((r, rIdx) => (
                          <span key={rIdx} className="px-1.5 py-0.5 bg-amber-50 border border-amber-200 rounded text-[10px] font-mono font-bold text-amber-950">
                            {r}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL DETAIL RUANGAN DARI DENAH ==================== */}
      {selectedRuanganDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="relative bg-[#fdfcf9] rounded-2xl shadow-2xl border border-amber-900/20 max-w-lg w-full overflow-hidden animate-in zoom-in-95">
            <BatikParangRibbon height={5} />

            <div className="p-5 border-b border-amber-900/10 flex items-center justify-between bg-gradient-to-r from-amber-50/70 via-white to-amber-50/40">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#09152e] to-[#0d2146] text-amber-300 flex items-center justify-center font-mono font-black text-lg shadow-md border border-amber-500/30">
                  {selectedRuanganDetail.ruangan.kode}
                </div>
                <div>
                  <h3 className="text-base font-display font-black text-slate-900 leading-tight">
                    {selectedRuanganDetail.ruangan.nama}
                  </h3>
                  <p className="text-xs text-amber-800 font-display font-medium">
                    Lantai {selectedRuanganDetail.ruangan.lantai} · {selectedRuanganDetail.ruangan.tipe}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedRuanganDetail(null)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-xl hover:bg-amber-100/60 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              {/* Special notice if R. 201 */}
              {selectedRuanganDetail.ruangan.kode === '201' && (
                <div className="p-3 bg-amber-50 border border-amber-300/80 rounded-xl text-amber-950">
                  <div className="font-display font-bold flex items-center gap-1.5 text-xs text-amber-900">
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                    Ruangan Kepala Program (Kaprog) - BUKAN KELAS
                  </div>
                  <p className="text-[11px] text-slate-700 mt-1 leading-relaxed">
                    Ruang kerja dan konsolidasi kurikulum vokasi para Ketua Program Keahlian: PPLG, DKV, AKL, MPLB, dan Bisnis Retail (BR).
                  </p>
                </div>
              )}

              {/* Special notice if R. 103-105 */}
              {(selectedRuanganDetail.ruangan.kode === '103' ||
                selectedRuanganDetail.ruangan.kode === '104' ||
                selectedRuanganDetail.ruangan.kode === '105') && (
                <div className="p-3 bg-emerald-50 border border-emerald-300/80 rounded-xl text-emerald-950">
                  <div className="font-display font-bold flex items-center gap-1.5 text-xs text-emerald-900">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Aula Serbaguna (Difungsikan untuk Ruang Kelas KBM)
                  </div>
                  <p className="text-[11px] text-slate-700 mt-1 leading-relaxed">
                    Tetap disebut sebagai <strong className="text-emerald-950">Aula Serbaguna</strong> namun disekat dan dialokasikan untuk kegiatan belajar mengajar harian rombel kelas.
                  </p>
                </div>
              )}

              {/* Keterangan */}
              <div>
                <span className="font-display font-bold text-slate-700 block mb-1">Deskripsi &amp; Fungsi Ruang</span>
                <p className="text-slate-700 leading-relaxed bg-white/90 p-3 rounded-xl border border-amber-900/15">
                  {selectedRuanganDetail.ruangan.keterangan}
                </p>
              </div>

              {/* Status Kelas Penghuni */}
              {selectedRuanganDetail.kelasPenghuni && (
                <div className="p-3.5 bg-amber-50/70 border border-amber-200/80 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-display font-bold text-amber-950">Rombongan Belajar Terdaftar</span>
                    <span className="px-2 py-0.5 rounded-md bg-gradient-to-r from-amber-500 to-amber-600 text-white font-display font-black text-xs shadow-2xs">
                      {selectedRuanganDetail.kelasPenghuni.namaKelas}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-700 pt-1">
                    <div>
                      <span className="text-slate-500 font-display block">Wali Kelas:</span>
                      <strong className="text-slate-900 font-display">{selectedRuanganDetail.kelasPenghuni.waliKelas}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 font-display block">Kapasitas / Siswa:</span>
                      <strong className="text-slate-900 font-mono">
                        {selectedRuanganDetail.kelasPenghuni.totalSiswa} Siswa ({selectedRuanganDetail.kelasPenghuni.siswaLakiLaki}L / {selectedRuanganDetail.kelasPenghuni.siswaPerempuan}P)
                      </strong>
                    </div>
                  </div>
                </div>
              )}

              {/* Fasilitas */}
              <div>
                <span className="font-display font-bold text-slate-700 block mb-1.5">Fasilitas Penunjang</span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedRuanganDetail.ruangan.fasilitas.map((f, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 bg-white border border-amber-900/20 rounded-lg text-slate-800 text-[11px] font-medium shadow-2xs"
                    >
                      ✓ {f}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 bg-amber-50/50 border-t border-amber-900/10 flex items-center justify-between">
              {selectedRuanganDetail.kelasPenghuni ? (
                <button
                  onClick={() => {
                    const k = selectedRuanganDetail.kelasPenghuni;
                    setSelectedRuanganDetail(null);
                    if (k) setViewingJadwalKelas(k);
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-xl text-xs font-display font-bold transition-all shadow-xs border border-amber-400/50 cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5 text-white" />
                  <span>Lihat Jadwal Pelajaran Kelas Ini</span>
                </button>
              ) : (
                <div className="text-[11px] text-amber-800 font-display">Ruang Praktik / Kantor Non-Rombel Tetap</div>
              )}

              <button
                onClick={() => setSelectedRuanganDetail(null)}
                className="px-4 py-2 bg-slate-200/80 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL FORM INPUT / EDIT PEMBAGIAN KELAS ==================== */}
      {isKelasModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="relative bg-[#fdfcf9] rounded-2xl shadow-2xl border border-amber-900/20 max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <BatikParangRibbon height={5} />

            <div className="p-5 border-b border-amber-900/10 flex items-center justify-between bg-gradient-to-r from-amber-50/70 via-white to-amber-50/40">
              <div>
                <h3 className="text-base font-display font-black text-slate-900">
                  {editingKelas ? 'Edit Data Pembagian Kelas' : 'Tambah Rombongan Belajar (Kelas) Baru'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Isikan alokasi ruang (R. 103 s.d. 308), wali kelas, serta rasio siswa laki-laki dan perempuan.
                </p>
              </div>
              <button
                onClick={() => setIsKelasModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-xl hover:bg-amber-100/60 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitKelas} className="p-5 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-display font-bold mb-1">Nama Kelas</label>
                  <input
                    type="text"
                    placeholder="Contoh: X PPLG / XI BR 1"
                    value={kelasForm.namaKelas}
                    onChange={(e) => setKelasForm({ ...kelasForm, namaKelas: e.target.value })}
                    className="w-full p-2 bg-white border border-amber-900/20 rounded-xl focus:border-amber-600 focus:ring-1 focus:ring-amber-500/30 font-display font-bold"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-display font-bold mb-1">Tingkat</label>
                  <select
                    value={kelasForm.tingkat}
                    onChange={(e) =>
                      setKelasForm({ ...kelasForm, tingkat: e.target.value as 'X' | 'XI' | 'XII' })
                    }
                    className="w-full p-2 bg-white border border-amber-900/20 rounded-xl focus:border-amber-600 focus:ring-1 focus:ring-amber-500/30 font-medium"
                  >
                    <option value="X">Kelas X (Fase E)</option>
                    <option value="XI">Kelas XI (Fase F)</option>
                    <option value="XII">Kelas XII (Fase F Lanjut)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-display font-bold mb-1">Peminatan / Jurusan</label>
                  <select
                    value={kelasForm.peminatan}
                    onChange={(e) =>
                      setKelasForm({
                        ...kelasForm,
                        peminatan: e.target.value as PembagianKelas['peminatan'],
                      })
                    }
                    className="w-full p-2 bg-white border border-amber-900/20 rounded-xl focus:border-amber-600 focus:ring-1 focus:ring-amber-500/30 font-medium"
                  >
                    <option value="PPLG">PPLG (Pengembangan Perangkat Lunak &amp; Gim)</option>
                    <option value="DKV">DKV (Desain Komunikasi Visual)</option>
                    <option value="AKL">AKL (Akuntansi &amp; Keuangan Lembaga)</option>
                    <option value="MPLB">MPLB (Manajemen Perkantoran &amp; Layanan Bisnis)</option>
                    <option value="Bisnis Retail">Bisnis Retail (BR)</option>
                    <option value="Kejuruan">Kejuruan / Vokasi Umum</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-display font-bold mb-1">Nama Wali Kelas</label>
                  <input
                    type="text"
                    placeholder="Contoh: Asep Achmad F., S.Pd."
                    value={kelasForm.waliKelas}
                    onChange={(e) => setKelasForm({ ...kelasForm, waliKelas: e.target.value })}
                    className="w-full p-2 bg-white border border-amber-900/20 rounded-xl focus:border-amber-600 focus:ring-1 focus:ring-amber-500/30 font-medium"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-display font-bold mb-1">NIP Wali Kelas</label>
                  <input
                    type="text"
                    placeholder="Contoh: 19840912 201101 1 009"
                    value={kelasForm.nipWaliKelas}
                    onChange={(e) => setKelasForm({ ...kelasForm, nipWaliKelas: e.target.value })}
                    className="w-full p-2 bg-white border border-amber-900/20 rounded-xl focus:border-amber-600 focus:ring-1 focus:ring-amber-500/30 font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-display font-bold mb-1">
                    Alokasi Ruang Kelas (Ruang 103 s.d. 308)
                  </label>
                  <select
                    value={kelasForm.ruang}
                    onChange={(e) => setKelasForm({ ...kelasForm, ruang: e.target.value })}
                    className="w-full p-2 bg-white border border-amber-900/20 rounded-xl focus:border-amber-600 focus:ring-1 focus:ring-amber-500/30 font-medium"
                  >
                    <optgroup label="Lantai 1 (R. 103 s.d. 107)">
                      <option value="Lantai 1 (Ruang 103 - Aula Serbaguna)">R. 103 - Aula Serbaguna (Kelas)</option>
                      <option value="Lantai 1 (Ruang 104 - Aula Serbaguna)">R. 104 - Aula Serbaguna (Kelas)</option>
                      <option value="Lantai 1 (Ruang 105 - Aula Serbaguna)">R. 105 - Aula Serbaguna (Kelas)</option>
                      <option value="Lantai 1 (Ruang 106)">Ruang 106 (Kelas Teori)</option>
                      <option value="Lantai 1 (Ruang 107)">Ruang 107 (Kelas Teori - Batas Lt. 1)</option>
                    </optgroup>
                    <optgroup label="Lantai 2 (R. 201 s.d. 208 - Lab Kejuruan)">
                      <option value="Lantai 2 (Lab Akuntansi R. 202)">R. 202 - Lab Akuntansi (AKL)</option>
                      <option value="Lantai 2 (Lab DKV R. 203)">R. 203 - Lab Jurusan DKV</option>
                      <option value="Lantai 2 (Lab PPLG R. 204)">R. 204 - Lab Jurusan PPLG</option>
                      <option value="Lantai 2 (Lab MPLB R. 205)">R. 205 - Lab Jurusan MPLB</option>
                      <option value="Lantai 2 (Ruang 206A)">Ruang 206A (Ruang Ganda Bagian A)</option>
                      <option value="Lantai 2 (Ruang 206B)">Ruang 206B (Ruang Ganda Bagian B)</option>
                      <option value="Lantai 2 (Ruang 207)">Ruang 207 (Kelas Teori)</option>
                      <option value="Lantai 2 (Lab Bisnis Retail R. 208)">R. 208 - Lab Bisnis Retail (BR)</option>
                    </optgroup>
                    <optgroup label="Lantai 3 (R. 301 s.d. 308 - Teori &amp; CBT)">
                      <option value="Lantai 3 (Ruang 301A)">Ruang 301A (Ruang Ganda Bagian A)</option>
                      <option value="Lantai 3 (Ruang 301B)">Ruang 301B (Ruang Ganda Bagian B)</option>
                      <option value="Lantai 3 (Ruang 302)">Ruang 302</option>
                      <option value="Lantai 3 (Ruang 303)">Ruang 303</option>
                      <option value="Lantai 3 (Ruang 304)">Ruang 304</option>
                      <option value="Lantai 3 (Ruang 305)">Ruang 305</option>
                      <option value="Lantai 3 (Ruang 306)">Ruang 306</option>
                      <option value="Lantai 3 (Ruang 307)">Ruang 307</option>
                      <option value="Lantai 3 (Ruang 308)">Ruang 308 (Kelas Teori &amp; CBT)</option>
                    </optgroup>
                    <optgroup label="Area Khusus Pembelajaran Tambahan (3 Lokasi Pendukung)">
                      <option value="Masjid Al-Ikhlas (Area Belajar)">Masjid Al-Ikhlas (Area Belajar &amp; Ibadah)</option>
                      <option value="Panggung Utama Sekolah">Panggung Utama Sekolah (Area Belajar Terbuka)</option>
                      <option value="Perpustakaan Sekolah (Pojok Riset &amp; KBM)">Perpustakaan Sekolah (Pojok Literasi &amp; Riset)</option>
                    </optgroup>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-display font-bold mb-1">Kapasitas Maksimal Ruang</label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={kelasForm.kapasitas}
                    onChange={(e) => setKelasForm({ ...kelasForm, kapasitas: Number(e.target.value) })}
                    className="w-full p-2 bg-white border border-amber-900/20 rounded-xl focus:border-amber-600 focus:ring-1 focus:ring-amber-500/30 font-mono font-bold"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-display font-bold mb-1">Siswa Laki-laki</label>
                  <input
                    type="number"
                    min="0"
                    value={kelasForm.siswaLakiLaki}
                    onChange={(e) => setKelasForm({ ...kelasForm, siswaLakiLaki: Number(e.target.value) })}
                    className="w-full p-2 bg-white border border-amber-900/20 rounded-xl focus:border-amber-600 focus:ring-1 focus:ring-amber-500/30 font-mono font-bold"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-display font-bold mb-1">Siswa Perempuan</label>
                  <input
                    type="number"
                    min="0"
                    value={kelasForm.siswaPerempuan}
                    onChange={(e) => setKelasForm({ ...kelasForm, siswaPerempuan: Number(e.target.value) })}
                    className="w-full p-2 bg-white border border-amber-900/20 rounded-xl focus:border-amber-600 focus:ring-1 focus:ring-amber-500/30 font-mono font-bold"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-display font-bold mb-1">
                  Fasilitas Ruang (Pisahkan dengan tanda koma)
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Proyektor LCD, AC Split 2 PK, Whiteboard, WiFi"
                  value={kelasForm.fasilitasStr}
                  onChange={(e) => setKelasForm({ ...kelasForm, fasilitasStr: e.target.value })}
                  className="w-full p-2 bg-white border border-amber-900/20 rounded-xl focus:border-amber-600 focus:ring-1 focus:ring-amber-500/30 font-medium"
                />
              </div>

              <div className="p-4 bg-amber-50/50 border-t border-amber-900/10 flex items-center justify-end gap-2 -mx-5 -mb-5 mt-4">
                <button
                  type="button"
                  onClick={() => setIsKelasModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-200/80 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-xl text-xs font-display font-bold transition-all shadow-xs border border-amber-400/50 cursor-pointer"
                >
                  {editingKelas ? 'Simpan Perubahan' : 'Daftarkan Kelas'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL DETAIL & JADWAL PELAJARAN MINGGUAN ==================== */}
      {viewingJadwalKelas && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="relative bg-[#fdfcf9] rounded-2xl shadow-2xl border border-amber-900/20 max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <BatikParangRibbon height={5} />

            <div className="p-5 border-b border-amber-900/10 flex items-center justify-between bg-gradient-to-r from-amber-50/70 via-white to-amber-50/40">
              <div>
                <h3 className="text-base font-display font-black text-slate-900">
                  Jadwal Mata Pelajaran Mingguan: {viewingJadwalKelas.namaKelas}
                </h3>
                <p className="text-xs text-amber-900 font-display font-medium mt-0.5">
                  Wali Kelas: <strong className="text-slate-900">{viewingJadwalKelas.waliKelas}</strong> · Ruang: {viewingJadwalKelas.ruang}
                </p>
              </div>
              <button
                onClick={() => setViewingJadwalKelas(null)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-xl hover:bg-amber-100/60 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-5 text-xs">
              {/* Form Tambah Jadwal Baru */}
              {canEdit && (
                <form
                  onSubmit={handleAddJadwalRow}
                  className="p-4 bg-amber-50/80 border border-amber-200/80 rounded-2xl space-y-3"
                >
                  <span className="font-display font-bold text-amber-950 block text-xs">
                    + Tambah Slot Mata Pelajaran ke Kelas Ini
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="text-[11px] text-slate-700 block mb-0.5 font-display font-bold">Hari</label>
                      <select
                        value={newJadwalItem.hari}
                        onChange={(e) =>
                          setNewJadwalItem({ ...newJadwalItem, hari: e.target.value as HariMinggu })
                        }
                        className="w-full p-2 bg-white border border-amber-900/20 rounded-xl text-xs font-medium"
                      >
                        <option value="Senin">Senin</option>
                        <option value="Selasa">Selasa</option>
                        <option value="Rabu">Rabu</option>
                        <option value="Kamis">Kamis</option>
                        <option value="Jumat">Jumat</option>
                        <option value="Sabtu">Sabtu</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[11px] text-slate-700 block mb-0.5 font-display font-bold">Jam Pelajaran</label>
                      <input
                        type="text"
                        placeholder="1 - 2 (07:30 - 09:45)"
                        value={newJadwalItem.jamKe}
                        onChange={(e) => setNewJadwalItem({ ...newJadwalItem, jamKe: e.target.value })}
                        className="w-full p-2 bg-white border border-amber-900/20 rounded-xl text-xs font-mono font-bold"
                        required
                      />
                    </div>

                    <div>
                      <label className="text-[11px] text-slate-700 block mb-0.5 font-display font-bold">Mata Pelajaran</label>
                      <input
                        type="text"
                        placeholder="Contoh: Pemrograman Berorientasi Objek"
                        value={newJadwalItem.mataPelajaran}
                        onChange={(e) =>
                          setNewJadwalItem({ ...newJadwalItem, mataPelajaran: e.target.value })
                        }
                        className="w-full p-2 bg-white border border-amber-900/20 rounded-xl text-xs font-medium"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div className="sm:col-span-2">
                      <label className="text-[11px] text-slate-700 block mb-0.5 font-display font-bold">Guru Pengampu</label>
                      <input
                        type="text"
                        placeholder="Contoh: Asep Achmad F., S.Pd."
                        value={newJadwalItem.guruPengampu}
                        onChange={(e) =>
                          setNewJadwalItem({ ...newJadwalItem, guruPengampu: e.target.value })
                        }
                        className="w-full p-2 bg-white border border-amber-900/20 rounded-xl text-xs font-medium"
                        required
                      />
                    </div>

                    <div className="flex items-end">
                      <button
                        type="submit"
                        className="w-full py-2 px-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-xl text-xs font-display font-bold transition-all shadow-2xs border border-amber-400/50 cursor-pointer"
                      >
                        Tambah Slot
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {/* Jadwal Pelajaran List */}
              <div className="relative rounded-2xl bg-[#fdfcf9] border border-amber-900/15 overflow-hidden shadow-2xs">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gradient-to-r from-[#09152e] via-[#0d2146] to-[#071328] text-white font-display font-bold border-b border-amber-500/30 uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="py-2.5 px-3 text-amber-300">Hari &amp; Jam</th>
                      <th className="py-2.5 px-3 text-white">Mata Pelajaran</th>
                      <th className="py-2.5 px-3 text-white">Guru Pengampu</th>
                      <th className="py-2.5 px-3 text-white">Kode Guru</th>
                      {canEdit && <th className="py-2.5 px-3 text-right text-amber-300">Aksi</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-amber-900/10">
                    {!viewingJadwalKelas.jadwalMingguan ||
                    viewingJadwalKelas.jadwalMingguan.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-6 text-center text-slate-500 font-display">
                          Belum ada slot jadwal mata pelajaran untuk kelas ini.
                        </td>
                      </tr>
                    ) : (
                      viewingJadwalKelas.jadwalMingguan.map((j) => (
                        <tr key={j.id} className="hover:bg-amber-50/60 transition-colors bg-white/60">
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <span className="font-display font-bold text-slate-900">{j.hari}</span>
                            <span className="text-[11px] text-amber-800 block font-mono font-bold">{j.jamKe}</span>
                          </td>
                          <td className="py-2.5 px-3 font-display font-bold text-slate-900">{j.mataPelajaran}</td>
                          <td className="py-2.5 px-3 text-slate-700">{j.guruPengampu}</td>
                          <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">{j.kodeGuru}</td>
                          {canEdit && (
                            <td className="py-2.5 px-3 text-right">
                              <button
                                onClick={() => handleDeleteJadwalRow(j.id)}
                                className="text-slate-400 hover:text-rose-600 p-1 rounded-md cursor-pointer"
                                title="Hapus Slot"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          )}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="p-4 bg-amber-50/50 border-t border-amber-900/10 flex justify-end">
              <button
                onClick={() => setViewingJadwalKelas(null)}
                className="px-5 py-2 bg-gradient-to-r from-[#09152e] to-[#0d2146] text-amber-300 rounded-xl text-xs font-display font-bold hover:brightness-110 transition-colors shadow-2xs border border-amber-500/30 cursor-pointer"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL KONFIRMASI HAPUS KELAS ==================== */}
      {deletingKelasId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="relative bg-[#fdfcf9] rounded-2xl shadow-xl border border-rose-900/20 max-w-sm w-full p-6 text-center overflow-hidden">
            <BatikParangRibbon height={4} />

            <div className="w-12 h-12 bg-rose-100/80 border border-rose-200 rounded-2xl flex items-center justify-center mx-auto mb-3 mt-1 shadow-2xs">
              <AlertCircle className="w-6 h-6 text-rose-600" />
            </div>
            <h4 className="text-base font-display font-bold text-slate-900">Hapus Rombongan Belajar</h4>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Seluruh data kelas dan jadwal mata pelajaran di dalamnya akan dihapus. Lanjutkan tindakan ini?
            </p>

            <div className="flex items-center justify-center gap-2 mt-5">
              <button
                onClick={() => setDeletingKelasId(null)}
                className="px-4 py-2 text-xs text-slate-600 hover:bg-slate-100 rounded-xl font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmDeleteKelas}
                className="px-4 py-2 text-xs text-white bg-rose-600 hover:bg-rose-700 rounded-xl font-display font-bold transition-colors shadow-xs cursor-pointer"
              >
                Ya, Hapus Kelas
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
