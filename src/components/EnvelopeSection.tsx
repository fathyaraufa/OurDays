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
    flapColor: '#6FB8E6',
  },
  {
    id: 'starlight-stripes',
    name: 'Garis Starlight',
    className: 'motif-starlight-stripes',
    flapColor: '#ECB44D',
  },
  {
    id: 'midnight-stars',
    name: 'Bintang Malam',
    className: 'motif-midnight-stars',
    flapColor: '#191939',
    isDark: true,
  },
  {
    id: 'crescent-polka',
    name: 'Polka Bulan',
    className: 'motif-crescent-polka',
    flapColor: '#ECB44D',
  },
  {
    id: 'cream-sketch',
    name: 'Krem Klasik',
    className: 'motif-cream-sketch',
    flapColor: '#F2E199',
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
            className={`px-4 py-2 rounded-xl border-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
              filterBox === 'inbox'
                ? 'bg-[#6FB8E6] border-[#191939] text-[#191939] shadow-[2px_2px_0px_#191939]'
                : 'bg-[#FDFBF2] border-[#1B3A68] text-[#1B3A68]'
            }`}
          >
            Dari {partner.nickname} ({inboxLetters.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterBox('sent')}
            className={`px-4 py-2 rounded-xl border-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
              filterBox === 'sent'
                ? 'bg-[#6FB8E6] border-[#191939] text-[#191939] shadow-[2px_2px_0px_#191939]'
                : 'bg-[#FDFBF2] border-[#1B3A68] text-[#1B3A68]'
            }`}
          >
            Terkirim ({sentLetters.length})
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowComposer((prev) => !prev)}
          className="px-4 py-2 rounded-xl bg-[#ECB44D] hover:bg-[#E2A83C] border-2 border-[#191939] text-[#191939] text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-[3px_3px_0px_#191939] transition cursor-pointer"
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
            <div className="rounded-[24px] bg-[#FDFBF2] border-2 border-[#191939] shadow-[5px_5px_0px_#191939] p-5 sm:p-6 space-y-4">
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
                        className={`p-2 rounded-xl border-2 text-left transition cursor-pointer ${
                          active
                            ? 'border-[#191939] bg-[#F2E199] shadow-[2px_2px_0px_#191939]'
                            : 'border-[#1B3A68]/40 bg-white hover:border-[#1B3A68]'
                        }`}
                      >
                        <div
                          className={`w-full h-10 rounded-lg border border-[#191939] mb-1.5 ${motif.className}`}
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
                      className={`p-1.5 rounded-xl border-2 transition cursor-pointer ${
                        selectedStamp === stamp
                          ? 'bg-[#F2E199] border-[#191939] shadow-[2px_2px_0px_#191939]'
                          : 'bg-white border-[#1B3A68]/30 hover:border-[#1B3A68]'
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
                className="w-full px-4 py-2.5 rounded-xl bg-white border-2 border-[#1B3A68] focus:border-[#ECB44D] focus:outline-none text-sm font-semibold text-[#191939]"
              />

              <textarea
                rows={4}
                maxLength={500}
                value={draftBody}
                onChange={(e) => onChangeDraftBody(e.target.value)}
                placeholder={`Tulis isi surat hangat untuk ${partner.nickname}... (Privat sampai dikirim)`}
                required
                className="w-full px-4 py-3 rounded-xl bg-lined-paper border-2 border-[#1B3A68] focus:border-[#ECB44D] focus:outline-none font-hand text-xl text-[#191939] resize-none"
              />

              <button
                type="submit"
                disabled={!draftBody.trim()}
                className="w-full py-3 rounded-xl bg-[#6FB8E6] hover:bg-[#5CA8D8] border-2 border-[#191939] text-[#191939] font-bold text-sm flex items-center justify-center gap-2 shadow-[3px_3px_0px_#191939] disabled:opacity-50 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                Kirim Amplop ke {partner.nickname}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Literal Patterned Envelopes Grid (Responsive: 1 col mobile, 2 cols desktop) */}
      {displayedLetters.length === 0 ? (
        <div className="rounded-[24px] bg-[#FDFBF2] border-2 border-dashed border-[#1B3A68] p-10 text-center">
          <Mail className="w-10 h-10 text-[#1B3A68] mx-auto mb-2" />
          <p className="text-sm font-semibold text-[#1B3A68]">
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
                className={`group relative w-full text-left rounded-2xl border-2 border-[#191939] shadow-[5px_5px_0px_#191939] overflow-hidden cursor-pointer transition ${motif.className}`}
              >
                {/* Literal Envelope Triangular Flap */}
                <div className="relative h-20 w-full overflow-hidden border-b-2 border-[#191939]/30">
                  <div
                    className="w-full h-full"
                    style={{
                      backgroundColor: motif.flapColor,
                      clipPath: 'polygon(0 0, 50% 92%, 100% 0)',
                      borderBottom: '2px solid #191939',
                    }}
                  />
                  {/* Center Wax/Sticker Seal on the flap tip */}
                  <div className="absolute left-1/2 bottom-1 -translate-x-1/2 w-12 h-12 rounded-full bg-[#FDFBF2] border-2 border-[#191939] flex items-center justify-center shadow-[2px_2px_0px_#191939]">
                    <MoodSticker stickerId={letter.stampSticker} size={34} />
                  </div>
                </div>

                {/* Envelope Address Label Card on Front */}
                <div className="p-4 pt-3">
                  <div className="bg-[#FDFBF2] rounded-xl border-2 border-[#191939] p-3.5">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#1B3A68]">
                        {isInbox ? `Dari ${getNameById(letter.senderId)}` : `Untuk ${partner.nickname}`}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {isUnread && (
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-[#ECB44D] border border-[#191939] text-[#191939]">
                            Baru!
                          </span>
                        )}
                        {letter.reply && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#6FB8E6] border border-[#191939] text-[#191939]">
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
                <span className="text-xs font-bold text-[#191939] bg-[#F2E199] border-2 border-[#191939] px-3 py-1 rounded-xl">
                  {isFlipped
                    ? 'Bagian Belakang Amplop'
                    : isEnvelopeOpen
                    ? 'Kertas Surat Terbuka'
                    : 'Amplop Tertutup'}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveLetterId(null)}
                  className="p-2 rounded-xl bg-[#FDFBF2] border-2 border-[#191939] text-[#191939] hover:bg-[#F2E199] cursor-pointer"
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
                  className={`backface-hidden w-full rounded-[24px] border-2 border-[#191939] shadow-[8px_8px_0px_#191939] p-5 flex flex-col justify-between min-h-[410px] ${activeMotifMeta.className}`}
                >
                  {!isEnvelopeOpen ? (
                    /* Closed Literal Envelope */
                    <div className="flex-1 flex flex-col items-center justify-center text-center py-4">
                      <div className="w-full max-w-[320px] bg-[#FDFBF2] rounded-2xl border-2 border-[#191939] shadow-[4px_4px_0px_#191939] overflow-hidden relative pb-6">
                        <div
                          className="h-20 w-full"
                          style={{
                            backgroundColor: activeMotifMeta.flapColor,
                            clipPath: 'polygon(0 0, 50% 100%, 100% 0)',
                          }}
                        />
                        <div className="-mt-7 flex flex-col items-center px-5">
                          <div className="w-14 h-14 rounded-full bg-[#F2E199] border-2 border-[#191939] flex items-center justify-center mb-3 shadow-[2px_2px_0px_#191939]">
                            <MoodSticker stickerId={activeLetter.stampSticker} size={38} />
                          </div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-[#1B3A68]">
                            Dari {getNameById(activeLetter.senderId)} untuk{' '}
                            {getNameById(activeLetter.recipientId)}
                          </p>
                          <h3 className="font-artsy text-lg font-bold text-[#191939] mt-1">
                            {activeLetter.title || 'Surat Kecil Untukmu'}
                          </h3>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleOpenEnvelope}
                        className="mt-6 px-6 py-3 rounded-xl bg-[#ECB44D] hover:bg-[#E2A83C] border-2 border-[#191939] text-[#191939] font-bold text-sm shadow-[3px_3px_0px_#191939] active:translate-y-0.5 transition flex items-center gap-2 cursor-pointer"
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
                      <div className="bg-lined-paper rounded-2xl border-2 border-[#191939] p-5 flex-1 shadow-[3px_3px_0px_#191939]">
                        <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b-2 border-dashed border-[#6FB8E6]">
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-[#1B3A68]">
                              Untuk {getNameById(activeLetter.recipientId)}
                            </p>
                            <h3 className="font-artsy text-lg font-bold text-[#191939]">
                              {activeLetter.title || 'Surat Kecil Untukmu'}
                            </h3>
                          </div>
                          <MoodSticker stickerId={activeLetter.stampSticker} size={34} />
                        </div>

                        <p className="font-hand text-xl text-[#191939] whitespace-pre-wrap leading-7">
                          {activeLetter.body}
                        </p>

                        <p className="font-hand text-lg text-[#1B3A68] text-right mt-5">
                          — {getNameById(activeLetter.senderId)}
                        </p>
                      </div>

                      <div className="pt-4 flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#FDFBF2] border border-[#191939] text-[#191939]">
                          {formatLetterDate(activeLetter.sentAt)}
                        </span>
                        <button
                          type="button"
                          onClick={handleFlipToggle}
                          className="px-4 py-2.5 rounded-xl bg-[#F2E199] hover:bg-[#ECB44D] border-2 border-[#191939] text-[#191939] font-bold text-xs flex items-center gap-1.5 shadow-[2px_2px_0px_#191939] cursor-pointer transition"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                          {activeLetter.reply
                            ? 'Balik & Lihat Balasan'
                            : 'Balik Amplop untuk Balas'}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </div>

                {/* BACK OF ENVELOPE (Reply directly on the back) */}
                <div className="backface-hidden rotate-y-180 absolute inset-0 w-full rounded-[24px] bg-[#FDFBF2] border-2 border-[#191939] shadow-[8px_8px_0px_#191939] p-5 flex flex-col justify-between min-h-[410px]">
                  <div>
                    <div className="flex items-start justify-between border-b-2 border-dashed border-[#1B3A68]/40 pb-3 mb-4">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#1B3A68]">
                          Bagian Belakang Amplop
                        </span>
                        <h3 className="font-artsy text-lg font-bold text-[#191939] mt-0.5">
                          Catatan Balasan
                        </h3>
                      </div>
                      <div className="p-1.5 rounded-xl bg-[#F2E199] border-2 border-[#191939] rotate-6">
                        <MoodSticker stickerId={activeLetter.stampSticker} size={32} />
                      </div>
                    </div>

                    {activeLetter.reply ? (
                      <div className="space-y-3">
                        <div className="bg-lined-paper rounded-2xl border-2 border-[#1B3A68] p-4">
                          <p className="font-hand text-xl text-[#191939] whitespace-pre-wrap">
                            "{activeLetter.reply.text}"
                          </p>
                          <p className="font-hand text-base text-[#1B3A68] text-right mt-3">
                            — {getNameById(activeLetter.reply.senderId)},{' '}
                            {formatLetterDate(activeLetter.reply.sentAt)}
                          </p>
                        </div>
                        <p className="text-xs text-center text-[#1B3A68] font-bold">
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
                          className="w-full rounded-2xl bg-lined-paper border-2 border-[#1B3A68] focus:border-[#ECB44D] focus:outline-none p-3.5 font-hand text-xl text-[#191939] resize-none"
                        />
                        <button
                          type="submit"
                          disabled={!replyText.trim()}
                          className="w-full py-3 rounded-xl bg-[#ECB44D] hover:bg-[#E2A83C] border-2 border-[#191939] text-[#191939] font-bold text-sm shadow-[3px_3px_0px_#191939] flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                        >
                          <Send className="w-4 h-4" />
                          Kirim Balasan
                        </button>
                      </form>
                    ) : (
                      <div className="bg-[#FAF4E1] rounded-2xl border-2 border-dashed border-[#1B3A68] p-6 text-center">
                        <p className="text-sm font-medium text-[#1B3A68]">
                          {partner.nickname} belum menuliskan balasan di belakang amplop ini.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 flex justify-start">
                    <button
                      type="button"
                      onClick={handleFlipToggle}
                      className="px-4 py-2 rounded-xl bg-[#6FB8E6] hover:bg-[#5CA8D8] border-2 border-[#191939] text-[#191939] font-bold text-xs flex items-center gap-1.5 shadow-[2px_2px_0px_#191939] cursor-pointer transition"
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
