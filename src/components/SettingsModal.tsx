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
          className="fixed inset-0 z-50 bg-[#191939]/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] max-h-[90vh] overflow-y-auto bg-[#FDFBF2] rounded-[24px] border-2 border-[#191939] shadow-[6px_6px_0px_#191939] p-6 space-y-5"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#F2E199] border-2 border-[#191939] flex items-center justify-center">
                  <Settings className="w-5 h-5 text-[#191939]" />
                </div>
                <div>
                  <h2 className="font-artsy text-xl font-bold text-[#191939]">
                    Settings
                  </h2>
                  <p className="text-xs text-[#1B3A68]">
                    Nama panggilan, kode pasangan &amp; keamanan
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl hover:bg-[#F2E199]/60 text-[#191939] cursor-pointer"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Pairing Status / Connect Partner */}
            {!partner ? (
              <form
                onSubmit={handlePairSubmit}
                className="rounded-2xl bg-[#F2E199] border-2 border-[#191939] p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold uppercase text-[#1B3A68]">
                      Kode Unik Akunmu
                    </p>
                    <p className="font-artsy text-lg font-bold text-[#191939]">
                      {user.pairingCode}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="px-3 py-1.5 rounded-lg bg-[#6FB8E6] border-2 border-[#191939] text-[#191939] text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedCode ? 'Disalin' : 'Salin'}
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#191939] mb-1">
                    Masukkan Kode Pasangan (jika sudah daftar)
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Link2 className="w-4 h-4 text-[#1B3A68] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={partnerCodeInput}
                        onChange={(e) => setPartnerCodeInput(e.target.value.toUpperCase())}
                        placeholder="OUR-XXXX"
                        required
                        className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border-2 border-[#191939] text-xs font-bold uppercase"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={pairLoading}
                      className="px-3.5 py-2 rounded-xl bg-[#ECB44D] hover:bg-[#E2A83C] disabled:opacity-55 border-2 border-[#191939] text-[#191939] text-xs font-bold cursor-pointer"
                    >
                      {pairLoading ? '...' : 'Sambungkan'}
                    </button>
                  </div>
                </div>

                {pairError && (
                  <p className="text-xs font-bold text-[#191939] bg-white border-2 border-[#191939] rounded-xl px-3 py-2">
                    {pairError}
                  </p>
                )}
              </form>
            ) : (
              <div className="rounded-2xl bg-[#6FB8E6]/25 border-2 border-[#1B3A68] px-4 py-3 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase text-[#1B3A68]">
                    Kode Akunmu
                  </p>
                  <p className="font-artsy text-base font-bold text-[#191939]">
                    {user.pairingCode}
                  </p>
                </div>
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#F2E199] border border-[#191939] text-[#191939]">
                  Terhubung: {partner.nickname}
                </span>
              </div>
            )}

            {/* Section 1: Two-Way Nicknames */}
            <form
              onSubmit={handleSaveNicknames}
              className="rounded-2xl bg-[#FAF4E1] border-2 border-[#1B3A68] p-4 space-y-3"
            >
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#1B3A68]" />
                <h3 className="font-artsy text-base font-bold text-[#191939]">
                  Nama Panggilan {partner ? '(Berlaku 2 Sisi)' : ''}
                </h3>
              </div>
              {partner && (
                <p className="text-[11px] text-[#1B3A68]">
                  Jika kamu mengubah nama panggilan di sini, di akun {partner.nickname} juga akan ikut berubah.
                </p>
              )}

              <div>
                <label className="block text-xs font-bold text-[#1B3A68] mb-1">
                  Nama Panggilan Saya
                </label>
                <input
                  type="text"
                  maxLength={24}
                  value={myNickInput}
                  onChange={(e) => setMyNickInput(e.target.value)}
                  required
                  className="w-full px-3.5 py-2 rounded-xl bg-white border-2 border-[#1B3A68] focus:border-[#ECB44D] focus:outline-none text-sm font-semibold"
                />
              </div>

              {partner && (
                <div>
                  <label className="block text-xs font-bold text-[#1B3A68] mb-1">
                    Nama Panggilan Pasangan
                  </label>
                  <input
                    type="text"
                    maxLength={24}
                    value={partnerNickInput}
                    onChange={(e) => setPartnerNickInput(e.target.value)}
                    required
                    className="w-full px-3.5 py-2 rounded-xl bg-white border-2 border-[#1B3A68] focus:border-[#ECB44D] focus:outline-none text-sm font-semibold"
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#ECB44D] hover:bg-[#E2A83C] border-2 border-[#191939] text-[#191939] font-bold text-xs shadow-[2px_2px_0px_#191939] flex items-center justify-center gap-1.5 cursor-pointer"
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
            <form onSubmit={handlePasswordSubmit} className="space-y-3 pt-2 border-t-2 border-dashed border-[#1B3A68]/25">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#1B3A68]" />
                <h3 className="font-artsy text-base font-bold text-[#191939]">
                  Ubah / Atur Password
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-[#1B3A68] mb-1">
                    Password Baru
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    placeholder="Min. 6 karakter"
                    className="w-full px-3 py-2 rounded-xl bg-white border-2 border-[#1B3A68] focus:border-[#ECB44D] focus:outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#1B3A68] mb-1">
                    Konfirmasi
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-xl bg-white border-2 border-[#1B3A68] focus:border-[#ECB44D] focus:outline-none text-sm"
                  />
                </div>
              </div>

              {pwError && (
                <p className="text-xs font-bold text-[#191939] bg-[#F2E199] border-2 border-[#191939] rounded-xl px-3 py-2">
                  {pwError}
                </p>
              )}

              {pwSuccess && (
                <p className="text-xs font-bold text-[#191939] bg-[#6FB8E6]/40 border-2 border-[#191939] rounded-xl px-3 py-2 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Password berhasil diperbarui!
                </p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#6FB8E6] hover:bg-[#5CA8D8] border-2 border-[#191939] text-[#191939] font-bold text-xs shadow-[2px_2px_0px_#191939] cursor-pointer"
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
