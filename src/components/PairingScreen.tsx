import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, Link2, LogOut, Sparkles } from 'lucide-react';
import { pairWithPartnerCode } from '../data/supabaseService';
import { UserAccount } from '../types';
import { MoodSticker } from './Stickers';

interface PairingScreenProps {
  user: UserAccount;
  onPaired: () => Promise<void> | void;
  onSkipForNow: () => void;
  onLogout: () => void;
}

export const PairingScreen: React.FC<PairingScreenProps> = ({
  user,
  onPaired,
  onSkipForNow,
  onLogout,
}) => {
  const [partnerCode, setPartnerCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(user.pairingCode);
    } catch {
      // ignore clipboard fallback
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await pairWithPartnerCode(partnerCode);
      if (!res.ok) {
        setError(res.error || 'Gagal menyambungkan akun.');
        return;
      }
      await onPaired();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-artsy-paper flex items-center justify-center p-4 sm:p-8">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-[500px] bg-[#FFFDF8] rounded-[32px] shadow-[0_14px_36px_rgba(90,123,166,0.16)] overflow-hidden"
      >
        <div className="bg-[#CFE4F7] px-6 py-5 flex items-center justify-between shadow-[0_4px_12px_rgba(90,123,166,0.12)]">
          <div className="flex items-center gap-3">
            <MoodSticker stickerId={user.avatarSticker} size={42} />
            <div>
              <h1 className="font-artsy text-xl font-bold text-[#2F3E56]">
                Hai, {user.name}!
              </h1>
              <p className="text-xs text-[#546E91] font-semibold">
                Sambungkan akunmu dengan pasangan
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="p-2 rounded-2xl bg-[#FFFDF8] shadow-xs text-[#2F3E56] hover:bg-[#FCE89D] cursor-pointer"
            title="Keluar"
            aria-label="Keluar"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* My Pairing Code */}
          <div className="rounded-3xl bg-[#FCE89D] shadow-[0_6px_16px_rgba(223,190,92,0.22)] p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#546E91] mb-1">
              Kode Unik Akunmu
            </p>
            <p className="text-xs text-[#2F3E56] mb-3">
              Bagikan kode ini ke pasanganmu agar dia bisa menyambungkan akunnya denganmu.
            </p>
            <div className="flex items-center justify-between gap-3 bg-[#FFFDF8] shadow-xs rounded-2xl px-4 py-3">
              <span className="font-artsy text-2xl font-bold tracking-widest text-[#2F3E56]">
                {user.pairingCode}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="px-3.5 py-2 rounded-xl bg-[#B8D7F4] hover:bg-[#A0C8EE] shadow-xs text-[#2F3E56] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Disalin' : 'Salin'}
              </button>
            </div>
          </div>

          {/* Enter Partner Code */}
          <form onSubmit={handleConnect} className="space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#1B3A68]">
              Atau Masukkan Kode Pasanganmu
            </label>
            <div className="relative">
              <Link2 className="w-4 h-4 text-[#1B3A68] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={partnerCode}
                onChange={(e) => setPartnerCode(e.target.value.toUpperCase())}
                placeholder="Contoh: OUR-7K9P"
                required
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white shadow-[0_2px_8px_rgba(90,123,166,0.12)] focus:ring-2 focus:ring-[#8DBCE6] focus:outline-none text-sm font-bold tracking-wider uppercase text-[#2F3E56]"
              />
            </div>

            {error && (
              <p className="text-xs font-bold text-[#2F3E56] bg-[#FCE89D] shadow-xs rounded-xl px-3.5 py-2.5">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-2xl bg-[#FCE38A] hover:bg-[#F7D76B] disabled:opacity-55 text-[#2F3E56] font-bold text-sm shadow-[0_4px_12px_rgba(223,190,92,0.35)] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              {loading ? 'Menyambungkan...' : 'Sambungkan dengan Pasangan'}
            </button>

            <button
              type="button"
              onClick={onSkipForNow}
              className="w-full py-3 rounded-2xl bg-white hover:bg-[#FAF4E1] shadow-[0_2px_8px_rgba(90,123,166,0.12)] text-[#546E91] font-bold text-xs sm:text-sm transition cursor-pointer"
            >
              Masuk Dulu (Sambungkan Nanti)
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};
