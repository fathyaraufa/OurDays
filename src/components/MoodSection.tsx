import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send } from 'lucide-react';
import { MoodReasons, MoodScores, PartnerProfile, SentMoodEntry } from '../types';
import { computeStickerForMood, MoodSticker, STICKER_META } from './Stickers';

interface MoodSectionProps {
  partner: PartnerProfile;
  partnerLatestMood?: SentMoodEntry;
  draftScores: MoodScores;
  draftReasons: MoodReasons;
  onChangeDraftScores: (next: MoodScores) => void;
  onChangeDraftReasons: (next: MoodReasons) => void;
  onSendMood: () => void;
  justSentMood: boolean;
}

const INDICATOR_CONFIG: {
  key: keyof MoodScores;
  label: string;
  subtitle: string;
  iconSrc: string;
  barBg: string;
  sliderHex: string;
  badgeBg: string;
}[] = [
  {
    key: 'trust',
    label: 'Trust',
    subtitle: 'Tingkat kepercayaan satu sama lain',
    iconSrc: '/icons/trust.png',
    barBg: 'bg-[#8DBCE6]',
    sliderHex: '#8DBCE6',
    badgeBg: 'bg-[#DCEBFB] text-[#2F3E56]',
  },
  {
    key: 'jealous',
    label: 'Jealous',
    subtitle: 'Rasa cemburu saat ini',
    iconSrc: '/icons/jealous.png',
    barBg: 'bg-[#F5CD64]',
    sliderHex: '#F5CD64',
    badgeBg: 'bg-[#FCE89D] text-[#2F3E56]',
  },
  {
    key: 'love',
    label: 'Love',
    subtitle: 'Rasa sayang yang lagi dirasain',
    iconSrc: '/icons/love.png',
    barBg: 'bg-[#FCE38A]',
    sliderHex: '#F5CD64',
    badgeBg: 'bg-[#FFF3C4] text-[#2F3E56]',
  },
  {
    key: 'hope',
    label: 'Hope',
    subtitle: 'Harapan baik untuk kita berdua',
    iconSrc: '/icons/hope.png',
    barBg: 'bg-[#6F8EB8]',
    sliderHex: '#6F8EB8',
    badgeBg: 'bg-[#CFE4F7] text-[#2F3E56]',
  },
];

function formatShortTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const MoodSection: React.FC<MoodSectionProps> = ({
  partner,
  partnerLatestMood,
  draftScores,
  draftReasons,
  onChangeDraftScores,
  onChangeDraftReasons,
  onSendMood,
  justSentMood,
}) => {
  const [showStickerTip, setShowStickerTip] = useState(false);
  const previewSticker = computeStickerForMood(draftScores);
  const previewMeta = STICKER_META[previewSticker];
  const allReasonsFilled = (['trust', 'jealous', 'love', 'hope'] as (keyof MoodScores)[]).every(
    (k) => (draftReasons[k] || '').trim().length > 0
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
      {/* Partner's Sent Mood Card (Soft Pastel Sky Blue, shadow only) */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-[28px] bg-[#CFE4F7] shadow-[0_10px_28px_rgba(90,123,166,0.16)] p-5 sm:p-6"
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#FCE89D] shadow-[0_2px_6px_rgba(47,62,86,0.12)] text-[#2F3E56]">
              Perasaan {partner.nickname}
            </span>
            <h2 className="font-artsy text-xl font-bold text-[#2F3E56] mt-2.5">
              {partnerLatestMood
                ? STICKER_META[partnerLatestMood.stickerId].label
                : `Belum ada kiriman dari ${partner.nickname}`}
            </h2>
            {partnerLatestMood && (
              <p className="text-xs font-semibold text-[#546E91] mt-0.5">
                Dikirim {formatShortTime(partnerLatestMood.sentAt)}
              </p>
            )}
          </div>
          {partnerLatestMood && (
            <div className="shrink-0 bg-[#FFFDF8] rounded-full p-2 shadow-[0_4px_12px_rgba(90,123,166,0.18)]">
              <MoodSticker stickerId={partnerLatestMood.stickerId} size={50} />
            </div>
          )}
        </div>

        {partnerLatestMood ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {INDICATOR_CONFIG.map((item) => {
              const val = partnerLatestMood.scores[item.key];
              return (
                <div
                  key={item.key}
                  className="bg-[#FFFDF8] rounded-2xl p-3.5 shadow-[0_3px_10px_rgba(90,123,166,0.1)]"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="inline-flex items-center gap-2 text-xs font-bold text-[#2F3E56]">
                      <img
                        src={item.iconSrc}
                        alt={item.label}
                        className="w-8 h-8 object-contain"
                      />
                      {item.label}
                    </span>
                    <span className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full shadow-2xs ${item.badgeBg}`}>
                      {val}/10
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-[#FAF4E3] shadow-inner overflow-hidden">
                    <div
                      className={`h-full rounded-full ${item.barBg} transition-all duration-500`}
                      style={{ width: `${val * 10}%` }}
                    />
                  </div>
                  {partnerLatestMood.reasons?.[item.key] && (
                    <p className="mt-2 text-[11px] text-[#465C7B] bg-[#FAF4E3]/70 rounded-xl px-2.5 py-1.5 leading-snug">
                      <span className="font-bold text-[#2F3E56]">Alasan:</span>{' '}
                      {partnerLatestMood.reasons[item.key]}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm font-medium text-[#465C7B] bg-[#FFFDF8] rounded-2xl p-4 shadow-[0_3px_10px_rgba(90,123,166,0.1)]">
            Kamu hanya bisa melihat perasaan setelah {partner.nickname} menekan tombol kirim.
          </p>
        )}
      </motion.div>

      {/* My Private Mood Composer */}
      <div className="rounded-[28px] bg-[#FFFDF8] shadow-[0_10px_28px_rgba(90,123,166,0.14)] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="font-artsy text-xl font-bold text-[#2F3E56]">
              Isi Perasaanmu Hari Ini
            </h3>
            <p className="text-xs text-[#546E91] font-medium">
              Privat sampai kamu kirim ke {partner.nickname}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowStickerTip((prev) => !prev)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-2xl shadow-xs cursor-pointer transition active:scale-95 ${previewMeta.bg}`}
            aria-label={`Stiker: ${previewMeta.label}`}
          >
            <MoodSticker stickerId={previewSticker} size={28} />
            <span className="text-[11px] font-bold text-[#2F3E56] hidden sm:inline">
              {previewMeta.label}
            </span>
          </button>
        </div>

        <AnimatePresence>
          {showStickerTip && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className={`sm:hidden mb-4 px-3.5 py-2.5 rounded-2xl shadow-xs ${previewMeta.bg}`}
            >
              <p className="text-xs font-bold text-[#2F3E56]">{previewMeta.label}</p>
              <p className="text-[11px] text-[#546E91] mt-0.5">{previewMeta.description}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="space-y-4">
          {INDICATOR_CONFIG.map((item) => {
            const val = draftScores[item.key];
            return (
              <div key={item.key} className="space-y-1.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={item.iconSrc}
                      alt={item.label}
                      className="w-10 h-10 object-contain shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="text-sm font-bold text-[#2F3E56]">
                        {item.label}
                      </span>
                      <p className="text-[11px] text-[#546E91] leading-snug">{item.subtitle}</p>
                    </div>
                  </div>
                  <span className={`shrink-0 whitespace-nowrap text-xs font-extrabold px-2.5 py-1 rounded-full shadow-2xs ${item.badgeBg}`}>
                    {val} / 10
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={val}
                  onChange={(e) =>
                    onChangeDraftScores({
                      ...draftScores,
                      [item.key]: Number(e.target.value),
                    })
                  }
                  style={{
                    background: `linear-gradient(to right, ${item.sliderHex} ${(val - 1) * 11.11}%, #FAF4E1 ${(val - 1) * 11.11}%)`,
                  }}
                  className="w-full mood-slider"
                />
                <input
                  type="text"
                  maxLength={120}
                  value={draftReasons[item.key] || ''}
                  onChange={(e) =>
                    onChangeDraftReasons({
                      ...draftReasons,
                      [item.key]: e.target.value,
                    })
                  }
                  placeholder={`Tulis alasan ${item.label.toLowerCase()} (wajib diisi)...`}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF6EA]/70 shadow-inner focus:ring-2 focus:ring-[#8DBCE6] focus:outline-none text-xs text-[#2F3E56] placeholder:text-[#8E9DAE]"
                />
              </div>
            );
          })}
        </div>

        {!allReasonsFilled && (
          <p className="mt-4 text-[11px] font-semibold text-[#546E91] text-center">
            Lengkapi alasan singkat untuk keempat indikator sebelum mengirim.
          </p>
        )}

        <button
          type="button"
          disabled={!allReasonsFilled}
          onClick={onSendMood}
          className="mt-3 w-full px-4 py-3.5 rounded-2xl bg-[#FCE38A] hover:bg-[#F7D76B] disabled:opacity-45 disabled:cursor-not-allowed active:translate-y-0.5 text-[#2F3E56] font-bold text-sm shadow-[0_4px_14px_rgba(223,190,92,0.38)] transition flex items-center justify-center cursor-pointer"
        >
          <span className="inline-flex items-center justify-center gap-2 max-w-full">
            <Send className="w-4 h-4 shrink-0" />
            <span className="truncate">
              {justSentMood
                ? `Terkirim ke ${partner.nickname}!`
                : `Kirim ke ${partner.nickname}`}
            </span>
          </span>
        </button>
      </div>
    </div>
  );
};
