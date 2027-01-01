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
          className={`py-3 px-4 rounded-2xl font-bold text-sm transition cursor-pointer flex items-center justify-center gap-2 ${
            subTab === 'compose'
              ? 'bg-[#FCE89D] text-[#2F3E56] shadow-[0_4px_12px_rgba(223,190,92,0.32)]'
              : 'bg-[#FFFDF8] text-[#465C7B] shadow-[0_2px_8px_rgba(90,123,166,0.12)] hover:bg-[#FCE89D]/40'
          }`}
        >
          Kamu Lagi Butuh Apa
        </button>

        <button
          type="button"
          onClick={() => setSubTab('inbox')}
          className={`relative py-3 px-3 rounded-2xl font-bold text-sm transition cursor-pointer flex items-center justify-center gap-2 min-w-0 ${
            subTab === 'inbox'
              ? 'bg-[#CFE4F7] text-[#2F3E56] shadow-[0_4px_12px_rgba(90,123,166,0.22)]'
              : 'bg-[#FFFDF8] text-[#465C7B] shadow-[0_2px_8px_rgba(90,123,166,0.12)] hover:bg-[#CFE4F7]/40'
          }`}
        >
          <span className="truncate">Dari {partner.nickname}</span>
          {hasUnreadNeed && (
            <span
              className="shrink-0 inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#FCE38A] shadow-xs text-[#2F3E56] animate-bounce"
              title="Ada pesan baru belum dibaca"
            >
              <Star className="w-3.5 h-3.5 fill-[#2F3E56]" />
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
          className="rounded-[28px] bg-[#FFFDF8] shadow-[0_10px_28px_rgba(90,123,166,0.14)] p-5 sm:p-6"
        >
          <h3 className="font-artsy text-xl font-bold text-[#2F3E56]">
            Kamu Lagi Butuh Apa...
          </h3>
          <p className="text-xs sm:text-sm text-[#546E91] mt-1 mb-4">
            Tulis langsung apa yang lagi kamu butuhkan saat ini. Tidak terlihat {partner.nickname} sebelum kamu kirim.
          </p>

          <textarea
            rows={4}
            maxLength={220}
            value={draftNeedText}
            onChange={(e) => onChangeDraftNeedText(e.target.value)}
            placeholder={`Contoh: Lagi pengen ditemani cerita sebentar malam ini...`}
            className="w-full rounded-2xl bg-[#FAF6EA]/60 shadow-inner focus:ring-2 focus:ring-[#8DBCE6] focus:outline-none p-4 text-sm text-[#2F3E56] placeholder:text-[#8E9DAE] resize-none transition"
          />

          <div className="flex items-center justify-between mt-2 mb-4">
            <span className="text-[11px] font-semibold text-[#546E91]">
              Privat sampai dikirim
            </span>
            <span className="text-xs font-bold text-[#546E91]">
              {draftNeedText.length}/220
            </span>
          </div>

          <button
            type="button"
            disabled={!draftNeedText.trim()}
            onClick={onSendNeed}
            className="w-full px-4 py-3.5 rounded-2xl bg-[#FCE38A] hover:bg-[#F7D76B] disabled:opacity-45 disabled:cursor-not-allowed active:translate-y-0.5 text-[#2F3E56] font-bold text-sm shadow-[0_4px_14px_rgba(223,190,92,0.38)] transition flex items-center justify-center cursor-pointer"
          >
            <span className="inline-flex items-center justify-center gap-2 max-w-full">
              <Send className="w-4 h-4 shrink-0" />
              <span className="truncate">
                {justSentNeed ? `Terkirim ke ${partner.nickname}!` : `Kirim ke ${partner.nickname}`}
              </span>
            </span>
          </button>
        </motion.div>
      )}

      {/* Tab 2: Notifikasi dari Pasangan ("Kata [user] dia...") */}
      {subTab === 'inbox' && (
        <motion.div
          key="inbox"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[28px] bg-[#FCE89D] shadow-[0_10px_28px_rgba(223,190,92,0.22)] p-5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <MoodSticker stickerId={partner.avatarSticker} size={42} />
              <div>
                <h3 className="font-artsy text-xl font-bold text-[#2F3E56]">
                  Kata dia...
                </h3>
                {partnerLatestNeed && (
                  <p className="text-xs font-semibold text-[#546E91]">
                    Dikirim {formatShortTime(partnerLatestNeed.sentAt)}
                  </p>
                )}
              </div>
            </div>
          </div>

          {partnerLatestNeed ? (
            <div className="bg-[#FFFDF8] rounded-2xl shadow-[0_3px_10px_rgba(90,123,166,0.12)] p-5">
              <p className="font-hand text-2xl leading-relaxed text-[#2F3E56]">
                "{partnerLatestNeed.text}"
              </p>
            </div>
          ) : (
            <div className="bg-[#FFFDF8] rounded-2xl shadow-[0_3px_10px_rgba(90,123,166,0.12)] p-6 text-center">
              <p className="text-sm font-medium text-[#546E91]">
                Belum ada catatan kebutuhan yang dikirim oleh {partner.nickname}.
              </p>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};
