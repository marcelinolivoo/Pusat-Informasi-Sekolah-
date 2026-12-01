import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  BookOpen,
  Building2,
  Calendar,
  Clock,
  Tv,
  FileSpreadsheet,
  Lock,
  ArrowRight,
  Command,
  X,
  GraduationCap,
  MapPin,
  User,
} from 'lucide-react';
import { KegiatanPagi, PembagianKelas, EventSekolah } from '../types';
import { ActiveTab } from './Navbar';
import { DATA_RUANGAN_SMKN46, RuanganSekolahInfo } from '../data/initialData';

interface QuickCommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  kegiatan: KegiatanPagi[];
  kelas: PembagianKelas[];
  events: EventSekolah[];
  onNavigateTab: (tab: ActiveTab) => void;
  onOpenKiosk: () => void;
  onExportMasterExcel: () => void;
  onLockPortal?: () => void;
  onSelectRoomDetail?: (ruang: RuanganSekolahInfo) => void;
}

interface CommandItem {
  id: string;
  category: 'Aksi Cepat' | 'Rombongan Kelas' | 'Direktori Ruang' | 'Agenda KBM' | 'Kalender Event';
  title: string;
  subtitle: string;
  badge?: string;
  icon: React.ReactNode;
  action: () => void;
}

export const QuickCommandPalette: React.FC<QuickCommandPaletteProps> = ({
  isOpen,
  onClose,
  kegiatan,
  kelas,
  events,
  onNavigateTab,
  onOpenKiosk,
  onExportMasterExcel,
  onLockPortal,
  onSelectRoomDetail,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  // Global shortcut Ctrl+K / Cmd+K listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) {
          onClose();
        } else {
          // Trigger open via parent
          const event = new CustomEvent('open-quick-command');
          window.dispatchEvent(event);
        }
      }
      if (isOpen && e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Construct command list
  const allCommands = useMemo<CommandItem[]>(() => {
    const items: CommandItem[] = [];

    // Quick Actions
    items.push({
      id: 'act-kiosk',
      category: 'Aksi Cepat',
      title: 'Buka Layar Smart TV Lobi Sekolah',
      subtitle: 'Mode Kiosk tampilan signage digital lobi sekolah',
      badge: 'Mode TV',
      icon: <Tv className="w-4 h-4 text-emerald-600" />,
      action: () => {
        onClose();
        onOpenKiosk();
      },
    });

    items.push({
      id: 'act-excel',
      category: 'Aksi Cepat',
      title: 'Export Master Workbook Excel (.xlsx)',
      subtitle: 'Unduh seluruh database KBM, rombel, dan event dalam satu berkas',
      badge: 'Download',
      icon: <FileSpreadsheet className="w-4 h-4 text-emerald-600" />,
      action: () => {
        onClose();
        onExportMasterExcel();
      },
    });

    if (onLockPortal) {
      items.push({
        id: 'act-lock',
        category: 'Aksi Cepat',
        title: 'Kunci Portal Administrasi Tata Usaha',
        subtitle: 'Amankan sesi kerja staf TU',
        badge: 'Keamanan',
        icon: <Lock className="w-4 h-4 text-slate-500" />,
        action: () => {
          onClose();
          onLockPortal();
        },
      });
    }

    // 25 Rombongan Kelas
    kelas.forEach((k) => {
      items.push({
        id: `kelas-${k.id}`,
        category: 'Rombongan Kelas',
        title: `${k.namaKelas} (${k.peminatan})`,
        subtitle: `Wali: ${k.waliKelas} · Ruang: ${k.ruang} · ${k.totalSiswa} Siswa`,
        badge: `Tk. ${k.tingkat}`,
        icon: <GraduationCap className="w-4 h-4 text-slate-700" />,
        action: () => {
          onClose();
          onNavigateTab('pembagian-kelas');
        },
      });
    });

    // 22 Ruang Gedung + 3 Fasilitas Khusus
    DATA_RUANGAN_SMKN46.forEach((r) => {
      const occupant = kelas.find((k) => k.ruang.includes(r.kode) || (r.kode === 'MASJID' && k.ruang.toLowerCase().includes('masjid')) || (r.kode === 'PANGGUNG' && k.ruang.toLowerCase().includes('panggung')) || (r.kode === 'PERPUS' && k.ruang.toLowerCase().includes('perpustakaan')));
      items.push({
        id: `ruang-${r.kode}`,
        category: 'Direktori Ruang',
        title: `Ruang ${r.kode}: ${r.nama}`,
        subtitle: occupant ? `Ditempati: ${occupant.namaKelas} (Wali: ${occupant.waliKelas})` : `Lantai ${r.lantai} · ${r.tipe}`,
        badge: r.kode === 'MASJID' || r.kode === 'PANGGUNG' || r.kode === 'PERPUS' ? 'Fasilitas' : `Lt. ${r.lantai}`,
        icon: <Building2 className="w-4 h-4 text-slate-700" />,
        action: () => {
          onClose();
          onNavigateTab('pembagian-kelas');
          if (onSelectRoomDetail) {
            onSelectRoomDetail(r);
          }
        },
      });
    });

    // Kegiatan Pagi
    kegiatan.forEach((kg) => {
      items.push({
        id: `keg-${kg.id}`,
        category: 'Agenda KBM',
        title: `${kg.hari}: ${kg.namaKegiatan}`,
        subtitle: `${kg.waktuMulai} - ${kg.waktuSelesai} WIB · Pembina: ${kg.pembina} · Lokasi: ${kg.lokasi}`,
        badge: kg.jenis,
        icon: <Clock className="w-4 h-4 text-slate-700" />,
        action: () => {
          onClose();
          onNavigateTab('kegiatan-pagi');
        },
      });
    });

    // Event Sekolah
    events.forEach((ev) => {
      items.push({
        id: `ev-${ev.id}`,
        category: 'Kalender Event',
        title: `${ev.namaEvent}`,
        subtitle: `Pekan ${ev.mingguKe} (${ev.tanggalMulai}) · PIC: ${ev.penanggungJawab} · ${ev.lokasi}`,
        badge: ev.kategori,
        icon: <Calendar className="w-4 h-4 text-slate-700" />,
        action: () => {
          onClose();
          onNavigateTab('kalender-event');
        },
      });
    });

    return items;
  }, [kelas, kegiatan, events, onClose, onNavigateTab, onOpenKiosk, onExportMasterExcel, onLockPortal, onSelectRoomDetail]);

  // Filtered items based on search query
  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allCommands.slice(0, 10);

    return allCommands
      .filter((item) => {
        return (
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          (item.badge && item.badge.toLowerCase().includes(q))
        );
      })
      .slice(0, 18);
  }, [allCommands, query]);

  // Keyboard navigation inside list
  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < filteredItems.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : filteredItems.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredItems[selectedIndex]) {
        filteredItems[selectedIndex].action();
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-950/50 backdrop-blur-xs animate-in fade-in">
      <div
        className="bg-white rounded-2xl shadow-2xl border border-slate-200/90 max-w-2xl w-full overflow-hidden flex flex-col max-h-[80vh] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="p-4 border-b border-slate-100 flex items-center gap-3 bg-white">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Cari kelas (XII-PPLG), ruangan (308), guru, atau agenda KBM..."
            className="w-full text-sm text-slate-900 placeholder:text-slate-400 bg-transparent focus:outline-hidden"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 text-[10px] font-mono text-slate-400 bg-slate-100 rounded border border-slate-200">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div ref={listRef} className="overflow-y-auto p-2 space-y-1 divide-y divide-slate-50 flex-1">
          {filteredItems.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500">
              <Search className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <div className="font-semibold text-slate-700">Tidak ada data ditemukan</div>
              <p className="mt-1 text-slate-400">
                Coba gunakan kata kunci lain seperti nama jurusan, nomor lantai, atau nama wali kelas.
              </p>
            </div>
          ) : (
            filteredItems.map((item, index) => {
              const isSelected = index === selectedIndex;
              return (
                <div
                  key={item.id}
                  onClick={() => item.action()}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all ${
                    isSelected ? 'bg-slate-100 text-slate-900 shadow-2xs' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 pr-3">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border transition-colors ${
                        isSelected ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-100 border-slate-200 text-slate-600'
                      }`}
                    >
                      {item.icon}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-xs text-slate-900 truncate">
                          {item.title}
                        </span>
                        {item.badge && (
                          <span className="text-[10px] px-1.5 py-0.2 rounded font-medium bg-slate-200/80 text-slate-700 shrink-0 font-mono">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider hidden sm:inline">
                      {item.category}
                    </span>
                    <ArrowRight className={`w-3.5 h-3.5 transition-transform ${isSelected ? 'text-slate-900 translate-x-0.5' : 'text-slate-300'}`} />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer shortcuts helper */}
        <div className="p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-white border border-slate-200 rounded text-slate-600">↑</kbd>
              <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-white border border-slate-200 rounded text-slate-600">↓</kbd>
              <span>Navigasi</span>
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-white border border-slate-200 rounded text-slate-600">↵</kbd>
              <span>Pilih</span>
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-white border border-slate-200 rounded text-slate-600">Esc</kbd>
              <span>Tutup</span>
            </span>
          </div>

          <div className="text-slate-400 font-medium hidden sm:block">
            Quick Command · SMKN 46 Jakarta
          </div>
        </div>
      </div>
    </div>
  );
};
