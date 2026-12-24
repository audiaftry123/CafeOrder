import React, { useState } from 'react';
import { Coffee, Lock, Mail, ArrowRight, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';

interface AdminLoginPageProps {
  onBackToCustomer: () => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({ onBackToCustomer }) => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMessage('Email dan kata sandi wajib diisi.');
      return;
    }
    setIsLoading(true);
    setErrorMessage('');
    const res = await login(email, password);
    setIsLoading(false);
    if (!res.success) {
      setErrorMessage(res.message || 'Login gagal.');
    }
  };

  return (
    <div className="min-h-screen bg-stone-950 flex flex-col justify-center items-center p-4 sm:p-6 text-stone-100 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-amber-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-stone-900 border border-stone-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative z-10">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-600 to-amber-800 flex items-center justify-center text-amber-100 font-bold mx-auto mb-3 shadow-lg shadow-amber-900/30">
            <Coffee className="w-7 h-7" />
          </div>
          <h1 className="font-serif font-bold text-2xl text-amber-100">CafeOrder Portal</h1>
          <p className="text-xs sm:text-sm text-stone-400 mt-1">
            Masuk untuk mengelola pesanan, menu, dan analitik cafe
          </p>
        </div>

        {/* Error Notification */}
        {errorMessage && (
          <div className="mb-4 p-3.5 rounded-xl bg-rose-950/80 border border-rose-800 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-stone-300 uppercase tracking-wider block mb-1.5">
              Email Akun
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@cafeorder.com"
                className="w-full pl-10 pr-4 py-2.5 bg-stone-800/90 text-stone-100 placeholder-stone-400 text-xs sm:text-sm rounded-xl border border-stone-700 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-stone-300 uppercase tracking-wider block mb-1.5">
              Kata Sandi (Password)
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-12 py-2.5 bg-stone-800/90 text-stone-100 placeholder-stone-400 text-xs sm:text-sm rounded-xl border border-stone-700 focus:outline-none focus:border-amber-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-200 transition-colors"
                aria-label={showPassword ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-stone-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-600/20 transition-all active:scale-[0.99] disabled:opacity-50"
          >
            {isLoading ? (
              <span>Memverifikasi...</span>
            ) : (
              <>
                <span>Masuk ke Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Return to Customer Menu */}
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={onBackToCustomer}
            className="text-xs text-stone-400 hover:text-amber-300 transition-colors"
          >
            ← Kembali ke Halaman Menu Pelanggan
          </button>
        </div>
      </div>
    </div>
  );
};
