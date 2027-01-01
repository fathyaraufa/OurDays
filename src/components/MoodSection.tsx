import React from 'react';
import { motion } from 'framer-motion';
import { Send } from 'lucide-react';
import { MoodScores, PartnerProfile, SentMoodEntry } from '../types';
import { computeStickerForMood, MoodSticker, STICKER_META } from './Stickers';

interface MoodSectionProps {
  partner: PartnerProfile;
  partnerLatestMood?: SentMoodEntry;
  draftScores: MoodScores;
  onChangeDraftScores: (next: MoodScores) => void;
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
    barBg: 'bg-[#6FB8E6]',
    sliderHex: '#6FB8E6',
    badgeBg: 'bg-[#6FB8E6] text-[#191939]',
  },
  {
    key: 'jealous',
    label: 'Jealous',
    subtitle: 'Rasa cemburu saat ini',
    iconSrc: '/icons/jealous.png',
    barBg: 'bg-[#ECB44D]',
    sliderHex: '#ECB44D',
    badgeBg: 'bg-[#ECB44D] text-[#191939]',
  },
  {
    key: 'love',
    label: 'Love',
    subtitle: 'Rasa sayang yang lagi dirasain',
    iconSrc: '/icons/love.png',
    barBg: 'bg-[#F2E199]',
    sliderHex: '#ECB44D',
    badgeBg: 'bg-[#F2E199] text-[#191939]',
  },
  {
    key: 'hope',
    label: 'Hope',
    subtitle: 'Harapan baik untuk kita berdua',
    iconSrc: '/icons/hope.png',
    barBg: 'bg-[#1B3A68]',
    sliderHex: '#1B3A68',
    badgeBg: 'bg-[#1B3A68] text-[#F2E199]',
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
  onChangeDraftScores,
  onSendMood,
  justSentMood,
}) => {
  const previewSticker = computeStickerForMood(draftScores);
  const previewMeta = STICKER_META[previewSticker];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
      {/* Partner's Sent Mood Card (Flat Artsy Blue & Starlight) */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-[24px] bg-[#6FB8E6] border-2 border-[#191939] shadow-[6px_6px_0px_#191939] p-5 sm:p-6"
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-lg bg-[#F2E199] border-2 border-[#191939] text-[#191939]">
              Perasaan {partner.nickname}
            </span>
            <h2 className="font-artsy text-xl font-bold text-[#191939] mt-2.5">
              {partnerLatestMood
                ? STICKER_META[partnerLatestMood.stickerId].label
                : `Belum ada kiriman dari ${partner.nickname}`}
            </h2>
            {partnerLatestMood && (
              <p className="text-xs font-semibold text-[#1B3A68] mt-0.5">
                Dikirim {formatShortTime(partnerLatestMood.sentAt)}
              </p>
            )}
          </div>
          {partnerLatestMood && (
            <div className="shrink-0 bg-[#FDFBF2] rounded-2xl p-2 border-2 border-[#191939] shadow-[2px_2px_0px_#191939]">
              <MoodSticker stickerId={partnerLatestMood.stickerId} size={52} />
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
                  className="bg-[#FDFBF2] rounded-2xl p-3.5 border-2 border-[#191939]"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="inline-flex items-center gap-2 text-xs font-bold text-[#191939]">
                      <img
                        src={item.iconSrc}
                        alt={item.label}
                        className="w-7 h-7 rounded-full border border-[#191939] object-cover bg-white"
                      />
                      {item.label}
                    </span>
                    <span className={`text-xs font-extrabold px-2 py-0.5 rounded-md border border-[#191939] ${item.badgeBg}`}>
                      {val}/10
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-[#FAF4E1] border border-[#191939] overflow-hidden">
                    <div
                      className={`h-full ${item.barBg} transition-all duration-500`}
                      style={{ width: `${val * 10}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm font-medium text-[#191939] bg-[#FDFBF2] rounded-2xl p-4 border-2 border-dashed border-[#191939]">
            Kamu hanya bisa melihat perasaan setelah {partner.nickname} menekan tombol kirim.
          </p>
        )}
      </motion.div>

      {/* My Private Mood Composer */}
      <div className="rounded-[24px] bg-[#FDFBF2] border-2 border-[#191939] shadow-[6px_6px_0px_#191939] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-5">
          <div>
            <h3 className="font-artsy text-xl font-bold text-[#191939]">
              Isi Perasaanmu Hari Ini
            </h3>
            <p className="text-xs text-[#1B3A68] font-medium">
              Privat sampai kamu kirim ke {partner.nickname}
            </p>
          </div>
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border-2 ${previewMeta.bg} ${previewMeta.border}`}>
            <MoodSticker stickerId={previewSticker} size={28} />
            <span className="text-[11px] font-bold text-[#191939] hidden sm:inline">
              {previewMeta.label}
            </span>
          </div>
        </div>

        <div className="space-y-4">
          {INDICATOR_CONFIG.map((item) => {
            const val = draftScores[item.key];
            return (
              <div key={item.key} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={item.iconSrc}
                      alt={item.label}
                      className="w-9 h-9 rounded-full border-2 border-[#191939] object-cover bg-white shrink-0"
                    />
                    <div>
                      <span className="text-sm font-bold text-[#191939]">
                        {item.label}
                      </span>
                      <p className="text-[11px] text-[#1B3A68]/80">{item.subtitle}</p>
                    </div>
                  </div>
                  <span className={`text-xs font-extrabold px-2.5 py-1 rounded-lg border border-[#191939] ${item.badgeBg}`}>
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
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onSendMood}
          className="mt-6 w-full py-3.5 rounded-xl bg-[#ECB44D] hover:bg-[#E2A83C] active:translate-y-0.5 text-[#191939] font-bold text-sm border-2 border-[#191939] shadow-[3px_3px_0px_#191939] transition flex items-center justify-center gap-2 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          {justSentMood ? `Terkirim ke ${partner.nickname}!` : `Kirim Perasaan ke ${partner.nickname}`}
        </button>
      </div>
    </div>
  );
};
