import { supabase } from '../lib/supabase';
import {
  CoupleRoom,
  EnvelopeMotif,
  LetterEnvelope,
  MoodReasons,
  MoodScores,
  PartnerProfile,
  PrivateDraft,
  SentMoodEntry,
  SentNeedEntry,
  StickerId,
  UserAccount,
} from '../types';

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getPrivateDraft(userId: string): PrivateDraft {
  const fallback: PrivateDraft = {
    scores: { trust: 8, jealous: 2, love: 9, hope: 8 },
    reasons: {},
    needText: '',
    letterTitle: '',
    letterBody: '',
  };
  try {
    const raw = localStorage.getItem(`ourdays_draft_${userId}`);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      ...fallback,
      ...parsed,
      reasons: { ...fallback.reasons, ...(parsed?.reasons || {}) },
    };
  } catch {
    return fallback;
  }
}

export function savePrivateDraft(userId: string, draft: PrivateDraft): void {
  localStorage.setItem(`ourdays_draft_${userId}`, JSON.stringify(draft));
}

export async function signInWithEmail(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true, userId: data.user?.id };
}

export async function signUpWithEmail(name: string, email: string, password: string) {
  if (!name.trim()) return { ok: false, error: 'Nama panggilan wajib diisi.' };
  if (password.trim().length < 6) {
    return { ok: false, error: 'Password minimal 6 karakter.' };
  }

  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      data: { name: name.trim() },
    },
  });
  if (error) return { ok: false, error: error.message };
  if (data.user && !data.session) {
    return {
      ok: true,
      needsEmailConfirmation: true,
      message: 'Pendaftaran berhasil! Cek email kamu untuk konfirmasi, lalu masuk.',
    };
  }
  return { ok: true, userId: data.user?.id };
}

export async function signInWithGoogle() {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin,
    },
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function signInWithGoogleIdToken(idToken: string) {
  const { data, error } = await supabase.auth.signInWithIdToken({
    provider: 'google',
    token: idToken,
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true, userId: data.user?.id };
}

export async function signOut() {
  await supabase.auth.signOut();
}

export async function updateAccountPassword(newPassword: string) {
  if (newPassword.trim().length < 6) {
    return { ok: false, error: 'Password baru minimal 6 karakter.' };
  }
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function pairWithPartnerCode(partnerCode: string) {
  const { data, error } = await supabase.rpc('pair_with_code', {
    partner_code_input: partnerCode.trim().toUpperCase(),
  });
  if (error) return { ok: false, error: error.message };
  const result = data as { ok: boolean; error?: string; couple_id?: string };
  return result;
}

export interface LoadedWorkspace {
  user: UserAccount;
  coupleRoom: CoupleRoom | null;
  partner: PartnerProfile | null;
  myNickname: string;
}

export async function loadWorkspaceForUser(userId: string): Promise<LoadedWorkspace | null> {
  const { data: profileRow, error: profileErr } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (profileErr || !profileRow) return null;

  const user: UserAccount = {
    id: profileRow.id,
    email: profileRow.email,
    name: profileRow.name,
    authProvider: 'email',
    pairingCode: profileRow.pairing_code,
    coupleId: profileRow.couple_id,
    avatarSticker: (profileRow.avatar_sticker as StickerId) || 'cozy-cloud',
  };

  if (!user.coupleId) {
    return {
      user,
      coupleRoom: null,
      partner: null,
      myNickname: user.name,
    };
  }

  const [coupleRes, membersRes, moodsRes, needsRes, lettersRes] = await Promise.all([
    supabase.from('couples').select('*').eq('id', user.coupleId).single(),
    supabase.from('profiles').select('*').eq('couple_id', user.coupleId),
    supabase.from('moods').select('*').eq('couple_id', user.coupleId).order('sent_at', { ascending: true }),
    supabase.from('needs').select('*').eq('couple_id', user.coupleId).order('sent_at', { ascending: true }),
    supabase.from('letters').select('*').eq('couple_id', user.coupleId).order('sent_at', { ascending: false }),
  ]);

  if (coupleRes.error || !coupleRes.data) {
    return {
      user,
      coupleRoom: null,
      partner: null,
      myNickname: user.name,
    };
  }

  const coupleRow = coupleRes.data;
  const nicknames = (coupleRow.nicknames || {}) as Record<string, string>;
  const memberIds = [coupleRow.member_one, coupleRow.member_two].filter(Boolean) as string[];

  const partnerRow = (membersRes.data || []).find((m) => m.id !== user.id);
  const partner: PartnerProfile | null = partnerRow
    ? {
        id: partnerRow.id,
        email: partnerRow.email,
        name: partnerRow.name,
        nickname: nicknames[partnerRow.id] || partnerRow.name,
        avatarSticker: (partnerRow.avatar_sticker as StickerId) || 'sunny-heart',
      }
    : null;

  const moods: SentMoodEntry[] = (moodsRes.data || []).map((m) => {
    const rawScores = (m.scores || {}) as MoodScores & { reasons?: MoodReasons };
    return {
      id: m.id,
      senderId: m.sender_id,
      dateKey: m.date_key,
      sentAt: m.sent_at,
      scores: {
        trust: rawScores.trust ?? 5,
        jealous: rawScores.jealous ?? 5,
        love: rawScores.love ?? 5,
        hope: rawScores.hope ?? 5,
      },
      reasons: rawScores.reasons || {},
      stickerId: m.sticker_id as StickerId,
    };
  });

  const needs: SentNeedEntry[] = (needsRes.data || []).map((n) => ({
    id: n.id,
    senderId: n.sender_id,
    dateKey: n.date_key,
    sentAt: n.sent_at,
    text: n.text,
    readByRecipient: Boolean(n.read_by_recipient),
  }));

  const letters: LetterEnvelope[] = (lettersRes.data || []).map((l) => ({
    id: l.id,
    senderId: l.sender_id,
    recipientId: l.recipient_id,
    title: l.title,
    body: l.body,
    motif: (l.motif as EnvelopeMotif) || 'blue-gingham',
    stampSticker: (l.stamp_sticker as StickerId) || 'sunny-heart',
    sentAt: l.sent_at,
    openedAt: l.opened_at || undefined,
    reply: l.reply_text
      ? {
          senderId: l.reply_sender_id,
          text: l.reply_text,
          sentAt: l.reply_sent_at,
        }
      : undefined,
  }));

  return {
    user,
    coupleRoom: {
      id: coupleRow.id,
      memberIds,
      nicknames,
      moods,
      needs,
      letters,
    },
    partner,
    myNickname: nicknames[user.id] || user.name,
  };
}

export async function updateNicknames(params: {
  userId: string;
  myNickname: string;
  coupleId: string | null;
  partnerId?: string;
  partnerNickname?: string;
  existingNicknames?: Record<string, string>;
}) {
  const cleanMy = params.myNickname.trim();
  if (!params.coupleId) {
    await supabase.from('profiles').update({ name: cleanMy }).eq('id', params.userId);
    return;
  }

  const nextNicknames: Record<string, string> = {
    ...(params.existingNicknames || {}),
    [params.userId]: cleanMy,
  };
  if (params.partnerId && params.partnerNickname?.trim()) {
    nextNicknames[params.partnerId] = params.partnerNickname.trim();
  }

  await supabase
    .from('couples')
    .update({ nicknames: nextNicknames })
    .eq('id', params.coupleId);
}

export async function sendMoodEntry(params: {
  coupleId: string;
  senderId: string;
  dateKey: string;
  scores: MoodScores;
  reasons?: MoodReasons;
  stickerId: StickerId;
}) {
  const cleanedReasons: MoodReasons = {};
  if (params.reasons) {
    (['trust', 'jealous', 'love', 'hope'] as (keyof MoodScores)[]).forEach((k) => {
      const val = params.reasons?.[k]?.trim();
      if (val) cleanedReasons[k] = val;
    });
  }

  await supabase.from('moods').insert({
    couple_id: params.coupleId,
    sender_id: params.senderId,
    date_key: params.dateKey,
    scores: {
      ...params.scores,
      ...(Object.keys(cleanedReasons).length > 0 ? { reasons: cleanedReasons } : {}),
    },
    sticker_id: params.stickerId,
  });
}

export async function sendNeedEntry(params: {
  coupleId: string;
  senderId: string;
  dateKey: string;
  text: string;
}) {
  await supabase.from('needs').insert({
    couple_id: params.coupleId,
    sender_id: params.senderId,
    date_key: params.dateKey,
    text: params.text,
    read_by_recipient: false,
  });
}

export async function markPartnerNeedsRead(coupleId: string, partnerId: string) {
  await supabase
    .from('needs')
    .update({ read_by_recipient: true })
    .eq('couple_id', coupleId)
    .eq('sender_id', partnerId)
    .eq('read_by_recipient', false);
}

export async function sendLetterEnvelope(params: {
  coupleId: string;
  senderId: string;
  recipientId: string;
  title: string;
  body: string;
  motif: EnvelopeMotif;
  stampSticker: StickerId;
}) {
  await supabase.from('letters').insert({
    couple_id: params.coupleId,
    sender_id: params.senderId,
    recipient_id: params.recipientId,
    title: params.title,
    body: params.body,
    motif: params.motif,
    stamp_sticker: params.stampSticker,
  });
}

export async function markLetterOpened(letterId: string) {
  await supabase
    .from('letters')
    .update({ opened_at: new Date().toISOString() })
    .eq('id', letterId)
    .is('opened_at', null);
}

export async function sendLetterReply(letterId: string, senderId: string, replyText: string) {
  await supabase
    .from('letters')
    .update({
      reply_sender_id: senderId,
      reply_text: replyText,
      reply_sent_at: new Date().toISOString(),
    })
    .eq('id', letterId);
}
