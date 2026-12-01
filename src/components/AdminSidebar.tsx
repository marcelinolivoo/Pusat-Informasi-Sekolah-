import React, { useState, useEffect } from 'react';
import {
  Clock,
  GraduationCap,
  Calendar,
  Building2,
  Tv,
  FileSpreadsheet,
  Printer,
  Search,
  Key,
  LogOut,
  X,
  Shield,
  Sparkles,
  ChevronRight,
  Award,
  CheckCircle2,
} from 'lucide-react';
import { ActiveTab } from './Navbar';
import { UserSession } from '../types';
import { IMAGES } from '../assets/images';
import { BatikParangRibbon, BatikKawungPattern, BatikCornerOrnament } from './BatikMotifs';

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  currentUser: UserSession;
  onSelectUser: (user: UserSession) => void;
  onOpenKioskMode: () => void;
  onExportMasterExcel: () => void;
  onOpenPrintModal: () => void;
  onOpenCommandPalette: () => void;
  onLockPortal: () => void;
  onOpenRoleModal: () => void;
  onNavigateSubTab?: (parentTab: ActiveTab, subMode: string) => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  isOpen,
  onClose,
  activeTab,
  onTabChange,
  currentUser,
  onOpenKioskMode,
  onExportMasterExcel,
  onOpenPrintModal,
  onOpenCommandPalette,
  onLockPortal,
  onOpenRoleModal,
}) => {
  // Live clock state
  const [currentTime, setCurrentTime] = useState<Date>(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedTime = currentTime.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).replace(/:/g, '.');

  const formattedDate = currentTime.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleSelectTab = (tab: ActiveTab) => {
    onTabChange(tab);
    onClose();
  };

  // Primary navigation items (Simple, complete, uncluttered)
  const menuItems: {
    id: ActiveTab;
    title: string;
    subtitle: string;
    badge: string;
    icon: React.ReactNode;
    color: string;
  }[] = [
    {
      id: 'kegiatan-pagi',
      title: 'Kegiatan Pagi & KBM',
      subtitle: 'SOP agenda harian & garis waktu KBM',
      badge: 'Senin - Jumat',
      icon: <Clock className="w-5 h-5 text-amber-500" />,
      color: 'amber',
    },
    {
      id: 'pembagian-kelas',
      title: '25 Rombel & Tata Ruang',
      subtitle: '22 Ruang gedung + 3 fasilitas khusus',
      badge: '25 Rombel',
      icon: <GraduationCap className="w-5 h-5 text-sky-500" />,
      color: 'sky',
    },
    {
      id: 'kalender-event',
      title: 'Kalender Akademik',
      subtitle: 'Agenda mingguan, ujian & event sekolah',
      badge: 'Semester Genap',
      icon: <Calendar className="w-5 h-5 text-emerald-500" />,
      color: 'emerald',
    },
  ];

  return (
    <>
      {/* Backdrop Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200"
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container with authentic Indonesian Batik theme */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-80 sm:w-84 max-w-[85vw] bg-[#fdfcf9] border-r border-amber-900/15 flex flex-col justify-between transition-all duration-300 ease-in-out shadow-2xl overflow-hidden ${
          isOpen
            ? 'translate-x-0 opacity-100 visible pointer-events-auto'
            : '-translate-x-full opacity-0 invisible pointer-events-none'
        }`}
      >
        {/* Subtle authentic Batik Kawung background watermark across entire sidebar */}
        <BatikKawungPattern opacity={0.04} className="text-amber-900" />

        {/* Straight horizontal Indonesian Batik ribbon top */}
        <BatikParangRibbon height={5} />

        {/* Header Section: Brand, Heritage & Live WIB Clock */}
        <div className="relative p-5 border-b border-amber-900/10 shrink-0 bg-gradient-to-b from-amber-50/70 via-white to-transparent">
          {/* Subtle Batik Corner Accent */}
          <BatikCornerOrnament position="top-right" size={60} className="text-amber-600/20" />

          <div className="relative z-10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl p-1 bg-white border border-amber-500/25 shadow-xs flex items-center justify-center shrink-0">
                <img
                  src={IMAGES.logo}
                  alt="Logo SMKN 46 Jakarta"
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="leading-tight">
                <h1 className="font-display text-base font-extrabold tracking-tight text-slate-900">
                  SIM SMKN 46 JAKARTA
                </h1>
                <div className="font-display text-[11px] font-bold text-amber-700 flex items-center gap-1 mt-0.5">
                  <Sparkles className="w-3 h-3 text-amber-500" />
                  <span>Sekolah Pusat Keunggulan</span>
                </div>
              </div>
            </div>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-800 hover:bg-amber-100/50 rounded-xl transition-colors cursor-pointer"
              title="Tutup Menu (Esc)"
              aria-label="Tutup navigasi sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Heritage Status Strip & Live Clock Card */}
          <div className="mt-3.5 p-2.5 rounded-xl bg-white border border-amber-500/20 shadow-2xs flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-[11px] font-bold font-display text-slate-700">
              <Shield className="w-3.5 h-3.5 text-amber-600" />
              <span>Admin Tata Usaha</span>
            </div>
            <div className="flex items-center gap-1.5 font-mono font-bold text-amber-700 text-xs">
              <Clock className="w-3.5 h-3.5 text-amber-500" />
              <span>{formattedTime} WIB</span>
            </div>
          </div>
        </div>

        {/* Main Menu Section: Clean, Direct, Satisfying (No confusing nested accordions) */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5 relative z-10">
          <div>
            <div className="flex items-center justify-between px-1 mb-2.5">
              <span className="font-display text-[11px] font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                <span>Modul Navigasi Utama</span>
              </span>
              <span className="text-[10px] text-slate-400 font-medium font-display">
                Pilih halaman
              </span>
            </div>

            {/* Direct Menu Items */}
            <div className="space-y-2">
              {menuItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelectTab(item.id)}
                    className={`w-full text-left p-3.5 rounded-2xl transition-all cursor-pointer border flex items-center justify-between gap-3 group relative overflow-hidden ${
                      isActive
                        ? 'bg-gradient-to-r from-[#09152e] to-[#0d1f42] text-white border-amber-500/40 shadow-md'
                        : 'bg-white hover:bg-amber-50/50 text-slate-800 border-slate-200/80 hover:border-amber-400/50 shadow-2xs'
                    }`}
                  >
                    {/* Active Golden Glow indicator */}
                    {isActive && (
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-amber-400 to-amber-600" />
                    )}

                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
                          isActive
                            ? 'bg-amber-500/20 border border-amber-400/40 shadow-xs'
                            : 'bg-amber-50 border border-amber-200/60'
                        }`}
                      >
                        {item.icon}
                      </div>
                      <div className="min-w-0">
                        <div
                          className={`font-display text-sm font-bold truncate ${
                            isActive ? 'text-white' : 'text-slate-900 group-hover:text-amber-800'
                          }`}
                        >
                          {item.title}
                        </div>
                        <div
                          className={`text-[11px] truncate mt-0.5 ${
                            isActive ? 'text-slate-300' : 'text-slate-500'
                          }`}
                        >
                          {item.subtitle}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-md font-display font-bold ${
                          isActive
                            ? 'bg-amber-400 text-slate-950 shadow-2xs'
                            : 'bg-slate-100 text-slate-600 group-hover:bg-amber-100 group-hover:text-amber-900'
                        }`}
                      >
                        {item.badge}
                      </span>
                      <ChevronRight
                        className={`w-4 h-4 transition-transform group-hover:translate-x-0.5 ${
                          isActive ? 'text-amber-400' : 'text-slate-300 group-hover:text-amber-600'
                        }`}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fast Institutional Output & Services */}
          <div>
            <div className="font-display text-[11px] font-bold uppercase tracking-wider text-amber-800 px-1 mb-2.5 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-500"></span>
              <span>Layanan Cepat SIM</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {/* Smart TV Display */}
              <button
                type="button"
                onClick={() => {
                  onOpenKioskMode();
                  onClose();
                }}
                className="flex items-center gap-2.5 p-3 rounded-xl bg-white hover:bg-emerald-50/60 hover:border-emerald-300 border border-slate-200/80 text-left transition-all shadow-2xs group cursor-pointer"
              >
                <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Tv className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="font-display text-xs font-bold text-slate-900 truncate">Smart TV</div>
                  <div className="text-[10px] text-slate-500 truncate">Layar Lobi</div>
                </div>
              </button>

              {/* Cetak Dokumen Berkop */}
              <button
                type="button"
                onClick={() => {
                  onOpenPrintModal();
                  onClose();
                }}
                className="flex items-center gap-2.5 p-3 rounded-xl bg-white hover:bg-amber-50/60 hover:border-amber-300 border border-slate-200/80 text-left transition-all shadow-2xs group cursor-pointer"
              >
                <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Printer className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="font-display text-xs font-bold text-slate-900 truncate">Cetak PDF</div>
                  <div className="text-[10px] text-slate-500 truncate">Kop Resmi</div>
                </div>
              </button>

              {/* Master Excel */}
              <button
                type="button"
                onClick={() => {
                  onExportMasterExcel();
                  onClose();
                }}
                className="flex items-center gap-2.5 p-3 rounded-xl bg-white hover:bg-emerald-50/60 hover:border-emerald-300 border border-slate-200/80 text-left transition-all shadow-2xs group cursor-pointer"
              >
                <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <FileSpreadsheet className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="font-display text-xs font-bold text-slate-900 truncate">Excel</div>
                  <div className="text-[10px] text-slate-500 truncate">Master Data</div>
                </div>
              </button>

              {/* Pencarian Pintar (Ctrl+K) */}
              <button
                type="button"
                onClick={() => {
                  onOpenCommandPalette();
                  onClose();
                }}
                className="flex items-center gap-2.5 p-3 rounded-xl bg-white hover:bg-sky-50/60 hover:border-sky-300 border border-slate-200/80 text-left transition-all shadow-2xs group cursor-pointer"
              >
                <div className="w-8 h-8 rounded-lg bg-sky-50 border border-sky-200 text-sky-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Search className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="font-display text-xs font-bold text-slate-900 truncate">Cari Data</div>
                  <div className="text-[10px] font-mono text-slate-400">⌘K / Ctrl+K</div>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Profile / User Session Card with Batik Trim */}
        <div className="p-4 border-t border-amber-900/10 bg-white shrink-0 relative z-10">
          <div className="p-3 rounded-2xl bg-gradient-to-r from-amber-50/70 via-white to-amber-50/30 border border-amber-500/25 shadow-2xs flex items-center justify-between gap-3">
            {/* User Avatar & Info */}
            <div
              onClick={onOpenRoleModal}
              className="flex items-center gap-3 min-w-0 cursor-pointer group"
              title="Klik untuk membuka pengaturan akun administrator"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 text-white font-display font-black flex items-center justify-center shrink-0 shadow-xs text-sm group-hover:scale-105 transition-transform">
                {currentUser.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="font-display text-xs font-bold text-slate-900 group-hover:text-amber-800 transition-colors truncate">
                  {currentUser.name}
                </div>
                <div className="text-[10px] text-amber-800 font-semibold flex items-center gap-1 truncate">
                  <span>Staf Tata Usaha</span>
                  <span>·</span>
                  <span className="font-mono text-slate-500">Admin</span>
                </div>
              </div>
            </div>

            {/* Quick Action Icons: Key & Logout */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={onOpenRoleModal}
                className="p-2 text-slate-400 hover:text-amber-700 hover:bg-amber-100/60 rounded-xl transition-colors cursor-pointer"
                title="Ganti Peran Pengguna"
              >
                <Key className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onLockPortal}
                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                title="Kunci Sesi Portal"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Straight horizontal Indonesian Batik ribbon bottom */}
        <BatikParangRibbon height={5} />
      </aside>
    </>
  );
};
