import React, { useState, useEffect } from 'react';
import { QrCode, X, MapPin, Users, CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api.js';
import { CafeTable } from '../../types/index.js';

interface TablePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTable: string;
  onSelectTable: (tblNumber: string) => void;
}

export const TablePickerModal: React.FC<TablePickerModalProps> = ({
  isOpen,
  onClose,
  currentTable,
  onSelectTable,
}) => {
  const [tables, setTables] = useState<CafeTable[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      api.getTables().then((res) => {
        if (res.success) {
          setTables(res.data.filter(t => t.isActive));
        }
      }).catch(() => setTables([])).finally(() => setLoading(false));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-[#E6E4DD] rounded-3xl p-6 max-w-lg w-full text-[#2C1E12] shadow-2xl animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-between pb-4 border-b border-[#E6E4DD]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#F5F5F0] border border-[#E6E4DD] text-[#FF6321]">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-lg text-[#2C1E12]">Simulasi Scan Meja QR</h3>
              <p className="text-xs text-[#786C5E]">Pilih nomor meja tempat Anda duduk saat ini</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-[#F5F5F0] hover:bg-[#EAE7DF] text-[#786C5E] hover:text-[#2C1E12] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 max-h-96 overflow-y-auto pr-1">
          {loading ? (
            <div className="py-12 text-center text-[#786C5E] text-sm">Memuat daftar meja cafe...</div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {tables.map((tbl) => {
                const isSelected = tbl.tableNumber === currentTable;
                return (
                  <button
                    key={tbl.id}
                    onClick={() => {
                      onSelectTable(tbl.tableNumber);
                      onClose();
                    }}
                    className={`p-3.5 rounded-2xl text-left border transition-all relative flex flex-col justify-between cursor-pointer ${
                      isSelected
                        ? 'bg-[#2C1E12] border-[#2C1E12] text-white shadow-sm'
                        : 'bg-[#FAF8F5] hover:bg-[#F5F5F0] border-[#E6E4DD]'
                    }`}
                  >
                    {isSelected && (
                      <CheckCircle2 className="w-4 h-4 text-[#FF6321] absolute top-3 right-3" />
                    )}
                    <div>
                      <span className={`text-xs uppercase font-bold ${isSelected ? 'text-[#BAB4A6]' : 'text-[#786C5E]'}`}>
                        Meja
                      </span>
                      <h4 className={`text-2xl font-black font-mono leading-none my-1 ${isSelected ? 'text-[#FF6321]' : 'text-[#2C1E12]'}`}>
                        {tbl.tableNumber}
                      </h4>
                    </div>

                    <div className={`mt-3 pt-2 border-t flex flex-col gap-1 text-[11px] ${
                      isSelected ? 'border-[#3D2C1E] text-[#BAB4A6]' : 'border-[#E6E4DD] text-[#786C5E]'
                    }`}>
                      <span className="flex items-center gap-1 truncate">
                        <MapPin className={`w-3 h-3 ${isSelected ? 'text-[#FF6321]' : 'text-[#786C5E]'}`} />
                        {tbl.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className={`w-3 h-3 ${isSelected ? 'text-[#FF6321]' : 'text-[#786C5E]'}`} />
                        Kapasitas {tbl.capacity} Orang
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="mt-5 p-3.5 rounded-2xl bg-[#F5F5F0] border border-[#E6E4DD] text-xs text-[#786C5E] flex items-start gap-2">
          <span className="text-[#FF6321] font-bold">💡 Info:</span>
          <span>
            setiap meja memiliki stand QR Code fisik yang otomatis membuka URL unik seperti <code className="text-[#2C1E12] font-mono font-bold">/menu?table={currentTable}</code> tanpa perlu memilih meja secara manual. </span> </div> </div> </div> ); };
