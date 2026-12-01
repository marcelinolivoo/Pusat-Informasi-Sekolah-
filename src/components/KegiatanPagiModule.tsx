import React, { useState, useMemo } from 'react';
import { KegiatanPagi, HariMinggu, UserSession } from '../types';
import { exportKegiatanPagiExcel } from '../utils/excelExport';
import { GarisWaktuKegiatanSekolah } from './GarisWaktuKegiatanSekolah';
import { BatikParangRibbon, BatikKawungPattern } from './BatikMotifs';
import { canUser } from '../utils/jwt';
import { IMAGES } from '../assets/images';
import {
  Plus,
  FileSpreadsheet,
  Search,
  Clock,
  MapPin,
  User,
  Shield,
  Edit2,
  Trash2,
  AlertTriangle,
  Info,
  Calendar,
  X,
  Sparkles,
  CheckCircle2,
  BookmarkCheck,
  Megaphone,
  Shirt,
} from 'lucide-react';

interface KegiatanPagiModuleProps {
  data: KegiatanPagi[];
  currentUser: UserSession;
  onAddKegiatan: (item: Omit<KegiatanPagi, 'id' | 'diperbaruiPada'>) => void;
  onUpdateKegiatan: (item: KegiatanPagi) => void;
  onDeleteKegiatan: (id: string) => void;
  onShowToast: (type: 'success' | 'error' | 'info', title: string, message: string) => void;
}

export const KegiatanPagiModule: React.FC<KegiatanPagiModuleProps> = ({
  data,
  currentUser,
  onAddKegiatan,
  onUpdateKegiatan,
  onDeleteKegiatan,
  onShowToast,
}) => {
  const [selectedDay, setSelectedDay] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'card' | 'table'>('table');
  const [showTimeline, setShowTimeline] = useState(true);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<KegiatanPagi | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Form states
  const [formData, setFormData] = useState({
    hari: 'Senin' as HariMinggu,
    waktuMulai: '06:45',
    waktuSelesai: '07:30',
    namaKegiatan: '',
    jenis: 'Upacara' as KegiatanPagi['jenis'],
    pembina: '',
    kelasPetugas: '',
    seragam: '',
    lokasi: 'Lapangan Utama',
    catatanSOP: '',
    status: 'Aktif' as KegiatanPagi['status'],
  });

  const canEdit = canUser(currentUser.role, 'kegiatan_pagi:update');
  const canCreate = canUser(currentUser.role, 'kegiatan_pagi:create');
  const canDelete = canUser(currentUser.role, 'kegiatan_pagi:delete');

  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const matchDay = selectedDay === 'Semua' || item.hari === selectedDay;
      const q = searchQuery.toLowerCase();
      const matchSearch =
        !q ||
        item.namaKegiatan.toLowerCase().includes(q) ||
        item.pembina.toLowerCase().includes(q) ||
        item.kelasPetugas.toLowerCase().includes(q) ||
        item.seragam.toLowerCase().includes(q) ||
        item.lokasi.toLowerCase().includes(q);
      return matchDay && matchSearch;
    });
  }, [data, selectedDay, searchQuery]);

  const handleOpenAddModal = () => {
    if (!canCreate) {
      onShowToast(
        'info',
        'Akses Dibatasi',
        'Akun Anda memiliki izin melihat saja. Masuk sebagai Admin TU untuk menambah kegiatan.'
      );
      return;
    }
    setEditingItem(null);
    setFormData({
      hari: 'Senin',
      waktuMulai: '06:45',
      waktuSelesai: '07:30',
      namaKegiatan: '',
      jenis: 'Upacara',
      pembina: '',
      kelasPetugas: '',
      seragam: '',
      lokasi: 'Lapangan Utama',
      catatanSOP: '',
      status: 'Aktif',
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item: KegiatanPagi) => {
    if (!canEdit) {
      onShowToast(
        'info',
        'Akses Dibatasi',
        'Akun Anda memiliki izin melihat saja. Masuk sebagai Admin TU atau Kurikulum untuk mengedit.'
      );
      return;
    }
    setEditingItem(item);
    setFormData({
      hari: item.hari,
      waktuMulai: item.waktuMulai,
      waktuSelesai: item.waktuSelesai,
      namaKegiatan: item.namaKegiatan,
      jenis: item.jenis,
      pembina: item.pembina,
      kelasPetugas: item.kelasPetugas,
      seragam: item.seragam,
      lokasi: item.lokasi,
      catatanSOP: item.catatanSOP,
      status: item.status,
    });
    setIsModalOpen(true);
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.namaKegiatan.trim() || !formData.pembina.trim()) {
      onShowToast('error', 'Form Belum Lengkap', 'Nama kegiatan dan pembina wajib diisi.');
      return;
    }

    if (editingItem) {
      onUpdateKegiatan({
        ...editingItem,
        ...formData,
        diperbaruiPada: new Date().toISOString().slice(0, 16).replace('T', ' '),
      });
      onShowToast('success', 'Berhasil Diperbarui', `Jadwal kegiatan ${formData.hari} telah diperbarui.`);
    } else {
      onAddKegiatan(formData);
      onShowToast('success', 'Berhasil Ditambahkan', `Jadwal baru hari ${formData.hari} telah dicatat.`);
    }
    setIsModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!deletingId) return;
    if (!canDelete) {
      onShowToast('info', 'Akses Ditolak', 'Hanya Admin TU yang berhak menghapus jadwal.');
      setDeletingId(null);
      return;
    }
    onDeleteKegiatan(deletingId);
    setDeletingId(null);
    onShowToast('success', 'Jadwal Dihapus', 'Data kegiatan pagi berhasil dihapus dari sistem.');
  };

  const handleExportExcel = () => {
    exportKegiatanPagiExcel(filteredData);
    onShowToast('success', 'Excel Berhasil Diunduh', `${filteredData.length} baris jadwal kegiatan pagi diekspor.`);
  };

  return (
    <div className="space-y-5">
      {/* Unified Executive Action & Filter Command Bar with Batik Touch */}
      <div className="relative overflow-hidden flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 p-3 sm:p-3.5 bg-[#fdfcf9] border border-amber-900/15 rounded-2xl shadow-xs">
        {/* Subtle background Batik Kawung watermark */}
        <BatikKawungPattern opacity={0.025} className="text-amber-900" />

        {/* Left: Day Filter Buttons with Cultural Accent */}
        <div className="relative z-10 flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
          {['Semua', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'].map((day) => {
            const count =
              day === 'Semua' ? data.length : data.filter((d) => d.hari === day).length;
            const isDaySelected = selectedDay === day;
            return (
              <button
                key={day}
                onClick={() => setSelectedDay(day)}
                className={`px-3 py-1.5 text-xs rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer font-display ${
                  isDaySelected
                    ? 'bg-gradient-to-r from-[#09152e] to-[#0d2146] text-white border border-amber-500/40 shadow-xs font-bold'
                    : 'bg-white hover:bg-amber-50/70 text-slate-700 hover:text-amber-900 border border-slate-200/80 font-semibold'
                }`}
              >
                <span>{day}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-md font-mono ${
                    isDaySelected
                      ? 'bg-amber-400 text-slate-950 font-bold'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right: Search, View Switcher & Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-3.5 h-3.5 text-amber-600/70 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari kegiatan, pembina, seragam..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white/90 border border-amber-900/20 rounded-xl focus:outline-hidden focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-500/30 transition-all font-sans"
            />
          </div>

          <div className="flex items-center bg-amber-100/60 p-0.5 rounded-xl shrink-0 border border-amber-300/50">
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1 text-xs rounded-lg transition-all font-display ${
                viewMode === 'table'
                  ? 'bg-gradient-to-r from-[#09152e] to-[#0d2146] text-amber-300 font-bold shadow-2xs border border-amber-500/30'
                  : 'text-slate-700 hover:text-amber-900 font-semibold'
              }`}
            >
              Tabel
            </button>
            <button
              onClick={() => setViewMode('card')}
              className={`px-3 py-1 text-xs rounded-lg transition-all font-display ${
                viewMode === 'card'
                  ? 'bg-gradient-to-r from-[#09152e] to-[#0d2146] text-amber-300 font-bold shadow-2xs border border-amber-500/30'
                  : 'text-slate-700 hover:text-amber-900 font-semibold'
              }`}
            >
              Kartu
            </button>
          </div>

          <div className="h-4 w-px bg-amber-200 hidden sm:block"></div>

          <button
            onClick={() => setShowTimeline(!showTimeline)}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-display rounded-xl transition-all border whitespace-nowrap shadow-2xs cursor-pointer ${
              showTimeline
                ? 'bg-gradient-to-r from-[#09152e] to-[#0d2146] text-amber-300 border-amber-500/40 font-bold'
                : 'bg-white text-slate-700 hover:bg-amber-50/70 border-slate-200/90 font-semibold'
            }`}
            title="Tampilkan Alur Garis Waktu SOP KBM Harian"
          >
            <Clock className="w-3.5 h-3.5 text-amber-500" />
            <span className="hidden sm:inline">Garis Waktu KBM</span>
            <span className="sm:hidden">Waktu</span>
          </button>

          <button
            onClick={handleExportExcel}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-display font-bold text-slate-800 bg-white hover:bg-amber-50 border border-amber-900/20 rounded-xl transition-all shadow-2xs whitespace-nowrap cursor-pointer"
            title="Download Laporan Jadwal KBM (.xlsx)"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden sm:inline">Export Excel</span>
          </button>

          <button
            onClick={handleOpenAddModal}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-display font-bold text-white bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 rounded-xl transition-all shadow-xs border border-amber-400/50 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Kegiatan</span>
          </button>
        </div>
      </div>

      {/* Interactive Daily School Timeline SOP */}
      {showTimeline && (
        <div className="animate-in fade-in duration-150">
          <GarisWaktuKegiatanSekolah />
        </div>
      )}

      {/* Content Rendering: Table View (default) or Card View */}
      {filteredData.length === 0 ? (
        <div className="p-12 text-center bg-white border border-slate-200 rounded-xl shadow-2xs">
          <Info className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <h3 className="text-sm font-bold text-slate-900">Tidak ada jadwal ditemukan</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Tidak ada agenda kegiatan lapangan yang cocok dengan filter atau kata kunci pencarian Anda.
          </p>
          <button
            onClick={() => {
              setSelectedDay('Semua');
              setSearchQuery('');
            }}
            className="mt-3 text-xs font-semibold text-slate-700 hover:text-slate-900 underline"
          >
            Reset filter pencarian
          </button>
        </div>
      ) : viewMode === 'table' ? (
        /* Authentic Indonesian Batik themed table view */
        <div className="relative rounded-2xl bg-[#fdfcf9] border border-amber-900/15 overflow-hidden shadow-sm">
          {/* Straight horizontal Batik ribbon top accent */}
          <BatikParangRibbon height={5} />

          {/* Subtle Batik Kawung pattern watermark */}
          <BatikKawungPattern opacity={0.02} className="text-amber-900" />

          <div className="overflow-x-auto relative z-10">
            <table className="w-full text-left text-xs">
              <thead className="bg-gradient-to-r from-[#09152e] via-[#0d2146] to-[#071328] text-white border-b border-amber-500/30 text-[11px] font-display font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4 text-amber-300">Hari &amp; Jam KBM</th>
                  <th className="py-3.5 px-4 text-white">Nama Kegiatan &amp; Jenis</th>
                  <th className="py-3.5 px-4 text-white">Pembina / Penanggung Jawab</th>
                  <th className="py-3.5 px-4 text-white">Petugas / Piket</th>
                  <th className="py-3.5 px-4 text-amber-200 w-60 min-w-[220px] max-w-[260px]">Ketentuan Seragam</th>
                  <th className="py-3.5 px-4 text-right text-amber-300">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-amber-900/10">
                {filteredData.map((item) => (
                  <tr key={item.id} className="hover:bg-amber-50/60 transition-colors bg-white/60">
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 text-white font-display font-extrabold text-xs shadow-2xs">
                          {item.hari}
                        </div>
                        <span
                          className={`font-display font-bold text-[9px] px-2 py-0.2 rounded-full border shadow-2xs ${
                            item.status === 'Aktif'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300/80'
                              : item.status === 'Penyesuaian Cuaca'
                              ? 'bg-amber-50 text-amber-800 border-amber-300/80'
                              : 'bg-rose-50 text-rose-800 border-rose-300/80'
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-600 font-mono font-bold tabular-nums mt-1 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-amber-600" />
                        <span>{item.waktuMulai} - {item.waktuSelesai} WIB</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 min-w-[220px]">
                      <div className="font-display font-bold text-slate-900 text-sm leading-snug">{item.namaKegiatan}</div>
                      <span className="inline-block text-[10px] font-bold font-display px-2 py-0.5 rounded-md bg-amber-100/70 text-amber-900 border border-amber-300/60 mt-1">
                        {item.jenis}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-800 min-w-[170px]">
                      <div className="font-bold text-slate-900 font-display">{item.pembina}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 min-w-[150px] font-medium">{item.kelasPetugas}</td>
                    <td className="py-3.5 px-4 w-60 min-w-[220px] max-w-[260px]">
                      <div className="p-2.5 rounded-xl bg-gradient-to-b from-amber-50/90 to-amber-100/50 border border-amber-300/80 text-amber-950 shadow-2xs flex flex-col justify-center gap-1 min-h-[70px]">
                        <div className="flex items-center gap-1.5 text-amber-900 font-display font-bold text-[10px] uppercase tracking-wider">
                          <Shirt className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                          <span>Seragam:</span>
                        </div>
                        <div className="text-[11px] font-semibold leading-snug text-slate-800">
                          {item.seragam}
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleOpenEditModal(item)}
                          className="p-1.5 text-slate-600 hover:text-amber-800 hover:bg-amber-100/60 rounded-lg transition-colors cursor-pointer"
                          title="Edit Jadwal"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeletingId(item.id)}
                          className="p-1.5 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Hapus Jadwal"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Authentic Indonesian Batik themed card view */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredData.map((item) => (
            <div
              key={item.id}
              className="relative rounded-2xl bg-[#fdfcf9] border border-amber-900/15 shadow-xs flex flex-col justify-between hover:border-amber-500/40 hover:shadow-md transition-all duration-200 overflow-hidden group"
            >
              {/* Mini straight horizontal Batik Ribbon top accent */}
              <BatikParangRibbon height={4} />

              {/* Subtle authentic Batik Kawung watermark background */}
              <BatikKawungPattern opacity={0.035} className="text-amber-900" />

              <div className="relative z-10 p-4 sm:p-5 flex-1 flex flex-col justify-between">
                <div>
                  {/* Meta header row */}
                  <div className="flex items-center justify-between text-xs mb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="font-display font-black text-xs px-2.5 py-0.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-2xs">
                        {item.hari}
                      </span>
                      <div className="flex items-center gap-1 font-mono text-slate-600 font-bold text-[11px]">
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                        <span>{item.waktuMulai} - {item.waktuSelesai}</span>
                      </div>
                    </div>

                    <span
                      className={`text-[10px] font-bold font-display px-2 py-0.5 rounded-full border shadow-2xs ${
                        item.status === 'Aktif'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300/80'
                          : item.status === 'Penyesuaian Cuaca'
                          ? 'bg-amber-50 text-amber-800 border-amber-300/80'
                          : 'bg-rose-50 text-rose-800 border-rose-300/80'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  {/* Activity Category Tag */}
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <span className="text-[10px] font-bold font-display px-2 py-0.5 rounded-md bg-amber-100/60 text-amber-900 border border-amber-200/80">
                      {item.jenis}
                    </span>
                  </div>

                  {/* Main Activity Title */}
                  <h3 className="font-display text-base font-extrabold text-slate-900 leading-snug group-hover:text-amber-900 transition-colors">
                    {item.namaKegiatan}
                  </h3>

                  {/* Detail Metadata Grid */}
                  <div className="mt-3.5 space-y-2 text-xs border-t border-amber-900/10 pt-3">
                    <div className="flex items-start gap-2">
                      <div className="w-5 h-5 rounded-md bg-amber-50 border border-amber-200/60 flex items-center justify-center shrink-0 mt-0.5">
                        <User className="w-3 h-3 text-amber-700" />
                      </div>
                      <div>
                        <span className="text-slate-500 text-[11px] font-medium">Pembina: </span>
                        <span className="text-slate-900 font-bold">{item.pembina}</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <div className="w-5 h-5 rounded-md bg-sky-50 border border-sky-200/60 flex items-center justify-center shrink-0 mt-0.5">
                        <Shield className="w-3 h-3 text-sky-700" />
                      </div>
                      <div>
                        <span className="text-slate-500 text-[11px] font-medium">Petugas / Piket: </span>
                        <span className="text-slate-800 font-semibold">{item.kelasPetugas}</span>
                      </div>
                    </div>


                    {/* Ketentuan Seragam with Indonesian Motif touch */}
                    <div className="p-2.5 bg-gradient-to-r from-amber-50/80 via-white to-amber-50/50 rounded-xl border border-amber-500/25 mt-2.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-900 block mb-0.5 font-display flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-amber-500" />
                        <span>Ketentuan Seragam:</span>
                      </span>
                      <p className="text-[11px] font-semibold text-slate-800 leading-relaxed">
                        {item.seragam}
                      </p>
                    </div>

                    {item.catatanSOP && (
                      <div className="text-[11px] text-slate-600 mt-2 p-2.5 rounded-xl bg-slate-50/80 border border-slate-200/80">
                        <span className="font-bold text-slate-800 font-display">Catatan SOP: </span>
                        {item.catatanSOP}
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Buttons Footer */}
                <div className="mt-4 pt-3 border-t border-amber-900/10 flex items-center justify-between text-xs">
                  <span className="text-[10px] text-slate-400 font-mono">
                    Update: {item.diperbaruiPada.slice(0, 10)}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleOpenEditModal(item)}
                      className="p-1.5 text-slate-600 hover:text-amber-800 hover:bg-amber-100/60 rounded-lg transition-colors cursor-pointer"
                      title="Edit Jadwal"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeletingId(item.id)}
                      className="p-1.5 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      title="Hapus Jadwal"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Input / Edit Kegiatan Pagi */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="relative bg-[#fdfcf9] rounded-2xl shadow-2xl border border-amber-900/20 max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            {/* Top Straight Batik Parang Ribbon Accent */}
            <BatikParangRibbon height={5} />

            <div className="p-5 border-b border-amber-900/10 flex items-center justify-between bg-gradient-to-r from-amber-50/70 via-white to-amber-50/40">
              <div>
                <h3 className="text-base font-display font-bold text-slate-900">
                  {editingItem ? 'Edit Jadwal Kegiatan Pagi' : 'Tambah Jadwal Kegiatan Pagi Baru'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Lengkapi informasi waktu, pembina, petugas, dan SOP apel lapangan SMKN 46.
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-xl hover:bg-amber-100/60 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="p-5 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-display font-bold mb-1">Hari Pelaksanaan</label>
                  <select
                    value={formData.hari}
                    onChange={(e) => setFormData({ ...formData, hari: e.target.value as HariMinggu })}
                    className="w-full p-2 bg-white border border-amber-900/20 rounded-xl focus:border-amber-600 focus:ring-1 focus:ring-amber-500/30 font-medium"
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
                  <label className="block text-slate-700 font-display font-bold mb-1">Jam Mulai (WIB)</label>
                  <input
                    type="time"
                    value={formData.waktuMulai}
                    onChange={(e) => setFormData({ ...formData, waktuMulai: e.target.value })}
                    className="w-full p-2 bg-white border border-amber-900/20 rounded-xl focus:border-amber-600 focus:ring-1 focus:ring-amber-500/30 font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-display font-bold mb-1">Jam Selesai (WIB)</label>
                  <input
                    type="time"
                    value={formData.waktuSelesai}
                    onChange={(e) => setFormData({ ...formData, waktuSelesai: e.target.value })}
                    className="w-full p-2 bg-white border border-amber-900/20 rounded-xl focus:border-amber-600 focus:ring-1 focus:ring-amber-500/30 font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-slate-700 font-display font-bold mb-1">Nama Kegiatan</label>
                  <input
                    type="text"
                    placeholder="Contoh: Upacara Bendera & Pembinaan Karakter"
                    value={formData.namaKegiatan}
                    onChange={(e) => setFormData({ ...formData, namaKegiatan: e.target.value })}
                    className="w-full p-2 bg-white border border-amber-900/20 rounded-xl focus:border-amber-600 focus:ring-1 focus:ring-amber-500/30 font-medium"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-display font-bold mb-1">Jenis Kegiatan</label>
                  <select
                    value={formData.jenis}
                    onChange={(e) => setFormData({ ...formData, jenis: e.target.value as KegiatanPagi['jenis'] })}
                    className="w-full p-2 bg-white border border-amber-900/20 rounded-xl focus:border-amber-600 focus:ring-1 focus:ring-amber-500/30 font-medium"
                  >
                    <option value="Upacara">Upacara</option>
                    <option value="Senam">Senam</option>
                    <option value="Literasi">Literasi</option>
                    <option value="Rohani">Rohani</option>
                    <option value="Apel & Disiplin">Apel & Disiplin</option>
                    <option value="Jumat Bersih">Jumat Bersih</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-display font-bold mb-1">Pembina / Penanggung Jawab</label>
                  <input
                    type="text"
                    placeholder="Contoh: Drs. H. Mulyono, M.Pd"
                    value={formData.pembina}
                    onChange={(e) => setFormData({ ...formData, pembina: e.target.value })}
                    className="w-full p-2 bg-white border border-amber-900/20 rounded-xl focus:border-amber-600 focus:ring-1 focus:ring-amber-500/30 font-medium"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-display font-bold mb-1">Kelas Petugas / Piket Lapangan</label>
                  <input
                    type="text"
                    placeholder="Contoh: XII MIPA 1 (Paskibra & Padus)"
                    value={formData.kelasPetugas}
                    onChange={(e) => setFormData({ ...formData, kelasPetugas: e.target.value })}
                    className="w-full p-2 bg-white border border-amber-900/20 rounded-xl focus:border-amber-600 focus:ring-1 focus:ring-amber-500/30 font-medium"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-display font-bold mb-1">Ketentuan Seragam Siswa &amp; Guru</label>
                  <input
                    type="text"
                    placeholder="Contoh: Putih Abu-abu Lengkap (Dasi & Topi)"
                    value={formData.seragam}
                    onChange={(e) => setFormData({ ...formData, seragam: e.target.value })}
                    className="w-full p-2 bg-white border border-amber-900/20 rounded-xl focus:border-amber-600 focus:ring-1 focus:ring-amber-500/30 font-medium"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-display font-bold mb-1">Lokasi Lapangan</label>
                  <input
                    type="text"
                    placeholder="Contoh: Lapangan Utama / Hall Terbuka"
                    value={formData.lokasi}
                    onChange={(e) => setFormData({ ...formData, lokasi: e.target.value })}
                    className="w-full p-2 bg-white border border-amber-900/20 rounded-xl focus:border-amber-600 focus:ring-1 focus:ring-amber-500/30 font-medium"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-display font-bold mb-1">Standar Operasional (SOP) &amp; Catatan Khusus</label>
                <textarea
                  rows={3}
                  placeholder="Catatan kedatangan siswa, koordinasi sound system, atau alternatif jika cuaca hujan..."
                  value={formData.catatanSOP}
                  onChange={(e) => setFormData({ ...formData, catatanSOP: e.target.value })}
                  className="w-full p-2 bg-white border border-amber-900/20 rounded-xl focus:border-amber-600 focus:ring-1 focus:ring-amber-500/30 font-medium"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-700 font-display font-bold mb-1">Status Pelaksanaan</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as KegiatanPagi['status'] })}
                  className="w-full p-2 bg-white border border-amber-900/20 rounded-xl focus:border-amber-600 focus:ring-1 focus:ring-amber-500/30 font-medium"
                >
                  <option value="Aktif">Aktif (Berjalan Normal)</option>
                  <option value="Penyesuaian Cuaca">Penyesuaian Cuaca (Ruang Tertutup jika Hujan)</option>
                  <option value="Ditiadakan">Ditiadakan Sementara</option>
                </select>
              </div>

              <div className="p-4 bg-amber-50/50 border-t border-amber-900/10 flex items-center justify-end gap-2 -mx-5 -mb-5 mt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-200/80 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-xl text-xs font-display font-bold transition-all shadow-xs border border-amber-400/50 cursor-pointer"
                >
                  {editingItem ? 'Simpan Perubahan' : 'Simpan Jadwal Kegiatan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="relative bg-[#fdfcf9] rounded-2xl shadow-xl border border-rose-900/20 max-w-sm w-full p-6 text-center overflow-hidden">
            <BatikParangRibbon height={4} />

            <div className="w-12 h-12 bg-rose-100/80 border border-rose-200 rounded-2xl flex items-center justify-center mx-auto mb-3 mt-1 shadow-2xs">
              <AlertTriangle className="w-6 h-6 text-rose-600" />
            </div>
            <h4 className="text-base font-display font-bold text-slate-900">Konfirmasi Hapus Jadwal</h4>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Apakah Anda yakin ingin menghapus jadwal kegiatan pagi ini? Data yang terhapus tidak dapat dikembalikan.
            </p>

            <div className="flex items-center justify-center gap-2 mt-5">
              <button
                onClick={() => setDeletingId(null)}
                className="px-4 py-2 text-xs text-slate-600 hover:bg-slate-100 rounded-xl font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-xs text-white bg-rose-600 hover:bg-rose-700 rounded-xl font-display font-bold transition-colors shadow-xs cursor-pointer"
              >
                Ya, Hapus Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
