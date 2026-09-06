import React, { useState, useEffect } from 'react';
import {
  Megaphone, Save, CheckCircle, XCircle, Eye, EyeOff,
  Upload, Image as ImageIcon, Sparkles, Tag, Clock, RefreshCw
} from 'lucide-react';
import { api } from '../../services/api.js';
import { Promo } from '../../types/index.js';

const CLOUDINARY_CONFIGURED = true; // akan fallback ke URL manual jika gagal

const isVideoUrl = (value?: string) => {
  if (!value) return false;
  const lower = value.toLowerCase();
  return /\.(mp4|webm|ogg|mov|m4v|avi)(\?|$)/.test(lower) || lower.includes('video');
};

export const AdminPromosPage: React.FC = () => {
  const [promos, setPromos] = useState<Promo[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<number | null>(null);
  const [uploading, setUploading] = useState<number | null>(null);
  const [msg, setMsg] = useState<{ id: number; type: 'success' | 'error'; text: string } | null>(null);

  // Form state per promo
  const [forms, setForms] = useState<Record<number, Partial<Promo>>>({});

  useEffect(() => {
    api.getPromos().then((res) => {
      if (res.success) {
        setPromos(res.data);
        const init: Record<number, Partial<Promo>> = {};
        res.data.forEach((p) => { init[p.id] = { ...p }; });
        setForms(init);
      }
    }).finally(() => setLoading(false));
  }, []);

  const setField = (id: number, field: keyof Promo, value: any) => {
    setForms((prev) => ({ ...prev, [id]: { ...prev[id], [field]: value } }));
  };

  const handleMediaUpload = async (id: number, file: File) => {
    setUploading(id);
    setMsg(null);
    try {
      const res = await api.uploadPromoImage(file);
      if (res.success && res.data?.url) {
        const isVideo = file.type.startsWith('video/') || isVideoUrl(res.data.url);
        setField(id, 'mediaType', isVideo ? 'video' : 'image');
        setField(id, isVideo ? 'videoUrl' : 'imageUrl', res.data.url);
        if (isVideo) {
          setField(id, 'imageUrl', '');
        } else {
          setField(id, 'videoUrl', '');
        }
        setField(id, 'imagePublicId', res.data.publicId);
        setMsg({ id, type: 'success', text: isVideo ? 'Video banner berhasil diupload!' : 'Gambar banner berhasil diupload!' });
      } else {
        setMsg({ id, type: 'error', text: res.message || 'Upload gagal' });
      }
    } catch {
      setMsg({ id, type: 'error', text: 'Gagal upload media banner' });
    } finally {
      setUploading(null);
    }
  };

  const handleSave = async (id: number) => {
    setSaving(id);
    setMsg(null);
    try {
      const res = await api.updatePromo(id, forms[id]);
      if (res.success) {
        setPromos((prev) => prev.map((p) => p.id === id ? res.data : p));
        setMsg({ id, type: 'success', text: 'Banner promo berhasil disimpan!' });
      } else {
        setMsg({ id, type: 'error', text: res.message || 'Gagal menyimpan' });
      }
    } catch {
      setMsg({ id, type: 'error', text: 'Terjadi kesalahan server' });
    } finally {
      setSaving(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <RefreshCw className="w-6 h-6 text-amber-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-stone-100 font-serif flex items-center gap-2">
          <Megaphone className="w-6 h-6 text-amber-400" />
          Manajemen Banner Promo
        </h1>
        <p className="text-stone-400 text-sm mt-1">
          Edit teks, gambar, dan status banner promo yang tampil di halaman menu pelanggan
        </p>
      </div>

      {/* Preview Banner */}
      <div className="bg-stone-900 border border-stone-800 rounded-2xl p-5">
        <h2 className="text-sm font-bold text-stone-300 mb-3 flex items-center gap-2">
          <Eye className="w-4 h-4 text-amber-400" />
          Preview Banner (tampilan di halaman pelanggan)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {promos.map((p) => (
            <div
              key={p.id}
              className={`relative overflow-hidden rounded-2xl p-4 flex items-center justify-between ${
                p.theme === 'dark'
                  ? 'bg-[#2C1E12] border border-[#3D2C1E] text-white'
                  : 'bg-white border border-[#E6E4DD] text-[#2C1E12]'
              } ${!p.isActive ? 'opacity-40' : ''}`}
            >
              <div className="space-y-1 max-w-[65%]">
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  p.theme === 'dark' ? 'bg-[#FF6321] text-white' : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                }`}>
                  {p.theme === 'dark' ? <Sparkles className="w-2.5 h-2.5" /> : <Tag className="w-2.5 h-2.5" />}
                  {p.label || 'Label Promo'}
                </span>
                <p className="text-sm font-bold leading-snug">{p.title || 'Judul Promo'}</p>
                <p className={`text-xs flex items-center gap-1 ${p.theme === 'dark' ? 'text-[#BAB4A6]' : 'text-emerald-700 font-semibold'}`}>
                  {p.theme === 'dark' && <Clock className="w-3 h-3 text-[#FF6321]" />}
                  {p.subtitle || 'Keterangan promo'}
                </p>
              </div>
              <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0">
                {p.videoUrl || p.imageUrl ? (
                  isVideoUrl(p.videoUrl || p.imageUrl) ? (
                    <video src={p.videoUrl || p.imageUrl} className="w-full h-full object-cover" muted playsInline autoPlay loop />
                  ) : (
                    <img src={p.imageUrl || p.videoUrl} alt={p.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  )
                ) : (
                  <div className={`w-full h-full flex items-center justify-center ${p.theme === 'dark' ? 'bg-[#3D2C1E]' : 'bg-stone-100'}`}>
                    <ImageIcon className="w-6 h-6 text-stone-400" />
                  </div>
                )}
              </div>
              {!p.isActive && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="bg-stone-900/80 text-stone-300 text-xs font-bold px-3 py-1 rounded-full border border-stone-700">
                    Nonaktif
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Form Edit per Banner */}
      {promos.map((promo) => {
        const form = forms[promo.id] || {};
        const isSaving = saving === promo.id;
        const isUploading = uploading === promo.id;
        const promoMsg = msg?.id === promo.id ? msg : null;
        const mediaUrl = form.videoUrl || form.imageUrl || '';
        const mediaKind = form.mediaType === 'video' || isVideoUrl(form.videoUrl || form.imageUrl) ? 'video' : 'image';

        return (
          <div key={promo.id} className="bg-stone-900 border border-stone-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-stone-100">
                Banner {promo.id} — <span className="text-amber-400">{promo.theme === 'dark' ? 'Gelap (Kiri)' : 'Terang (Kanan)'}</span>
              </h2>
              <label className="flex items-center gap-2 cursor-pointer">
                <span className="text-xs text-stone-400">Aktif</span>
                <div
                  onClick={() => setField(promo.id, 'isActive', !form.isActive)}
                  className={`w-10 h-5 rounded-full transition-colors relative cursor-pointer ${form.isActive ? 'bg-amber-500' : 'bg-stone-700'}`}
                >
                  <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${form.isActive ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </div>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Label Badge */}
              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1.5">
                  {promo.theme === 'dark' ? <><Sparkles className="w-3 h-3 inline mr-1 text-amber-400" />Label Badge (oranye)</> : <><Tag className="w-3 h-3 inline mr-1 text-emerald-400" />Label Badge (hijau)</>}
                </label>
                <input
                  type="text"
                  value={form.label || ''}
                  onChange={(e) => setField(promo.id, 'label', e.target.value)}
                  className="w-full bg-stone-800 border border-stone-700 rounded-xl px-3 py-2 text-sm text-stone-100 placeholder-stone-500 focus:outline-none focus:border-amber-500"
                  placeholder="contoh: Special Coffee Hour"
                />
              </div>

              {/* Theme */}
              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1.5">Tema Banner</label>
                <select
                  value={form.theme || 'dark'}
                  onChange={(e) => setField(promo.id, 'theme', e.target.value)}
                  className="w-full bg-stone-800 border border-stone-700 rounded-xl px-3 py-2 text-sm text-stone-100 focus:outline-none focus:border-amber-500"
                >
                  <option value="dark">Gelap (latar hitam-coklat)</option>
                  <option value="light">Terang (latar putih)</option>
                </select>
              </div>
            </div>

            {/* Judul */}
            <div>
              <label className="block text-xs font-semibold text-stone-300 mb-1.5">Judul Promo</label>
              <input
                type="text"
                value={form.title || ''}
                onChange={(e) => setField(promo.id, 'title', e.target.value)}
                className="w-full bg-stone-800 border border-stone-700 rounded-xl px-3 py-2 text-sm text-stone-100 placeholder-stone-500 focus:outline-none focus:border-amber-500"
                placeholder="contoh: Diskon 20% Minuman Es Kopi Susu"
              />
            </div>

            {/* Keterangan */}
            <div>
              <label className="block text-xs font-semibold text-stone-300 mb-1.5">
                {promo.theme === 'dark' ? 'Keterangan Waktu' : 'Keterangan Harga / Hemat'}
              </label>
              <input
                type="text"
                value={form.subtitle || ''}
                onChange={(e) => setField(promo.id, 'subtitle', e.target.value)}
                className="w-full bg-stone-800 border border-stone-700 rounded-xl px-3 py-2 text-sm text-stone-100 placeholder-stone-500 focus:outline-none focus:border-amber-500"
                placeholder={promo.theme === 'dark' ? 'contoh: Setiap hari jam 14:00 - 17:00 WIB' : 'contoh: Hemat Rp 10.000 (Hanya Rp 38.000)'}
              />
            </div>

            {/* Gambar / Video */}
            <div>
              <label className="block text-xs font-semibold text-stone-300 mb-1.5">Gambar / Video Banner</label>
              <div className="flex gap-2 items-start">
                <input
                  type="text"
                  value={mediaUrl}
                  onChange={(e) => {
                    const nextValue = e.target.value.trim();
                    const nextKind = isVideoUrl(nextValue) ? 'video' : 'image';
                    setField(promo.id, 'mediaType', nextKind);
                    if (nextKind === 'video') {
                      setField(promo.id, 'videoUrl', nextValue);
                      setField(promo.id, 'imageUrl', '');
                    } else {
                      setField(promo.id, 'imageUrl', nextValue);
                      setField(promo.id, 'videoUrl', '');
                    }
                  }}
                  className="flex-1 bg-stone-800 border border-stone-700 rounded-xl px-3 py-2 text-sm text-stone-100 placeholder-stone-500 focus:outline-none focus:border-amber-500"
                  placeholder="Paste URL foto/video atau upload file"
                />
                <label className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                  isUploading ? 'bg-stone-700 text-stone-400 border-stone-600' : 'bg-amber-600 hover:bg-amber-500 text-stone-950 border-amber-600'
                }`}>
                  <Upload className="w-3.5 h-3.5" />
                  {isUploading ? 'Uploading...' : 'Upload'}
                  <input
                    type="file"
                    accept="image/*,video/*"
                    className="hidden"
                    disabled={isUploading}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleMediaUpload(promo.id, file);
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
              {mediaUrl && (
                <div className="mt-2 w-20 h-20 rounded-xl overflow-hidden border border-stone-700 bg-stone-900">
                  {mediaKind === 'video' ? (
                    <video src={mediaUrl} className="w-full h-full object-cover" muted playsInline autoPlay loop />
                  ) : (
                    <img src={mediaUrl} alt="preview" className="w-full h-full object-cover" referrerPolicy="no-referrer"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                  )}
                </div>
              )}
            </div>

            {/* Pesan sukses/error */}
            {promoMsg && (
              <div className={`flex items-center gap-2 text-sm px-4 py-2.5 rounded-xl border ${
                promoMsg.type === 'success' ? 'bg-emerald-950 border-emerald-800 text-emerald-300' : 'bg-rose-950 border-rose-800 text-rose-300'
              }`}>
                {promoMsg.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                {promoMsg.text}
              </div>
            )}

            <button
              onClick={() => handleSave(promo.id)}
              disabled={isSaving}
              className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {isSaving ? 'Menyimpan...' : `Simpan Banner ${promo.id}`}
            </button>
          </div>
        );
      })}
    </div>
  );
};
