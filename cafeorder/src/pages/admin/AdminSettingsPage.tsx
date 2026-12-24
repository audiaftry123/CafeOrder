import React, { useState } from 'react';
import { Settings, Save, CheckCircle2, Wifi, DollarSign, Store, Bell, Shield } from 'lucide-react';

export const AdminSettingsPage: React.FC = () => {
  const [cafeName, setCafeName] = useState('Serangkai Kopi');
  const [address, setAddress] = useState('Jl. Talasalapang No.40a, Gn. Sari, Kec. Rappocini, Kota Makassar, Sulawesi Selatan 90222');
  const [phone, setPhone] = useState('+62 812-3456-7890');
  const [wifiSsid, setWifiSsid] = useState('Serangkai Kopi_5G');
  const [wifiPass, setWifiPass] = useState('ngopidulubang');
  const [taxPercent, setTaxPercent] = useState('10');
  const [autoStockDeduct, setAutoStockDeduct] = useState(true);
  const [soundNotification, setSoundNotification] = useState(true);
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="font-serif font-bold text-2xl text-amber-100">Pengaturan Cafe & Sistem</h2>
        <p className="text-xs sm:text-sm text-stone-400">
          Konfigurasi identitas gerai, tarif pajak restoran, dan integrasi operasional
        </p>
      </div>

      {isSaved && (
        <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-800 text-emerald-300 flex items-center gap-2 text-xs">
          <CheckCircle2 className="w-5 h-5" />
          <span>Pengaturan berhasil disimpan dan langsung diterapkan ke sistem!</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5 text-xs">
        {/* Identitas Cafe */}
        <div className="p-5 rounded-2xl bg-stone-900 border border-stone-800 space-y-4 shadow-md">
          <h3 className="font-serif font-bold text-base text-amber-100 flex items-center gap-2">
            <Store className="w-4 h-4 text-amber-400" />
            <span>Profil & Kontak Cafe</span>
          </h3>

          <div className="space-y-3">
            <div>
              <label className="font-bold text-stone-300 block mb-1">Nama Cafe</label>
              <input
                type="text"
                value={cafeName}
                onChange={(e) => setCafeName(e.target.value)}
                className="w-full p-2.5 bg-stone-800 rounded-xl border border-stone-700 text-stone-100 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-stone-300 block mb-1">Nomor Telepon / WhatsApp</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full p-2.5 bg-stone-800 rounded-xl border border-stone-700 text-stone-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="font-bold text-stone-300 block mb-1">Pajak Restoran PB1 (%)</label>
                <input
                  type="number"
                  value={taxPercent}
                  onChange={(e) => setTaxPercent(e.target.value)}
                  className="w-full p-2.5 bg-stone-800 rounded-xl border border-stone-700 text-stone-100 font-mono focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-stone-300 block mb-1">Alamat Lengkap</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full p-2.5 bg-stone-800 rounded-xl border border-stone-700 text-stone-100 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>
        </div>

        {/* Wi-Fi untuk Standing QR */}
        <div className="p-5 rounded-2xl bg-stone-900 border border-stone-800 space-y-4 shadow-md">
          <h3 className="font-serif font-bold text-base text-amber-100 flex items-center gap-2">
            <Wifi className="w-4 h-4 text-amber-400" />
            <span>Wi-Fi Tamu (Dicetak pada Stand QR Meja)</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-stone-300 block mb-1">Nama SSID Wi-Fi</label>
              <input
                type="text"
                value={wifiSsid}
                onChange={(e) => setWifiSsid(e.target.value)}
                className="w-full p-2.5 bg-stone-800 rounded-xl border border-stone-700 text-stone-100 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="font-bold text-stone-300 block mb-1">Kata Sandi Wi-Fi</label>
              <input
                type="text"
                value={wifiPass}
                onChange={(e) => setWifiPass(e.target.value)}
                className="w-full p-2.5 bg-stone-800 rounded-xl border border-stone-700 text-stone-100 font-mono focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>
        </div>

        {/* Otomasi & Notifikasi */}
        <div className="p-5 rounded-2xl bg-stone-900 border border-stone-800 space-y-4 shadow-md">
          <h3 className="font-serif font-bold text-base text-amber-100 flex items-center gap-2">
            <Bell className="w-4 h-4 text-amber-400" />
            <span>Otomasi Operasional</span>
          </h3>

          <div className="space-y-3">
            <label className="flex items-start gap-3 cursor-pointer p-3 rounded-xl bg-stone-800/50 hover:bg-stone-800 transition-colors">
              <input
                type="checkbox"
                checked={autoStockDeduct}
                onChange={(e) => setAutoStockDeduct(e.target.checked)}
                className="mt-0.5 rounded text-amber-500 focus:ring-amber-500"
              />
              <div>
                <span className="font-bold text-stone-200 block">
                  Otomatis Kurangi Stok Bahan Baku Saat Pesanan Dibuat
                </span>
                <span className="text-[11px] text-stone-400">
                  Mengurangi stok susu, biji kopi, dan sirup secara otomatis sesuai formula resep menu.
                </span>
              </div>
            </label>

            <label className="flex items-start gap-3 cursor-pointer p-3 rounded-xl bg-stone-800/50 hover:bg-stone-800 transition-colors">
              <input
                type="checkbox"
                checked={soundNotification}
                onChange={(e) => setSoundNotification(e.target.checked)}
                className="mt-0.5 rounded text-amber-500 focus:ring-amber-500"
              />
              <div>
                <span className="font-bold text-stone-200 block">
                  Bunyikan Lonceng Audio Saat Ada Pesanan Baru Masuk
                </span>
                <span className="text-[11px] text-stone-400">
                  Memberi notifikasi suara ke kasir dan barista saat pelanggan menekan tombol kirim pesanan.
                </span>
              </div>
            </label>
          </div>
        </div>

        <button
          type="submit"
          className="py-3 px-6 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-stone-950 font-extrabold text-sm flex items-center gap-2 shadow-lg shadow-amber-600/20 transition-all active:scale-[0.99]"
        >
          <Save className="w-4 h-4" />
          <span>Simpan Perubahan Pengaturan</span>
        </button>
      </form>
    </div>
  );
};
