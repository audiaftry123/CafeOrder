import React, { useState, useEffect } from 'react';
import {
  QrCode,
  Plus,
  Printer,
  Copy,
  Check,
  Download,
  Users,
  X,
  ExternalLink,
  Sparkles,
  Coffee
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { api } from '../../services/api.js';
import { CafeTable, TableStatus } from '../../types/index.js';

export const AdminTablesPage: React.FC = () => {
  const [tables, setTables] = useState<CafeTable[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTableForPrint, setSelectedTableForPrint] = useState<CafeTable | null>(null);
  const [formTableNumber, setFormTableNumber] = useState('');
  const [formCapacity, setFormCapacity] = useState('4');
  const [copiedTableNumber, setCopiedTableNumber] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchTables = async () => {
    try {
      const res = await api.getTables();
      if (res.success && res.data) {
        setTables(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
  }, []);

  const handleCreateTable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTableNumber) return;

    const paddedNumber = formTableNumber.padStart(2, '0');
    await api.createTable({
      tableNumber: paddedNumber,
      capacity: Number(formCapacity),
    });

    setIsModalOpen(false);
    setFormTableNumber('');
    fetchTables();
  };

  const handleUpdateStatus = async (tableNumber: string, status: TableStatus) => {
    await api.updateTable(tableNumber, { status });
    fetchTables();
  };

  const getTableUrl = (table: CafeTable) => {
    if (import.meta.env.PROD && table.qrCodeUrl) return table.qrCodeUrl;
    const origin = window.location.origin;
    return `${origin}/menu?table=${table.tableNumber}`;
  };

  const handleCopyLink = (table: CafeTable) => {
    const url = getTableUrl(table);
    navigator.clipboard.writeText(url);
    setCopiedTableNumber(table.tableNumber);
    setTimeout(() => setCopiedTableNumber(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif font-bold text-2xl text-amber-100">
            Manajemen Meja & QR Code Cafe
          </h2>
          <p className="text-xs sm:text-sm text-stone-400">
            Cetak QR Code standing acrylic untuk diletakkan di setiap meja pelanggan
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-amber-600/20 transition-all"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Tambah Meja Baru</span>
        </button>
      </div>

      {/* Tables Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {tables.map((table) => {
          const qrUrl = getTableUrl(table);
          const isCopied = copiedTableNumber === table.tableNumber;

          return (
            <div
              key={table.id}
              className="p-5 rounded-2xl bg-stone-900 border border-stone-800 shadow-md flex flex-col justify-between items-center text-center space-y-4 hover:border-stone-700 transition-all"
            >
              {/* Table Top Info */}
              <div className="w-full flex items-center justify-between">
                <span className="font-serif font-bold text-lg text-amber-100">
                  Meja {table.tableNumber}
                </span>

                <select
                  value={table.status}
                  onChange={(e) => handleUpdateStatus(table.tableNumber, e.target.value as TableStatus)}
                  className={`py-1 px-2 rounded-lg text-[10px] font-bold border ${
                    table.status === 'Terisi'
                      ? 'bg-amber-950 text-amber-300 border-amber-700'
                      : table.status === 'Reservasi'
                      ? 'bg-sky-950 text-sky-300 border-sky-700'
                      : 'bg-emerald-950 text-emerald-300 border-emerald-700'
                  }`}
                >
                  <option value="Kosong">Kosong (Available)</option>
                  <option value="Terisi">Terisi (Occupied)</option>
                  <option value="Reservasi">Reservasi</option>
                </select>
              </div>

              {/* QR Code Graphic */}
              <div className="p-3 bg-white rounded-2xl shadow-inner border border-stone-200">
                <QRCodeSVG
                  value={qrUrl}
                  size={130}
                  level="M"
                  includeMargin={false}
                />
              </div>

              {/* URL and Capacity */}
              <div className="w-full space-y-1">
                <div className="flex items-center justify-center gap-1.5 text-xs text-stone-400">
                  <Users className="w-3.5 h-3.5 text-stone-500" />
                  <span>Kapasitas {table.capacity} Orang</span>
                </div>
                <div className="text-[10px] font-mono text-stone-500 truncate max-w-full px-2">
                  {qrUrl}
                </div>
              </div>

              {/* Bottom Card Actions */}
              <div className="w-full pt-2 border-t border-stone-800 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyLink(table)}
                  className="flex-1 py-1.5 px-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                  title="Salin Tautan Meja"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Salin Link</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedTableForPrint(table)}
                  className="flex-1 py-1.5 px-2 rounded-lg bg-amber-600/20 hover:bg-amber-600/30 border border-amber-600/40 text-amber-300 text-xs font-bold flex items-center justify-center gap-1 transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Cetak Stand</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* PRINT TABLE STAND ACRYLIC CARD MODAL */}
      {selectedTableForPrint && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-stone-900 border border-stone-800 rounded-3xl max-w-sm w-full p-6 text-stone-100 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-800">
              <h3 className="font-serif font-bold text-base text-amber-100">
                Pratinjau Standing Acrylic Meja
              </h3>
              <button
                onClick={() => setSelectedTableForPrint(null)}
                className="p-1.5 rounded-lg bg-stone-800 text-stone-400 hover:text-stone-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Stand Card Acrylic Template */}
            <div className="bg-gradient-to-b from-stone-950 via-stone-900 to-stone-950 text-stone-100 p-6 rounded-3xl border-2 border-amber-500/40 shadow-2xl text-center space-y-4">
              <div className="space-y-1">
                <div className="w-10 h-10 rounded-xl bg-amber-600 mx-auto flex items-center justify-center text-stone-950 mb-2 shadow-lg">
                  <Coffee className="w-5 h-5" />
                </div>
                <h4 className="font-serif font-black text-xl tracking-wider text-amber-100">
                  CAFEORDER
                </h4>
                <p className="text-[11px] text-amber-300/80 font-medium">
                  Scan • Pesan • Nikmati
                </p>
              </div>

              {/* Big Table Badge */}
              <div className="inline-block py-1.5 px-5 rounded-full bg-amber-500 text-stone-950 font-mono font-black text-lg shadow-md">
                MEJA {selectedTableForPrint.tableNumber}
              </div>

              {/* Crisp High-Res QR */}
              <div className="p-3 bg-white rounded-2xl mx-auto w-fit shadow-xl">
                <QRCodeSVG
                  value={getTableUrl(selectedTableForPrint)}
                  size={160}
                  level="H"
                />
              </div>

              {/* Instructions */}
              <div className="space-y-1 text-xs text-stone-300">
                <p className="font-bold text-amber-200">
                  1. Arahkan Kamera HP ke QR Code
                </p>
                <p className="text-[11px] text-stone-400">
                  2. Pilih menu favorit Anda & lakukan pemesanan
                </p>
                <p className="text-[11px] text-stone-400">
                  3. Pesanan langsung diantar hangat ke meja Anda!
                </p>
              </div>

              {/* Wi-Fi Info */}
              <div className="pt-2 border-t border-stone-800 text-[10px] text-stone-400">
                <span>Free Wi-Fi: <strong>CafeOrder_Guest_5G</strong></span>
              </div>
            </div>

            <button
              onClick={() => window.print()}
              className="w-full py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Standing Meja Ini</span>
            </button>
          </div>
        </div>
      )}

      {/* CREATE NEW TABLE MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-stone-900 border border-stone-800 rounded-3xl max-w-sm w-full p-5 text-stone-100 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-800">
              <h3 className="font-serif font-bold text-base text-amber-100">Tambah Meja Baru</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg bg-stone-800 text-stone-400 hover:text-stone-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTable} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-stone-300 block mb-1">Nomor Meja</label>
                <input
                  type="text"
                  required
                  value={formTableNumber}
                  onChange={(e) => setFormTableNumber(e.target.value)}
                  placeholder="Contoh: 11"
                  className="w-full p-2.5 bg-stone-800 rounded-xl border border-stone-700 text-stone-100 font-mono text-base font-bold focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="font-bold text-stone-300 block mb-1">Kapasitas Tempat Duduk</label>
                <input
                  type="number"
                  required
                  value={formCapacity}
                  onChange={(e) => setFormCapacity(e.target.value)}
                  placeholder="4"
                  className="w-full p-2.5 bg-stone-800 rounded-xl border border-stone-700 text-stone-100 font-mono focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3.5 py-2 rounded-xl bg-stone-800 text-stone-300 font-bold hover:bg-stone-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 font-extrabold"
                >
                  Simpan & Buat QR
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
