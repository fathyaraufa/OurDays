import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Star } from 'lucide-react';
import { PartnerProfile, SentNeedEntry } from '../types';
import { MoodSticker } from './Stickers';

interface NeedsSectionProps {
  partner: PartnerProfile;
  partnerLatestNeed?: SentNeedEntry;
  hasUnreadNeed: boolean;
  onMarkNeedRead: () => void;
  draftNeedText: string;
  onChangeDraftNeedText: (text: string) => void;
  onSendNeed: () => void;
  justSentNeed: boolean;
}

function formatShortTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const NeedsSection: React.FC<NeedsSectionProps> = ({
  partner,
  partnerLatestNeed,
  hasUnreadNeed,
  onMarkNeedRead,
  draftNeedText,
  onChangeDraftNeedText,
  onSendNeed,
  justSentNeed,
}) => {
  const [subTab, setSubTab] = useState<'compose' | 'inbox'>('compose');

  useEffect(() => {
    if (subTab === 'inbox' && hasUnreadNeed) {
      onMarkNeedRead();
    }
  }, [subTab, hasUnreadNeed, onMarkNeedRead]);

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Two Separate Sub-Tabs */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setSubTab('compose')}
          className={`py-3 px-4 rounded-2xl border-2 font-bold text-sm transition cursor-pointer flex items-center justify-center gap-2 ${
            subTab === 'compose'
              ? 'bg-[#F2E199] border-[#191939] text-[#191939] shadow-[3px_3px_0px_#191939]'
              : 'bg-[#FDFBF2] border-[#1B3A68] text-[#1B3A68] hover:bg-[#F2E199]/40'
          }`}
        >
          Aku Lagi Butuh Apa
        </button>

        <button
          type="button"
          onClick={() => setSubTab('inbox')}
          className={`relative py-3 px-4 rounded-2xl border-2 font-bold text-sm transition cursor-pointer flex items-center justify-center gap-2 ${
            subTab === 'inbox'
              ? 'bg-[#6FB8E6] border-[#191939] text-[#191939] shadow-[3px_3px_0px_#191939]'
              : 'bg-[#FDFBF2] border-[#1B3A68] text-[#1B3A68] hover:bg-[#6FB8E6]/25'
          }`}
        >
          <span>Dari {partner.nickname}</span>
          {hasUnreadNeed && (
            <span
              className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#ECB44D] border-2 border-[#191939] text-[#191939] animate-bounce"
              title="Ada pesan baru belum dibaca"
            >
              <Star className="w-3.5 h-3.5 fill-[#191939]" />
            </span>
          )}
        </button>
      </div>

      {/* Tab 1: Aku Lagi Butuh Apa (Free-text input, NO presets) */}
      {subTab === 'compose' && (
        <motion.div
          key="compose"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[24px] bg-[#FDFBF2] border-2 border-[#1B3A68] shadow-[5px_5px_0px_#1B3A68] p-5 sm:p-6"
        >
          <h3 className="font-artsy text-xl font-bold text-[#191939]">
            Aku Lagi Butuh Apa...
          </h3>
          <p className="text-xs sm:text-sm text-[#1B3A68] mt-1 mb-4">
            Tulis langsung apa yang lagi kamu butuhkan saat ini. Tidak terlihat {partner.nickname} sebelum kamu kirim.
          </p>

          <textarea
            rows={4}
            maxLength={220}
            value={draftNeedText}
            onChange={(e) => onChangeDraftNeedText(e.target.value)}
            placeholder={`Contoh: Lagi pengen ditemani cerita sebentar malam ini...`}
            className="w-full rounded-2xl bg-white border-2 border-[#1B3A68] focus:border-[#ECB44D] focus:outline-none p-4 text-sm text-[#191939] placeholder:text-[#8E9DAE] resize-none transition"
          />

          <div className="flex items-center justify-between mt-2 mb-4">
            <span className="text-[11px] font-semibold text-[#1B3A68]">
              Privat sampai dikirim
            </span>
            <span className="text-xs font-bold text-[#1B3A68]">
              {draftNeedText.length}/220
            </span>
          </div>

          <button
            type="button"
            disabled={!draftNeedText.trim()}
            onClick={onSendNeed}
            className="w-full py-3.5 rounded-xl bg-[#ECB44D] hover:bg-[#E2A83C] disabled:opacity-45 disabled:cursor-not-allowed active:translate-y-0.5 text-[#191939] font-bold text-sm border-2 border-[#191939] shadow-[3px_3px_0px_#191939] transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            {justSentNeed ? `Terkirim ke ${partner.nickname}!` : `Kirim ke ${partner.nickname}`}
          </button>
        </motion.div>
      )}

      {/* Tab 2: Notifikasi dari Pasangan ("Kata [user] dia...") */}
      {subTab === 'inbox' && (
        <motion.div
          key="inbox"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[24px] bg-[#F2E199] border-2 border-[#191939] shadow-[5px_5px_0px_#191939] p-5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <MoodSticker stickerId={partner.avatarSticker} size={42} />
              <div>
                <h3 className="font-artsy text-xl font-bold text-[#191939]">
                  Kata {partner.nickname} dia...
                </h3>
                {partnerLatestNeed && (
                  <p className="text-xs font-semibold text-[#1B3A68]">
                    Dikirim {formatShortTime(partnerLatestNeed.sentAt)}
                  </p>
                )}
              </div>
            </div>
          </div>

          {partnerLatestNeed ? (
            <div className="bg-[#FDFBF2] rounded-2xl border-2 border-[#191939] p-5">
              <p className="font-hand text-2xl leading-relaxed text-[#191939]">
                "{partnerLatestNeed.text}"
              </p>
            </div>
          ) : (
            <div className="bg-[#FDFBF2] rounded-2xl border-2 border-dashed border-[#1B3A68] p-6 text-center">
              <p className="text-sm font-medium text-[#1B3A68]">
                Belum ada catatan kebutuhan yang dikirim oleh {partner.nickname}.
              </p>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};
