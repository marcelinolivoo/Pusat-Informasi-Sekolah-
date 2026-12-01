import React, { useState } from 'react';
import { UserSession } from '../types';
import { Shield, Lock, Key, Check, Info, Tv } from 'lucide-react';
import { generateDemoJWT } from '../utils/jwt';

interface AuthRoleSelectorProps {
  currentUser: UserSession;
  onSelectUser: (user: UserSession) => void;
  onOpenKioskMode?: () => void;
  onLockPortal?: () => void;
  externalOpen?: boolean;
  onExternalClose?: () => void;
}

export const AuthRoleSelector: React.FC<AuthRoleSelectorProps> = ({
  currentUser,
  onOpenKioskMode,
  onLockPortal,
  externalOpen,
  onExternalClose,
}) => {
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [showJwtModal, setShowJwtModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const isModalVisible = showInfoModal || Boolean(externalOpen);
  const handleCloseModal = () => {
    setShowInfoModal(false);
    if (onExternalClose) onExternalClose();
  };

  const activeJwt = generateDemoJWT(
    currentUser.id,
    currentUser.name,
    currentUser.nipOrNis,
    currentUser.role
  );

  const handleCopyToken = () => {
    navigator.clipboard.writeText(activeJwt.token);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <div className="relative inline-flex items-center">
        <button
          onClick={() => setShowInfoModal(true)}
          className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 transition-colors text-left"
          title="Hak Akses: Staf Tata Usaha"
        >
          <div className="w-7 h-7 rounded-lg bg-slate-900 flex items-center justify-center text-xs font-bold text-white shadow-2xs">
            TU
          </div>
          <div className="hidden sm:block text-left">
            <div className="text-xs font-bold text-slate-900 leading-tight flex items-center gap-1.5">
              <span>{currentUser.name.split(',')[0]}</span>
              <span className="text-[10px] px-1.5 py-0.2 bg-slate-900 text-white font-semibold rounded flex items-center gap-0.5">
                <Lock className="w-2.5 h-2.5" />
                <span>Admin TU</span>
              </span>
            </div>
            <div className="text-[11px] text-slate-500 leading-none mt-0.5 font-medium">
              Staf Tata Usaha
            </div>
          </div>
        </button>
      </div>

      {/* Info Modal Hak Akses Khusus TU */}
      {isModalVisible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                  <Shield className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Otoritas Akses Portal Web
                  </h3>
                  <p className="text-[11px] text-slate-500">Khusus Administrator Staf Tata Usaha</p>
                </div>
              </div>
              <button
                onClick={handleCloseModal}
                className="text-slate-400 hover:text-slate-600 text-xs px-2 py-1 rounded"
              >
                ✕
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="p-3 bg-indigo-50/80 border border-indigo-200/80 rounded-xl">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 text-xs">{currentUser.name}</span>
                  <span className="px-2 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-bold">
                    ADMINISTRATOR
                  </span>
                </div>
                <div className="text-[11px] text-indigo-900 mt-1 font-mono">
                  NIP: {currentUser.nipOrNis}
                </div>
                <div className="text-[11px] text-slate-600 mt-0.5">
                  Jabatan: {currentUser.roleLabel}
                </div>
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 leading-relaxed text-[11px]">
                <strong className="block mb-0.5 font-bold text-amber-950">
                  🔒 Kebijakan Keamanan Sekolah:
                </strong>
                Hanya Staf Tata Usaha yang diizinkan mengakses dan mengubah data di portal web ini.
                Bagi siswa, dewan guru, dan seluruh warga sekolah lainnya, seluruh informasi jadwal dan rombel dapat disimak langsung melalui <strong>Layar Smart TV di Lobby Sekolah</strong>.
              </div>

              <div className="space-y-2 pt-1">
                {onOpenKioskMode && (
                  <button
                    onClick={() => {
                      handleCloseModal();
                      onOpenKioskMode();
                    }}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold transition-all text-xs shadow-xs"
                  >
                    <Tv className="w-4 h-4 text-emerald-400" />
                    <span>Buka Layar Smart TV Lobby (Tampilan Publik)</span>
                  </button>
                )}

                {onLockPortal && (
                  <button
                    onClick={() => {
                      handleCloseModal();
                      onLockPortal();
                    }}
                    className="w-full flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold transition-all text-xs"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Kunci Sesi Portal Web</span>
                  </button>
                )}

                <button
                  onClick={() => {
                    handleCloseModal();
                    setShowJwtModal(true);
                  }}
                  className="w-full text-center py-1 text-[11px] text-slate-500 hover:text-indigo-600 underline"
                >
                  Inspeksi Token Keamanan Backend (JWT HS256)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* JWT Inspector Modal */}
      {showJwtModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-indigo-600" />
                <h3 className="text-sm font-semibold text-slate-900">
                  Inspeksi JSON Web Token (JWT) Admin TU
                </h3>
              </div>
              <button
                onClick={() => setShowJwtModal(false)}
                className="text-slate-400 hover:text-slate-600 text-xs px-2 py-1 rounded"
              >
                Tutup
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs">
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200/80">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-semibold text-slate-700">Bearer Token Header:</span>
                  <button
                    onClick={handleCopyToken}
                    className="text-[11px] text-indigo-600 hover:text-indigo-800 font-medium"
                  >
                    {copied ? 'Tersalin!' : 'Salin Token'}
                  </button>
                </div>
                <div className="font-mono text-[11px] break-all text-slate-600 bg-white p-2 rounded border border-slate-200">
                  <span className="text-rose-600">eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9</span>
                  .
                  <span className="text-indigo-600">
                    {activeJwt.token.split('.')[1]}
                  </span>
                  .
                  <span className="text-emerald-600">
                    {activeJwt.token.split('.')[2]}
                  </span>
                </div>
              </div>

              <div>
                <span className="font-semibold text-slate-800 block mb-1">
                  Decoded Claims Payload (Admin TU Validated):
                </span>
                <pre className="font-mono text-[11px] bg-slate-900 text-emerald-400 p-3 rounded-lg overflow-x-auto leading-relaxed">
                  {JSON.stringify(activeJwt.payload, null, 2)}
                </pre>
              </div>
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setShowJwtModal(false)}
                className="px-4 py-1.5 bg-slate-800 text-white rounded text-xs font-medium hover:bg-slate-700 transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
