import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Lock, Mail, Sparkles, User, UserPlus } from 'lucide-react';
import {
  signInWithEmail,
  signInWithGoogle,
  signInWithGoogleIdToken,
  signUpWithEmail,
} from '../data/supabaseService';
import { MoodSticker } from './Stickers';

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
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: 380,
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
        className="w-full max-w-[440px] bg-[#FDFBF2] rounded-[28px] border-2 border-[#1B3A68] shadow-[6px_6px_0px_#1B3A68] overflow-hidden"
      >
        {/* Flat Artsy Banner */}
        <div className="bg-[#1B3A68] px-6 py-6 text-center border-b-2 border-[#191939]">
          <div className="flex items-center justify-center gap-3 mb-2.5">
            <motion.div
              animate={{ rotate: [-4, 4, -4] }}
              transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
            >
              <MoodSticker stickerId="cozy-cloud" size={48} />
            </motion.div>
            <motion.div
              animate={{ rotate: [4, -4, 4] }}
              transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
            >
              <MoodSticker stickerId="sunny-heart" size={48} />
            </motion.div>
          </div>

          <h1 className="font-artsy text-3xl font-bold text-[#F2E199] tracking-tight">
            OurDays
          </h1>
          <p className="text-xs sm:text-sm text-[#6FB8E6] mt-1 font-medium">
            Ruang perasaan &amp; surat pribadi berdua
          </p>
        </div>

        {/* Mode Switcher: Masuk / Daftar Akun */}
        <div className="px-6 pt-5">
          <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#FAF4E1] border-2 border-[#1B3A68]">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                mode === 'login'
                  ? 'bg-[#6FB8E6] text-[#191939] border-2 border-[#191939]'
                  : 'text-[#1B3A68] hover:bg-white/60'
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                mode === 'register'
                  ? 'bg-[#F2E199] text-[#191939] border-2 border-[#191939]'
                  : 'text-[#1B3A68] hover:bg-white/60'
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
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border-2 border-[#1B3A68] focus:border-[#ECB44D] focus:outline-none text-sm text-[#191939]"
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
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border-2 border-[#1B3A68] focus:border-[#ECB44D] focus:outline-none text-sm text-[#191939]"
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
                className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-white border-2 border-[#1B3A68] focus:border-[#ECB44D] focus:outline-none text-sm text-[#191939]"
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
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border-2 border-[#1B3A68] focus:border-[#ECB44D] focus:outline-none text-sm text-[#191939]"
                />
              </div>
            </div>
          )}

          {infoMsg && (
            <p className="text-xs font-bold text-[#191939] bg-[#6FB8E6]/35 border-2 border-[#191939] rounded-xl px-3.5 py-2.5">
              {infoMsg}
            </p>
          )}

          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xs font-bold text-[#191939] bg-[#F2E199] border-2 border-[#191939] rounded-xl px-3.5 py-2.5"
            >
              {error}
            </motion.p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#ECB44D] hover:bg-[#E2A83C] disabled:opacity-55 active:translate-y-0.5 text-[#191939] font-bold text-sm border-2 border-[#191939] shadow-[3px_3px_0px_#191939] transition flex items-center justify-center gap-2 cursor-pointer"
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
              className="w-full py-3 rounded-xl bg-white hover:bg-[#FAF4E1] disabled:opacity-55 active:translate-y-0.5 text-[#191939] font-bold text-sm border-2 border-[#191939] shadow-[3px_3px_0px_#1B3A68] transition flex items-center justify-center gap-2.5 cursor-pointer"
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
