import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatDateKey } from '../data/supabaseService';
import { PartnerProfile, SentMoodEntry } from '../types';
import { MoodSticker, STICKER_META } from './Stickers';

interface StickerCalendarSectionProps {
  currentUser: string;
  partner: PartnerProfile;
  moods: SentMoodEntry[];
}

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

export const StickerCalendarSection: React.FC<StickerCalendarSectionProps> = ({
  currentUser,
  partner,
  moods,
}) => {
  const [viewDate, setViewDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [ownerFilter, setOwnerFilter] = useState<string>(partner.id);
  const [selectedDateKey, setSelectedDateKey] = useState<string>(() =>
    formatDateKey(new Date())
  );

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const monthTitle = viewDate.toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric',
  });

  const moodByDate = useMemo(() => {
    const map = new Map<string, SentMoodEntry>();
    const filtered = moods
      .filter((m) => m.senderId === ownerFilter)
      .sort((a, b) => a.sentAt.localeCompare(b.sentAt));
    for (const entry of filtered) {
      map.set(entry.dateKey, entry);
    }
    return map;
  }, [moods, ownerFilter]);

  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startOffset = (firstDayOfMonth.getDay() + 6) % 7;

    const cells: ({ day: number; dateKey: string } | null)[] = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ day: d, dateKey });
    }
    return cells;
  }, [year, month]);

  const selectedEntry = moodByDate.get(selectedDateKey);
  const todayKey = formatDateKey(new Date());

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Monthly Calendar Card */}
      <div className="lg:col-span-7 rounded-[28px] bg-[#FFFDF8] shadow-[0_10px_28px_rgba(90,123,166,0.14)] p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setOwnerFilter(partner.id)}
              className={`px-3.5 py-1.5 rounded-2xl text-xs font-bold transition cursor-pointer ${
                ownerFilter === partner.id
                  ? 'bg-[#CFE4F7] text-[#2F3E56] shadow-[0_3px_8px_rgba(90,123,166,0.2)]'
                  : 'bg-[#FAF4E3]/70 text-[#465C7B] shadow-2xs'
              }`}
            >
              Stiker {partner.nickname}
            </button>
            <button
              type="button"
              onClick={() => setOwnerFilter(currentUser)}
              className={`px-3.5 py-1.5 rounded-2xl text-xs font-bold transition cursor-pointer ${
                ownerFilter === currentUser
                  ? 'bg-[#CFE4F7] text-[#2F3E56] shadow-[0_3px_8px_rgba(90,123,166,0.2)]'
                  : 'bg-[#FAF4E3]/70 text-[#465C7B] shadow-2xs'
              }`}
            >
              Stiker Kamu
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setViewDate(new Date(year, month - 1, 1))}
              className="p-2 rounded-xl bg-[#FAF4E3] hover:bg-[#FCE89D] shadow-xs text-[#2F3E56] cursor-pointer"
              aria-label="Bulan sebelumnya"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewDate(new Date(year, month + 1, 1))}
              className="p-2 rounded-xl bg-[#FAF4E3] hover:bg-[#FCE89D] shadow-xs text-[#2F3E56] cursor-pointer"
              aria-label="Bulan berikutnya"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <h2 className="font-artsy text-xl font-bold text-[#191939] capitalize mb-3 px-1">
          {monthTitle}
        </h2>

        <div className="grid grid-cols-7 gap-1.5 text-center mb-1.5">
          {WEEKDAYS.map((day) => (
            <div key={day} className="text-[11px] font-bold text-[#1B3A68] py-1">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {calendarCells.map((cell, idx) => {
            if (!cell) {
              return <div key={`empty-${idx}`} className="h-14 sm:h-16" />;
            }

            const entry = moodByDate.get(cell.dateKey);
            const isSelected = selectedDateKey === cell.dateKey;
            const isToday = todayKey === cell.dateKey;

            return (
              <button
                key={cell.dateKey}
                type="button"
                onClick={() => setSelectedDateKey(cell.dateKey)}
                className={`h-14 sm:h-16 rounded-2xl flex flex-col items-center justify-between py-1.5 px-1 transition cursor-pointer ${
                  isSelected
                    ? 'bg-[#FCE89D] shadow-[0_3px_10px_rgba(223,190,92,0.35)]'
                    : isToday
                    ? 'bg-[#CFE4F7]/65 shadow-[0_2px_8px_rgba(90,123,166,0.18)]'
                    : 'bg-[#FAF4E3]/45 hover:bg-[#FAF4E3] shadow-2xs'
                }`}
              >
                <span
                  className={`text-[11px] font-bold leading-none ${
                    isToday ? 'text-[#1B3A68]' : 'text-[#191939]'
                  }`}
                >
                  {cell.day}
                </span>
                <div className="flex items-center justify-center h-7">
                  {entry ? (
                    <MoodSticker stickerId={entry.stickerId} size={26} />
                  ) : (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#1B3A68]/20" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Sticker Detail Card */}
      <div className="lg:col-span-5 rounded-[28px] bg-[#FCE89D] shadow-[0_10px_28px_rgba(223,190,92,0.22)] p-5 sm:p-6">
        <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#CFE4F7] shadow-2xs text-[#2F3E56] mb-3">
          Catatan Stiker Harian
        </span>

        {selectedEntry ? (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-[#FFFDF8] flex items-center justify-center shrink-0 shadow-[0_3px_10px_rgba(90,123,166,0.14)]">
                <MoodSticker stickerId={selectedEntry.stickerId} size={46} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#546E91]">
                  {selectedDateKey} • {ownerFilter === currentUser ? 'Kamu' : partner.nickname}
                </p>
                <h3 className="font-artsy text-xl font-bold text-[#2F3E56]">
                  {STICKER_META[selectedEntry.stickerId].label}
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(
                [
                  { key: 'trust', label: 'Trust' },
                  { key: 'jealous', label: 'Jealous' },
                  { key: 'love', label: 'Love' },
                  { key: 'hope', label: 'Hope' },
                ] as const
              ).map((item) => {
                const reason = selectedEntry.reasons?.[item.key];
                return (
                  <div
                    key={item.key}
                    className="bg-[#FFFDF8] shadow-xs rounded-2xl px-3.5 py-2.5 text-xs text-[#2F3E56]"
                  >
                    <div className="font-bold">
                      {item.label}: {selectedEntry.scores[item.key]}/10
                    </div>
                    {reason && (
                      <p className="text-[11px] text-[#546E91] mt-1 leading-snug">
                        "{reason}"
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="bg-[#FFFDF8] rounded-2xl shadow-xs p-6 text-center">
            <p className="text-sm font-medium text-[#546E91]">
              Belum ada stiker perasaan yang dikirim pada tanggal{' '}
              <span className="font-bold text-[#2F3E56]">{selectedDateKey}</span>.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
