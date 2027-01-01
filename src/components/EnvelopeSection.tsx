import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check,
  Mail,
  MailOpen,
  PenLine,
  RotateCw,
  Send,
  X,
} from 'lucide-react';
import {
  EnvelopeMotif,
  LetterEnvelope,
  PartnerProfile,
  StickerId,
} from '../types';
import { MoodSticker } from './Stickers';

interface EnvelopeSectionProps {
  currentUser: string;
  myNickname: string;
  partner: PartnerProfile;
  letters: LetterEnvelope[];
  draftTitle: string;
  draftBody: string;
  onChangeDraftTitle: (v: string) => void;
  onChangeDraftBody: (v: string) => void;
  onSendLetter: (stampSticker: StickerId, motif: EnvelopeMotif) => void;
  onMarkOpened: (letterId: string) => void;
  onSendReply: (letterId: string, replyText: string) => void;
}

const STAMP_OPTIONS: StickerId[] = [
  'sunny-heart',
  'cozy-cloud',
  'starry-hug',
  'blush-sparkle',
  'hope-sprout',
];

export const ENVELOPE_MOTIFS: {
  id: EnvelopeMotif;
  name: string;
  className: string;
  flapColor: string;
  isDark?: boolean;
}[] = [
  {
    id: 'blue-gingham',
    name: 'Kotak Biru',
    className: 'motif-blue-gingham',
    flapColor: '#B8D7F4',
  },
  {
    id: 'starlight-stripes',
    name: 'Garis Starlight',
    className: 'motif-starlight-stripes',
    flapColor: '#FCE38A',
  },
  {
    id: 'midnight-stars',
    name: 'Bintang Malam',
    className: 'motif-midnight-stars',
    flapColor: '#5B7BA6',
    isDark: true,
  },
  {
    id: 'crescent-polka',
    name: 'Polka Bulan',
    className: 'motif-crescent-polka',
    flapColor: '#F5CD64',
  },
  {
    id: 'cream-sketch',
    name: 'Krem Klasik',
    className: 'motif-cream-sketch',
    flapColor: '#FCE9A4',
  },
];

function getMotifMeta(motif?: EnvelopeMotif) {
  return ENVELOPE_MOTIFS.find((m) => m.id === motif) || ENVELOPE_MOTIFS[0];
}

function formatLetterDate(iso: string): string {
  return new Date(iso).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const EnvelopeSection: React.FC<EnvelopeSectionProps> = ({
  currentUser,
  myNickname,
  partner,
  letters,
  draftTitle,
  draftBody,
  onChangeDraftTitle,
  onChangeDraftBody,
  onSendLetter,
  onMarkOpened,
  onSendReply,
}) => {
  const [activeLetterId, setActiveLetterId] = useState<string | null>(null);
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [showComposer, setShowComposer] = useState(false);
  const [selectedStamp, setSelectedStamp] = useState<StickerId>('sunny-heart');
  const [selectedMotif, setSelectedMotif] = useState<EnvelopeMotif>('blue-gingham');
  const [filterBox, setFilterBox] = useState<'inbox' | 'sent'>('inbox');

  const activeLetter = letters.find((l) => l.id === activeLetterId) || null;

  const inboxLetters = letters.filter((l) => l.recipientId === currentUser);
  const sentLetters = letters.filter((l) => l.senderId === currentUser);
  const displayedLetters = filterBox === 'inbox' ? inboxLetters : sentLetters;

  const openEnvelopeModal = (letter: LetterEnvelope) => {
    setActiveLetterId(letter.id);
    setIsEnvelopeOpen(false);
    setIsFlipped(false);
    setReplyText(letter.reply?.text || '');
  };

  const handleOpenEnvelope = () => {
    if (!activeLetter) return;
    setIsEnvelopeOpen(true);
    if (activeLetter.recipientId === currentUser && !activeLetter.openedAt) {
      onMarkOpened(activeLetter.id);
    }
  };

  const handleFlipToggle = () => {
    setIsFlipped((prev) => !prev);
  };

  const handleSubmitReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLetter || !replyText.trim()) return;
    onSendReply(activeLetter.id, replyText.trim());
  };

  const handleSendNewLetter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftBody.trim()) return;
    onSendLetter(selectedStamp, selectedMotif);
    setShowComposer(false);
    setFilterBox('sent');
  };

  const getNameById = (id: string) =>
    id === currentUser ? myNickname : partner.nickname;

  const activeMotifMeta = getMotifMeta(activeLetter?.motif);

  return (
    <div className="space-y-5">
      {/* Top Bar: Inbox/Sent Filter & Compose Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setFilterBox('inbox')}
            className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold transition cursor-pointer ${
              filterBox === 'inbox'
                ? 'bg-[#CFE4F7] text-[#2F3E56] shadow-[0_3px_10px_rgba(90,123,166,0.22)]'
                : 'bg-[#FFFDF8] text-[#465C7B] shadow-[0_2px_8px_rgba(90,123,166,0.12)]'
            }`}
          >
            Dari {partner.nickname} ({inboxLetters.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterBox('sent')}
            className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold transition cursor-pointer ${
              filterBox === 'sent'
                ? 'bg-[#CFE4F7] text-[#2F3E56] shadow-[0_3px_10px_rgba(90,123,166,0.22)]'
                : 'bg-[#FFFDF8] text-[#465C7B] shadow-[0_2px_8px_rgba(90,123,166,0.12)]'
            }`}
          >
            Terkirim ({sentLetters.length})
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowComposer((prev) => !prev)}
          className="px-4 py-2 rounded-2xl bg-[#FCE38A] hover:bg-[#F7D76B] text-[#2F3E56] text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-[0_3px_10px_rgba(223,190,92,0.32)] transition cursor-pointer"
        >
          <PenLine className="w-4 h-4" />
          Tulis Surat
        </button>
      </div>

      {/* Private New Letter Composer with 5 Envelope Motif Choices */}
      <AnimatePresence>
        {showComposer && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleSendNewLetter}
            className="overflow-hidden"
          >
            <div className="rounded-[28px] bg-[#FFFDF8] shadow-[0_10px_28px_rgba(90,123,166,0.16)] p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-artsy text-xl font-bold text-[#191939]">
                  Amplop Baru untuk {partner.nickname}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowComposer(false)}
                  className="p-1.5 rounded-xl hover:bg-[#F2E199]/60 text-[#191939] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* 5 Envelope Motifs */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#1B3A68] mb-2">
                  Pilih Motif Amplop (5 Pilihan)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {ENVELOPE_MOTIFS.map((motif) => {
                    const active = selectedMotif === motif.id;
                    return (
                      <button
                        key={motif.id}
                        type="button"
                        onClick={() => setSelectedMotif(motif.id)}
                        className={`p-2 rounded-xl text-left transition cursor-pointer ${
                          active
                            ? 'bg-[#FCE89D] shadow-[0_3px_10px_rgba(223,190,92,0.3)]'
                            : 'bg-[#FAF4E3]/60 hover:bg-[#FAF4E3] shadow-2xs'
                        }`}
                      >
                        <div
                          className={`w-full h-10 rounded-lg shadow-inner mb-1.5 ${motif.className}`}
                        />
                        <span className="block text-[11px] font-bold text-[#191939] truncate text-center">
                          {motif.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Stamp Sticker Picker */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#1B3A68] mb-2">
                  Pilih Stiker Segel
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  {STAMP_OPTIONS.map((stamp) => (
                    <button
                      key={stamp}
                      type="button"
                      onClick={() => setSelectedStamp(stamp)}
                      className={`p-1.5 rounded-xl transition cursor-pointer ${
                        selectedStamp === stamp
                          ? 'bg-[#FCE89D] shadow-[0_3px_8px_rgba(223,190,92,0.3)]'
                          : 'bg-[#FAF4E3]/60 hover:bg-[#FAF4E3] shadow-2xs'
                      }`}
                    >
                      <MoodSticker stickerId={stamp} size={30} />
                    </button>
                  ))}
                </div>
              </div>

              <input
                type="text"
                maxLength={60}
                value={draftTitle}
                onChange={(e) => onChangeDraftTitle(e.target.value)}
                placeholder="Judul singkat di depan amplop..."
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF4E3]/50 shadow-inner focus:ring-2 focus:ring-[#8DBCE6] focus:outline-none text-sm font-semibold text-[#2F3E56]"
              />

              <textarea
                rows={4}
                maxLength={500}
                value={draftBody}
                onChange={(e) => onChangeDraftBody(e.target.value)}
                placeholder={`Tulis isi surat hangat untuk ${partner.nickname}... (Privat sampai dikirim)`}
                required
                className="w-full px-4 py-3 rounded-xl bg-lined-paper shadow-inner focus:ring-2 focus:ring-[#8DBCE6] focus:outline-none font-hand text-xl text-[#2F3E56] resize-none"
              />

              <button
                type="submit"
                disabled={!draftBody.trim()}
                className="w-full px-4 py-3 rounded-2xl bg-[#CFE4F7] hover:bg-[#B8D7F4] text-[#2F3E56] font-bold text-sm flex items-center justify-center shadow-[0_4px_12px_rgba(90,123,166,0.22)] disabled:opacity-50 cursor-pointer"
              >
                <span className="inline-flex items-center justify-center gap-2 max-w-full">
                  <Send className="w-4 h-4 shrink-0" />
                  <span className="truncate">Kirim Amplop ke {partner.nickname}</span>
                </span>
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Literal Patterned Envelopes Grid (Responsive: 1 col mobile, 2 cols desktop) */}
      {displayedLetters.length === 0 ? (
        <div className="rounded-[28px] bg-[#FFFDF8] shadow-[0_8px_22px_rgba(90,123,166,0.12)] p-10 text-center">
          <Mail className="w-10 h-10 text-[#6F8EB8] mx-auto mb-2" />
          <p className="text-sm font-semibold text-[#546E91]">
            {filterBox === 'inbox'
              ? `Belum ada amplop surat dari ${partner.nickname}.`
              : 'Kamu belum mengirim amplop surat apa pun.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {displayedLetters.map((letter) => {
            const isInbox = letter.recipientId === currentUser;
            const isUnread = isInbox && !letter.openedAt;
            const motif = getMotifMeta(letter.motif);

            return (
              <motion.button
                key={letter.id}
                type="button"
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.985 }}
                onClick={() => openEnvelopeModal(letter)}
                className={`group relative w-full text-left rounded-3xl shadow-[0_8px_22px_rgba(90,123,166,0.18)] overflow-hidden cursor-pointer transition ${motif.className}`}
              >
                {/* Literal Envelope Triangular Flap */}
                <div className="relative h-20 w-full overflow-hidden">
                  <div
                    className="w-full h-full shadow-sm"
                    style={{
                      backgroundColor: motif.flapColor,
                      clipPath: 'polygon(0 0, 50% 92%, 100% 0)',
                    }}
                  />
                  {/* Center Wax/Sticker Seal on the flap tip */}
                  <div className="absolute left-1/2 bottom-1 -translate-x-1/2 w-12 h-12 rounded-full bg-[#FFFDF8] flex items-center justify-center shadow-[0_3px_10px_rgba(47,62,86,0.18)]">
                    <MoodSticker stickerId={letter.stampSticker} size={34} />
                  </div>
                </div>

                {/* Envelope Address Label Card on Front */}
                <div className="p-4 pt-3">
                  <div className="bg-[#FFFDF8] rounded-2xl shadow-[0_3px_10px_rgba(47,62,86,0.1)] p-3.5">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#1B3A68]">
                        {isInbox ? `Dari ${getNameById(letter.senderId)}` : `Untuk ${partner.nickname}`}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {isUnread && (
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#FCE38A] shadow-2xs text-[#2F3E56]">
                            Baru!
                          </span>
                        )}
                        {letter.reply && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#CFE4F7] shadow-2xs text-[#2F3E56]">
                            <Check className="w-3 h-3" /> Dibalas
                          </span>
                        )}
                      </div>
                    </div>

                    <h4 className="font-artsy text-base font-bold text-[#191939] truncate">
                      {letter.title || 'Surat Kecil Untukmu'}
                    </h4>

                    <div className="flex items-center justify-between mt-2 text-[11px] text-[#1B3A68] font-medium">
                      <span>{formatLetterDate(letter.sentAt)}</span>
                      <span className="inline-flex items-center gap-1 font-bold">
                        {letter.openedAt ? (
                          <>
                            <MailOpen className="w-3.5 h-3.5" /> Dibuka
                          </>
                        ) : (
                          <>
                            <Mail className="w-3.5 h-3.5" /> Ketuk untuk buka
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      )}

      {/* Interactive Open & Flip Envelope Modal */}
      <AnimatePresence>
        {activeLetter && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#191939]/60 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setActiveLetterId(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[460px] perspective-1200"
            >
              {/* Top Controls */}
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-[#2F3E56] bg-[#FCE89D] shadow-sm px-3 py-1 rounded-full">
                  {isFlipped
                    ? 'Bagian Belakang Amplop'
                    : isEnvelopeOpen
                    ? 'Kertas Surat Terbuka'
                    : 'Amplop Tertutup'}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveLetterId(null)}
                  className="p-2 rounded-full bg-[#FFFDF8] shadow-sm text-[#2F3E56] hover:bg-[#FCE89D] cursor-pointer"
                  aria-label="Tutup amplop"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* 3D Flippable Envelope */}
              <motion.div
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="relative preserve-3d min-h-[410px]"
              >
                {/* FRONT OF ENVELOPE */}
                <div
                  className={`backface-hidden w-full rounded-[28px] shadow-[0_18px_48px_rgba(47,62,86,0.28)] p-5 flex flex-col justify-between min-h-[410px] ${activeMotifMeta.className}`}
                >
                  {!isEnvelopeOpen ? (
                    /* Closed Literal Envelope */
                    <div className="flex-1 flex flex-col items-center justify-center text-center py-4">
                      <div className="w-full max-w-[320px] bg-[#FFFDF8] rounded-3xl shadow-[0_10px_28px_rgba(47,62,86,0.16)] overflow-hidden relative pb-6">
                        <div
                          className="h-20 w-full"
                          style={{
                            backgroundColor: activeMotifMeta.flapColor,
                            clipPath: 'polygon(0 0, 50% 100%, 100% 0)',
                          }}
                        />
                        <div className="-mt-7 flex flex-col items-center px-5">
                          <div className="w-14 h-14 rounded-full bg-[#FCE89D] flex items-center justify-center mb-3 shadow-[0_3px_10px_rgba(47,62,86,0.16)]">
                            <MoodSticker stickerId={activeLetter.stampSticker} size={38} />
                          </div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-[#546E91]">
                            Dari {getNameById(activeLetter.senderId)} untuk{' '}
                            {getNameById(activeLetter.recipientId)}
                          </p>
                          <h3 className="font-artsy text-lg font-bold text-[#2F3E56] mt-1">
                            {activeLetter.title || 'Surat Kecil Untukmu'}
                          </h3>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleOpenEnvelope}
                        className="mt-6 px-6 py-3 rounded-2xl bg-[#FCE38A] hover:bg-[#F7D76B] text-[#2F3E56] font-bold text-sm shadow-[0_4px_14px_rgba(223,190,92,0.4)] active:translate-y-0.5 transition flex items-center gap-2 cursor-pointer"
                      >
                        <MailOpen className="w-4 h-4" />
                        Buka Amplop
                      </button>
                    </div>
                  ) : (
                    /* Letter Paper emerging out of the envelope */
                    <motion.div
                      initial={{ opacity: 0, y: 36 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.42, ease: 'easeOut' }}
                      className="flex-1 flex flex-col justify-between"
                    >
                      <div className="bg-lined-paper rounded-3xl p-5 flex-1 shadow-[0_8px_24px_rgba(47,62,86,0.14)]">
                        <div className="flex items-center justify-between gap-2 pb-2.5 mb-3">
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-[#546E91]">
                              Untuk {getNameById(activeLetter.recipientId)}
                            </p>
                            <h3 className="font-artsy text-lg font-bold text-[#2F3E56]">
                              {activeLetter.title || 'Surat Kecil Untukmu'}
                            </h3>
                          </div>
                          <MoodSticker stickerId={activeLetter.stampSticker} size={34} />
                        </div>

                        <p className="font-hand text-xl text-[#2F3E56] whitespace-pre-wrap leading-7">
                          {activeLetter.body}
                        </p>

                        <p className="font-hand text-lg text-[#546E91] text-right mt-5">
                          — {getNameById(activeLetter.senderId)}
                        </p>
                      </div>

                      <div className="pt-4 flex items-center justify-between gap-2">
                        <span className="whitespace-nowrap shrink-0 text-[11px] font-bold px-3 py-1 rounded-full bg-[#FFFDF8] shadow-xs text-[#2F3E56]">
                          {formatLetterDate(activeLetter.sentAt)}
                        </span>
                        <button
                          type="button"
                          onClick={handleFlipToggle}
                          className="px-4 py-2.5 rounded-2xl bg-[#FCE89D] hover:bg-[#F7D76B] text-[#2F3E56] font-bold text-xs flex items-center gap-1.5 shadow-[0_3px_10px_rgba(223,190,92,0.35)] cursor-pointer transition"
                        >
                          <RotateCw className="w-3.5 h-3.5 shrink-0" />
                          <span>Balik untuk Melihat Balasan</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </div>

                {/* BACK OF ENVELOPE (Reply directly on the back) */}
                <div className="backface-hidden rotate-y-180 absolute inset-0 w-full rounded-[28px] bg-[#FFFDF8] shadow-[0_18px_48px_rgba(47,62,86,0.28)] p-5 flex flex-col justify-between min-h-[410px]">
                  <div>
                    <div className="flex items-start justify-between pb-3 mb-4">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#546E91]">
                          Bagian Belakang Amplop
                        </span>
                        <h3 className="font-artsy text-lg font-bold text-[#2F3E56] mt-0.5">
                          Catatan Balasan
                        </h3>
                      </div>
                      <div className="p-1.5 rounded-2xl bg-[#FCE89D] shadow-xs rotate-6">
                        <MoodSticker stickerId={activeLetter.stampSticker} size={32} />
                      </div>
                    </div>

                    {activeLetter.reply ? (
                      <div className="space-y-3">
                        <div className="bg-lined-paper rounded-2xl shadow-inner p-4">
                          <p className="font-hand text-xl text-[#2F3E56] whitespace-pre-wrap">
                            "{activeLetter.reply.text}"
                          </p>
                          <p className="font-hand text-base text-[#546E91] text-right mt-3">
                            — {getNameById(activeLetter.reply.senderId)},{' '}
                            {formatLetterDate(activeLetter.reply.sentAt)}
                          </p>
                        </div>
                        <p className="text-xs text-center text-[#546E91] font-bold">
                          Balasan sudah terkirim di belakang amplop ini.
                        </p>
                      </div>
                    ) : activeLetter.recipientId === currentUser ? (
                      <form onSubmit={handleSubmitReply} className="space-y-3">
                        <textarea
                          rows={5}
                          maxLength={240}
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder={`Tulis balasan singkat untuk ${getNameById(activeLetter.senderId)}...`}
                          required
                          className="w-full rounded-2xl bg-lined-paper shadow-inner focus:ring-2 focus:ring-[#8DBCE6] focus:outline-none p-3.5 font-hand text-xl text-[#2F3E56] resize-none"
                        />
                        <button
                          type="submit"
                          disabled={!replyText.trim()}
                          className="w-full py-3 rounded-2xl bg-[#FCE38A] hover:bg-[#F7D76B] text-[#2F3E56] font-bold text-sm shadow-[0_4px_12px_rgba(223,190,92,0.35)] flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                        >
                          <Send className="w-4 h-4" />
                          Kirim Balasan
                        </button>
                      </form>
                    ) : (
                      <div className="bg-[#FAF4E1] rounded-2xl shadow-inner p-6 text-center">
                        <p className="text-sm font-medium text-[#546E91]">
                          {partner.nickname} belum menuliskan balasan di belakang amplop ini.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 flex justify-start">
                    <button
                      type="button"
                      onClick={handleFlipToggle}
                      className="px-4 py-2 rounded-2xl bg-[#CFE4F7] hover:bg-[#B8D7F4] text-[#2F3E56] font-bold text-xs flex items-center gap-1.5 shadow-xs cursor-pointer transition"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                      Balik ke Depan
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
