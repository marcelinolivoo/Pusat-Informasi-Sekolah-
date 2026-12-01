import React, { useState, useEffect, useMemo } from 'react';
import {
  Clock,
  Flag,
  BookOpen,
  Coffee,
  Sun,
  Home,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import {
  BatikParangRibbon,
  BatikKawungPattern,
  BatikCornerOrnament,
} from './BatikMotifs';

interface TimelineStep {
  id: string;
  waktuMulai: string;
  waktuSelesai: string;
  startMinutes: number;
  endMinutes: number;
  namaKegiatan: string;
  kategori: string;
  lokasi: string;
  isRest?: boolean;
  durasiLabel?: string;
  iconType: 'flag' | 'book' | 'coffee' | 'sun' | 'home';
}

const SCHOOL_TIMELINE_STEPS: TimelineStep[] = [
  {
    id: 'step_1',
    waktuMulai: '06:30',
    waktuSelesai: '07:30',
    startMinutes: 6 * 60 + 30, // 390
    endMinutes: 7 * 60 + 30, // 450
    namaKegiatan: 'Upacara / Apel Pagi',
    kategori: 'Rutinitas Lapangan',
    lokasi: 'Lapangan Utama',
    iconType: 'flag',
  },
  {
    id: 'step_2',
    waktuMulai: '07:30',
    waktuSelesai: '09:45',
    startMinutes: 7 * 60 + 30, // 450
    endMinutes: 9 * 60 + 45, // 585
    namaKegiatan: 'KBM Sesi 1',
    kategori: 'Jam Ke 1 - 3',
    lokasi: 'Ruang Kelas',
    iconType: 'book',
  },
  {
    id: 'step_3',
    waktuMulai: '09:45',
    waktuSelesai: '10:15',
    startMinutes: 9 * 60 + 45, // 585
    endMinutes: 10 * 60 + 15, // 615
    namaKegiatan: 'Istirahat 1',
    kategori: 'Waktu Istirahat',
    lokasi: 'Kantin & Gazebo',
    isRest: true,
    durasiLabel: '30 Menit',
    iconType: 'coffee',
  },
  {
    id: 'step_4',
    waktuMulai: '10:15',
    waktuSelesai: '11:45',
    startMinutes: 10 * 60 + 15, // 615
    endMinutes: 11 * 60 + 45, // 705
    namaKegiatan: 'KBM Sesi 2',
    kategori: 'Jam Ke 4 - 5',
    lokasi: 'Ruang Kelas & Lab',
    iconType: 'book',
  },
  {
    id: 'step_5',
    waktuMulai: '11:45',
    waktuSelesai: '12:30',
    startMinutes: 11 * 60 + 45, // 705
    endMinutes: 12 * 60 + 30, // 750
    namaKegiatan: 'Istirahat 2 (ISHOMA)',
    kategori: 'Dzuhur & Makan',
    lokasi: 'Masjid & Kantin',
    isRest: true,
    durasiLabel: '45 Menit',
    iconType: 'sun',
  },
  {
    id: 'step_6',
    waktuMulai: '12:30',
    waktuSelesai: '14:30',
    startMinutes: 12 * 60 + 30, // 750
    endMinutes: 14 * 60 + 30, // 870
    namaKegiatan: 'KBM Sesi 3',
    kategori: 'Jam Ke 6 - 8',
    lokasi: 'Ruang Kelas',
    iconType: 'book',
  },
  {
    id: 'step_7',
    waktuMulai: '14:30',
    waktuSelesai: '15:00',
    startMinutes: 14 * 60 + 30, // 870
    endMinutes: 15 * 60 + 0, // 900
    namaKegiatan: 'Piket & Bel Pulang',
    kategori: 'Evaluasi & Pulang',
    lokasi: 'Kelas & Gerbang',
    iconType: 'home',
  },
];

export const GarisWaktuKegiatanSekolah: React.FC = () => {
  const [now, setNow] = useState<Date>(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const formattedTime = now.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  // Find the currently active step
  const activeStep = useMemo(() => {
    return SCHOOL_TIMELINE_STEPS.find(
      (step) => currentMinutes >= step.startMinutes && currentMinutes < step.endMinutes
    );
  }, [currentMinutes]);

  const renderIcon = (type: TimelineStep['iconType'], isActive: boolean) => {
    const cls = `w-3.5 h-3.5 ${isActive ? 'text-amber-300' : 'text-slate-500'}`;
    switch (type) {
      case 'flag':
        return <Flag className={cls} />;
      case 'coffee':
        return <Coffee className={isActive ? 'text-amber-300' : 'text-amber-600'} />;
      case 'sun':
        return <Sun className={isActive ? 'text-amber-300' : 'text-amber-600'} />;
      case 'home':
        return <Home className={cls} />;
      default:
        return <BookOpen className={cls} />;
    }
  };

  return (
    <div className="relative rounded-2xl bg-[#fdfcf9] border border-amber-900/15 shadow-sm overflow-hidden transition-all">
      {/* Straight horizontal Indonesian Batik ribbon top accent */}
      <BatikParangRibbon height={5} />

      {/* Subtle Batik Kawung Watermark */}
      <BatikKawungPattern opacity={0.03} className="text-amber-900" />

      {/* Subtle Batik Corner Accent */}
      <BatikCornerOrnament position="top-right" size={54} className="text-amber-600/15" />

      <div className="relative z-10 p-4 sm:p-5">
        {/* Top Header of the Timeline: Cultural Title & Live Indicator */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 mb-3.5 border-b border-amber-900/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center text-white shadow-xs shrink-0">
              <Clock className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="font-display text-xs sm:text-sm font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <span>Alur Garis Waktu Kegiatan KBM Harian</span>
                <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-300/60 hidden sm:inline">
                  06:30 - 15:30 WIB
                </span>
              </h3>
              <p className="text-[11px] text-slate-500 font-sans mt-0.5">
                Standar Operasional Prosedur (SOP) harian SMKN 46 Jakarta: apel pagi, KBM teori/praktik, 2 waktu istirahat, dan kepulangan.
              </p>
            </div>
          </div>

          {/* Real-Time Live Clock Badge */}
          <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-amber-500/25 text-xs shadow-2xs font-medium">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-[11px] text-slate-500 font-normal font-display">WIB:</span>
              <span className="font-mono font-bold text-amber-900 text-xs tabular-nums">
                {formattedTime}
              </span>
            </div>

            {activeStep && (
              <div className="hidden lg:flex items-center gap-1.5 text-[11px] px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-900 border border-emerald-300/80 font-bold font-display shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Aktif: {activeStep.namaKegiatan}</span>
              </div>
            )}
          </div>
        </div>

        {/* 7 Connected Sequential Timeline Cards with Batik Touches */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2.5 text-xs">
          {SCHOOL_TIMELINE_STEPS.map((step, idx) => {
            const isActive =
              currentMinutes >= step.startMinutes && currentMinutes < step.endMinutes;
            const isPast = currentMinutes >= step.endMinutes;

            return (
              <div
                key={step.id}
                className={`relative rounded-xl p-3 flex flex-col justify-between transition-all duration-200 border ${
                  isActive
                    ? 'bg-gradient-to-br from-[#08152e] via-[#0d2146] to-[#071328] text-white border-amber-400/70 shadow-md ring-2 ring-amber-400/30 -translate-y-0.5'
                    : step.isRest
                    ? 'bg-gradient-to-b from-amber-50/90 to-amber-100/40 hover:bg-amber-100/70 border-amber-300/80 text-slate-800 shadow-2xs'
                    : isPast
                    ? 'bg-slate-50/80 border-slate-200/70 text-slate-500 opacity-80 hover:opacity-100'
                    : 'bg-white hover:bg-amber-50/40 border-slate-200/90 text-slate-800 shadow-2xs'
                }`}
              >
                {/* Active step top golden hairline */}
                {isActive && (
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 via-amber-300 to-sky-400 rounded-t-xl" />
                )}

                <div>
                  {/* Top Row: Time and Status/Badge */}
                  <div className="flex items-center justify-between gap-1 mb-1.5">
                    <span
                      className={`font-mono text-[11px] font-bold tracking-tight ${
                        isActive
                          ? 'text-amber-300 font-extrabold'
                          : step.isRest
                          ? 'text-amber-900 font-bold'
                          : isPast
                          ? 'text-slate-400'
                          : 'text-slate-700'
                      }`}
                    >
                      {step.waktuMulai} - {step.waktuSelesai}
                    </span>

                    {isActive ? (
                      <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 flex items-center gap-1 font-display">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                        <span>Live</span>
                      </span>
                    ) : step.isRest ? (
                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-amber-200/70 text-amber-900 border border-amber-300/80 font-display">
                        {step.durasiLabel}
                      </span>
                    ) : isPast ? (
                      <span title="Selesai">
                        <CheckCircle2 className="w-3.5 h-3.5 text-slate-300" />
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-400 font-mono">#{idx + 1}</span>
                    )}
                  </div>

                  {/* Activity Name */}
                  <div className="flex items-center gap-1.5 mt-1">
                    {renderIcon(step.iconType, isActive)}
                    <h4
                      className={`font-display text-xs font-bold leading-tight truncate ${
                        isActive
                          ? 'text-white'
                          : step.isRest
                          ? 'text-amber-950'
                          : 'text-slate-900'
                      }`}
                      title={step.namaKegiatan}
                    >
                      {step.namaKegiatan}
                    </h4>
                  </div>

                  {/* Category & Location Subtext */}
                  <div
                    className={`text-[10px] mt-1 leading-snug truncate ${
                      isActive ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {step.kategori}
                  </div>
                </div>

                {/* Card Footer Location */}
                <div
                  className={`mt-2.5 pt-1.5 border-t text-[10px] flex items-center justify-between ${
                    isActive
                      ? 'border-amber-500/30 text-amber-300'
                      : 'border-slate-100 text-slate-400'
                  }`}
                >
                  <span className="truncate" title={step.lokasi}>
                    {step.lokasi}
                  </span>
                  {step.isRest && !isActive && (
                    <span className="text-amber-700 font-bold text-[9px] font-display">Rehat</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
