import React, { useState, useMemo } from 'react';
import { EventSekolah, EventKategori, EventStatus, UserSession } from '../types';
import { exportEventSekolahExcel } from '../utils/excelExport';
import { canUser } from '../utils/jwt';
import { BatikParangRibbon, BatikKawungPattern } from './BatikMotifs';
import {
  Plus,
  FileSpreadsheet,
  Search,
  Calendar,
  Clock,
  MapPin,
  User,
  Tag,
  AlertTriangle,
  X,
  Edit2,
  Trash2,
  Sparkles,
  Award,
  Layers,
  CheckCircle2,
  Save,
} from 'lucide-react';

interface KalenderEventModuleProps {
  data: EventSekolah[];
  currentUser: UserSession;
  onAddEvent: (item: Omit<EventSekolah, 'id'>) => void;
  onUpdateEvent: (item: EventSekolah) => void;
  onDeleteEvent: (id: string) => void;
  onShowToast: (type: 'success' | 'error' | 'info', title: string, message: string) => void;
}

export const KalenderEventModule: React.FC<KalenderEventModuleProps> = ({
  data,
  currentUser,
  onAddEvent,
  onUpdateEvent,
  onDeleteEvent,
  onShowToast,
}) => {
  const [selectedKategori, setSelectedKategori] = useState<string>('Semua');
  const [selectedStatus, setSelectedStatus] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'calendar-grid' | 'list'>('calendar-grid');

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventSekolah | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState<{
    namaEvent: string;
    kategori: EventKategori;
    tanggalMulai: string;
    tanggalSelesai: string;
    waktu: string;
    lokasi: string;
    sasaranPeserta: string;
    penanggungJawab: string;
    anggaran: number;
    status: EventStatus;
    deskripsi: string;
    mingguKe: number;
  }>({
    namaEvent: '',
    kategori: 'Akademik',
    tanggalMulai: '2026-10-10',
    tanggalSelesai: '2026-10-10',
    waktu: '08:00 - 12:00 WIB',
    lokasi: 'Aula Pertemuan Lantai 3',
    sasaranPeserta: 'Seluruh Siswa',
    penanggungJawab: '',
    anggaran: 5000000,
    status: 'Direncanakan',
    deskripsi: '',
    mingguKe: 41,
  });

  const canEdit = canUser(currentUser.role, 'event_sekolah:update');
  const canCreate = canUser(currentUser.role, 'event_sekolah:create');
  const canDelete = canUser(currentUser.role, 'event_sekolah:delete');

  const filteredEvents = useMemo(() => {
    return data.filter((item) => {
      const matchKategori = selectedKategori === 'Semua' || item.kategori === selectedKategori;
      const matchStatus = selectedStatus === 'Semua' || item.status === selectedStatus;
      const q = searchQuery.toLowerCase();
      const matchSearch =
        !q ||
        item.namaEvent.toLowerCase().includes(q) ||
        item.lokasi.toLowerCase().includes(q) ||
        item.penanggungJawab.toLowerCase().includes(q) ||
        item.sasaranPeserta.toLowerCase().includes(q);
      return matchKategori && matchStatus && matchSearch;
    });
  }, [data, selectedKategori, selectedStatus, searchQuery]);

  // Group events by Minggu Ke for calendar view
  const eventsByWeek = useMemo(() => {
    const map = new Map<number, EventSekolah[]>();
    filteredEvents.forEach((evt) => {
      const week = evt.mingguKe || 40;
      if (!map.has(week)) map.set(week, []);
      map.get(week)!.push(evt);
    });
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [filteredEvents]);

  // Aggregate stats
  const totalAnggaran = useMemo(
    () => filteredEvents.reduce((acc, curr) => acc + curr.anggaran, 0),
    [filteredEvents]
  );

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const handleOpenAddModal = () => {
    if (!canCreate) {
      onShowToast(
        'info',
        'Akses Dibatasi',
        'Hanya Staf Tata Usaha dan Kurikulum yang dapat menambahkan event sekolah.'
      );
      return;
    }
    setEditingEvent(null);
    setFormData({
      namaEvent: '',
      kategori: 'Akademik',
      tanggalMulai: new Date().toISOString().slice(0, 10),
      tanggalSelesai: new Date().toISOString().slice(0, 10),
      waktu: '08:00 - 13:00 WIB',
      lokasi: 'Aula Utama Sekolah',
      sasaranPeserta: 'Seluruh Siswa',
      penanggungJawab: '',
      anggaran: 5000000,
      status: 'Direncanakan',
      deskripsi: '',
      mingguKe: 42,
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item: EventSekolah) => {
    if (!canEdit) {
      onShowToast('info', 'Akses Dibatasi', 'Anda hanya memiliki izin membaca event sekolah.');
      return;
    }
    setEditingEvent(item);
    setFormData({
      namaEvent: item.namaEvent,
      kategori: item.kategori,
      tanggalMulai: item.tanggalMulai,
      tanggalSelesai: item.tanggalSelesai,
      waktu: item.waktu,
      lokasi: item.lokasi,
      sasaranPeserta: item.sasaranPeserta,
      penanggungJawab: item.penanggungJawab,
      anggaran: item.anggaran,
      status: item.status,
      deskripsi: item.deskripsi,
      mingguKe: item.mingguKe,
    });
    setIsModalOpen(true);
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.namaEvent.trim() || !formData.penanggungJawab.trim()) {
      onShowToast('error', 'Form Belum Lengkap', 'Nama agenda dan penanggung jawab wajib diisi.');
      return;
    }

    if (editingEvent) {
      onUpdateEvent({
        ...editingEvent,
        ...formData,
        anggaran: Number(formData.anggaran),
        mingguKe: Number(formData.mingguKe),
      });
      onShowToast('success', 'Event Diperbarui', `Agenda "${formData.namaEvent}" berhasil diperbarui.`);
    } else {
      onAddEvent({
        ...formData,
        anggaran: Number(formData.anggaran),
        mingguKe: Number(formData.mingguKe),
      });
      onShowToast('success', 'Event Dijadwalkan', `Agenda "${formData.namaEvent}" berhasil dicatat.`);
    }
    setIsModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!deletingId) return;
    if (!canDelete) {
      onShowToast('info', 'Akses Ditolak', 'Hanya Admin TU yang berhak menghapus agenda sekolah.');
      setDeletingId(null);
      return;
    }
    onDeleteEvent(deletingId);
    setDeletingId(null);
    onShowToast('success', 'Event Dihapus', 'Agenda kegiatan sekolah berhasil dihapus.');
  };

  const handleExportExcel = () => {
    exportEventSekolahExcel(filteredEvents);
    onShowToast(
      'success',
      'Excel Berhasil Diunduh',
      `Kalender ${filteredEvents.length} event sekolah mingguan berhasil diekspor.`
    );
  };

  return (
    <div className="space-y-5">
      {/* Cultural Executive Summary Strip with Batik Watermark */}
      <div className="relative overflow-hidden flex flex-wrap items-center justify-between gap-3 p-3.5 bg-[#fdfcf9] border border-amber-900/15 rounded-2xl text-xs shadow-xs">
        <BatikKawungPattern opacity={0.02} className="text-amber-900" />

        <div className="relative z-10 flex flex-wrap items-center gap-4 text-slate-700">
          <div>
            <span className="text-slate-500 font-display">Total Agenda:</span>{' '}
            <strong className="text-slate-900 font-mono font-bold">{data.length} Kegiatan</strong>
          </div>
          <span aria-hidden="true" className="text-amber-300">·</span>
          <div>
            <span className="text-slate-500 font-display">Periode:</span>{' '}
            <strong className="text-slate-900 font-display font-bold">Semester Ganjil 2026/2027</strong>
          </div>
          <span aria-hidden="true" className="text-amber-300">·</span>
          <div>
            <span className="text-slate-500 font-display">Anggaran Terencana:</span>{' '}
            <strong className="text-amber-900 font-mono font-bold">{formatRupiah(totalAnggaran)}</strong>
          </div>
          <span aria-hidden="true" className="text-amber-300">·</span>
          <div>
            <span className="text-slate-500 font-display">Status Dikonfirmasi:</span>{' '}
            <strong className="text-emerald-800 font-mono font-bold">{data.filter((e) => e.status === 'Dikonfirmasi').length} Event</strong>
          </div>
        </div>
        <div className="relative z-10 text-[11px] text-amber-800 font-display font-bold flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-amber-600" />
          <span>Sinkronisasi Kalender Pendidikan Disdik DKI Jakarta</span>
        </div>
      </div>

      {/* Filters, Actions and Search Bar with Batik Theme */}
      <div className="relative overflow-hidden p-3 bg-[#fdfcf9] border border-amber-900/15 rounded-2xl shadow-xs space-y-3">
        <BatikKawungPattern opacity={0.02} className="text-amber-900" />

        <div className="relative z-10 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          {/* Category Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {['Semua', 'Akademik', 'Kesiswaan', 'Keagamaan', 'Seni & Olahraga', 'Kedinasan & Rapat'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedKategori(cat)}
                className={`px-3 py-1.5 text-xs font-display rounded-xl transition-all whitespace-nowrap cursor-pointer ${
                  selectedKategori === cat
                    ? 'bg-gradient-to-r from-[#09152e] to-[#0d2146] text-amber-300 border border-amber-500/30 font-bold shadow-2xs'
                    : 'text-slate-700 hover:text-amber-900 hover:bg-amber-50/70 border border-transparent font-semibold'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* View switcher & Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="flex items-center bg-amber-100/60 p-0.5 rounded-xl shrink-0 border border-amber-300/50">
              <button
                onClick={() => setViewMode('calendar-grid')}
                className={`px-3 py-1 text-xs rounded-lg transition-all font-display cursor-pointer ${
                  viewMode === 'calendar-grid'
                    ? 'bg-gradient-to-r from-[#09152e] to-[#0d2146] text-amber-300 font-bold shadow-2xs border border-amber-500/30'
                    : 'text-slate-700 hover:text-amber-900 font-semibold'
                }`}
              >
                Matriks Pekanan
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-1 text-xs rounded-lg transition-all font-display cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-gradient-to-r from-[#09152e] to-[#0d2146] text-amber-300 font-bold shadow-2xs border border-amber-500/30'
                    : 'text-slate-700 hover:text-amber-900 font-semibold'
                }`}
              >
                Daftar Rinci
              </button>
            </div>

            <div className="h-4 w-px bg-amber-200 hidden sm:block"></div>

            <button
              onClick={handleExportExcel}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-display font-bold text-slate-800 bg-white hover:bg-amber-50 border border-amber-900/20 rounded-xl transition-all shadow-2xs whitespace-nowrap cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              <span className="hidden sm:inline">Export Excel</span>
            </button>

            <button
              onClick={handleOpenAddModal}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-display font-bold text-white bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 rounded-xl transition-all shadow-xs border border-amber-400/50 whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Event</span>
            </button>
          </div>
        </div>

        <div className="relative z-10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2.5 border-t border-amber-900/10">
          <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
            <span className="text-slate-500 font-display font-bold shrink-0 mr-1">Status:</span>
            {['Semua', 'Direncanakan', 'Dikonfirmasi', 'Berlangsung', 'Selesai'].map((status) => (
              <button
                key={status}
                onClick={() => setSelectedStatus(status)}
                className={`px-2.5 py-0.5 text-xs rounded-full transition-all whitespace-nowrap font-display font-bold border cursor-pointer ${
                  selectedStatus === status
                    ? 'bg-gradient-to-r from-[#09152e] to-[#0d2146] text-amber-300 border-amber-500/40 shadow-2xs'
                    : 'text-slate-700 hover:text-amber-900 hover:bg-amber-50/70 border-amber-900/15'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="relative sm:w-64">
            <Search className="w-3.5 h-3.5 text-amber-600/70 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari event, PIC, lokasi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-amber-900/20 rounded-xl focus:outline-hidden focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-500/30 transition-all font-sans"
            />
          </div>
        </div>
      </div>

      {/* Main Content: Weekly Calendar View or List View */}
      {filteredEvents.length === 0 ? (
        <div className="p-12 text-center bg-[#fdfcf9] border border-amber-900/15 rounded-2xl shadow-xs">
          <Calendar className="w-8 h-8 text-amber-600/60 mx-auto mb-2" />
          <h3 className="text-sm font-display font-bold text-slate-900">Tidak ada event sekolah ditemukan</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto font-sans">
            Tidak ada agenda yang cocok dengan filter atau kata kunci saat ini.
          </p>
          <button
            onClick={() => {
              setSelectedKategori('Semua');
              setSelectedStatus('Semua');
              setSearchQuery('');
            }}
            className="mt-3 text-xs font-display font-bold text-amber-800 hover:text-amber-950 underline cursor-pointer"
          >
            Reset filter
          </button>
        </div>
      ) : viewMode === 'calendar-grid' ? (
        <div className="space-y-5">
          {eventsByWeek.map(([weekNum, eventsInWeek]) => (
            <div key={weekNum} className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-display font-black text-amber-300 bg-gradient-to-r from-[#09152e] to-[#0d2146] px-3 py-1 rounded-lg font-mono shadow-2xs border border-amber-500/30">
                  Pekan Ke-{weekNum}
                </span>
                <span className="text-xs font-display font-bold text-slate-700">
                  {eventsInWeek.length} Agenda Terjadwal
                </span>
                <div className="h-px bg-amber-900/10 flex-1 ml-2"></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {eventsInWeek.map((evt) => (
                  <div
                    key={evt.id}
                    className="relative rounded-2xl bg-[#fdfcf9] border border-amber-900/15 p-4 sm:p-5 flex flex-col justify-between hover:border-amber-500/40 hover:shadow-md transition-all group overflow-hidden"
                  >
                    <BatikParangRibbon height={3} />
                    <BatikKawungPattern opacity={0.025} className="text-amber-900" />

                    <div className="relative z-10">
                      {/* Meta header */}
                      <div className="flex items-center justify-between text-xs mb-2.5">
                        <div className="flex items-center gap-1.5 font-display font-bold text-amber-900">
                          <Tag className="w-3.5 h-3.5 text-amber-600" />
                          <span className="px-2 py-0.5 rounded-md bg-amber-100/70 border border-amber-300/60 text-[10px]">
                            {evt.kategori}
                          </span>
                          <span aria-hidden="true" className="text-amber-300">·</span>
                          <span className="font-mono tabular-nums text-slate-800 font-bold text-[11px]">
                            {evt.tanggalMulai} {evt.tanggalSelesai !== evt.tanggalMulai && `s/d ${evt.tanggalSelesai}`}
                          </span>
                        </div>

                        <span
                          className={`text-[10px] font-display font-bold px-2 py-0.5 rounded-full border shadow-2xs ${
                            evt.status === 'Dikonfirmasi'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300/80'
                              : evt.status === 'Berlangsung'
                              ? 'bg-sky-50 text-sky-800 border-sky-300/80'
                              : evt.status === 'Selesai'
                              ? 'bg-slate-100 text-slate-700 border-slate-200'
                              : 'bg-amber-50 text-amber-800 border-amber-300/80'
                          }`}
                        >
                          {evt.status}
                        </span>
                      </div>

                      <h3 className="font-display font-bold text-slate-900 text-sm sm:text-base leading-snug">
                        {evt.namaEvent}
                      </h3>

                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed line-clamp-2 font-sans">
                        {evt.deskripsi}
                      </p>

                      <div className="mt-3.5 space-y-1.5 text-xs border-t border-amber-900/10 pt-2.5">
                        <div className="flex items-center gap-2 text-slate-700">
                          <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span className="font-mono tabular-nums font-bold">{evt.waktu}</span>
                        </div>

                        <div className="flex items-center gap-2 text-slate-700">
                          <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span className="font-display">{evt.lokasi}</span>
                        </div>

                        <div className="flex items-center gap-2 text-slate-700">
                          <User className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span className="font-display">
                            PIC: <strong className="text-slate-900">{evt.penanggungJawab}</strong>
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-xs pt-2 border-t border-amber-900/10">
                          <span className="text-slate-500 font-display text-[11px]">Sasaran: {evt.sasaranPeserta}</span>
                          <span className="font-display font-bold text-amber-950 font-mono tabular-nums text-xs px-2 py-0.5 rounded-md bg-amber-100/70 border border-amber-300/60 shadow-2xs">
                            {formatRupiah(evt.anggaran)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="relative z-10 mt-3.5 pt-2.5 border-t border-amber-900/10 flex items-center justify-end gap-1">
                      <button
                        onClick={() => handleOpenEditModal(evt)}
                        className="p-1.5 text-slate-500 hover:text-amber-800 hover:bg-amber-100/60 rounded-lg transition-colors cursor-pointer"
                        title="Edit Event"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeletingId(evt.id)}
                        className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        title="Hapus Event"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* List / Tabular View: Authentic Indonesian Batik Table */
        <div className="relative rounded-2xl bg-[#fdfcf9] border border-amber-900/15 overflow-hidden shadow-sm">
          <BatikParangRibbon height={5} />
          <BatikKawungPattern opacity={0.02} className="text-amber-900" />

          <div className="overflow-x-auto relative z-10">
            <table className="w-full text-left text-xs">
              <thead className="bg-gradient-to-r from-[#09152e] via-[#0d2146] to-[#071328] text-white border-b-2 border-amber-500/30 text-[11px] font-display font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4 text-amber-300">Minggu &amp; Periode</th>
                  <th className="py-3.5 px-4 text-white">Nama Agenda</th>
                  <th className="py-3.5 px-4 text-white">Kategori</th>
                  <th className="py-3.5 px-4 text-white">Lokasi &amp; Jam</th>
                  <th className="py-3.5 px-4 text-white">PIC / Sasaran</th>
                  <th className="py-3.5 px-4 text-white">Anggaran</th>
                  <th className="py-3.5 px-4 text-white">Status</th>
                  <th className="py-3.5 px-4 text-right text-amber-300">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-amber-900/10">
                {filteredEvents.map((evt) => (
                  <tr key={evt.id} className="hover:bg-amber-50/60 transition-colors bg-white/60">
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="font-display font-bold text-amber-900 bg-amber-100/70 px-2 py-0.5 rounded-md border border-amber-300/60 font-mono text-xs">
                        Minggu {evt.mingguKe}
                      </span>
                      <div className="text-[11px] text-slate-500 font-mono tabular-nums mt-1">
                        {evt.tanggalMulai}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-display font-bold text-slate-900 min-w-[200px]">
                      <div className="text-sm">{evt.namaEvent}</div>
                      <div className="text-[11px] text-slate-500 font-normal line-clamp-1 font-sans">{evt.deskripsi}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                      <span className="font-display font-bold text-[10px] px-2 py-0.5 rounded-md bg-amber-50 text-amber-900 border border-amber-200">
                        {evt.kategori}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 min-w-[150px]">
                      <div className="font-display font-semibold text-slate-900">{evt.lokasi}</div>
                      <div className="text-[11px] text-slate-500 font-mono font-bold">{evt.waktu}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 min-w-[150px]">
                      <div className="font-display font-bold text-slate-900">{evt.penanggungJawab}</div>
                      <div className="text-[11px] text-slate-500 font-sans">{evt.sasaranPeserta}</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-amber-900 whitespace-nowrap tabular-nums">
                      {formatRupiah(evt.anggaran)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`font-display font-bold text-[10px] px-2.5 py-0.5 rounded-full border shadow-2xs ${
                          evt.status === 'Dikonfirmasi'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300/80'
                            : evt.status === 'Berlangsung'
                            ? 'bg-sky-50 text-sky-800 border-sky-300/80'
                            : evt.status === 'Selesai'
                            ? 'bg-slate-100 text-slate-700 border-slate-200'
                            : 'bg-amber-50 text-amber-800 border-amber-300/80'
                        }`}
                      >
                        {evt.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleOpenEditModal(evt)}
                          className="p-1.5 text-slate-500 hover:text-amber-800 hover:bg-amber-100/60 rounded-lg transition-colors cursor-pointer"
                          title="Edit Event"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeletingId(evt.id)}
                          className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Hapus Event"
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
      )}

      {/* Modal Input / Edit Event Sekolah - Authentic Batik Prestige */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="relative bg-[#fdfcf9] rounded-2xl shadow-2xl border border-amber-900/20 max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <BatikParangRibbon className="w-full h-2.5 opacity-90 shrink-0" />
            <div className="p-5 border-b border-amber-900/10 flex items-center justify-between bg-gradient-to-r from-amber-900/5 via-amber-500/5 to-transparent relative">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-600 to-amber-800 text-white flex items-center justify-center font-bold shadow-xs">
                  <Calendar className="w-4 h-4 text-amber-100" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-slate-900 font-display tracking-tight">
                    {editingEvent ? 'Edit Agenda Event Sekolah' : 'Jadwalkan Event Sekolah Baru'}
                  </h3>
                  <p className="text-xs text-amber-900/70 mt-0.5">
                    Tentukan tanggal pelaksanaan, lokasi, penanggung jawab, dan rincian kegiatan SMKN 46.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-amber-900/50 hover:text-amber-900 p-1.5 rounded-lg hover:bg-amber-100/60 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="p-5 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-slate-700 font-semibold mb-1">Nama Agenda / Event</label>
                  <input
                    type="text"
                    placeholder="Contoh: Peringatan Bulan Bahasa & Lomba Sastra"
                    value={formData.namaEvent}
                    onChange={(e) => setFormData({ ...formData, namaEvent: e.target.value })}
                    className="w-full p-2.5 bg-white border border-amber-900/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 font-bold text-slate-900"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Pekan Ke-</label>
                  <input
                    type="number"
                    min="1"
                    max="53"
                    value={formData.mingguKe}
                    onChange={(e) => setFormData({ ...formData, mingguKe: Number(e.target.value) })}
                    className="w-full p-2.5 bg-white border border-amber-900/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 font-mono font-bold text-slate-900"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Kategori Event</label>
                  <select
                    value={formData.kategori}
                    onChange={(e) =>
                      setFormData({ ...formData, kategori: e.target.value as EventKategori })
                    }
                    className="w-full p-2.5 bg-white border border-amber-900/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 text-slate-800 font-medium"
                  >
                    <option value="Akademik">Akademik</option>
                    <option value="Kesiswaan">Kesiswaan</option>
                    <option value="Keagamaan">Keagamaan</option>
                    <option value="Seni & Olahraga">Seni & Olahraga</option>
                    <option value="Kedinasan & Rapat">Kedinasan & Rapat</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Status Persiapan</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as EventStatus })}
                    className="w-full p-2.5 bg-white border border-amber-900/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 text-slate-800 font-medium"
                  >
                    <option value="Direncanakan">Direncanakan</option>
                    <option value="Dikonfirmasi">Dikonfirmasi</option>
                    <option value="Berlangsung">Berlangsung</option>
                    <option value="Selesai">Selesai</option>
                    <option value="Dibatalkan">Dibatalkan</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Tanggal Mulai</label>
                  <input
                    type="date"
                    value={formData.tanggalMulai}
                    onChange={(e) => setFormData({ ...formData, tanggalMulai: e.target.value })}
                    className="w-full p-2.5 bg-white border border-amber-900/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 text-slate-800"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Tanggal Selesai</label>
                  <input
                    type="date"
                    value={formData.tanggalSelesai}
                    onChange={(e) => setFormData({ ...formData, tanggalSelesai: e.target.value })}
                    className="w-full p-2.5 bg-white border border-amber-900/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 text-slate-800"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Waktu Pelaksanaan</label>
                  <input
                    type="text"
                    placeholder="Contoh: 08:00 - 14:00 WIB"
                    value={formData.waktu}
                    onChange={(e) => setFormData({ ...formData, waktu: e.target.value })}
                    className="w-full p-2.5 bg-white border border-amber-900/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 font-mono text-slate-800"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Lokasi Kegiatan</label>
                  <input
                    type="text"
                    placeholder="Contoh: Aula Pertemuan Lt. 3 / Lapangan Terpadu"
                    value={formData.lokasi}
                    onChange={(e) => setFormData({ ...formData, lokasi: e.target.value })}
                    className="w-full p-2.5 bg-white border border-amber-900/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 text-slate-800"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Sasaran Peserta</label>
                  <input
                    type="text"
                    placeholder="Contoh: Seluruh Siswa Kelas X & XI"
                    value={formData.sasaranPeserta}
                    onChange={(e) => setFormData({ ...formData, sasaranPeserta: e.target.value })}
                    className="w-full p-2.5 bg-white border border-amber-900/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 text-slate-800"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    Penanggung Jawab (PIC / Pembina)
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: H. Rahmat Effendi, M.Pd (Kesiswaan)"
                    value={formData.penanggungJawab}
                    onChange={(e) => setFormData({ ...formData, penanggungJawab: e.target.value })}
                    className="w-full p-2.5 bg-white border border-amber-900/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 text-slate-800"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Estimasi Anggaran (Rp)</label>
                  <input
                    type="number"
                    min="0"
                    step="500000"
                    value={formData.anggaran}
                    onChange={(e) => setFormData({ ...formData, anggaran: Number(e.target.value) })}
                    className="w-full p-2.5 bg-white border border-amber-900/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 font-mono font-bold text-slate-900"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Rincian & Deskripsi Kegiatan</label>
                <textarea
                  rows={3}
                  placeholder="Tuliskan tujuan, agenda detail, serta koordinasi teknis..."
                  value={formData.deskripsi}
                  onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
                  className="w-full p-2.5 bg-white border border-amber-900/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 text-slate-800"
                  required
                />
              </div>

              <div className="p-4 bg-gradient-to-r from-amber-900/5 to-transparent border-t border-amber-900/10 flex items-center justify-end gap-2 -mx-5 -mb-5 mt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-amber-100/60 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-gradient-to-r from-amber-600 to-amber-700 text-white rounded-xl text-xs font-bold hover:from-amber-700 hover:to-amber-800 transition-all shadow-md shadow-amber-900/20 cursor-pointer flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  {editingEvent ? 'Simpan Perubahan' : 'Jadwalkan Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal - Batik Style */}
      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="relative bg-[#fdfcf9] rounded-2xl shadow-2xl border border-rose-900/20 max-w-sm w-full p-6 text-center overflow-hidden">
            <BatikParangRibbon className="w-full h-2 absolute top-0 left-0 opacity-80" />
            <div className="w-12 h-12 bg-rose-100 border border-rose-200 rounded-2xl flex items-center justify-center mx-auto mb-3 mt-1">
              <AlertTriangle className="w-6 h-6 text-rose-600" />
            </div>
            <h4 className="text-base font-bold text-slate-900 font-display">Hapus Agenda Kegiatan</h4>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Apakah Anda yakin ingin membatalkan dan menghapus event ini dari kalender sekolah?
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
                className="px-4 py-2 text-xs text-white bg-rose-600 hover:bg-rose-700 rounded-xl font-bold transition-colors shadow-xs cursor-pointer"
              >
                Ya, Hapus Event
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
