import React, { useState, useEffect, useMemo } from 'react';
import { IMAGES } from '../assets/images';
import { KegiatanPagi, PembagianKelas, EventSekolah } from '../types';
import {
  BatikParangRibbon,
  BatikKawungPattern,
  BatikCornerOrnament,
  BatikMegaMendung,
} from './BatikMotifs';
import {
  Clock,
  Building,
  GraduationCap,
  Users,
  Tv,
  CheckCircle2,
  Printer,
  Search,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Layers,
  Award,
} from 'lucide-react';

interface SchoolHeroBannerProps {
  kegiatan: KegiatanPagi[];
  kelas: PembagianKelas[];
  events: EventSekolah[];
  onOpenKiosk: () => void;
  onNavigateToTab: (tab: 'kegiatan-pagi' | 'pembagian-kelas' | 'kalender-event') => void;
  onOpenPrintModal?: () => void;
  onOpenCommandPalette?: () => void;
}

export const SchoolHeroBanner: React.FC<SchoolHeroBannerProps> = ({
  kegiatan,
  kelas,
  events,
  onOpenKiosk,
  onNavigateToTab,
  onOpenPrintModal,
  onOpenCommandPalette,
}) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const daysIndo = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const todayName = daysIndo[currentTime.getDay()];
  const activeToday = kegiatan.find((k) => k.hari === todayName) || kegiatan[0];

  const formattedDate = currentTime.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const formattedTime = currentTime.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  // Real-time school status logic
  const currentStatus = useMemo(() => {
    const hours = currentTime.getHours();
    const minutes = currentTime.getMinutes();
    const totalMinutes = hours * 60 + minutes;
    const day = currentTime.getDay();

    if (day === 0 || day === 6) {
      return {
        label: 'Libur Akhir Pekan',
        badgeClass: 'bg-slate-800/80 text-slate-300 border-slate-700',
        dotClass: 'bg-slate-400',
        detail: 'KBM reguler aktif Senin - Jumat',
      };
    }

    if (totalMinutes < 6 * 60 + 30) {
      return {
        label: 'Persiapan Gerbang Masuk',
        badgeClass: 'bg-sky-950/80 text-sky-200 border-sky-700/60',
        dotClass: 'bg-sky-400',
        detail: 'Gerbang utama buka 06:00 WIB',
      };
    } else if (totalMinutes <= 7 * 60 + 30) {
      return {
        label: 'Rutinitas Lapangan Pagi',
        badgeClass: 'bg-emerald-950/80 text-emerald-200 border-emerald-600/70',
        dotClass: 'bg-emerald-400 animate-pulse',
        detail: 'Apel / Upacara / Literasi / Rohis',
      };
    } else if (totalMinutes <= 9 * 60 + 45) {
      return {
        label: 'KBM Sesi 1 Berlangsung',
        badgeClass: 'bg-emerald-950/80 text-emerald-200 border-emerald-600/70',
        dotClass: 'bg-emerald-400 animate-pulse',
        detail: 'Jam Pelajaran Ke-1 s.d. 3',
      };
    } else if (totalMinutes <= 10 * 60 + 15) {
      return {
        label: 'Istirahat Pertama (30m)',
        badgeClass: 'bg-amber-950/80 text-amber-200 border-amber-600/70',
        dotClass: 'bg-amber-400',
        detail: 'Kantin Sekolah & Gazebo',
      };
    } else if (totalMinutes <= 12 * 60) {
      return {
        label: 'KBM Sesi 2 Berlangsung',
        badgeClass: 'bg-emerald-950/80 text-emerald-200 border-emerald-600/70',
        dotClass: 'bg-emerald-400 animate-pulse',
        detail: 'Jam Pelajaran Ke-4 s.d. 6',
      };
    } else if (totalMinutes <= 13 * 60) {
      return {
        label: 'ISHOMA (Sholat & Makan)',
        badgeClass: 'bg-amber-950/80 text-amber-200 border-amber-600/70',
        dotClass: 'bg-amber-400',
        detail: 'Masjid Al-Ikhlas & Ruang Makan',
      };
    } else if (totalMinutes <= 15 * 60 + 30) {
      return {
        label: 'KBM Sesi 3 (Praktik Vokasi)',
        badgeClass: 'bg-emerald-950/80 text-emerald-200 border-emerald-600/70',
        dotClass: 'bg-emerald-400 animate-pulse',
        detail: 'Jam Pelajaran Ke-7 s.d. 10',
      };
    } else {
      return {
        label: 'KBM Selesai · Layanan TU Standby',
        badgeClass: 'bg-slate-800/80 text-slate-300 border-slate-700',
        dotClass: 'bg-slate-400',
        detail: 'Administrasi & Ekstrakurikuler',
      };
    }
  }, [currentTime]);

  return (
    <section className="relative rounded-3xl overflow-hidden border border-slate-200/90 shadow-lg mb-8 bg-white transition-all">
      {/* Authentic Indonesian Batik Parang Top Ribbon */}
      <BatikParangRibbon height={7} />

      {/* Hero Body with Indonesian Batik Parang & Kawung Pattern Wallpaper */}
      <div className="relative p-6 sm:p-8 lg:p-9 text-white overflow-hidden bg-gradient-to-br from-[#071328] via-[#0b1c3a] to-[#061124]">
        {/* Real Batik Kawung Pattern Texture Overlay */}
        <BatikKawungPattern opacity={0.06} className="text-amber-300" />

        {/* Real Batik Parang Background Image Blend */}
        <div
          className="absolute inset-0 bg-cover bg-center pointer-events-none opacity-14 mix-blend-screen select-none scale-105"
          style={{ backgroundImage: `url(${IMAGES.batikPattern})` }}
          aria-hidden="true"
        />

        {/* Ambient Radial Heritage Lighting */}
        <div
          className="absolute -top-24 -right-24 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-24 -left-24 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        {/* Traditional Batik Corner Ornaments */}
        <BatikCornerOrnament position="top-right" className="text-amber-400/30" size={80} />
        <BatikCornerOrnament position="top-left" className="text-sky-300/25" size={80} />

        {/* Content Layout */}
        <div className="relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            {/* Left Column: Identity & Modern Headline */}
            <div className="max-w-3xl space-y-3">
              {/* National Heritage & Institutional Badges */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 text-xs font-bold tracking-wide backdrop-blur-md shadow-xs font-display">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>SMK PUSAT KEUNGGULAN (SMK-PK)</span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-slate-200 text-xs font-semibold backdrop-blur-md font-display">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Akreditasi A</span>
                  <span aria-hidden="true" className="text-slate-400">·</span>
                  <span className="font-mono text-[11px]">NPSN: 20103785</span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-200 text-xs font-semibold backdrop-blur-md font-display">
                  <Award className="w-3.5 h-3.5 text-sky-400" />
                  <span>LSP-P1 BNSP</span>
                </div>
              </div>

              {/* Main Title with Modern Indonesian Educational Pride */}
              <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight leading-tight">
                Sistem Informasi Manajemen Terpadu KBM &amp; Tata Ruang
              </h1>

              {/* Modern Highlight Paragraph */}
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl font-normal">
                Pusat kendali operasional kurikulum <strong>SMKN 46 Jakarta</strong>: distribusi serentak{' '}
                <span className="text-amber-300 font-semibold">25 rombongan belajar</span> ke{' '}
                <span className="text-sky-300 font-semibold">22 ruang gedung pokok</span> dan{' '}
                <span className="text-emerald-300 font-semibold">3 fasilitas khusus</span> (Masjid, Panggung Sekolah &amp; Perpustakaan) tanpa shift sore.
              </p>

              {/* Cultural Indonesian Motto Strip */}
              <div className="pt-1 flex flex-wrap items-center gap-3 text-xs text-amber-300/90 font-medium">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
                  <span className="italic font-display font-medium">
                    « Cerdas, Berkarakter, Berakhlak Mulia &amp; Siap Kerja »
                  </span>
                </div>
                <span className="hidden sm:inline text-slate-500">|</span>
                <span className="text-slate-400 text-[11px]">
                  Cipinang Pulo, Jatinegara, Jakarta Timur
                </span>
              </div>
            </div>

            {/* Right Column: Live Realtime WIB Clock & Fast Triggers */}
            <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-4 shrink-0">
              {/* Realtime Clock Card with Gold Batik Touch */}
              <div className="p-4 rounded-2xl bg-slate-900/85 border border-amber-500/40 backdrop-blur-md shadow-xl text-left lg:text-right min-w-[230px] relative overflow-hidden group">
                {/* Subtle Parang strip in clock */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 via-amber-300 to-sky-500"></div>

                <div className="text-[11px] font-medium text-slate-400 font-display">
                  {formattedDate}
                </div>
                <div className="font-mono text-2xl sm:text-3xl font-black text-amber-300 tracking-tight mt-0.5 tabular-nums flex items-baseline lg:justify-end gap-1.5">
                  <span>{formattedTime}</span>
                  <span className="text-xs font-sans font-bold text-slate-400">WIB</span>
                </div>

                {/* Realtime Status Badge */}
                <div className="mt-2.5 inline-flex items-center gap-2 px-2.5 py-1 rounded-xl text-xs font-semibold border backdrop-blur-md shadow-xs">
                  <span className={`w-2 h-2 rounded-full ${currentStatus.dotClass}`}></span>
                  <span className="text-slate-100 font-display text-[11px]">{currentStatus.label}</span>
                </div>
              </div>

              {/* Action Buttons Row */}
              <div className="flex items-center gap-2">
                {onOpenCommandPalette && (
                  <button
                    onClick={onOpenCommandPalette}
                    className="flex items-center gap-1.5 px-3 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold transition-all border border-white/20 shadow-xs backdrop-blur-md font-display cursor-pointer"
                    title="Pencarian Cepat Data & Perintah (Ctrl+K)"
                  >
                    <Search className="w-3.5 h-3.5 text-amber-300" />
                    <span className="hidden sm:inline">Cari Data</span>
                    <kbd className="hidden md:inline-flex items-center px-1.5 py-0.2 text-[10px] font-mono text-slate-200 bg-white/20 rounded border border-white/30">
                      ⌘K
                    </kbd>
                  </button>
                )}

                <button
                  onClick={onOpenKiosk}
                  className="flex items-center gap-2 px-3.5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold transition-all shadow-md font-display cursor-pointer"
                  title="Buka Mode Smart TV Display Layar Lobi"
                >
                  <Tv className="w-3.5 h-3.5 text-white" />
                  <span>Smart TV</span>
                </button>

                {/* Toggle Collapse Button */}
                <button
                  onClick={() => setIsCollapsed(!isCollapsed)}
                  className="p-2 bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white rounded-xl transition-all border border-white/10 cursor-pointer"
                  title={isCollapsed ? 'Tampilkan Metrik Rinci' : 'Sembunyikan / Minimalisir Metrik'}
                >
                  {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Cultural Metric Cards in Modern Architecture (Collapsible) */}
      {!isCollapsed && (
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200/80 bg-slate-50/90 border-t border-slate-200">
          {/* Metric 1: 25 Rombel */}
          <button
            type="button"
            onClick={() => onNavigateToTab('pembagian-kelas')}
            className="p-4 sm:p-5 text-left hover:bg-white transition-all group cursor-pointer relative overflow-hidden"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 font-display">
                Kapasitas Belajar
              </span>
              <div className="w-8 h-8 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center group-hover:scale-110 transition-transform shadow-2xs">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="font-display text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              25 <span className="text-sm font-bold text-sky-600">Rombel</span>
            </div>
            <div className="text-xs text-slate-600 mt-1 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="truncate">100% Shift Pagi Serentak</span>
            </div>
          </button>

          {/* Metric 2: 22 + 3 Tata Ruang */}
          <button
            type="button"
            onClick={() => onNavigateToTab('pembagian-kelas')}
            className="p-4 sm:p-5 text-left hover:bg-white transition-all group cursor-pointer relative overflow-hidden"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 font-display">
                Tata Ruang Gedung
              </span>
              <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center group-hover:scale-110 transition-transform shadow-2xs">
                <Building className="w-4 h-4" />
              </div>
            </div>
            <div className="font-display text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              22 + 3 <span className="text-sm font-bold text-amber-600">Ruangan</span>
            </div>
            <div className="text-xs text-slate-600 mt-1 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0"></span>
              <span className="truncate">22 Kelas + Masjid, Panggung, Perpus</span>
            </div>
          </button>

          {/* Metric 3: SOP Agenda Lapangan Pagi */}
          <button
            type="button"
            onClick={() => onNavigateToTab('kegiatan-pagi')}
            className="p-4 sm:p-5 text-left hover:bg-white transition-all group cursor-pointer relative overflow-hidden"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 font-display">
                Agenda Pagi Hari Ini
              </span>
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center group-hover:scale-110 transition-transform shadow-2xs">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="font-display text-lg sm:text-xl font-black text-slate-900 tracking-tight truncate">
              {todayName}: {activeToday?.namaKegiatan?.split(' ')[0] || 'Kegiatan'}
            </div>
            <div className="text-xs text-slate-600 mt-1 flex items-center gap-1 truncate">
              <span className="font-mono text-emerald-700 font-bold">{activeToday?.waktuMulai} - {activeToday?.waktuSelesai}</span>
              <span>· {activeToday?.lokasi}</span>
            </div>
          </button>

          {/* Metric 4: Kalender Akademik */}
          <button
            type="button"
            onClick={() => onNavigateToTab('kalender-event')}
            className="p-4 sm:p-5 text-left hover:bg-white transition-all group cursor-pointer relative overflow-hidden"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 font-display">
                Kalender Akademik
              </span>
              <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center group-hover:scale-110 transition-transform shadow-2xs">
                <Layers className="w-4 h-4" />
              </div>
            </div>
            <div className="font-display text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {events.length} <span className="text-sm font-bold text-indigo-600">Event</span>
            </div>
            <div className="text-xs text-slate-600 mt-1 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0"></span>
              <span className="truncate">Semester Genap 2025/2026 Aktif</span>
            </div>
          </button>
        </div>
      )}
    </section>
  );
};
