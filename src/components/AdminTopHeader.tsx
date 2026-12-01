import React from 'react';
import {
  Menu,
  Search,
  Tv,
  FileSpreadsheet,
  Printer,
  Sparkles,
} from 'lucide-react';
import { ActiveTab } from './Navbar';
import { UserSession } from '../types';
import { AuthRoleSelector } from './AuthRoleSelector';
import { IMAGES } from '../assets/images';
import { BatikParangRibbon, BatikKawungPattern } from './BatikMotifs';

interface AdminTopHeaderProps {
  onToggleSidebar: () => void;
  activeTab?: ActiveTab;
  currentUser: UserSession;
  onSelectUser: (user: UserSession) => void;
  onOpenKioskMode: () => void;
  onExportMasterExcel: () => void;
  onOpenPrintModal: () => void;
  onOpenCommandPalette: () => void;
  onLockPortal: () => void;
}

export const AdminTopHeader: React.FC<AdminTopHeaderProps> = ({
  onToggleSidebar,
  currentUser,
  onSelectUser,
  onOpenKioskMode,
  onExportMasterExcel,
  onOpenPrintModal,
  onOpenCommandPalette,
  onLockPortal,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-xs relative">
      {/* Authentic Indonesian Batik Parang Accent Ribbon */}
      <BatikParangRibbon height={5} />

      {/* Subtle Batik Kawung pattern background */}
      <BatikKawungPattern opacity={0.03} />

      <div className="relative z-10 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Left: Hamburger Button (Always visible on all screens, laptop & mobile) & School Wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onToggleSidebar}
            className="flex items-center gap-2.5 px-3 py-2 text-slate-800 hover:text-slate-950 bg-slate-100 hover:bg-slate-200/90 active:scale-95 border border-slate-300/80 rounded-xl transition-all font-display font-bold text-xs shrink-0 shadow-2xs group cursor-pointer"
            title="Buka / Tutup Menu Navigasi Samping (Sidebar SIM)"
            aria-label="Toggle navigation menu"
          >
            <div className="flex flex-col gap-1 w-4">
              <span className="w-4 h-0.5 bg-slate-800 rounded-full transition-transform group-hover:bg-sky-600"></span>
              <span className="w-3 h-0.5 bg-slate-800 rounded-full transition-transform group-hover:w-4 group-hover:bg-amber-600"></span>
              <span className="w-3.5 h-0.5 bg-slate-800 rounded-full transition-transform group-hover:w-4 group-hover:bg-sky-600"></span>
            </div>
            <span className="font-display font-bold text-xs text-slate-900 tracking-tight">
              Menu SIM
            </span>
          </button>

          {/* School Brand Wordmark & Logo */}
          <div className="flex items-center gap-2.5 pl-1 border-l border-slate-200/80">
            <div className="w-9 h-9 rounded-xl p-0.5 bg-white border border-slate-200 shadow-2xs shrink-0 flex items-center justify-center">
              <img
                src={IMAGES.logo}
                alt="Logo SMKN 46 Jakarta"
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="hidden sm:block">
              <div className="font-display text-xs sm:text-sm font-black text-slate-900 tracking-tight leading-tight">
                SMKN 46 JAKARTA
              </div>
              <div className="text-[10px] text-amber-700 font-bold leading-none mt-0.5 flex items-center gap-1 font-display">
                <Sparkles className="w-2.5 h-2.5 text-amber-500" />
                <span>Sekolah Pusat Keunggulan</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Quick Action Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Quick Search Bar Trigger */}
          <button
            onClick={onOpenCommandPalette}
            className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200/90 rounded-xl transition-all shadow-2xs group cursor-pointer"
            title="Pencarian Global Cepat (Ctrl+K)"
          >
            <Search className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-700 transition-colors" />
            <span className="hidden md:inline font-display text-xs">Cari data...</span>
            <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.2 text-[10px] font-mono text-slate-400 bg-white rounded border border-slate-200 shadow-2xs">
              ⌘K
            </kbd>
          </button>

          {/* Smart TV Display button */}
          <button
            onClick={onOpenKioskMode}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl transition-all shadow-2xs whitespace-nowrap cursor-pointer font-display"
            title="Buka Mode Smart TV Layar Lobi"
          >
            <Tv className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden sm:inline">Smart TV</span>
          </button>

          {/* Export Excel button */}
          <button
            onClick={onExportMasterExcel}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-all shadow-2xs whitespace-nowrap cursor-pointer font-display"
            title="Download Seluruh Master Data Excel (.xlsx)"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden xl:inline">Export Excel</span>
          </button>

          {/* Print Official Letterhead Document button */}
          <button
            onClick={onOpenPrintModal}
            className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-all shadow-2xs whitespace-nowrap cursor-pointer font-display"
            title="Cetak Dokumen Resmi Ber-Kop Surat Dinas Pendidikan"
          >
            <Printer className="w-3.5 h-3.5 text-slate-600" />
            <span>Cetak Dokumen</span>
          </button>

          {/* User Profile / Role Switcher Modal */}
          <AuthRoleSelector
            currentUser={currentUser}
            onSelectUser={onSelectUser}
            onOpenKioskMode={onOpenKioskMode}
            onLockPortal={onLockPortal}
          />
        </div>
      </div>
    </header>
  );
};
