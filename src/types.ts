export type StickerId =
  | 'sunny-heart'
  | 'cozy-cloud'
  | 'starry-hug'
  | 'blush-sparkle'
  | 'rainy-hug'
  | 'hope-sprout';

export type EnvelopeMotif =
  | 'blue-gingham'
  | 'starlight-stripes'
  | 'midnight-stars'
  | 'crescent-polka'
  | 'cream-sketch';

export interface UserAccount {
  id: string;
  email: string;
  aliases?: string[];
  name: string;
  password?: string;
  authProvider: 'email' | 'google';
  pairingCode: string;
  coupleId: string | null;
  avatarSticker: StickerId;
}

export interface PartnerProfile {
  id: string;
  email: string;
  name: string;
  nickname: string;
  avatarSticker: StickerId;
}

export interface MoodScores {
  trust: number; // 1-10
  jealous: number; // 1-10
  love: number; // 1-10
  hope: number; // 1-10
}

export type MoodReasons = Partial<Record<keyof MoodScores, string>>;

export interface SentMoodEntry {
  id: string;
  senderId: string;
  dateKey: string; // YYYY-MM-DD
  sentAt: string; // ISO string
  scores: MoodScores;
  reasons?: MoodReasons;
  stickerId: StickerId;
}

export interface SentNeedEntry {
  id: string;
  senderId: string;
  dateKey: string; // YYYY-MM-DD
  sentAt: string; // ISO string
  text: string;
  readByRecipient?: boolean;
}

export interface EnvelopeReply {
  senderId: string;
  text: string;
  sentAt: string;
}

export interface LetterEnvelope {
  id: string;
  senderId: string;
  recipientId: string;
  title: string;
  body: string;
  motif: EnvelopeMotif;
  stampSticker: StickerId;
  sentAt: string;
  openedAt?: string;
  reply?: EnvelopeReply;
}

export interface PrivateDraft {
  scores: MoodScores;
  reasons: MoodReasons;
  needText: string;
  letterTitle: string;
  letterBody: string;
}

export interface CoupleRoom {
  id: string;
  memberIds: string[];
  nicknames: Record<string, string>;
  moods: SentMoodEntry[];
  needs: SentNeedEntry[];
  letters: LetterEnvelope[];
}

export interface AppDatabase {
  users: UserAccount[];
  couples: Record<string, CoupleRoom>;
}
