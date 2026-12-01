import React, { useState, useEffect, useMemo } from 'react';
import { KegiatanPagi, PembagianKelas, EventSekolah, GarisWaktuSekolahItem } from '../types';
import { INITIAL_GARIS_WAKTU_SEKOLAH } from '../data/initialData';
import { IMAGES } from '../assets/images';
import {
  Clock,
  Calendar,
  MapPin,
  User,
  Shield,
  X,
  Sparkles,
  Coffee,
  Sun,
  BookOpen,
  Home,
  Flag,
  Shirt,
  Maximize2,
  Minimize2,
  Layers,
  ChevronRight,
  GraduationCap,
  Users,
  Building,
  CheckCircle2,
  Filter,
  Search,
  Play,
  Pause,
} from 'lucide-react';

interface KioskDisplayModalProps {
  kegiatan: KegiatanPagi[];
  kelas: PembagianKelas[];
  events?: EventSekolah[];
  timelineSekolah?: GarisWaktuSekolahItem[];
  onClose: () => void;
}

export const KioskDisplayModal: React.FC<KioskDisplayModalProps> = ({
  kegiatan,
  kelas,
  timelineSekolah = INITIAL_GARIS_WAKTU_SEKOLAH,
  onClose,
}) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedDayName, setSelectedDayName] = useState<string>('');
  const [activeView, setActiveView] = useState<'jadwal' | 'rombel'>('jadwal');
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Live Clock
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Screen WakeLock to prevent TV display from going to sleep
  useEffect(() => {
    let wakeLock: any = null;
    const requestWakeLock = async () => {
      try {
        if ('wakeLock' in navigator) {
          wakeLock = await (navigator as any).wakeLock.request('screen');
        }
      } catch {
        // Silently catch wake lock errors on unsupported browsers
      }
    };
    requestWakeLock();
    return () => {
      if (wakeLock) {
        wakeLock.release().catch(() => {});
      }
    };
  }, []);

  // Keyboard shortcut listener ('F' for fullscreen)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen();
      }
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
      }
    }
  };

  // Determine current day (Senin s.d. Jumat)
  const dayNamesIndo = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const todayAutoDay = dayNamesIndo[currentTime.getDay()];
  const currentActiveDay =
    selectedDayName ||
    (['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'].includes(todayAutoDay) ? todayAutoDay : 'Senin');

  // Active kegiatan for the selected/today's day
  const activeKegiatan = useMemo(() => {
    const found = kegiatan.find((k) => k.hari.toLowerCase() === currentActiveDay.toLowerCase());
    return found || kegiatan[0];
  }, [kegiatan, currentActiveDay]);

  const currentMinutes = currentTime.getHours() * 60 + currentTime.getMinutes();

  // Find currently active timeline slot
  const currentSlot = useMemo(() => {
    return timelineSekolah.find((slot) => {
      const [sh, sm] = slot.waktuMulai.split(':').map(Number);
      const [eh, em] = slot.waktuSelesai.split(':').map(Number);
      const start = (sh || 0) * 60 + (sm || 0);
      const end = (eh || 0) * 60 + (em || 0);
      return currentMinutes >= start && currentMinutes < end;
    });
  }, [timelineSekolah, currentMinutes]);

  // Find next upcoming slot
  const nextSlot = useMemo(() => {
    return timelineSekolah.find((slot) => {
      const [sh, sm] = slot.waktuMulai.split(':').map(Number);
      const start = (sh || 0) * 60 + (sm || 0);
      return currentMinutes < start;
    });
  }, [timelineSekolah, currentMinutes]);

  // Calculate live progress for current active slot ("Alur Garis Saat Ini")
  const slotProgress = useMemo(() => {
    const slot = currentSlot || timelineSekolah[1] || timelineSekolah[0];
    const [sh, sm] = slot.waktuMulai.split(':').map(Number);
    const [eh, em] = slot.waktuSelesai.split(':').map(Number);
    const start = (sh || 0) * 60 + (sm || 0);
    const end = (eh || 0) * 60 + (em || 0);
    const total = end - start;
    if (total <= 0) return { percent: 100, remainingMinutes: 0, elapsedMinutes: 0, slot };

    if (currentMinutes >= start && currentMinutes <= end) {
      const elapsed = currentMinutes - start;
      const percent = Math.min(100, Math.max(5, Math.round((elapsed / total) * 100)));
      const remaining = Math.max(0, end - currentMinutes);
      return { percent, remainingMinutes: remaining, elapsedMinutes: elapsed, slot };
    }

    return { percent: 65, remainingMinutes: 45, elapsedMinutes: 90, slot };
  }, [currentSlot, timelineSekolah, currentMinutes]);

  // Formatted date and time strings
  const formattedTime = currentTime
    .toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
    .replace(/:/g, '.');

  const formattedDate = currentTime.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  // Calculate total students
  const totalSiswa = useMemo(() => kelas.reduce((sum, k) => sum + (k.totalSiswa || 0), 0), [kelas]);

  // Split rombel by floors and ensure clean sorting
  const rombelLantai1 = useMemo(() => {
    return kelas
      .filter((k) => {
        const r = k.ruang.toLowerCase();
        return (
          (k.ruang.includes('103') ||
            k.ruang.includes('104') ||
            k.ruang.includes('105') ||
            k.ruang.includes('106') ||
            k.ruang.includes('107')) &&
          !r.includes('masjid') &&
          !r.includes('panggung') &&
          !r.includes('perpustakaan')
        );
      })
      .sort((a, b) => a.ruang.localeCompare(b.ruang));
  }, [kelas]);

  const rombelLantai2 = useMemo(() => {
    return kelas
      .filter((k) => {
        const r = k.ruang.toLowerCase();
        return (
          (k.ruang.includes('202') ||
            k.ruang.includes('203') ||
            k.ruang.includes('204') ||
            k.ruang.includes('205') ||
            k.ruang.includes('206') ||
            k.ruang.includes('207') ||
            k.ruang.includes('208')) &&
          !k.ruang.includes('201') &&
          !r.includes('masjid') &&
          !r.includes('panggung') &&
          !r.includes('perpustakaan')
        );
      })
      .sort((a, b) => {
        const getNum = (s: string) => {
          const m = s.match(/20[2-8][A-B]?/);
          return m ? m[0] : s;
        };
        return getNum(a.ruang).localeCompare(getNum(b.ruang));
      });
  }, [kelas]);

  const rombelLantai3 = useMemo(() => {
    return kelas
      .filter((k) => {
        const r = k.ruang.toLowerCase();
        return (
          (k.ruang.includes('301') ||
            k.ruang.includes('302') ||
            k.ruang.includes('303') ||
            k.ruang.includes('304') ||
            k.ruang.includes('305') ||
            k.ruang.includes('306') ||
            k.ruang.includes('307') ||
            k.ruang.includes('308')) &&
          !r.includes('masjid') &&
          !r.includes('panggung') &&
          !r.includes('perpustakaan')
        );
      })
      .sort((a, b) => {
        const getNum = (s: string) => {
          const m = s.match(/30[1-8][A-B]?/);
          return m ? m[0] : s;
        };
        return getNum(a.ruang).localeCompare(getNum(b.ruang));
      });
  }, [kelas]);

  const rombelKhusus = useMemo(() => {
    return kelas
      .filter((k) => {
        const r = k.ruang.toLowerCase();
        return r.includes('masjid') || r.includes('panggung') || r.includes('perpustakaan');
      })
      .sort((a, b) => a.namaKelas.localeCompare(b.namaKelas));
  }, [kelas]);



  // Helper icon for timeline
  const getTimelineIcon = (iconName?: string) => {
    switch (iconName) {
      case 'flag':
        return <Flag className="w-4 h-4 text-emerald-400" />;
      case 'coffee':
        return <Coffee className="w-4 h-4 text-amber-300" />;
      case 'sun':
        return <Sun className="w-4 h-4 text-amber-400" />;
      case 'home':
        return <Home className="w-4 h-4 text-indigo-400" />;
      default:
        return <BookOpen className="w-4 h-4 text-sky-400" />;
    }
  };

  // Helper for Jurusan badges
  const getJurusanBadge = (peminatan: string) => {
    switch (peminatan.toUpperCase()) {
      case 'PPLG':
        return 'bg-indigo-950/90 text-indigo-300 border-indigo-500/50';
      case 'DKV':
        return 'bg-pink-950/90 text-pink-300 border-pink-500/50';
      case 'AKL':
        return 'bg-emerald-950/90 text-emerald-300 border-emerald-500/50';
      case 'MPLB':
        return 'bg-cyan-950/90 text-cyan-300 border-cyan-500/50';
      case 'BR':
      case 'BD':
        return 'bg-amber-950/90 text-amber-300 border-amber-500/50';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  // Helper for Rombel floor tags & styling
  const getRombelFloorInfo = (ruang: string) => {
    const rLower = ruang.toLowerCase();
    if (rLower.includes('masjid') || rLower.includes('panggung') || rLower.includes('perpustakaan')) {
      return {
        badgeText: 'Fasilitas Khusus',
        badgeClass: 'bg-purple-950/90 border-purple-500/50 text-purple-300',
        cardBorder: 'border-purple-500/35 hover:border-purple-400',
        accentGlow: 'from-purple-950/20 to-transparent',
        dotClass: 'bg-purple-400',
        floorName: 'Fasilitas Khusus',
      };
    }
    if (ruang.includes('301') || ruang.includes('302') || ruang.includes('303') || ruang.includes('304') || ruang.includes('305') || ruang.includes('306') || ruang.includes('307') || ruang.includes('308')) {
      return {
        badgeText: 'Lantai 3 (Teori & CBT)',
        badgeClass: 'bg-amber-950/90 border-amber-500/50 text-amber-300',
        cardBorder: 'border-amber-500/35 hover:border-amber-400',
        accentGlow: 'from-amber-950/20 to-transparent',
        dotClass: 'bg-amber-400',
        floorName: 'Lantai 3',
      };
    }
    if (ruang.includes('202') || ruang.includes('203') || ruang.includes('204') || ruang.includes('205') || ruang.includes('206') || ruang.includes('207') || ruang.includes('208')) {
      return {
        badgeText: 'Lantai 2 (Lab Kejuruan)',
        badgeClass: 'bg-sky-950/90 border-sky-500/50 text-sky-300',
        cardBorder: 'border-sky-500/35 hover:border-sky-400',
        accentGlow: 'from-sky-950/20 to-transparent',
        dotClass: 'bg-sky-400',
        floorName: 'Lantai 2',
      };
    }
    return {
      badgeText: 'Lantai 1 (Dasar & Aula)',
      badgeClass: 'bg-emerald-950/90 border-emerald-500/50 text-emerald-300',
      cardBorder: 'border-emerald-500/35 hover:border-emerald-400',
      accentGlow: 'from-emerald-950/20 to-transparent',
      dotClass: 'bg-emerald-400',
      floorName: 'Lantai 1',
    };
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#070d19] text-white flex flex-col justify-between overflow-hidden select-none animate-in fade-in duration-200">
      {/* Real Campus Photo Background (Soft Ambient Atmosphere) */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <img
          src={IMAGES.smkn46Building}
          alt="Gedung SMKN 46 Jakarta"
          className="w-full h-full object-cover opacity-15 filter blur-xs scale-105"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070d19] via-[#070d19]/92 to-[#0a1224]/85"></div>
      </div>

      {/* Top Header: Clean, High Contrast Modern Tech Theme */}
      <header className="shrink-0 bg-slate-900/95 border-b border-slate-800 backdrop-blur-md relative z-20">
        <div className="px-6 lg:px-10 py-3.5 flex items-center justify-between gap-4">
          {/* Left: School Identity */}
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-white p-1 flex items-center justify-center shadow-lg shadow-indigo-500/20 shrink-0 border border-slate-700/80">
              <img
                src={IMAGES.logo}
                alt="Logo SMKN 46 Jakarta"
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white font-display">
                  SMKN 46 JAKARTA
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                  <span>Layar Smart TV Lobby</span>
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium tracking-wide">
                Jl. B7 Cipinang Pulo, Jatinegara, Jakarta Timur · NPSN: 20103785
              </p>
            </div>
          </div>

          {/* Center: Clean Modern Switcher */}
          <div className="hidden md:flex items-center bg-slate-950/80 p-1 rounded-xl border border-slate-800 text-xs font-display">
            <button
              onClick={() => setActiveView('jadwal')}
              className={`px-4 py-2 rounded-lg font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeView === 'jadwal'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Clock className="w-4 h-4 text-indigo-300" />
              <span>Jadwal &amp; KBM Hari Ini</span>
            </button>
            <button
              onClick={() => setActiveView('rombel')}
              className={`px-4 py-2 rounded-lg font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeView === 'rombel'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Layers className="w-4 h-4 text-emerald-300" />
              <span>Distribusi 25 Rombel Ruangan</span>
            </button>
          </div>

          {/* Right: Live Clock & Action Buttons */}
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="text-right">
              <div className="text-xs text-slate-400 font-medium capitalize">{formattedDate}</div>
              <div className="text-2xl sm:text-3xl font-black font-mono tracking-tight text-emerald-400 tabular-nums">
                {formattedTime} <span className="text-xs font-sans text-slate-400 font-semibold">WIB</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 pl-3 border-l border-slate-800">
              <button
                onClick={toggleFullscreen}
                className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                title="Layar Penuh (Tekan 'F')"
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              <button
                onClick={onClose}
                className="p-2.5 rounded-xl bg-rose-950/60 hover:bg-rose-900 border border-rose-800/60 text-rose-200 hover:text-white transition-colors cursor-pointer"
                title="Tutup Tampilan Display [ESC]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area: Zero Scroll, Pure Smart TV Digital Signage Layout */}
      <main className="flex-1 min-h-0 overflow-hidden p-2.5 sm:p-3.5 lg:p-4 flex flex-col justify-center">
        {activeView === 'jadwal' ? (
          <div className="max-w-[1720px] w-full mx-auto h-full flex flex-col justify-center overflow-hidden">
            {/* Top Row: 2-Column TV Layout (No Scroll, Full Viewport Fit) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch flex-1 min-h-0">
              {/* Left Column: FULL UNCROPPED CAMPUS PHOTO + ALUR GARIS SAAT INI SAJA */}
              <div className="lg:col-span-7 rounded-3xl border border-slate-800 bg-[#0b1329] p-3.5 sm:p-4 lg:p-5 shadow-2xl flex flex-col justify-between overflow-hidden">
                {/* 1. Full Uncropped Real Campus Photo Showcase (Never Cropped) */}
                <div className="relative w-full flex-1 min-h-[160px] max-h-[300px] rounded-2xl overflow-hidden bg-slate-950/95 border border-slate-800/80 shadow-lg flex items-center justify-center group">
                  <img
                    src={IMAGES.smkn46Building}
                    alt="Gedung Kampus & Lapangan Upacara SMKN 46 Jakarta"
                    className="w-full h-full object-contain object-center transform scale-100 transition-transform duration-700 group-hover:scale-102"
                    referrerPolicy="no-referrer"
                  />
                  {/* Subtle gradient scrim */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#070d19]/60 via-transparent to-black/20 pointer-events-none"></div>

                  {/* Top Floating Badges Over Photo */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10 pointer-events-none">
                    <span className="px-3.5 py-1.5 bg-[#4f46e5]/90 backdrop-blur-md text-white text-xs font-bold rounded-xl shadow-lg flex items-center gap-1.5 font-display border border-indigo-400/40">
                      <Clock className="w-3.5 h-3.5 text-indigo-100" />
                      <span>{currentSlot ? `${currentSlot.waktuMulai} - ${currentSlot.waktuSelesai} WIB` : '07:30 - 09:45 WIB'}</span>
                    </span>
                    <span className="px-3.5 py-1.5 bg-teal-500/25 backdrop-blur-md text-teal-300 border border-teal-400/50 text-xs font-semibold rounded-xl flex items-center gap-2 shadow-lg">
                      <span className="w-2.5 h-2.5 rounded-full bg-teal-400 animate-pulse"></span>
                      <span>Sedang Berlangsung</span>
                    </span>
                  </div>
                </div>

                {/* 2. ALUR GARIS SAAT INI (Current Time Progress Stream - Only This Slot, No Past/Future Hours) */}
                <div className="mt-3.5 p-3.5 sm:p-4 rounded-2xl bg-slate-950/80 border border-slate-800/90 space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <span className="text-[10px] uppercase font-extrabold tracking-widest text-indigo-400 block font-display">
                        {currentSlot?.kategori || 'KBM'} · SESI AKTIF SAAT INI
                      </span>
                      <h2 className="text-lg sm:text-xl font-black text-white tracking-tight leading-snug font-display mt-0.5">
                        {currentSlot ? currentSlot.namaKegiatan : 'Kegiatan Belajar Mengajar (KBM) - Sesi 1'}
                      </h2>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold font-mono">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                        <span>{slotProgress.percent}% Berjalan</span>
                      </span>
                    </div>
                  </div>

                  {/* Garis Alur Waktu Saat Ini */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-400">
                      <div className="flex items-center gap-1.5 text-indigo-300">
                        <span className="w-2 h-2 rounded-full bg-indigo-400"></span>
                        <span>Mulai: {slotProgress.slot.waktuMulai} WIB</span>
                      </div>
                      <div className="text-emerald-400 font-sans text-[11px] font-semibold">
                        {slotProgress.remainingMinutes > 0 ? `Sisa ${slotProgress.remainingMinutes} Menit Lagi` : 'Sesi Telah Berakhir'}
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <span>Selesai: {slotProgress.slot.waktuSelesai} WIB</span>
                        <span className="w-2 h-2 rounded-full bg-slate-600"></span>
                      </div>
                    </div>

                    {/* Glowing Live Progress Track */}
                    <div className="relative w-full h-3 bg-slate-800/90 rounded-full overflow-hidden border border-slate-700/60 p-0.5">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 via-teal-400 to-emerald-400 rounded-full transition-all duration-1000 relative shadow-sm shadow-emerald-500/30"
                        style={{ width: `${Math.max(5, Math.min(100, slotProgress.percent))}%` }}
                      >
                        <span className="absolute right-0 top-0 bottom-0 w-2.5 bg-white rounded-full animate-pulse shadow-md"></span>
                      </div>
                    </div>
                  </div>

                  {/* Lokasi & Preview Ringkas Sesi Berikutnya */}
                  <div className="flex items-center justify-between gap-3 pt-2 text-xs text-slate-300 border-t border-slate-800/80">
                    <div className="flex items-center gap-2 truncate">
                      <div className="w-6 h-6 rounded-lg bg-teal-500/20 border border-teal-500/40 flex items-center justify-center text-teal-300 shrink-0">
                        <MapPin className="w-3.5 h-3.5" />
                      </div>
                      <div className="truncate">
                        <span className="text-slate-400 text-[11px]">Lokasi: </span>
                        <strong className="text-white font-bold">{currentSlot?.lokasi || 'Ruang Kelas & Lab Komputer / Studio Kejuruan'}</strong>
                      </div>
                    </div>

                    {nextSlot && (
                      <div className="flex items-center gap-1.5 text-xs text-slate-300 shrink-0 pl-3 border-l border-slate-800">
                        <span className="text-slate-400 text-[11px]">Berikutnya:</span>
                        <strong className="text-indigo-300 font-semibold">{nextSlot.namaKegiatan}</strong>
                        <span className="text-emerald-400 font-mono font-bold">({nextSlot.waktuMulai} WIB)</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column: CARD PERSIS SEPERTI GAMBAR USER (image_4385cb56.png) */}
              <div className="lg:col-span-5 bg-[#0b1329] border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl flex flex-col justify-between overflow-hidden">
                <div className="space-y-4">
                  {/* Top Bar: Hari Badge + Time + Aktif Status Badge (Exact match to image_4385cb56.png) */}
                  <div className="flex items-center justify-between pb-3.5 border-b border-slate-800">
                    <div className="flex items-center gap-3">
                      <span className="px-3.5 py-1.5 rounded-xl bg-[#4f46e5] text-white font-display font-black text-xs shadow-xs tracking-wide">
                        {activeKegiatan.hari}
                      </span>
                      <span className="text-xs font-mono font-bold text-slate-300 tracking-wide">
                        {activeKegiatan.waktuMulai && activeKegiatan.waktuSelesai
                          ? `${activeKegiatan.waktuMulai} - ${activeKegiatan.waktuSelesai} WIB`
                          : '06:30 - 07:30 WIB'}
                      </span>
                    </div>
                    <span className="text-xs font-bold font-display px-3 py-0.5 rounded-full bg-[#052e16] border border-[#166534] text-[#4ade80] flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#4ade80] animate-pulse"></span>
                      <span>{activeKegiatan.status}</span>
                    </span>
                  </div>

                  {/* Title (Exact match to image_4385cb56.png) */}
                  <h3 className="text-xl sm:text-2xl font-black font-display text-white leading-snug tracking-tight">
                    {activeKegiatan.namaKegiatan}
                  </h3>

                  {/* Pembina Row with User Icon (Exact match to image_4385cb56.png) */}
                  <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60 text-xs sm:text-sm">
                    <div className="w-9 h-9 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
                      <User className="w-4.5 h-4.5" />
                    </div>
                    <div className="text-slate-300 truncate">
                      <span className="text-slate-400">Pembina: </span>
                      <strong className="text-white font-bold">{activeKegiatan.pembina}</strong>
                    </div>
                  </div>

                  {/* Petugas Piket Row with Shield Icon (Exact match to image_4385cb56.png) */}
                  <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60 text-xs sm:text-sm">
                    <div className="w-9 h-9 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center shrink-0">
                      <Shield className="w-4.5 h-4.5" />
                    </div>
                    <div className="text-slate-300 truncate">
                      <span className="text-slate-400">Petugas Piket: </span>
                      <strong className="text-white font-bold">{activeKegiatan.kelasPetugas}</strong>
                    </div>
                  </div>
                </div>

                {/* Bottom: KETENTUAN SERAGAM HARI INI (Exact match to image_4385cb56.png) */}
                <div className="mt-4 space-y-3">
                  <div className="p-4 rounded-2xl bg-[#061826]/90 border border-cyan-500/40 flex items-start gap-3.5 shadow-md">
                    <div className="w-11 h-11 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center shrink-0 text-cyan-300 shadow-xs">
                      <Shirt className="w-5.5 h-5.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-[11px] font-bold font-display uppercase tracking-wider text-cyan-400 block">
                        KETENTUAN SERAGAM HARI INI:
                      </span>
                      <h4 className="text-base sm:text-lg font-extrabold text-white mt-1 leading-snug">
                        {activeKegiatan.seragam}
                      </h4>
                    </div>
                  </div>

                  {/* Mini Day Selector Bar */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs">
                    <span className="text-[11px] text-slate-500 font-medium">Pilih Hari:</span>
                    <div className="flex items-center gap-1">
                      {['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'].map((h) => (
                        <button
                          key={h}
                          type="button"
                          onClick={() => setSelectedDayName(h)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer font-display ${
                            currentActiveDay === h
                              ? 'bg-indigo-600 text-white font-black shadow-xs'
                              : 'text-slate-400 hover:text-white hover:bg-slate-800'
                          }`}
                        >
                          {h}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* ====================================================================== */
          /* MODE 2: DISTRIBUSI SELURUH ROMBEL RUANGAN (SATU LAYAR PENUH 4 KOTAK)   */
          /* ====================================================================== */
          <div className="max-w-[1780px] w-full mx-auto h-full flex flex-col justify-between overflow-hidden animate-in fade-in py-0.5">
            {/* Top Bar Ringkas: Title, Status, Tombol Kembali */}
            <div className="shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 shrink-0">
                  <Building className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base lg:text-lg font-black font-display text-white tracking-tight leading-none flex items-center gap-2">
                    <span>Distribusi {kelas.length} Rombongan Belajar (Rombel) SMKN 46 Jakarta</span>
                    <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-[10px] font-bold text-emerald-400 font-mono">
                      1 Layar Penuh · Zero-Scroll · Ruang Kelas Aktif
                    </span>
                  </h3>
                  <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                    Terbagi 4 Kotak: Lantai 1 ({rombelLantai1.length} Rombel), Lantai 2 ({rombelLantai2.length} Rombel), Lantai 3 ({rombelLantai3.length} Rombel), &amp; 3 Ruang Belajar Sisa ({rombelKhusus.length} Rombel) · Total {totalSiswa} Siswa
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveView('jadwal')}
                  className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-indigo-600/30"
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Kembali ke Jadwal KBM</span>
                </button>
              </div>
            </div>

            {/* Main 4-Box Grid: Row 1 (38% height) & Row 2 (60% height), 100% Zero-Scroll */}
            <div className="flex-1 min-h-0 pt-2 flex flex-col gap-2.5 overflow-hidden justify-between">
              
              {/* ============================================================== */}
              {/* ROW 1: KOTAK 1 (LANTAI 1 - 5 ROMBEL) & KOTAK 4 (3 RUANG SISA) */}
              {/* ============================================================== */}
              <div className="h-[38%] min-h-0 flex flex-col lg:flex-row gap-2.5 overflow-hidden">
                
                {/* 1. KOTAK 1: LANTAI 1 DASAR (5 Rombel: Ruang 103 s.d. 107) */}
                <div className="flex-[5] min-w-0 rounded-2xl border border-emerald-500/35 bg-slate-900/90 p-2 sm:p-2.5 flex flex-col justify-between overflow-hidden shadow-xl">
                  {/* Header Kotak 1 */}
                  <div className="flex items-center justify-between gap-2 pb-1 border-b border-emerald-500/20 shrink-0">
                    <div className="flex items-center gap-2 truncate">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0"></span>
                      <h4 className="text-xs sm:text-[13px] font-black uppercase text-emerald-400 tracking-wider font-display truncate">
                        KOTAK 1: LANTAI 1 · AULA &amp; RUANG TEORI (R. 103 - 107)
                      </h4>
                    </div>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 shrink-0">
                      {rombelLantai1.length} Rombel · {rombelLantai1.reduce((s, k) => s + k.totalSiswa, 0)} Siswa
                    </span>
                  </div>

                  {/* 5 Class Cards Grid */}
                  <div className="grid grid-cols-5 gap-1.5 flex-1 min-h-0 pt-1.5">
                    {rombelLantai1.map((k) => (
                      <div
                        key={k.id}
                        className="bg-slate-950/85 border border-emerald-500/25 rounded-xl p-1.5 sm:p-2 flex flex-col justify-between hover:border-emerald-400/60 transition-all group shadow-sm"
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center justify-between gap-1">
                            <span className="px-1.5 py-0.5 rounded bg-emerald-950 border border-emerald-500/50 text-[10px] font-mono font-black text-emerald-300 truncate">
                              {k.ruang.split('(')[1]?.replace(')', '').replace(' - Aula Serbaguna', '') || k.ruang}
                            </span>
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-indigo-300 border border-slate-700 shrink-0">
                              {k.peminatan}
                            </span>
                          </div>
                          <div>
                            <h5 className="font-extrabold text-white text-xs sm:text-[13px] font-display tracking-tight group-hover:text-emerald-300 transition-colors truncate">
                              {k.namaKelas}
                            </h5>
                            <p className="text-[10px] text-slate-400 flex items-center gap-1 truncate">
                              <User className="w-2.5 h-2.5 text-slate-500 shrink-0" />
                              <span className="truncate">{k.waliKelas}</span>
                            </p>
                          </div>
                        </div>
                        <div className="pt-1 mt-0.5 border-t border-slate-800/80 flex items-center justify-between text-[10px] font-mono">
                          <span className="font-bold text-white">{k.totalSiswa} Siswa</span>
                          <span className="text-slate-500 text-[9px]">{k.siswaLakiLaki}L/{k.siswaPerempuan}P</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 4. KOTAK 4: 3 RUANGAN SISA / FASILITAS BELAJAR KHUSUS (TERPISAH DARI LANTAI REGULER) */}
                <div className="flex-[3] min-w-0 rounded-2xl border border-purple-500/35 bg-slate-900/90 p-2 sm:p-2.5 flex flex-col justify-between overflow-hidden shadow-xl">
                  {/* Header Kotak 4 */}
                  <div className="flex items-center justify-between gap-2 pb-1 border-b border-purple-500/20 shrink-0">
                    <div className="flex items-center gap-2 truncate">
                      <span className="w-2.5 h-2.5 rounded-full bg-purple-400 shrink-0"></span>
                      <h4 className="text-xs sm:text-[13px] font-black uppercase text-purple-300 tracking-wider font-display truncate">
                        KOTAK 4: 3 RUANG BELAJAR SISA · KHUSUS NON-LANTAI
                      </h4>
                    </div>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-purple-950/80 border border-purple-500/40 text-purple-300 shrink-0">
                      3 Ruangan · {rombelKhusus.reduce((s, k) => s + k.totalSiswa, 0)} Siswa
                    </span>
                  </div>

                  {/* 3 Remaining Room Cards Grid */}
                  <div className="grid grid-cols-3 gap-1.5 flex-1 min-h-0 pt-1.5">
                    {rombelKhusus.map((k) => (
                      <div
                        key={k.id}
                        className="bg-slate-950/85 border border-purple-500/30 rounded-xl p-1.5 sm:p-2 flex flex-col justify-between hover:border-purple-400/60 transition-all group shadow-sm"
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center justify-between gap-1">
                            <span className="px-1.5 py-0.5 rounded bg-purple-950 border border-purple-500/50 text-[10px] font-mono font-black text-purple-300 truncate">
                              {k.ruang.split('(')[0]?.trim() || k.ruang}
                            </span>
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-purple-300 border border-slate-700 shrink-0">
                              {k.peminatan}
                            </span>
                          </div>
                          <div>
                            <h5 className="font-extrabold text-white text-xs sm:text-[13px] font-display tracking-tight text-purple-200 truncate">
                              {k.namaKelas}
                            </h5>
                            <p className="text-[10px] text-slate-400 flex items-center gap-1 truncate">
                              <User className="w-2.5 h-2.5 text-slate-500 shrink-0" />
                              <span className="truncate">{k.waliKelas}</span>
                            </p>
                          </div>
                        </div>
                        <div className="pt-1 mt-0.5 border-t border-slate-800/80 flex items-center justify-between text-[10px] font-mono">
                          <span className="font-bold text-white">{k.totalSiswa} Siswa</span>
                          <span className="text-slate-500 text-[9px]">{k.siswaLakiLaki}L/{k.siswaPerempuan}P</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* ============================================================== */}
              {/* ROW 2: KOTAK 2 (LANTAI 2 - 8 ROMBEL) & KOTAK 3 (LANTAI 3 - 9 ROMBEL) */}
              {/* ============================================================== */}
              <div className="h-[60%] min-h-0 grid grid-cols-1 lg:grid-cols-2 gap-2.5 overflow-hidden">
                
                {/* 2. KOTAK 2: LANTAI 2 LAB & KEJURUAN (8 Rombel: Ruang 202 s.d. 208) - TANPA RUANG KAPROG */}
                <div className="rounded-2xl border border-sky-500/35 bg-slate-900/90 p-2 sm:p-2.5 flex flex-col justify-between overflow-hidden shadow-xl">
                  {/* Header Kotak 2 */}
                  <div className="flex items-center justify-between gap-2 pb-1 border-b border-sky-500/20 shrink-0">
                    <div className="flex items-center gap-2 truncate">
                      <span className="w-2.5 h-2.5 rounded-full bg-sky-400 shrink-0"></span>
                      <h4 className="text-xs sm:text-[13px] font-black uppercase text-sky-400 tracking-wider font-display truncate">
                        KOTAK 2: LANTAI 2 · LAB KEJURUAN &amp; RUANG KELAS (R. 202 - 208)
                      </h4>
                    </div>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-sky-950/80 border border-sky-500/40 text-sky-300 shrink-0">
                      {rombelLantai2.length} Rombel · {rombelLantai2.reduce((s, k) => s + k.totalSiswa, 0)} Siswa
                    </span>
                  </div>

                  {/* 8 Class Cards in 4x2 Grid */}
                  <div className="grid grid-cols-4 grid-rows-2 gap-1.5 flex-1 min-h-0 pt-1.5">
                    {rombelLantai2.map((k) => (
                      <div
                        key={k.id}
                        className="bg-slate-950/85 border border-sky-500/25 rounded-xl p-1.5 sm:p-2 flex flex-col justify-between hover:border-sky-400/60 transition-all group shadow-sm"
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center justify-between gap-1">
                            <span className="px-1.5 py-0.5 rounded bg-sky-950 border border-sky-500/50 text-[10px] font-mono font-black text-sky-300 truncate">
                              {k.ruang.split('(')[1]?.replace(')', '') || k.ruang}
                            </span>
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-sky-300 border border-slate-700 shrink-0">
                              {k.peminatan}
                            </span>
                          </div>
                          <div>
                            <h5 className="font-extrabold text-white text-xs sm:text-[13px] font-display tracking-tight group-hover:text-sky-300 transition-colors truncate">
                              {k.namaKelas}
                            </h5>
                            <p className="text-[10px] text-slate-400 flex items-center gap-1 truncate">
                              <User className="w-2.5 h-2.5 text-slate-500 shrink-0" />
                              <span className="truncate">{k.waliKelas}</span>
                            </p>
                          </div>
                        </div>
                        <div className="pt-1 mt-0.5 border-t border-slate-800/80 flex items-center justify-between text-[10px] font-mono">
                          <span className="font-bold text-white">{k.totalSiswa} Siswa</span>
                          <span className="text-slate-500 text-[9px]">{k.siswaLakiLaki}L/{k.siswaPerempuan}P</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3. KOTAK 3: LANTAI 3 KELAS TEORI REGULER & CBT (9 Rombel: Ruang 301 s.d. 308) */}
                <div className="rounded-2xl border border-amber-500/35 bg-slate-900/90 p-2 sm:p-2.5 flex flex-col justify-between overflow-hidden shadow-xl">
                  {/* Header Kotak 3 */}
                  <div className="flex items-center justify-between gap-2 pb-1 border-b border-amber-500/20 shrink-0">
                    <div className="flex items-center gap-2 truncate">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shrink-0"></span>
                      <h4 className="text-xs sm:text-[13px] font-black uppercase text-amber-400 tracking-wider font-display truncate">
                        KOTAK 3: LANTAI 3 · KELAS TEORI REGULER &amp; CBT (R. 301 - 308)
                      </h4>
                    </div>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-amber-950/80 border border-amber-500/40 text-amber-300 shrink-0">
                      {rombelLantai3.length} Rombel · {rombelLantai3.reduce((s, k) => s + k.totalSiswa, 0)} Siswa
                    </span>
                  </div>

                  {/* 9 Class Cards in 3x3 Grid (Zero Empty Space) */}
                  <div className="grid grid-cols-3 grid-rows-3 gap-1.5 flex-1 min-h-0 pt-1.5">
                    {rombelLantai3.map((k) => (
                      <div
                        key={k.id}
                        className="bg-slate-950/85 border border-amber-500/25 rounded-xl p-1.5 sm:p-2 flex flex-col justify-between hover:border-amber-400/60 transition-all group shadow-sm"
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center justify-between gap-1">
                            <span className="px-1.5 py-0.5 rounded bg-amber-950 border border-amber-500/50 text-[10px] font-mono font-black text-amber-300 truncate">
                              {k.ruang.split('(')[1]?.replace(')', '').replace(' - Kelas Teori & CBT', '') || k.ruang}
                            </span>
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 border border-slate-700 shrink-0">
                              {k.peminatan}
                            </span>
                          </div>
                          <div>
                            <h5 className="font-extrabold text-white text-xs sm:text-[13px] font-display tracking-tight group-hover:text-amber-300 transition-colors truncate">
                              {k.namaKelas}
                            </h5>
                            <p className="text-[10px] text-slate-400 flex items-center gap-1 truncate">
                              <User className="w-2.5 h-2.5 text-slate-500 shrink-0" />
                              <span className="truncate">{k.waliKelas}</span>
                            </p>
                          </div>
                        </div>
                        <div className="pt-1 mt-0.5 border-t border-slate-800/80 flex items-center justify-between text-[10px] font-mono">
                          <span className="font-bold text-white">{k.totalSiswa} Siswa</span>
                          <span className="text-slate-500 text-[9px]">{k.siswaLakiLaki}L/{k.siswaPerempuan}P</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>
          </div>
        )}
      </main>

      {/* Bottom Running Ticker: Clean, Smooth Marquee Banner */}
      <footer className="shrink-0 bg-slate-900/95 border-t border-slate-800 relative z-20">
        <div className="py-2.5 px-6 flex items-center gap-4 overflow-hidden">
          <div className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 px-3 py-1 rounded-lg text-white font-display font-extrabold text-[11px] uppercase tracking-wider shrink-0 shadow-xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Pengumuman</span>
          </div>

          <div className="flex-1 overflow-hidden whitespace-nowrap">
            <div className="inline-block animate-marquee text-xs text-slate-200 font-medium tracking-wide">
              Selamat Datang di SMK Negeri 46 Jakarta • Sekolah Menengah Kejuruan Pusat Keunggulan (SMK PK) • Budaya 5S: Senyum, Sapa, Salam, Sopan, Santun • Jaga Kebersihan &amp; Ketertiban Bersama • Jam Operasional KBM: 06:30 - 15:00 WIB • Tekan tombol &apos;F&apos; untuk Mode Layar Penuh (Fullscreen)
            </div>
          </div>

          <div className="text-[11px] font-mono text-slate-500 hidden lg:block shrink-0">
            [F] Layar Penuh · [ESC] Tutup Display
          </div>
        </div>
      </footer>
    </div>
  );
};
