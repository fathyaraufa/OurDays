import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Lock, Mail, Sparkles, User, UserPlus } from 'lucide-react';
import {
  signInWithEmail,
  signInWithGoogle,
  signInWithGoogleIdToken,
  signUpWithEmail,
} from '../data/supabaseService';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              theme?: string;
              size?: string;
              width?: number;
              text?: string;
              shape?: string;
            }
          ) => void;
        };
      };
    };
  }
}

interface LoginScreenProps {
  onLoginSuccess: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const googleBtnRef = useRef<HTMLDivElement | null>(null);
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;

  useEffect(() => {
    if (!googleClientId) return;

    const initGoogle = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return false;
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async (response) => {
          if (!response.credential) {
            setError('Gagal menerima token Google.');
            return;
          }
          setError('');
          setLoading(true);
          try {
            const res = await signInWithGoogleIdToken(response.credential);
            if (!res.ok) {
              setError(res.error || 'Gagal masuk dengan Google.');
              return;
            }
            onLoginSuccess();
          } finally {
            setLoading(false);
          }
        },
      });
      googleBtnRef.current.innerHTML = '';
      const containerWidth = googleBtnRef.current.parentElement?.clientWidth || 300;
      const btnWidth = Math.min(380, Math.max(220, Math.floor(containerWidth)));
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: btnWidth,
        text: 'continue_with',
        shape: 'pill',
      });
      return true;
    };

    if (!initGoogle()) {
      const timer = setInterval(() => {
        if (initGoogle()) clearInterval(timer);
      }, 250);
      return () => clearInterval(timer);
    }
  }, [googleClientId, onLoginSuccess]);

  const switchMode = (next: 'login' | 'register') => {
    setMode(next);
    setError('');
    setInfoMsg('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');
    setLoading(true);

    try {
      if (mode === 'login') {
        const res = await signInWithEmail(email, password);
        if (!res.ok) {
          setError(res.error || 'Email atau password tidak sesuai.');
          return;
        }
        onLoginSuccess();
      } else {
        if (password !== confirmPassword) {
          setError('Konfirmasi password tidak sama.');
          return;
        }
        const res = await signUpWithEmail(name, email, password);
        if (!res.ok) {
          setError(res.error || 'Gagal mendaftar akun.');
          return;
        }
        if (res.needsEmailConfirmation) {
          setInfoMsg(
            res.message || 'Cek email kamu untuk konfirmasi pendaftaran, lalu masuk.'
          );
          setMode('login');
          return;
        }
        onLoginSuccess();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setInfoMsg('');
    setLoading(true);
    const res = await signInWithGoogle();
    if (!res.ok) {
      setError(res.error || 'Gagal masuk dengan Google.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-artsy-paper flex items-center justify-center p-4 sm:p-8">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="w-full max-w-[440px] bg-[#FFFDF8] rounded-[32px] shadow-[0_14px_36px_rgba(90,123,166,0.16)] overflow-hidden"
      >
        {/* Soft Pastel Banner matching the sticker world */}
        <div className="bg-[#CFE4F7] px-6 py-6 text-center shadow-[0_4px_12px_rgba(90,123,166,0.12)]">
          <div className="flex items-center justify-center mb-2.5">
            <motion.img
              src="/icons/logo.png"
              alt="OurDays Logo"
              animate={{ y: [0, -4, 0] }}
              transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut' }}
              className="w-24 h-24 object-contain drop-shadow-[0_4px_8px_rgba(47,62,86,0.16)]"
            />
          </div>

          <h1 className="font-artsy text-3xl font-bold text-[#2F3E56] tracking-tight">
            OurDays
          </h1>
          <p className="text-xs sm:text-sm text-[#546E91] mt-1 font-semibold">
            Ruang perasaan &amp; surat pribadi berdua
          </p>
        </div>

        {/* Mode Switcher: Masuk / Daftar Akun */}
        <div className="px-6 pt-5">
          <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#FAF4E3] shadow-inner">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                mode === 'login'
                  ? 'bg-[#B8D7F4] text-[#2F3E56] shadow-[0_3px_8px_rgba(90,123,166,0.2)]'
                  : 'text-[#5A769A] hover:bg-white/70'
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                mode === 'register'
                  ? 'bg-[#FCE89D] text-[#2F3E56] shadow-[0_3px_8px_rgba(223,190,92,0.25)]'
                  : 'text-[#5A769A] hover:bg-white/70'
              }`}
            >
              Daftar Akun
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 pt-4 space-y-3.5">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#1B3A68] mb-1">
                Nama Panggilan
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#1B3A68] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama panggilanmu"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white shadow-[0_2px_8px_rgba(90,123,166,0.12)] focus:ring-2 focus:ring-[#8DBCE6] focus:outline-none text-sm text-[#2F3E56]"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#1B3A68] mb-1">
              Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#1B3A68] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Masukkan email kamu"
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white shadow-[0_2px_8px_rgba(90,123,166,0.12)] focus:ring-2 focus:ring-[#8DBCE6] focus:outline-none text-sm text-[#2F3E56]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#1B3A68] mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#1B3A68] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'register' ? 'Minimal 6 karakter' : 'Masukkan password'}
                required
                className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-white shadow-[0_2px_8px_rgba(90,123,166,0.12)] focus:ring-2 focus:ring-[#8DBCE6] focus:outline-none text-sm text-[#2F3E56]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#1B3A68]/70 hover:text-[#191939] cursor-pointer"
                aria-label="Tampilkan password"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {mode === 'register' && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#1B3A68] mb-1">
                Konfirmasi Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#1B3A68] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi password"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white shadow-[0_2px_8px_rgba(90,123,166,0.12)] focus:ring-2 focus:ring-[#8DBCE6] focus:outline-none text-sm text-[#2F3E56]"
                />
              </div>
            </div>
          )}

          {infoMsg && (
            <p className="text-xs font-bold text-[#2F3E56] bg-[#CFE4F7] shadow-xs rounded-xl px-3.5 py-2.5">
              {infoMsg}
            </p>
          )}

          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xs font-bold text-[#2F3E56] bg-[#FCE89D] shadow-xs rounded-xl px-3.5 py-2.5"
            >
              {error}
            </motion.p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-2xl bg-[#FCE38A] hover:bg-[#F7D76B] disabled:opacity-55 active:translate-y-0.5 text-[#2F3E56] font-bold text-sm shadow-[0_4px_12px_rgba(223,190,92,0.35)] transition flex items-center justify-center gap-2 cursor-pointer"
          >
            {mode === 'login' ? (
              <>
                <Sparkles className="w-4 h-4" />
                {loading ? 'Memproses...' : 'Masuk'}
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                {loading ? 'Mendaftar...' : 'Daftar & Dapatkan Kode'}
              </>
            )}
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 py-1">
            <div className="flex-1 h-0.5 bg-[#1B3A68]/20" />
            <span className="text-[11px] font-bold uppercase text-[#1B3A68]/70">atau</span>
            <div className="flex-1 h-0.5 bg-[#1B3A68]/20" />
          </div>

          {/* Google Sign-In directly on our domain (no supabase.co redirect screen) */}
          {googleClientId ? (
            <div className="flex justify-center">
              <div ref={googleBtnRef} className="w-full flex justify-center min-h-[44px]" />
            </div>
          ) : (
            <button
              type="button"
              disabled={loading}
              onClick={handleGoogleLogin}
              className="w-full py-3 rounded-2xl bg-white hover:bg-[#FAF4E1] disabled:opacity-55 active:translate-y-0.5 text-[#2F3E56] font-bold text-sm shadow-[0_4px_12px_rgba(90,123,166,0.14)] transition flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              Lanjutkan dengan Google
            </button>
          )}
        </form>
      </motion.div>
    </div>
  );
};
