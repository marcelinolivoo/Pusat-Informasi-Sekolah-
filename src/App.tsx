import React, { useState, useEffect } from 'react';
import {
  KegiatanPagi,
  GarisWaktuSekolahItem,
  PembagianKelas,
  EventSekolah,
  UserSession,
} from './types';
import {
  INITIAL_USERS,
  INITIAL_KEGIATAN_PAGI,
  INITIAL_GARIS_WAKTU_SEKOLAH,
  INITIAL_PEMBAGIAN_KELAS,
  INITIAL_EVENT_SEKOLAH,
} from './data/initialData';
import { Navbar, ActiveTab } from './components/Navbar';
import { AdminSidebar } from './components/AdminSidebar';
import { AdminTopHeader } from './components/AdminTopHeader';
import { SchoolHeroBanner } from './components/SchoolHeroBanner';
import { KegiatanPagiModule } from './components/KegiatanPagiModule';
import { PembagianKelasModule } from './components/PembagianKelasModule';
import { KalenderEventModule } from './components/KalenderEventModule';
import { KioskDisplayModal } from './components/KioskDisplayModal';
import { QuickCommandPalette } from './components/QuickCommandPalette';
import { FormalDocumentPrintModal } from './components/FormalDocumentPrintModal';
import { AuthRoleSelector } from './components/AuthRoleSelector';
import { BatikKawungPattern } from './components/BatikMotifs';
import { NotificationToast, ToastMessage } from './components/NotificationToast';
import { exportMasterLaporanSekolah } from './utils/excelExport';
import { Database, Shield, FileSpreadsheet, Sparkles, Building, Layers, School, Lock, Tv } from 'lucide-react';
import { IMAGES } from './assets/images';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('kegiatan-pagi');
  const [currentUser, setCurrentUser] = useState<UserSession>(INITIAL_USERS[0]);
  const [isKioskOpen, setIsKioskOpen] = useState(false);
  const [isPortalLocked, setIsPortalLocked] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [pembagianSubTab, setPembagianSubTab] = useState<'rombel' | 'denah' | 'rekap'>('rombel');
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);

  // Global listener for opening quick command via custom event
  useEffect(() => {
    const handleOpenCommand = () => setIsCommandOpen(true);
    window.addEventListener('open-quick-command', handleOpenCommand);
    return () => window.removeEventListener('open-quick-command', handleOpenCommand);
  }, []);

  // Core Data State with LocalStorage Persistence for SMKN 46 Jakarta
  const [kegiatanData, setKegiatanData] = useState<KegiatanPagi[]>(() => {
    const saved = localStorage.getItem('smkn46_kegiatan_pagi');
    return saved ? JSON.parse(saved) : INITIAL_KEGIATAN_PAGI;
  });

  const [garisWaktuData, setGarisWaktuData] = useState<GarisWaktuSekolahItem[]>(() => {
    const saved = localStorage.getItem('smkn46_garis_waktu');
    return saved ? JSON.parse(saved) : INITIAL_GARIS_WAKTU_SEKOLAH;
  });

  const [pembagianKelasData, setPembagianKelasData] = useState<PembagianKelas[]>(() => {
    const saved = localStorage.getItem('smkn46_pembagian_kelas');
    return saved ? JSON.parse(saved) : INITIAL_PEMBAGIAN_KELAS;
  });

  const [eventSekolahData, setEventSekolahData] = useState<EventSekolah[]>(() => {
    const saved = localStorage.getItem('smkn46_event_sekolah');
    return saved ? JSON.parse(saved) : INITIAL_EVENT_SEKOLAH;
  });

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Save to localStorage when state changes
  useEffect(() => {
    localStorage.setItem('smkn46_kegiatan_pagi', JSON.stringify(kegiatanData));
  }, [kegiatanData]);

  useEffect(() => {
    localStorage.setItem('smkn46_garis_waktu', JSON.stringify(garisWaktuData));
  }, [garisWaktuData]);

  useEffect(() => {
    localStorage.setItem('smkn46_pembagian_kelas', JSON.stringify(pembagianKelasData));
  }, [pembagianKelasData]);

  useEffect(() => {
    localStorage.setItem('smkn46_event_sekolah', JSON.stringify(eventSekolahData));
  }, [eventSekolahData]);

  const showToast = (type: 'success' | 'error' | 'info', title: string, message: string) => {
    const id = 'toast_' + Date.now() + Math.random().toString(36).substring(2, 5);
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const handleDismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // CRUD Kegiatan Pagi
  const handleAddKegiatan = (item: Omit<KegiatanPagi, 'id' | 'diperbaruiPada'>) => {
    const newItem: KegiatanPagi = {
      ...item,
      id: 'kg_' + Date.now(),
      diperbaruiPada: new Date().toISOString().slice(0, 16).replace('T', ' '),
    };
    setKegiatanData((prev) => [newItem, ...prev]);
  };

  const handleUpdateKegiatan = (item: KegiatanPagi) => {
    setKegiatanData((prev) => prev.map((k) => (k.id === item.id ? item : k)));
  };

  const handleDeleteKegiatan = (id: string) => {
    setKegiatanData((prev) => prev.filter((k) => k.id !== id));
  };

  // CRUD Pembagian Kelas
  const handleAddKelas = (item: Omit<PembagianKelas, 'id'>) => {
    const newKelas: PembagianKelas = {
      ...item,
      id: 'kls_' + Date.now(),
    };
    setPembagianKelasData((prev) => [...prev, newKelas]);
  };

  const handleUpdateKelas = (item: PembagianKelas) => {
    setPembagianKelasData((prev) => prev.map((k) => (k.id === item.id ? item : k)));
  };

  const handleDeleteKelas = (id: string) => {
    setPembagianKelasData((prev) => prev.filter((k) => k.id !== id));
  };

  // CRUD Event Sekolah
  const handleAddEvent = (item: Omit<EventSekolah, 'id'>) => {
    const newEvent: EventSekolah = {
      ...item,
      id: 'evt_' + Date.now(),
    };
    setEventSekolahData((prev) => [...prev, newEvent]);
  };

  const handleUpdateEvent = (item: EventSekolah) => {
    setEventSekolahData((prev) => prev.map((e) => (e.id === item.id ? item : e)));
  };

  const handleDeleteEvent = (id: string) => {
    setEventSekolahData((prev) => prev.filter((e) => e.id !== id));
  };

  // Export Master Workbook
  const handleExportMasterExcel = () => {
    exportMasterLaporanSekolah(kegiatanData, pembagianKelasData, eventSekolahData);
    showToast(
      'success',
      'Master Excel Diekspor',
      'Seluruh lembar data kegiatan pagi, pembagian kelas, dan event mingguan telah diunduh.'
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-100/70 text-slate-900 font-sans selection:bg-sky-600 selection:text-white overflow-x-hidden w-full">
      {/* Left Sidebar Navigation (Matching School SIM Reference Image) */}
      <AdminSidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        activeTab={activeTab}
        onTabChange={(tab) => setActiveTab(tab)}
        currentUser={currentUser}
        onSelectUser={(u) => {
          setCurrentUser(u);
          showToast('info', 'Sesi Aktif', `Administrator: ${u.name} (Staf Tata Usaha).`);
        }}
        onOpenKioskMode={() => setIsKioskOpen(true)}
        onExportMasterExcel={handleExportMasterExcel}
        onOpenPrintModal={() => setIsPrintModalOpen(true)}
        onOpenCommandPalette={() => setIsCommandOpen(true)}
        onLockPortal={() => {
          setIsPortalLocked(true);
          showToast('info', 'Portal Terkunci', 'Sesi administrasi TU telah dikunci.');
        }}
        onOpenRoleModal={() => setIsRoleModalOpen(true)}
        onNavigateSubTab={(parentTab, subMode) => {
          setActiveTab(parentTab);
          if (parentTab === 'pembagian-kelas' && (subMode === 'rombel' || subMode === 'denah' || subMode === 'rekap')) {
            setPembagianSubTab(subMode);
          }
        }}
      />

      {/* Main Workspace Column (Full width, toggled by burger menu) */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen w-full relative">
        {/* Subtle authentic Indonesian Batik Kawung background watermark */}
        <BatikKawungPattern opacity={0.02} className="text-slate-800" />

        {/* Top Header with Hamburger and Quick Actions */}
        <AdminTopHeader
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          activeTab={activeTab}
          currentUser={currentUser}
          onSelectUser={(u) => {
            setCurrentUser(u);
            showToast('info', 'Sesi Aktif', `Administrator: ${u.name} (Staf Tata Usaha).`);
          }}
          onOpenKioskMode={() => setIsKioskOpen(true)}
          onExportMasterExcel={handleExportMasterExcel}
          onOpenPrintModal={() => setIsPrintModalOpen(true)}
          onOpenCommandPalette={() => setIsCommandOpen(true)}
          onLockPortal={() => {
            setIsPortalLocked(true);
            showToast('info', 'Portal Terkunci', 'Sesi administrasi TU telah dikunci.');
          }}
        />

        {/* Main Workspace Viewport */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {/* Rich Hero Header Banner (Visible on all tabs to anchor the academy identity) */}
          <SchoolHeroBanner
            kegiatan={kegiatanData}
            kelas={pembagianKelasData}
            events={eventSekolahData}
            onOpenKiosk={() => setIsKioskOpen(true)}
            onNavigateToTab={(tab) => setActiveTab(tab)}
            onOpenPrintModal={() => setIsPrintModalOpen(true)}
            onOpenCommandPalette={() => setIsCommandOpen(true)}
          />

          {activeTab === 'kegiatan-pagi' && (
            <KegiatanPagiModule
              data={kegiatanData}
              currentUser={currentUser}
              onAddKegiatan={handleAddKegiatan}
              onUpdateKegiatan={handleUpdateKegiatan}
              onDeleteKegiatan={handleDeleteKegiatan}
              onShowToast={showToast}
            />
          )}

          {activeTab === 'pembagian-kelas' && (
            <PembagianKelasModule
              data={pembagianKelasData}
              currentUser={currentUser}
              onAddKelas={handleAddKelas}
              onUpdateKelas={handleUpdateKelas}
              onDeleteKelas={handleDeleteKelas}
              onShowToast={showToast}
              initialTabMode={pembagianSubTab}
            />
          )}

          {activeTab === 'kalender-event' && (
            <KalenderEventModule
              data={eventSekolahData}
              currentUser={currentUser}
              onAddEvent={handleAddEvent}
              onUpdateEvent={handleUpdateEvent}
              onDeleteEvent={handleDeleteEvent}
              onShowToast={showToast}
            />
          )}
        </main>

      {/* Modern Prestigious Institutional Footer */}
      <footer className="border-t border-slate-200 bg-white py-10 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-slate-100">
            {/* Col 1: Brand & Identity */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl p-1 bg-white border border-slate-200 shadow-xs flex items-center justify-center shrink-0">
                  <img
                    src={IMAGES.logo}
                    alt="Logo SMKN 46 Jakarta"
                    className="w-full h-full object-contain"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div>
                  <div className="text-sm font-black text-slate-900 tracking-tight">
                    SMK NEGERI 46 JAKARTA
                  </div>
                  <div className="text-xs text-slate-500 font-medium">
                    Sekolah Pusat Keunggulan (SMK-PK)
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed max-w-sm">
                Mewujudkan lulusan vokasi yang kompeten, berakhlak mulia, berjiwa wirausaha, dan tersertifikasi Badan Nasional Sertifikasi Profesi (BNSP).
              </p>
            </div>

            {/* Col 2: Legalitas & Program */}
            <div className="text-xs space-y-2 text-slate-600">
              <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-2.5">
                Legalitas &amp; Konsentrasi Keahlian
              </h4>
              <div className="space-y-1 text-slate-500">
                <p>• <strong>NPSN</strong>: 20103785 | <strong>Akreditasi</strong>: A (Amat Baik)</p>
                <p>• <strong>LSP-P1 BNSP</strong>: BNSP-LSP-1430-ID (7 Skema Uji)</p>
                <p>• <strong>Program Keahlian</strong>: PPLG · DKV · AKL · MPLB · Bisnis Retail (BR)</p>
                <p>• <strong>Kurikulum</strong>: Kurikulum Merdeka (5 Hari Belajar Penuh)</p>
              </div>
            </div>

            {/* Col 3: Alamat & Kontak Resmi */}
            <div className="text-xs space-y-2 text-slate-600">
              <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-2.5">
                Alamat &amp; Kontak Resmi TU
              </h4>
              <div className="space-y-1.5 text-slate-500">
                <p>Jl. B7 Cipinang Pulo, Cipinang Besar Utara, Jatinegara, Jakarta Timur, DKI Jakarta 13410</p>
                <p>Telepon: (021) 8195127 | Email: smkn46jakarta@gmail.com</p>
                <p className="text-[11px] text-slate-400">Jam Layanan TU: Senin - Jumat (07:00 - 15:30 WIB)</p>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <div>
              © 2026 SMK Negeri 46 Jakarta — Dinas Pendidikan Provinsi DKI Jakarta. Seluruh Hak Cipta Dilindungi.
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-400 font-medium">
              <span>Portal Terpadu KBM &amp; Smart TV</span>
              <span aria-hidden="true">·</span>
              <span>Operator TU: Noer Faiz Zulkarnaen</span>
            </div>
          </div>
          </div>
        </footer>
      </div>

      {/* Portal Locked Gatekeeper View for Non-TU or when locked */}
      {isPortalLocked && (
        <div className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl p-6 sm:p-8 max-w-lg w-full text-center shadow-xl border border-slate-200">
            <div className="w-14 h-14 rounded-xl p-1 bg-white border border-slate-200 flex items-center justify-center mx-auto mb-4 shadow-2xs overflow-hidden">
              <img
                src={IMAGES.logo}
                alt="Logo SMKN 46 Jakarta"
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold mb-2">
              <Lock className="w-3.5 h-3.5 text-slate-500" />
              <span>Akses Khusus Staf Tata Usaha</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Portal Administrasi Terkunci
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
              Portal ini hanya dapat diakses oleh <strong>Staf Tata Usaha</strong> sebagai Administrator Sistem. Untuk kebutuhan publik (Siswa, Guru, Tamu), silakan gunakan Layar Smart TV di Lobby Sekolah.
            </p>

            <div className="mt-6 space-y-2.5">
              <button
                onClick={() => setIsKioskOpen(true)}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-semibold text-xs transition-colors shadow-xs"
              >
                <Tv className="w-4 h-4 text-emerald-400" />
                <span>Buka Layar Smart TV Lobby Sekolah</span>
              </button>

              <button
                onClick={() => {
                  setIsPortalLocked(false);
                  showToast('success', 'Akses Dibuka', 'Selamat datang kembali, Noer Faiz Zulkarnaen (Staf TU SMKN 46 Jakarta).');
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-semibold text-xs transition-colors"
              >
                <span>Buka Kunci sebagai Admin TU (Noer Faiz Zulkarnaen)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Kiosk / Smart TV Fullscreen Display Mode Modal */}
      {isKioskOpen && (
        <KioskDisplayModal
          kegiatan={kegiatanData}
          kelas={pembagianKelasData}
          events={eventSekolahData}
          timelineSekolah={garisWaktuData}
          onClose={() => setIsKioskOpen(false)}
        />
      )}

      {/* Quick Command Palette & Smart Global Search (Ctrl+K / Cmd+K) */}
      <QuickCommandPalette
        isOpen={isCommandOpen}
        onClose={() => setIsCommandOpen(false)}
        kegiatan={kegiatanData}
        kelas={pembagianKelasData}
        events={eventSekolahData}
        onNavigateTab={(tab) => {
          setActiveTab(tab);
          setIsCommandOpen(false);
        }}
        onOpenKiosk={() => {
          setIsKioskOpen(true);
          setIsCommandOpen(false);
        }}
        onExportMasterExcel={handleExportMasterExcel}
        onLockPortal={() => {
          setIsPortalLocked(true);
          setIsCommandOpen(false);
          showToast('info', 'Portal Terkunci', 'Sesi administrasi TU telah dikunci.');
        }}
      />

      {/* Formal Document Print Modal (Ber-Kop Surat Resmi SMKN 46 Jakarta) */}
      <FormalDocumentPrintModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        kegiatan={kegiatanData}
        kelas={pembagianKelasData}
        events={eventSekolahData}
      />

      {/* Role & Authority Modal triggered from Sidebar Profile card */}
      {isRoleModalOpen && (
        <AuthRoleSelector
          currentUser={currentUser}
          onSelectUser={(u) => {
            setCurrentUser(u);
            showToast('info', 'Sesi Aktif', `Administrator: ${u.name} (Staf Tata Usaha).`);
          }}
          onOpenKioskMode={() => setIsKioskOpen(true)}
          onLockPortal={() => {
            setIsPortalLocked(true);
            showToast('info', 'Portal Terkunci', 'Sesi administrasi TU telah dikunci.');
          }}
          externalOpen={isRoleModalOpen}
          onExternalClose={() => setIsRoleModalOpen(false)}
        />
      )}

      {/* Toast Notification Container */}
      <NotificationToast toasts={toasts} onDismiss={handleDismissToast} />
    </div>
  );
}
