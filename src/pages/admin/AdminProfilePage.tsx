import React, { useState, useEffect } from 'react';
import { KeyRound, User, ShieldCheck, UserCheck, Eye, EyeOff, CheckCircle, XCircle, Users, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { api } from '../../services/api.js';
import { User as UserType } from '../../types/index.js';

export const AdminProfilePage: React.FC = () => {
  const { user, isAdmin } = useAuth();

  // Ganti password state
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [changePwLoading, setChangePwLoading] = useState(false);
  const [changePwMsg, setChangePwMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Reset password (admin) state
  const [users, setUsers] = useState<UserType[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [resetTarget, setResetTarget] = useState<UserType | null>(null);
  const [resetPassword, setResetPassword] = useState('');
  const [showReset, setShowReset] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetMsg, setResetMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (isAdmin) {
      setUsersLoading(true);
      api.getUsers().then((res) => {
        if (res.success) setUsers(res.data);
      }).finally(() => setUsersLoading(false));
    }
  }, [isAdmin]);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangePwMsg(null);
    if (!oldPassword) return setChangePwMsg({ type: 'error', text: 'Password lama wajib diisi' });
    if (!newPassword) return setChangePwMsg({ type: 'error', text: 'Password baru wajib diisi' });
    if (newPassword.length < 6) return setChangePwMsg({ type: 'error', text: 'Password baru minimal 6 karakter' });
    if (newPassword !== confirmPassword) return setChangePwMsg({ type: 'error', text: 'Konfirmasi password tidak sesuai' });
    if (oldPassword === newPassword) return setChangePwMsg({ type: 'error', text: 'Password baru tidak boleh sama dengan yang lama' });

    setChangePwLoading(true);
    try {
      const res = await api.changePassword(oldPassword, newPassword);
      if (res.success) {
        setChangePwMsg({ type: 'success', text: 'Password berhasil diubah!' });
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setChangePwMsg({ type: 'error', text: res.message || 'Gagal mengubah password' });
      }
    } catch {
      setChangePwMsg({ type: 'error', text: 'Terjadi kesalahan server' });
    } finally {
      setChangePwLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    setResetMsg(null);
    if (!resetPassword || resetPassword.length < 6) {
      return setResetMsg({ type: 'error', text: 'Password baru minimal 6 karakter' });
    }
    setResetLoading(true);
    try {
      const res = await api.resetUserPassword(resetTarget.id, resetPassword);
      if (res.success) {
        setResetMsg({ type: 'success', text: res.message || 'Password berhasil direset!' });
        setResetPassword('');
        setResetTarget(null);
      } else {
        setResetMsg({ type: 'error', text: res.message || 'Gagal mereset password' });
      }
    } catch {
      setResetMsg({ type: 'error', text: 'Terjadi kesalahan server' });
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-stone-100 font-serif">Profil & Keamanan</h1>
        <p className="text-stone-400 text-sm mt-1">Kelola akun dan keamanan login kamu</p>
      </div>

      {/* Info Akun */}
      <div className="bg-stone-900 border border-stone-800 rounded-2xl p-5 flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center flex-shrink-0">
          {isAdmin ? <ShieldCheck className="w-7 h-7 text-amber-400" /> : <UserCheck className="w-7 h-7 text-amber-400" />}
        </div>
        <div>
          <div className="text-lg font-bold text-stone-100">{user?.name}</div>
          <div className="text-sm text-stone-400">{user?.email}</div>
          <span className="mt-1 inline-block text-[11px] uppercase font-extrabold px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800">
            {user?.role === 'admin' ? 'Administrator' : 'Kasir'}
          </span>
        </div>
      </div>

      {/* Form Ganti Password */}
      <div className="bg-stone-900 border border-stone-800 rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-5">
          <KeyRound className="w-5 h-5 text-amber-400" />
          <h2 className="text-base font-bold text-stone-100">Ganti Password</h2>
        </div>

        <form onSubmit={handleChangePassword} className="space-y-4">
          {/* Password Lama */}
          <div>
            <label className="block text-xs font-semibold text-stone-300 mb-1.5">Password Lama</label>
            <div className="relative">
              <input
                type={showOld ? 'text' : 'password'}
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                className="w-full bg-stone-800 border border-stone-700 rounded-xl px-4 py-2.5 text-sm text-stone-100 placeholder-stone-500 focus:outline-none focus:border-amber-500 pr-10"
                placeholder="Masukkan password lama"
              />
              <button type="button" onClick={() => setShowOld(!showOld)} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400">
                {showOld ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Password Baru */}
          <div>
            <label className="block text-xs font-semibold text-stone-300 mb-1.5">Password Baru <span className="text-stone-500 font-normal">(min. 6 karakter)</span></label>
            <div className="relative">
              <input
                type={showNew ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-stone-800 border border-stone-700 rounded-xl px-4 py-2.5 text-sm text-stone-100 placeholder-stone-500 focus:outline-none focus:border-amber-500 pr-10"
                placeholder="Masukkan password baru"
              />
              <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400">
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Konfirmasi Password */}
          <div>
            <label className="block text-xs font-semibold text-stone-300 mb-1.5">Konfirmasi Password Baru</label>
            <div className="relative">
              <input
                type={showConfirm ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-stone-800 border border-stone-700 rounded-xl px-4 py-2.5 text-sm text-stone-100 placeholder-stone-500 focus:outline-none focus:border-amber-500 pr-10"
                placeholder="Ulangi password baru"
              />
              <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400">
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {confirmPassword && newPassword && (
              <p className={`text-xs mt-1 flex items-center gap-1 ${confirmPassword === newPassword ? 'text-emerald-400' : 'text-rose-400'}`}>
                {confirmPassword === newPassword
                  ? <><CheckCircle className="w-3 h-3" /> Password cocok</>
                  : <><XCircle className="w-3 h-3" /> Password tidak cocok</>}
              </p>
            )}
          </div>

          {changePwMsg && (
            <div className={`flex items-center gap-2 text-sm px-4 py-3 rounded-xl border ${changePwMsg.type === 'success' ? 'bg-emerald-950 border-emerald-800 text-emerald-300' : 'bg-rose-950 border-rose-800 text-rose-300'}`}>
              {changePwMsg.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
              {changePwMsg.text}
            </div>
          )}

          <button
            type="submit"
            disabled={changePwLoading}
            className="w-full py-2.5 px-4 rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-sm transition-colors disabled:opacity-50"
          >
            {changePwLoading ? 'Menyimpan...' : 'Simpan Password Baru'}
          </button>
        </form>
      </div>

      {/* Reset Password User Lain (Admin Only) */}
      {isAdmin && (
        <div className="bg-stone-900 border border-stone-800 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-5">
            <Users className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-bold text-stone-100">Reset Password Pengguna</h2>
          </div>
          <p className="text-xs text-stone-400 mb-4">Sebagai admin, kamu bisa reset password pengguna lain jika mereka lupa password.</p>

          {usersLoading ? (
            <p className="text-sm text-stone-400">Memuat daftar pengguna...</p>
          ) : (
            <div className="space-y-2">
              {users.filter((u) => u.id !== user?.id).map((u) => (
                <div key={u.id} className="flex items-center justify-between bg-stone-800 rounded-xl px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center">
                      {u.role === 'admin' ? <ShieldCheck className="w-4 h-4 text-amber-400" /> : <UserCheck className="w-4 h-4 text-amber-400" />}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-stone-200">{u.name}</div>
                      <div className="text-xs text-stone-400">{u.email}</div>
                    </div>
                  </div>
                  <button
                    onClick={() => { setResetTarget(u); setResetPassword(''); setResetMsg(null); }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-700 hover:bg-amber-900 text-stone-300 hover:text-amber-200 text-xs font-semibold transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Reset
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Modal Reset Password */}
          {resetTarget && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
              <div className="bg-stone-900 border border-stone-700 rounded-2xl p-6 w-full max-w-sm space-y-4">
                <div className="flex items-center gap-3">
                  <RefreshCw className="w-5 h-5 text-amber-400" />
                  <h3 className="text-base font-bold text-stone-100">Reset Password</h3>
                </div>
                <p className="text-sm text-stone-400">
                  Reset password untuk <span className="text-stone-200 font-semibold">{resetTarget.name}</span>
                </p>

                <form onSubmit={handleResetPassword} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-300 mb-1.5">Password Baru <span className="text-stone-500 font-normal">(min. 6 karakter)</span></label>
                    <div className="relative">
                      <input
                        type={showReset ? 'text' : 'password'}
                        value={resetPassword}
                        onChange={(e) => setResetPassword(e.target.value)}
                        className="w-full bg-stone-800 border border-stone-700 rounded-xl px-4 py-2.5 text-sm text-stone-100 placeholder-stone-500 focus:outline-none focus:border-amber-500 pr-10"
                        placeholder="Masukkan password baru"
                        autoFocus
                      />
                      <button type="button" onClick={() => setShowReset(!showReset)} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400">
                        {showReset ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {resetMsg && (
                    <div className={`flex items-center gap-2 text-xs px-3 py-2 rounded-lg border ${resetMsg.type === 'success' ? 'bg-emerald-950 border-emerald-800 text-emerald-300' : 'bg-rose-950 border-rose-800 text-rose-300'}`}>
                      {resetMsg.type === 'success' ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                      {resetMsg.text}
                    </div>
                  )}

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => { setResetTarget(null); setResetMsg(null); }}
                      className="flex-1 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 text-sm font-semibold transition-colors"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={resetLoading}
                      className="flex-1 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-sm transition-colors disabled:opacity-50"
                    >
                      {resetLoading ? 'Mereset...' : 'Reset Password'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
