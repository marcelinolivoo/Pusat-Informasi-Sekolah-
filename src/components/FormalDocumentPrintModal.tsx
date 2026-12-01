import React, { useState } from 'react';
import { X, Printer, FileText, CheckCircle2 } from 'lucide-react';
import { KegiatanPagi, PembagianKelas, EventSekolah } from '../types';
import { DATA_RUANGAN_SMKN46 } from '../data/initialData';
import { IMAGES } from '../assets/images';
import { BatikParangRibbon } from './BatikMotifs';

interface FormalDocumentPrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  kegiatan: KegiatanPagi[];
  kelas: PembagianKelas[];
  events: EventSekolah[];
}

export const FormalDocumentPrintModal: React.FC<FormalDocumentPrintModalProps> = ({
  isOpen,
  onClose,
  kegiatan,
  kelas,
  events,
}) => {
  const [docType, setDocType] = useState<'rombel' | 'kegiatan' | 'event'>('rombel');

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const todayStr = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 print:p-0 print:bg-white print:static animate-in fade-in">
      <div className="relative bg-[#fdfcf9] rounded-2xl shadow-2xl border border-amber-900/25 max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden print:max-h-none print:shadow-none print:border-none print:w-full print:rounded-none">
        {/* Straight horizontal Indonesian Batik ribbon top accent (hidden in print) */}
        <BatikParangRibbon height={5} className="print:hidden shrink-0 opacity-90" />

        {/* Modal Controls Bar (Hidden when printing) */}
        <div className="p-4 border-b border-amber-900/15 flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-amber-900/10 via-amber-600/5 to-transparent print:hidden">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-600 to-amber-800 text-white flex items-center justify-center shadow-xs">
              <FileText className="w-4 h-4 text-amber-100" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 font-display tracking-tight">
                Pratinjau Cetak Dokumen Resmi Tata Usaha
              </h3>
              <p className="text-[11px] text-amber-900/70">
                Format resmi ber-kop surat Dinas Pendidikan DKI Jakarta &amp; SMKN 46 Jakarta
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Document Type Switcher */}
            <div className="flex items-center bg-white p-1 rounded-xl border border-amber-900/20 text-xs font-semibold shadow-xs">
              <button
                onClick={() => setDocType('rombel')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer font-display ${
                  docType === 'rombel'
                    ? 'bg-gradient-to-r from-amber-700 to-amber-800 text-white shadow-xs'
                    : 'text-slate-600 hover:text-amber-900 hover:bg-amber-50/60'
                }`}
              >
                Distribusi Ruang (25 Rombel)
              </button>
              <button
                onClick={() => setDocType('kegiatan')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer font-display ${
                  docType === 'kegiatan'
                    ? 'bg-gradient-to-r from-amber-700 to-amber-800 text-white shadow-xs'
                    : 'text-slate-600 hover:text-amber-900 hover:bg-amber-50/60'
                }`}
              >
                Jadwal Kegiatan Pagi
              </button>
              <button
                onClick={() => setDocType('event')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer font-display ${
                  docType === 'event'
                    ? 'bg-gradient-to-r from-amber-700 to-amber-800 text-white shadow-xs'
                    : 'text-slate-600 hover:text-amber-900 hover:bg-amber-50/60'
                }`}
              >
                Kalender Event
              </button>
            </div>

            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-900/20 transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4 text-emerald-100" />
              <span>Cetak / Simpan PDF</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 text-amber-900/60 hover:text-amber-900 rounded-lg hover:bg-amber-100/60 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Sheet */}
        <div className="p-6 sm:p-10 overflow-y-auto flex-1 font-serif text-slate-900 print:p-0 print:overflow-visible bg-white">
          {/* Formal Letterhead (Kop Surat Resmi) */}
          <div className="border-b-4 border-double border-slate-900 pb-4 mb-6 text-center">
            <div className="flex items-center justify-between gap-4">
              <div className="w-16 h-16 shrink-0 flex items-center justify-center">
                <img
                  src={IMAGES.logo}
                  alt="Logo SMKN 46 Jakarta"
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="flex-1 text-center font-sans">
                <div className="text-xs font-bold tracking-widest text-slate-700 uppercase">
                  PEMERINTAH PROVINSI DAERAH KHUSUS IBUKOTA JAKARTA
                </div>
                <div className="text-xs font-bold tracking-wider text-slate-800 uppercase">
                  DINAS PENDIDIKAN
                </div>
                <div className="text-lg font-black tracking-tight text-slate-900 uppercase mt-0.5">
                  SEKOLAH MENENGAH KEJURUAN NEGERI 46 JAKARTA
                </div>
                <div className="text-[11px] text-slate-600 mt-1 leading-tight font-serif italic">
                  Jl. B7 Cipinang Pulo, Kel. Cipinang Besar Utara, Kec. Jatinegara, Jakarta Timur 13410
                  <br />
                  Telepon: (021) 8195127 · Faksimile: (021) 8195127 · Email: smkn46jakarta@gmail.com
                </div>
              </div>

              <div className="w-16 h-16 shrink-0 flex items-center justify-center font-sans">
                <div className="border border-slate-300 rounded p-1 text-[9px] text-slate-500 text-center">
                  <strong>NPSN</strong>
                  <br />
                  20103785
                  <br />
                  <strong>AKR: A</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Document Title & Meta */}
          <div className="text-center mb-6 font-sans">
            <h2 className="text-base font-bold uppercase tracking-wide underline underline-offset-4 text-slate-900">
              {docType === 'rombel' && 'DAFTAR DISTRIBUSI ALOKASI RUANG & 25 ROMBONGAN BELAJAR'}
              {docType === 'kegiatan' && 'JADWAL STANDAR OPERASIONAL KEGIATAN RUTIN PAGI DAN KBM'}
              {docType === 'event' && 'AGENDA DAN KALENDER KEGIATAN SEKOLAH TAHUN AJARAN 2025/2026'}
            </h2>
            <div className="text-xs text-slate-600 mt-1.5 font-mono">
              Nomor: 46/TU-KBM/DISDIK/X/2026 · Tanggal Pemutakhiran: {todayStr}
            </div>
          </div>

          {/* Table Content 1: Rombel & Ruangan */}
          {docType === 'rombel' && (
            <div className="font-sans space-y-4">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs leading-relaxed text-slate-700">
                <strong>Catatan Tata Ruang KBM:</strong> SMKN 46 Jakarta memiliki <strong>22 ruangan gedung pokok</strong> (Lantai 1: R. 103-107, Lantai 2: R. 201-208, Lantai 3: R. 301A-308). Sesuai kebijakan kurikulum untuk menampung seluruh <strong>25 rombongan belajar</strong> dalam shift pagi serentak, 3 rombel dialokasikan ke <strong>3 fasilitas khusus</strong>: Masjid Al-Ikhlas (XII-MPLB 2), Panggung Sekolah (XII-BR 2), dan Perpustakaan (XII-PPLG 2).
              </div>

              <table className="w-full text-xs border border-slate-300 border-collapse text-left">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-300 font-bold text-slate-800">
                    <th className="p-2 border-r border-slate-300 w-10 text-center">No</th>
                    <th className="p-2 border-r border-slate-300">Rombongan Kelas</th>
                    <th className="p-2 border-r border-slate-300">Wali Kelas</th>
                    <th className="p-2 border-r border-slate-300">Ruangan &amp; Lokasi</th>
                    <th className="p-2 border-r border-slate-300 text-center">Jml Siswa</th>
                    <th className="p-2">Spesifikasi Fasilitas Ruangan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {kelas.map((k, idx) => {
                    const matchRoom = DATA_RUANGAN_SMKN46.find(
                      (r) =>
                        k.ruang.includes(r.kode) ||
                        (r.kode === 'MASJID' && k.ruang.toLowerCase().includes('masjid')) ||
                        (r.kode === 'PANGGUNG' && k.ruang.toLowerCase().includes('panggung')) ||
                        (r.kode === 'PERPUS' && k.ruang.toLowerCase().includes('perpus'))
                    );
                    const isFasilitasKhusus =
                      k.ruang.toLowerCase().includes('masjid') ||
                      k.ruang.toLowerCase().includes('panggung') ||
                      k.ruang.toLowerCase().includes('perpustakaan');

                    return (
                      <tr key={k.id} className={isFasilitasKhusus ? 'bg-amber-50/40' : undefined}>
                        <td className="p-1.5 border-r border-slate-200 text-center font-mono">{idx + 1}</td>
                        <td className="p-1.5 border-r border-slate-200 font-bold text-slate-900">{k.namaKelas}</td>
                        <td className="p-1.5 border-r border-slate-200">{k.waliKelas}</td>
                        <td className="p-1.5 border-r border-slate-200 font-semibold">
                          {k.ruang}
                          {isFasilitasKhusus && (
                            <span className="block text-[10px] text-amber-800 font-sans font-normal italic">
                              *Ruang Khusus Pengganti
                            </span>
                          )}
                        </td>
                        <td className="p-1.5 border-r border-slate-200 text-center font-mono">{k.totalSiswa}</td>
                        <td className="p-1.5 text-[11px] text-slate-600">
                          {matchRoom ? matchRoom.fasilitas.slice(0, 3).join(', ') : 'AC, Proyektor, Meja Guru/Siswa'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Table Content 2: Kegiatan Pagi */}
          {docType === 'kegiatan' && (
            <div className="font-sans space-y-4">
              <table className="w-full text-xs border border-slate-300 border-collapse text-left">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-300 font-bold text-slate-800">
                    <th className="p-2 border-r border-slate-300 w-24">Hari</th>
                    <th className="p-2 border-r border-slate-300 w-28">Waktu</th>
                    <th className="p-2 border-r border-slate-300">Agenda Kegiatan</th>
                    <th className="p-2 border-r border-slate-300">Pembina / PIC</th>
                    <th className="p-2 border-r border-slate-300">Petugas / Sasaran</th>
                    <th className="p-2 border-r border-slate-300">Seragam</th>
                    <th className="p-2">Lokasi &amp; Catatan SOP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {kegiatan.map((kg) => (
                    <tr key={kg.id}>
                      <td className="p-2 border-r border-slate-200 font-bold text-slate-900">{kg.hari}</td>
                      <td className="p-2 border-r border-slate-200 font-mono text-[11px]">{kg.waktuMulai} - {kg.waktuSelesai}</td>
                      <td className="p-2 border-r border-slate-200 font-semibold text-slate-800">{kg.namaKegiatan}</td>
                      <td className="p-2 border-r border-slate-200">{kg.pembina}</td>
                      <td className="p-2 border-r border-slate-200">{kg.kelasPetugas}</td>
                      <td className="p-2 border-r border-slate-200 text-[11px]">{kg.seragam}</td>
                      <td className="p-2 text-[11px] text-slate-600">
                        <strong>{kg.lokasi}</strong>. {kg.catatanSOP}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Table Content 3: Event Sekolah */}
          {docType === 'event' && (
            <div className="font-sans space-y-4">
              <table className="w-full text-xs border border-slate-300 border-collapse text-left">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-300 font-bold text-slate-800">
                    <th className="p-2 border-r border-slate-300 w-12 text-center">Pekan</th>
                    <th className="p-2 border-r border-slate-300">Nama Event / Agenda</th>
                    <th className="p-2 border-r border-slate-300 w-24">Kategori</th>
                    <th className="p-2 border-r border-slate-300 w-28">Tanggal</th>
                    <th className="p-2 border-r border-slate-300">Penanggung Jawab (PIC)</th>
                    <th className="p-2 border-r border-slate-300">Lokasi</th>
                    <th className="p-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {events.map((ev) => (
                    <tr key={ev.id}>
                      <td className="p-2 border-r border-slate-200 text-center font-mono">Pekan {ev.mingguKe}</td>
                      <td className="p-2 border-r border-slate-200 font-bold text-slate-900">{ev.namaEvent}</td>
                      <td className="p-2 border-r border-slate-200">{ev.kategori}</td>
                      <td className="p-2 border-r border-slate-200 font-mono text-[11px]">{ev.tanggalMulai}</td>
                      <td className="p-2 border-r border-slate-200">{ev.penanggungJawab}</td>
                      <td className="p-2 border-r border-slate-200">{ev.lokasi}</td>
                      <td className="p-2 font-semibold text-slate-700">{ev.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Formal Signature & Approval Section */}
          <div className="mt-12 pt-6 font-sans text-xs text-slate-800 flex justify-between items-end break-inside-avoid">
            <div className="text-center w-64">
              <div>Mengetahui,</div>
              <div className="font-bold text-slate-900 mt-0.5">Kepala SMK Negeri 46 Jakarta</div>
              <div className="h-18"></div>
              <div className="font-bold underline text-slate-900">Osda Perida Manurung M.Pd</div>
              <div className="text-[11px] text-slate-500 font-mono">NIP. 19690321 199412 2 001</div>
            </div>

            <div className="text-center w-64">
              <div>Jakarta, {todayStr}</div>
              <div className="font-bold text-slate-900 mt-0.5">Staf Administrasi Tata Usaha</div>
              <div className="h-18 flex items-center justify-center">
                <span className="text-[10px] text-slate-400 border border-dashed border-slate-300 px-3 py-1 rounded">
                  [Tanda Tangan &amp; Cap TU]
                </span>
              </div>
              <div className="font-bold underline text-slate-900">Noer Faiz Zulkarnaen</div>
              <div className="text-[11px] text-slate-500 font-mono">NIP. 19890415 201902 1 002</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
