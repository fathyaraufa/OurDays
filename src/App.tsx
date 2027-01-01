import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CalendarHeart,
  HeartHandshake,
  Link2,
  LogOut,
  Mail,
  MessageSquareHeart,
  Settings,
  Star,
} from 'lucide-react';
import { EnvelopeSection } from './components/EnvelopeSection';
import { LoginScreen } from './components/LoginScreen';
import { MoodSection } from './components/MoodSection';
import { NeedsSection } from './components/NeedsSection';
import { PairingScreen } from './components/PairingScreen';
import { SettingsModal } from './components/SettingsModal';
import { computeStickerForMood } from './components/Stickers';
import { StickerCalendarSection } from './components/StickerCalendarSection';
import {
  formatDateKey,
  getPrivateDraft,
  LoadedWorkspace,
  loadWorkspaceForUser,
  markLetterOpened,
  markPartnerNeedsRead,
  savePrivateDraft,
  sendLetterEnvelope,
  sendLetterReply,
  sendMoodEntry,
  sendNeedEntry,
  signOut,
} from './data/supabaseService';
import { supabase } from './lib/supabase';
import {
  EnvelopeMotif,
  PartnerProfile,
  PrivateDraft,
  StickerId,
} from './types';

type TabKey = 'mood' | 'needs' | 'letters' | 'calendar';

export function App() {
  const [authUserId, setAuthUserId] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [workspace, setWorkspace] = useState<LoadedWorkspace | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>('mood');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [skipPairingPrompt, setSkipPairingPrompt] = useState(false);

  const [draft, setDraft] = useState<PrivateDraft>({
    scores: { trust: 8, jealous: 2, love: 9, hope: 8 },
    reasons: {},
    needText: '',
    letterTitle: '',
    letterBody: '',
  });

  const [justSentMood, setJustSentMood] = useState(false);
  const [justSentNeed, setJustSentNeed] = useState(false);

  const refreshWorkspace = useCallback(async (uid?: string) => {
    const targetId = uid || authUserId;
    if (!targetId) return;
    const loaded = await loadWorkspaceForUser(targetId);
    if (loaded) {
      setWorkspace(loaded);
    }
  }, [authUserId]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [activeTab]);

  // Listen to Supabase Auth session
  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      const uid = data.session?.user?.id || null;
      setAuthUserId(uid);
      if (uid) {
        setDraft(getPrivateDraft(uid));
        const loaded = await loadWorkspaceForUser(uid);
        if (mounted) setWorkspace(loaded);
      }
      setAuthLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const uid = session?.user?.id || null;
      setAuthUserId(uid);
      if (uid) {
        setDraft(getPrivateDraft(uid));
        const loaded = await loadWorkspaceForUser(uid);
        setWorkspace(loaded);
      } else {
        setWorkspace(null);
        setSkipPairingPrompt(false);
      }
      setAuthLoading(false);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // Realtime subscription for couple room updates
  useEffect(() => {
    const coupleId = workspace?.user.coupleId;
    if (!authUserId) return;

    const channel = supabase
      .channel(`ourdays-sync-${authUserId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'profiles', filter: `id=eq.${authUserId}` },
        () => {
          refreshWorkspace(authUserId);
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'couples',
          ...(coupleId ? { filter: `id=eq.${coupleId}` } : {}),
        },
        () => {
          refreshWorkspace(authUserId);
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'moods',
          ...(coupleId ? { filter: `couple_id=eq.${coupleId}` } : {}),
        },
        () => {
          refreshWorkspace(authUserId);
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'needs',
          ...(coupleId ? { filter: `couple_id=eq.${coupleId}` } : {}),
        },
        () => {
          refreshWorkspace(authUserId);
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'letters',
          ...(coupleId ? { filter: `couple_id=eq.${coupleId}` } : {}),
        },
        () => {
          refreshWorkspace(authUserId);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [authUserId, workspace?.user.coupleId, refreshWorkspace]);

  const updateDraft = (next: PrivateDraft) => {
    setDraft(next);
    if (authUserId) {
      savePrivateDraft(authUserId, next);
    }
  };

  const handleLogout = async () => {
    await signOut();
    setAuthUserId(null);
    setWorkspace(null);
    setSkipPairingPrompt(false);
  };

  const currentUser = workspace?.user || null;
  const coupleRoom = workspace?.coupleRoom || null;
  const partner = workspace?.partner || null;
  const myNickname = workspace?.myNickname || currentUser?.name || '';

  const effectivePartner: PartnerProfile = partner || {
    id: 'pending-partner',
    email: '',
    name: 'Pasangan',
    nickname: 'Pasangan',
    avatarSticker: 'sunny-heart',
  };

  const partnerLatestMood = useMemo(() => {
    if (!coupleRoom || !partner) return undefined;
    return [...coupleRoom.moods]
      .filter((m) => m.senderId === partner.id)
      .sort((a, b) => b.sentAt.localeCompare(a.sentAt))[0];
  }, [coupleRoom, partner]);

  const partnerLatestNeed = useMemo(() => {
    if (!coupleRoom || !partner) return undefined;
    return [...coupleRoom.needs]
      .filter((n) => n.senderId === partner.id)
      .sort((a, b) => b.sentAt.localeCompare(a.sentAt))[0];
  }, [coupleRoom, partner]);

  const hasUnreadNeed = Boolean(partnerLatestNeed && !partnerLatestNeed.readByRecipient);

  const unreadLettersCount = useMemo(() => {
    if (!coupleRoom || !currentUser) return 0;
    return coupleRoom.letters.filter(
      (l) => l.recipientId === currentUser.id && !l.openedAt
    ).length;
  }, [coupleRoom, currentUser]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-artsy-paper flex items-center justify-center p-6">
        <div className="bg-[#FFFDF8] shadow-[0_10px_28px_rgba(90,123,166,0.16)] rounded-3xl px-6 py-4 flex items-center gap-3">
          <img src="/icons/logo.png" alt="OurDays" className="w-10 h-10 object-contain" />
          <span className="font-artsy text-base font-bold text-[#2F3E56]">
            Menyiapkan ruang OurDays...
          </span>
        </div>
      </div>
    );
  }

  if (!authUserId || !currentUser) {
    return <LoginScreen onLoginSuccess={() => refreshWorkspace()} />;
  }

  if (!currentUser.coupleId && !skipPairingPrompt) {
    return (
      <PairingScreen
        user={currentUser}
        onPaired={() => refreshWorkspace()}
        onSkipForNow={() => setSkipPairingPrompt(true)}
        onLogout={handleLogout}
      />
    );
  }

  const handleSendMood = async () => {
    if (!currentUser.coupleId) return;
    await sendMoodEntry({
      coupleId: currentUser.coupleId,
      senderId: currentUser.id,
      dateKey: formatDateKey(new Date()),
      scores: { ...draft.scores },
      reasons: { ...draft.reasons },
      stickerId: computeStickerForMood(draft.scores),
    });
    await refreshWorkspace();
    setJustSentMood(true);
    setTimeout(() => setJustSentMood(false), 2000);
  };

  const handleSendNeed = async () => {
    const text = draft.needText.trim();
    if (!text || !currentUser.coupleId) return;
    await sendNeedEntry({
      coupleId: currentUser.coupleId,
      senderId: currentUser.id,
      dateKey: formatDateKey(new Date()),
      text,
    });
    await refreshWorkspace();
    updateDraft({ ...draft, needText: '' });
    setJustSentNeed(true);
    setTimeout(() => setJustSentNeed(false), 2000);
  };

  const handleMarkNeedRead = async () => {
    if (!currentUser.coupleId || !partner) return;
    await markPartnerNeedsRead(currentUser.coupleId, partner.id);
    await refreshWorkspace();
  };

  const handleSendLetter = async (stampSticker: StickerId, motif: EnvelopeMotif) => {
    const body = draft.letterBody.trim();
    if (!body || !currentUser.coupleId || !partner) return;
    await sendLetterEnvelope({
      coupleId: currentUser.coupleId,
      senderId: currentUser.id,
      recipientId: partner.id,
      title: draft.letterTitle.trim() || 'Surat Kecil Untukmu',
      body,
      motif,
      stampSticker,
    });
    await refreshWorkspace();
    updateDraft({ ...draft, letterTitle: '', letterBody: '' });
  };

  const handleMarkOpened = async (letterId: string) => {
    await markLetterOpened(letterId);
    await refreshWorkspace();
  };

  const handleSendReply = async (letterId: string, replyText: string) => {
    await sendLetterReply(letterId, currentUser.id, replyText);
    await refreshWorkspace();
  };

  const tabs: {
    key: TabKey;
    label: string;
    icon: React.FC<{ className?: string }>;
    badgeCount?: number;
    hasStarBadge?: boolean;
  }[] = [
    { key: 'mood', label: 'Perasaan', icon: HeartHandshake },
    { key: 'needs', label: 'Butuh Apa', icon: MessageSquareHeart, hasStarBadge: hasUnreadNeed },
    { key: 'letters', label: 'Amplop', icon: Mail, badgeCount: unreadLettersCount },
    { key: 'calendar', label: 'Kalender', icon: CalendarHeart },
  ];

  return (
    <div className="min-h-screen bg-artsy-paper flex flex-col">
      {/* Responsive Top Header */}
      <header className="sticky top-0 z-30 bg-[#CFE4F7] shadow-[0_4px_16px_rgba(90,123,166,0.16)] text-[#2F3E56]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/icons/logo.png"
              alt="OurDays"
              className="w-12 h-12 object-contain shrink-0 drop-shadow-[0_2px_6px_rgba(47,62,86,0.16)]"
            />
            <div className="min-w-0">
              <h1 className="font-artsy text-lg sm:text-xl font-bold text-[#2F3E56] leading-tight truncate">
                Hai, {myNickname}!
              </h1>
              <p className="text-xs text-[#546E91] truncate font-semibold">
                {partner
                  ? `OurDays • Bersama ${partner.nickname}`
                  : `OurDays • Kode: ${currentUser.pairingCode}`}
              </p>
            </div>
          </div>

          {/* Desktop Navigation Pills */}
          <nav className="hidden md:flex items-center gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`relative px-3.5 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                    isActive
                      ? 'bg-[#FCE89D] text-[#2F3E56] shadow-[0_3px_10px_rgba(223,190,92,0.35)]'
                      : 'bg-[#FFFDF8]/70 text-[#465C7B] hover:bg-[#FFFDF8] shadow-2xs'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  {tab.hasStarBadge && (
                    <Star className="w-3.5 h-3.5 text-[#E5A93B] fill-[#E5A93B]" />
                  )}
                  {tab.badgeCount && tab.badgeCount > 0 ? (
                    <span className="ml-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#F5CD64] shadow-2xs text-[#2F3E56] text-[10px] font-extrabold flex items-center justify-center">
                      {tab.badgeCount}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          {/* Settings & Logout */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              className="p-2.5 rounded-2xl bg-[#FFFDF8] hover:bg-[#FCE89D] shadow-[0_2px_8px_rgba(90,123,166,0.16)] text-[#2F3E56] transition cursor-pointer"
              title="Settings"
              aria-label="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="p-2.5 rounded-2xl bg-[#FFFDF8] hover:bg-[#FCE89D] shadow-[0_2px_8px_rgba(90,123,166,0.16)] text-[#2F3E56] transition cursor-pointer"
              title="Keluar"
              aria-label="Keluar"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Responsive Content Area */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-24 md:pb-10">
        {!partner && (
          <div className="mb-6 rounded-3xl bg-[#FCE89D] shadow-[0_6px_18px_rgba(223,190,92,0.22)] p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-[#2F3E56]">
                Pasanganmu belum terhubung
              </p>
              <p className="text-xs text-[#546E91]">
                Bagikan kode <span className="font-extrabold text-[#2F3E56]">{currentUser.pairingCode}</span> atau masukkan kode pasanganmu di Settings untuk mulai berkirim perasaan &amp; surat.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              className="px-4 py-2 rounded-2xl bg-[#FFFDF8] hover:bg-[#CFE4F7] shadow-[0_3px_10px_rgba(90,123,166,0.16)] text-[#2F3E56] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Link2 className="w-3.5 h-3.5" />
              Sambungkan Pasangan
            </button>
          </div>
        )}

        {activeTab === 'mood' && (
          <MoodSection
            partner={effectivePartner}
            partnerLatestMood={partnerLatestMood}
            draftScores={draft.scores}
            draftReasons={draft.reasons}
            onChangeDraftScores={(scores) => updateDraft({ ...draft, scores })}
            onChangeDraftReasons={(reasons) => updateDraft({ ...draft, reasons })}
            onSendMood={handleSendMood}
            justSentMood={justSentMood}
          />
        )}

        {activeTab === 'needs' && (
          <NeedsSection
            partner={effectivePartner}
            partnerLatestNeed={partnerLatestNeed}
            hasUnreadNeed={hasUnreadNeed}
            onMarkNeedRead={handleMarkNeedRead}
            draftNeedText={draft.needText}
            onChangeDraftNeedText={(needText) => updateDraft({ ...draft, needText })}
            onSendNeed={handleSendNeed}
            justSentNeed={justSentNeed}
          />
        )}

        {activeTab === 'letters' && (
          <EnvelopeSection
            currentUser={currentUser.id}
            myNickname={myNickname}
            partner={effectivePartner}
            letters={coupleRoom?.letters || []}
            draftTitle={draft.letterTitle}
            draftBody={draft.letterBody}
            onChangeDraftTitle={(letterTitle) => updateDraft({ ...draft, letterTitle })}
            onChangeDraftBody={(letterBody) => updateDraft({ ...draft, letterBody })}
            onSendLetter={handleSendLetter}
            onMarkOpened={handleMarkOpened}
            onSendReply={handleSendReply}
          />
        )}

        {activeTab === 'calendar' && (
          <StickerCalendarSection
            currentUser={currentUser.id}
            partner={effectivePartner}
            moods={coupleRoom?.moods || []}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#CFE4F7] shadow-[0_-4px_16px_rgba(90,123,166,0.18)] px-2 py-2 flex items-center justify-around gap-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`relative flex-1 py-2 px-1 rounded-2xl flex flex-col items-center gap-1 transition cursor-pointer ${
                isActive
                  ? 'bg-[#FCE89D] text-[#2F3E56] shadow-[0_3px_10px_rgba(223,190,92,0.35)]'
                  : 'text-[#465C7B] hover:bg-[#FFFDF8]/60'
              }`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {tab.hasStarBadge && (
                  <Star className="w-3.5 h-3.5 text-[#E5A93B] fill-[#E5A93B] absolute -top-1.5 -right-2.5" />
                )}
                {tab.badgeCount && tab.badgeCount > 0 ? (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#F5CD64] shadow-2xs text-[#2F3E56] text-[10px] font-extrabold flex items-center justify-center">
                    {tab.badgeCount}
                  </span>
                ) : null}
              </div>
              <span className="text-[11px] font-bold leading-none">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      <SettingsModal
        isOpen={isSettingsOpen}
        user={currentUser}
        partner={partner}
        myNickname={myNickname}
        existingNicknames={coupleRoom?.nicknames}
        onClose={() => setIsSettingsOpen(false)}
        onRefreshWorkspace={() => refreshWorkspace()}
      />
    </div>
  );
}

export default App;
