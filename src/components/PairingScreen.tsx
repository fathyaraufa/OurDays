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
        className="w-full max-w-[500px] bg-[#FDFBF2] rounded-[28px] border-2 border-[#191939] shadow-[6px_6px_0px_#191939] overflow-hidden"
      >
        <div className="bg-[#1B3A68] px-6 py-5 flex items-center justify-between border-b-2 border-[#191939]">
          <div className="flex items-center gap-3">
            <MoodSticker stickerId={user.avatarSticker} size={42} />
            <div>
              <h1 className="font-artsy text-xl font-bold text-[#F2E199]">
                Hai, {user.name}!
              </h1>
              <p className="text-xs text-[#6FB8E6]">
                Sambungkan akunmu dengan pasangan
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="p-2 rounded-xl bg-[#FDFBF2] border-2 border-[#191939] text-[#191939] hover:bg-[#ECB44D] cursor-pointer"
            title="Keluar"
            aria-label="Keluar"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* My Pairing Code */}
          <div className="rounded-2xl bg-[#F2E199] border-2 border-[#191939] p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#1B3A68] mb-1">
              Kode Unik Akunmu
            </p>
            <p className="text-xs text-[#191939] mb-3">
              Bagikan kode ini ke pasanganmu agar dia bisa menyambungkan akunnya denganmu.
            </p>
            <div className="flex items-center justify-between gap-3 bg-[#FDFBF2] border-2 border-[#191939] rounded-xl px-4 py-3">
              <span className="font-artsy text-2xl font-bold tracking-widest text-[#191939]">
                {user.pairingCode}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="px-3.5 py-2 rounded-lg bg-[#6FB8E6] hover:bg-[#5CA8D8] border-2 border-[#191939] text-[#191939] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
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
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border-2 border-[#1B3A68] focus:border-[#ECB44D] focus:outline-none text-sm font-bold tracking-wider uppercase text-[#191939]"
              />
            </div>

            {error && (
              <p className="text-xs font-bold text-[#191939] bg-[#F2E199] border-2 border-[#191939] rounded-xl px-3.5 py-2.5">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-[#ECB44D] hover:bg-[#E2A83C] disabled:opacity-55 border-2 border-[#191939] text-[#191939] font-bold text-sm shadow-[3px_3px_0px_#191939] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              {loading ? 'Menyambungkan...' : 'Sambungkan dengan Pasangan'}
            </button>

            <button
              type="button"
              onClick={onSkipForNow}
              className="w-full py-3 rounded-xl bg-white hover:bg-[#FAF4E1] border-2 border-[#1B3A68] text-[#1B3A68] font-bold text-xs sm:text-sm transition cursor-pointer"
            >
              Masuk Dulu (Sambungkan Nanti)
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};
