import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, CheckCircle2, Copy, KeyRound, Link2, Settings, Users, X } from 'lucide-react';
import {
  pairWithPartnerCode,
  updateAccountPassword,
  updateNicknames,
} from '../data/supabaseService';
import { PartnerProfile, UserAccount } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  user: UserAccount;
  partner: PartnerProfile | null;
  myNickname: string;
  existingNicknames?: Record<string, string>;
  onClose: () => void;
  onRefreshWorkspace: () => Promise<void> | void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  user,
  partner,
  myNickname,
  existingNicknames,
  onClose,
  onRefreshWorkspace,
}) => {
  const [myNickInput, setMyNickInput] = useState(myNickname);
  const [partnerNickInput, setPartnerNickInput] = useState(partner?.nickname || '');
  const [nickSaved, setNickSaved] = useState(false);

  const [partnerCodeInput, setPartnerCodeInput] = useState('');
  const [pairError, setPairError] = useState('');
  const [pairLoading, setPairLoading] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMyNickInput(myNickname);
      setPartnerNickInput(partner?.nickname || '');
      setNickSaved(false);
      setPartnerCodeInput('');
      setPairError('');
      setCopiedCode(false);
      setNewPassword('');
      setConfirmPassword('');
      setPwError('');
      setPwSuccess(false);
    }
  }, [isOpen, myNickname, partner?.nickname]);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(user.pairingCode);
    } catch {
      // ignore clipboard fallback
    }
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  const handlePairSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPairError('');
    setPairLoading(true);
    try {
      const res = await pairWithPartnerCode(partnerCodeInput);
      if (!res.ok) {
        setPairError(res.error || 'Gagal menyambungkan akun.');
        return;
      }
      await onRefreshWorkspace();
    } finally {
      setPairLoading(false);
    }
  };

  const handleSaveNicknames = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateNicknames({
      userId: user.id,
      myNickname: myNickInput,
      coupleId: user.coupleId,
      partnerId: partner?.id,
      partnerNickname: partnerNickInput,
      existingNicknames,
    });
    await onRefreshWorkspace();
    setNickSaved(true);
    setTimeout(() => setNickSaved(false), 1800);
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError('');
    if (newPassword !== confirmPassword) {
      setPwError('Konfirmasi password baru tidak sama.');
      return;
    }
    const result = await updateAccountPassword(newPassword);
    if (!result.ok) {
      setPwError(result.error || 'Gagal mengganti password.');
      return;
    }
    setPwSuccess(true);
    setNewPassword('');
    setConfirmPassword('');
    setTimeout(() => setPwSuccess(false), 2000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#2F3E56]/40 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] max-h-[90vh] overflow-y-auto bg-[#FFFDF8] rounded-[30px] shadow-[0_20px_50px_rgba(47,62,86,0.22)] p-6 space-y-5"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#FCE89D] shadow-[0_3px_10px_rgba(223,190,92,0.3)] flex items-center justify-center">
                  <Settings className="w-5 h-5 text-[#2F3E56]" />
                </div>
                <div>
                  <h2 className="font-artsy text-xl font-bold text-[#2F3E56]">
                    Settings
                  </h2>
                  <p className="text-xs text-[#546E91] font-medium">
                    Nama panggilan, kode pasangan &amp; keamanan
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-2xl bg-[#FAF4E3] hover:bg-[#FCE89D] text-[#2F3E56] shadow-xs cursor-pointer transition"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Pairing Status / Connect Partner */}
            {!partner ? (
              <form
                onSubmit={handlePairSubmit}
                className="rounded-3xl bg-[#FCE89D] shadow-[0_6px_16px_rgba(223,190,92,0.22)] p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold uppercase text-[#546E91]">
                      Kode Unik Akunmu
                    </p>
                    <p className="font-artsy text-lg font-bold text-[#2F3E56]">
                      {user.pairingCode}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="px-3 py-1.5 rounded-xl bg-[#CFE4F7] hover:bg-[#B8D7F4] shadow-xs text-[#2F3E56] text-xs font-bold flex items-center gap-1 cursor-pointer transition"
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedCode ? 'Disalin' : 'Salin'}
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#2F3E56] mb-1">
                    Masukkan Kode Pasangan (jika sudah daftar)
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Link2 className="w-4 h-4 text-[#546E91] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={partnerCodeInput}
                        onChange={(e) => setPartnerCodeInput(e.target.value.toUpperCase())}
                        placeholder="OUR-XXXX"
                        required
                        className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#FFFDF8] shadow-xs focus:outline-none focus:ring-2 focus:ring-[#8DBCE6] text-xs font-bold uppercase text-[#2F3E56]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={pairLoading}
                      className="px-3.5 py-2 rounded-xl bg-[#FFFDF8] hover:bg-[#CFE4F7] disabled:opacity-55 shadow-xs text-[#2F3E56] text-xs font-bold cursor-pointer transition"
                    >
                      {pairLoading ? '...' : 'Sambungkan'}
                    </button>
                  </div>
                </div>

                {pairError && (
                  <p className="text-xs font-bold text-[#2F3E56] bg-[#FFFDF8] shadow-xs rounded-xl px-3 py-2">
                    {pairError}
                  </p>
                )}
              </form>
            ) : (
              <div className="rounded-2xl bg-[#CFE4F7]/65 shadow-[0_4px_12px_rgba(90,123,166,0.12)] px-4 py-3 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase text-[#546E91]">
                    Kode Akunmu
                  </p>
                  <p className="font-artsy text-base font-bold text-[#2F3E56]">
                    {user.pairingCode}
                  </p>
                </div>
                <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-[#FCE89D] shadow-xs text-[#2F3E56]">
                  Terhubung: {partner.nickname}
                </span>
              </div>
            )}

            {/* Section 1: Two-Way Nicknames */}
            <form
              onSubmit={handleSaveNicknames}
              className="rounded-3xl bg-[#FAF4E3] shadow-[0_4px_14px_rgba(90,123,166,0.1)] p-4 space-y-3"
            >
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#546E91]" />
                <h3 className="font-artsy text-base font-bold text-[#2F3E56]">
                  Nama Panggilan {partner ? '(Berlaku 2 Sisi)' : ''}
                </h3>
              </div>
              {partner && (
                <p className="text-[11px] text-[#546E91]">
                  Jika kamu mengubah nama panggilan di sini, di akun {partner.nickname} juga akan ikut berubah.
                </p>
              )}

              <div>
                <label className="block text-xs font-bold text-[#546E91] mb-1">
                  Nama Panggilan Saya
                </label>
                <input
                  type="text"
                  maxLength={24}
                  value={myNickInput}
                  onChange={(e) => setMyNickInput(e.target.value)}
                  required
                  className="w-full px-3.5 py-2 rounded-xl bg-[#FFFDF8] shadow-xs focus:outline-none focus:ring-2 focus:ring-[#8DBCE6] text-sm font-semibold text-[#2F3E56]"
                />
              </div>

              {partner && (
                <div>
                  <label className="block text-xs font-bold text-[#546E91] mb-1">
                    Nama Panggilan Pasangan
                  </label>
                  <input
                    type="text"
                    maxLength={24}
                    value={partnerNickInput}
                    onChange={(e) => setPartnerNickInput(e.target.value)}
                    required
                    className="w-full px-3.5 py-2 rounded-xl bg-[#FFFDF8] shadow-xs focus:outline-none focus:ring-2 focus:ring-[#8DBCE6] text-sm font-semibold text-[#2F3E56]"
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 rounded-2xl bg-[#FCE38A] hover:bg-[#F7D76B] text-[#2F3E56] font-bold text-xs shadow-[0_3px_10px_rgba(223,190,92,0.3)] flex items-center justify-center gap-1.5 cursor-pointer transition"
              >
                {nickSaved ? (
                  <>
                    <Check className="w-4 h-4" /> Tersimpan!
                  </>
                ) : (
                  'Simpan Nama Panggilan'
                )}
              </button>
            </form>

            {/* Section 2: Change / Set Password */}
            <form
              onSubmit={handlePasswordSubmit}
              className="rounded-3xl bg-[#FAF4E3]/70 shadow-[0_4px_14px_rgba(90,123,166,0.08)] p-4 space-y-3"
            >
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#546E91]" />
                <h3 className="font-artsy text-base font-bold text-[#2F3E56]">
                  Ubah / Atur Password
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-[#546E91] mb-1">
                    Password Baru
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    placeholder="Min. 6 karakter"
                    className="w-full px-3 py-2 rounded-xl bg-[#FFFDF8] shadow-xs focus:outline-none focus:ring-2 focus:ring-[#8DBCE6] text-sm text-[#2F3E56]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#546E91] mb-1">
                    Konfirmasi
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-xl bg-[#FFFDF8] shadow-xs focus:outline-none focus:ring-2 focus:ring-[#8DBCE6] text-sm text-[#2F3E56]"
                  />
                </div>
              </div>

              {pwError && (
                <p className="text-xs font-bold text-[#2F3E56] bg-[#FCE89D] shadow-xs rounded-xl px-3 py-2">
                  {pwError}
                </p>
              )}

              {pwSuccess && (
                <p className="text-xs font-bold text-[#2F3E56] bg-[#CFE4F7] shadow-xs rounded-xl px-3 py-2 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Password berhasil diperbarui!
                </p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 rounded-2xl bg-[#CFE4F7] hover:bg-[#B8D7F4] text-[#2F3E56] font-bold text-xs shadow-[0_3px_10px_rgba(90,123,166,0.2)] cursor-pointer transition"
              >
                Simpan Password Baru
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
