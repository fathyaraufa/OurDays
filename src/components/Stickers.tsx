import React from 'react';
import { MoodScores, StickerId } from '../types';

export const STICKER_META: Record<
  StickerId,
  { label: string; bg: string; border: string; description: string }
> = {
  'sunny-heart': {
    label: 'Hangat & Penuh Cinta',
    bg: 'bg-[#F2E199]',
    border: 'border-[#1B3A68]',
    description: 'Lagi penuh rasa sayang dan hangat banget.',
  },
  'cozy-cloud': {
    label: 'Tenang & Percaya',
    bg: 'bg-[#6FB8E6]',
    border: 'border-[#1B3A68]',
    description: 'Hati terasa damai, aman, dan saling percaya.',
  },
  'starry-hug': {
    label: 'Berharap & Semangat',
    bg: 'bg-[#F2E199]',
    border: 'border-[#1B3A68]',
    description: 'Penuh harapan baik untuk kita berdua.',
  },
  'blush-sparkle': {
    label: 'Manja & Sedikit Cemburu',
    bg: 'bg-[#ECB44D]',
    border: 'border-[#191939]',
    description: 'Lagi pengen diperhatiin lebih karena sayang.',
  },
  'rainy-hug': {
    label: 'Butuh Peluk Hangat',
    bg: 'bg-[#1B3A68]',
    border: 'border-[#191939]',
    description: 'Lagi agak sensitif atau rindu, butuh ditemani.',
  },
  'hope-sprout': {
    label: 'Tumbuh Pelan-Pelan',
    bg: 'bg-[#FDFBF2]',
    border: 'border-[#1B3A68]',
    description: 'Sedang menata hati dengan lembut dan sabar.',
  },
};

export function computeStickerForMood(scores: MoodScores): StickerId {
  if (scores.jealous >= 7 && scores.love >= 6) return 'blush-sparkle';
  if (scores.jealous >= 7 && scores.trust <= 5) return 'rainy-hug';
  if (scores.love >= 8 && scores.trust >= 7) return 'sunny-heart';
  if (scores.hope >= 8) return 'starry-hug';
  if (scores.trust >= 7) return 'cozy-cloud';
  if (scores.love <= 4 || scores.trust <= 4) return 'rainy-hug';
  return 'hope-sprout';
}

export const MoodSticker: React.FC<{
  stickerId: StickerId;
  size?: number;
  className?: string;
}> = ({ stickerId, size = 36, className = '' }) => {
  switch (stickerId) {
    case 'sunny-heart':
      // Artsy Starlight Sun Character
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
          <circle cx="32" cy="32" r="28" fill="#F2E199" stroke="#191939" strokeWidth="2.5" />
          <path
            d="M32 10L36.5 18.5L46 16.5L44.5 26L53 31L45.5 37.5L49 46.5L39.5 46L34.5 54L28.5 46.5L19 48.5L21 39L12.5 33.5L20 27L17.5 17.5L27 19L32 10Z"
            fill="#ECB44D"
            stroke="#191939"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="27" cy="31" r="2.2" fill="#191939" />
          <circle cx="37" cy="31" r="2.2" fill="#191939" />
          <path d="M29.5 36C31 38 33.5 38 35 36" stroke="#191939" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="23.5" cy="34.5" r="2.3" fill="#F2E199" />
          <circle cx="40.5" cy="34.5" r="2.3" fill="#F2E199" />
        </svg>
      );

    case 'cozy-cloud':
      // Artsy Blue Skies Cloud
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
          <circle cx="32" cy="32" r="28" fill="#FDFBF2" stroke="#1B3A68" strokeWidth="2.5" />
          <path
            d="M17 43H47C51.5 43 55 39.5 55 35C55 30.8 51.8 27.3 47.6 26.9C46 20.5 40.2 16 33.2 16C25 16 18.5 22.5 18.5 30.5C18.5 30.8 18.5 31.1 18.6 31.4C14.5 32.3 11.5 35.8 11.5 40C11.5 41.8 13.8 43 17 43Z"
            fill="#6FB8E6"
            stroke="#191939"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <circle cx="27" cy="31" r="2.2" fill="#191939" />
          <circle cx="39" cy="31" r="2.2" fill="#191939" />
          <path d="M30.5 35.5C32 37.2 34.5 37.2 36 35.5" stroke="#191939" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="23.5" cy="34.5" r="2.4" fill="#F2E199" />
          <circle cx="42.5" cy="34.5" r="2.4" fill="#F2E199" />
        </svg>
      );

    case 'starry-hug':
      // Artsy Cat inside a Star (inspired by reference!)
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
          <circle cx="32" cy="32" r="28" fill="#FDFBF2" stroke="#1B3A68" strokeWidth="2.5" />
          <path
            d="M32 9L38.5 22L53 24L42.5 34L45 48.5L32 41.5L19 48.5L21.5 34L11 24L25.5 22L32 9Z"
            fill="#ECB44D"
            stroke="#191939"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M24 38V28L27.5 31H36.5L40 28V38C40 41.5 36.5 43.5 32 43.5C27.5 43.5 24 41.5 24 38Z"
            fill="#191939"
          />
          <circle cx="29" cy="35.5" r="1.8" fill="#FDFBF2" />
          <circle cx="35" cy="35.5" r="1.8" fill="#FDFBF2" />
          <circle cx="29" cy="35.5" r="0.8" fill="#191939" />
          <circle cx="35" cy="35.5" r="0.8" fill="#191939" />
        </svg>
      );

    case 'blush-sparkle':
      // Artsy Little Yellow Chick / Moon Buddy
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
          <circle cx="32" cy="32" r="28" fill="#6FB8E6" stroke="#191939" strokeWidth="2.5" />
          <path
            d="M17 38C17 27 23 20 32 20C41 20 47 27 47 38C47 45 41 49 32 49C23 49 17 45 17 38Z"
            fill="#F2E199"
            stroke="#191939"
            strokeWidth="2.3"
          />
          <path d="M25 31C26.5 29.5 28.5 29.5 29.5 31" stroke="#191939" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M34.5 31C35.5 29.5 37.5 29.5 39 31" stroke="#191939" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M29.5 35.5L32 38L34.5 35.5H29.5Z" fill="#ECB44D" stroke="#191939" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="23" cy="36" r="2.6" fill="#ECB44D" />
          <circle cx="41" cy="36" r="2.6" fill="#ECB44D" />
        </svg>
      );

    case 'rainy-hug':
      // Artsy Navy Cat on Starlight Night (inspired by reference!)
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
          <circle cx="32" cy="32" r="28" fill="#F2E199" stroke="#191939" strokeWidth="2.5" />
          <path
            d="M19 42C19 42 18 28 21 20L27 25H37L43 20C46 28 45 42 45 42C45 45 39 47 32 47C25 47 19 45 19 42Z"
            fill="#1B3A68"
            stroke="#191939"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <ellipse cx="27.5" cy="33" rx="2" ry="2.6" fill="#FDFBF2" />
          <ellipse cx="36.5" cy="33" rx="2" ry="2.6" fill="#FDFBF2" />
          <path d="M16 33L21 34M16 37L21 37M43 34L48 33M43 37L48 37" stroke="#191939" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M47 16L48.5 19L51.5 20.5L48.5 22L47 25L45.5 22L42.5 20.5L45.5 19L47 16Z" fill="#6FB8E6" stroke="#191939" strokeWidth="1.3" />
        </svg>
      );

    case 'hope-sprout':
    default:
      // Artsy Crescent Moon & Starlight Egg/Sprout
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
          <circle cx="32" cy="32" r="28" fill="#1B3A68" stroke="#191939" strokeWidth="2.5" />
          <path
            d="M36 16C26.5 16 19 23.5 19 33C19 42.5 26.5 50 36 50C40.5 50 44.5 48.2 47.5 45.3C41.5 45.8 36 41.2 36 33C36 24.8 41.5 20.2 47.5 20.7C44.5 17.8 40.5 16 36 16Z"
            fill="#F2E199"
            stroke="#191939"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="27" cy="32" r="2" fill="#191939" />
          <path d="M26 37C27.5 38.5 29.5 38.5 31 37" stroke="#191939" strokeWidth="2" strokeLinecap="round" />
          <path d="M46 26L47.5 29.5L51 31L47.5 32.5L46 36L44.5 32.5L41 31L44.5 29.5L46 26Z" fill="#ECB44D" />
        </svg>
      );
  }
};

export const PartnerAvatar: React.FC<{
  partnerId: 'bagas' | 'fathya';
  size?: number;
}> = ({ partnerId, size = 40 }) => {
  if (partnerId === 'bagas') {
    return <MoodSticker stickerId="cozy-cloud" size={size} />;
  }
  return <MoodSticker stickerId="sunny-heart" size={size} />;
};
