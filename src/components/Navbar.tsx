import React from 'react';
import { UserSession } from '../types';
import { AuthRoleSelector } from './AuthRoleSelector';
import { FileSpreadsheet, Tv, Search, Command, ShieldCheck, Award, CheckCircle2, Building2 } from 'lucide-react';
import { IMAGES } from '../assets/images';

export type ActiveTab = 'kegiatan-pagi' | 'pembagian-kelas' | 'kalender-event';

interface NavbarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  currentUser: UserSession;
  onSelectUser: (user: UserSession) => void;
  onExportMasterExcel: () => void;
  onOpenKioskMode: () => void;
  onLockPortal?: () => void;
  onOpenCommandPalette?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onTabChange,
  currentUser,
  onSelectUser,
  onExportMasterExcel,
  onOpenKioskMode,
  onLockPortal,
  onOpenCommandPalette,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-xs">
      {/* Top Prestigious Institutional Micro-Ribbon */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 text-slate-300 text-[11px] py-1.5 px-4 sm:px-6 lg:px-8 border-b border-slate-800 shadow-2xs hidden sm:block">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5 tracking-wide font-medium">
            <span className="relative flex h-2 w-2 items-center justify-center">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400"></span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-white font-bold tracking-wider text-[10px] uppercase shadow-2xs">
              <Building2 className="w-3 h-3 text-slate-300" />
              <span>PEMERINTAH PROVINSI DKI JAKARTA</span>
            </span>
            <span aria-hidden="true" className="text-slate-600 font-bold select-none">/</span>
            <span className="text-slate-300 font-semibold tracking-wide hover:text-white transition-colors">
              DINAS PENDIDIKAN
            </span>
            <span aria-hidden="true" className="text-slate-600 font-bold select-none">/</span>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-800/80 border border-slate-700/80 text-slate-200 font-bold text-[10px] tracking-wide shadow-2xs">
              <span>SMK NEGERI 46 JAKARTA</span>
              <span className="text-slate-400 font-mono font-normal">(NPSN: 20103785)</span>
            </span>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-sans">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-300 border border-amber-500/25 font-bold tracking-wide shadow-2xs hover:bg-amber-500/15 transition-colors">
              <Award className="w-3 h-3 text-amber-400" />
              <span>Akreditasi A (Amat Baik)</span>
            </span>
            <span aria-hidden="true" className="text-slate-700 select-none">·</span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-500/10 text-sky-300 border border-sky-500/25 font-bold tracking-wide shadow-2xs hover:bg-sky-500/15 transition-colors">
              <ShieldCheck className="w-3 h-3 text-sky-400" />
              <span>LSP-P1 BNSP Terlisensi</span>
            </span>
            <span aria-hidden="true" className="text-slate-700 select-none">·</span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold tracking-wide shadow-2xs">
              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              <span>Portal Aktif (TU &amp; KBM)</span>
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-18">
          {/* Zone 1: Single text element wordmark + School Logo */}
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onTabChange('kegiatan-pagi');
            }}
            className="flex items-center gap-3 group"
          >
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl p-1 bg-white border border-slate-200 shadow-xs group-hover:shadow-sm group-hover:scale-105 transition-all overflow-hidden shrink-0">
              <img
                src={IMAGES.logo}
                alt="Logo SMKN 46 Jakarta"
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="leading-tight">
              <span className="text-base sm:text-lg font-black tracking-tight text-slate-900 group-hover:text-indigo-700 transition-colors whitespace-nowrap block">
                SMKN 46 JAKARTA
              </span>
              <span className="text-[11px] text-slate-500 font-medium hidden sm:block">
                Sistem Informasi Terpadu &amp; Layanan Sekolah
              </span>
            </div>
          </a>

          {/* Zone 2: Navigation Links (Clean, modern segmented office tabs) */}
          <nav className="hidden md:flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/80">
            <button
              onClick={() => onTabChange('kegiatan-pagi')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                activeTab === 'kegiatan-pagi'
                  ? 'bg-white text-slate-900 font-bold shadow-2xs border border-slate-200/60'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Kegiatan Pagi &amp; KBM
            </button>

            <button
              onClick={() => onTabChange('pembagian-kelas')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                activeTab === 'pembagian-kelas'
                  ? 'bg-white text-slate-900 font-bold shadow-2xs border border-slate-200/60'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Direktori Rombel &amp; Kelas
            </button>

            <button
              onClick={() => onTabChange('kalender-event')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                activeTab === 'kalender-event'
                  ? 'bg-white text-slate-900 font-bold shadow-2xs border border-slate-200/60'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Kalender Akademik
            </button>
          </nav>

          {/* Zone 3: Actions (Quick Search, Smart TV mode, Excel Master Export, User Auth) */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {onOpenCommandPalette && (
              <button
                onClick={onOpenCommandPalette}
                className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200/90 rounded-xl transition-all shadow-2xs group"
                title="Pencarian Cepat Data & Perintah (Ctrl+K)"
              >
                <Search className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-700 transition-colors" />
                <span className="hidden xl:inline">Cari data / perintah...</span>
                <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.2 text-[10px] font-mono text-slate-400 bg-white rounded border border-slate-200 shadow-2xs">
                  ⌘K
                </kbd>
              </button>
            )}

            <button
              onClick={onOpenKioskMode}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl transition-all shadow-2xs whitespace-nowrap"
              title="Tampilkan Mode Smart TV / Layar Lobi Sekolah"
            >
              <Tv className="w-3.5 h-3.5 text-emerald-600" />
              <span className="hidden lg:inline">Layar Smart TV</span>
            </button>

            <button
              onClick={onExportMasterExcel}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-all shadow-2xs whitespace-nowrap"
              title="Download Seluruh Laporan Sekolah dalam Format Excel (.xlsx)"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              <span className="hidden sm:inline">Export Excel</span>
              <span className="sm:hidden">Excel</span>
            </button>

            <AuthRoleSelector
              currentUser={currentUser}
              onSelectUser={onSelectUser}
              onOpenKioskMode={onOpenKioskMode}
              onLockPortal={onLockPortal}
            />
          </div>
        </div>

        {/* Mobile Navigation bar */}
        <div className="flex md:hidden items-center justify-between border-t border-slate-100 py-2 overflow-x-auto gap-1.5 text-xs font-medium">
          {onOpenCommandPalette && (
            <button
              onClick={onOpenCommandPalette}
              className="p-1.5 rounded-lg text-slate-600 bg-slate-100 hover:bg-slate-200 shrink-0"
              title="Pencarian Cepat"
            >
              <Search className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => onTabChange('kegiatan-pagi')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${
              activeTab === 'kegiatan-pagi'
                ? 'bg-slate-900 text-white font-bold shadow-2xs'
                : 'text-slate-600 bg-slate-100'
            }`}
          >
            Kegiatan Sekolah
          </button>
          <button
            onClick={() => onTabChange('pembagian-kelas')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${
              activeTab === 'pembagian-kelas'
                ? 'bg-slate-900 text-white font-bold shadow-2xs'
                : 'text-slate-600 bg-slate-100'
            }`}
          >
            Pembagian Kelas
          </button>
          <button
            onClick={() => onTabChange('kalender-event')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${
              activeTab === 'kalender-event'
                ? 'bg-slate-900 text-white font-bold shadow-2xs'
                : 'text-slate-600 bg-slate-100'
            }`}
          >
            Event Sekolah
          </button>
          <button
            onClick={onOpenKioskMode}
            className="px-2.5 py-1.5 rounded-lg text-slate-800 bg-slate-200/80 font-semibold whitespace-nowrap"
          >
            TV
          </button>
        </div>
      </div>
    </header>
  );
};
