import { WixossCard, PlayerStats } from './wixoss';

export interface UserAccount {
  id: string;                    // Internal UUID
  accountNumber: string;         // Unique Account Number (ID) e.g. "WX104-83921-SEL42" (AA000-00000-AAA00)
  numericTransferPin: string;    // Transfer PIN format e.g. "WIX 492015" (AAA 000000)
  username: string;              // Display name e.g. "Selector Akiyuki"
  avatarId: string;              // Avatar key e.g. "tama", "piruluk", "yuzuki"
  title: string;                 // Title e.g. "Novice Selector", "Diva Champion"
  level: number;                 // Level 1-999
  exp: number;                   // Experience points
  createdAt: string;             // ISO Date
  lastActiveAt: string;          // ISO Date
  collection: Record<string, number>; // cardId -> quantity
  cardAcquisitionDates?: Record<string, string>; // cardId -> ISO Date string of first acquisition
  stats: PlayerStats;
  hallOfFame: WixossCard[];      // Top pulled cards
  transferCodeIssuedAt?: string; // When last transfer code was generated
}

export interface AccountTransferPayload {
  accountNumber: string;
  pin: string;
  username: string;
  avatarId: string;
  title: string;
  level: number;
  exp: number;
  collection: Record<string, number>;
  cardAcquisitionDates?: Record<string, string>;
  stats: PlayerStats;
  hallOfFame: WixossCard[];
  exportedAt: string;
}

export interface AvatarOption {
  id: string;
  name: string;
  color: string;
  lrigClass: string;
  gradient: string;
  iconLetter: string;
  quote: string;
}
