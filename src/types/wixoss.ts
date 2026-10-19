export type CardRarity = 
  | 'C'    // Common
  | 'TK'   // Token / Craft / Coin
  | 'R'    // Rare
  | 'LC'   // LRIG Common
  | 'ST'   // Starter
  | 'P-ST' // Parallel Starter (Recollect Selector)
  | 'SR'   // Super Rare
  | 'SSR'  // Special Super Rare (All Star & Key)
  | 'LR'   // LRIG Rare
  | 'SLR'  // Super LRIG Rare (Diva 10 Anniversary)
  | 'FAR'  // Frame Rare / Full Art Rare (Recollect Selector)
  | 'PI'   // Piece Rare / PI
  | 'LRe'  // LRIG Rare Extra / Encore
  | 'SEC'  // Secret
  | 'SCR'  // Secret Rare (SCR)
  | 'DiR'  // Diva Rare
  | 'UAR'  // Ultra Art Rare
  | 'UR'   // Ultra Rare (10th Anniversary Pure Gold)
  | '???'  // Phantom Secret Rare (???)
  | 'LRP'  // LRIG Rare Parallel
  | 'SRP'  // Super Rare Parallel
  | 'PR'   // Promotional Card
  | 'Re'   // Reprint / English Edition Re-print
  | 'SP';  // Special Promotional Card (SP Series)

export type CardType = 'LRIG' | 'SIGNI' | 'SPELL' | 'ARTS' | 'PIECE' | 'COIN' | 'TOKEN' | 'RESONA' | 'KEY';

export type CardColor = 
  | 'White' 
  | 'Red' 
  | 'Blue' 
  | 'Green' 
  | 'Black' 
  | 'Colorless'
  // White Dual Colors
  | 'White/Red'
  | 'White/Blue' 
  | 'White/Green'
  | 'White/Black'
  // Red Dual Colors
  | 'Red/White'
  | 'Red/Blue'
  | 'Red/Green'
  | 'Red/Black'
  // Blue Dual Colors
  | 'Blue/White'
  | 'Blue/Red'
  | 'Blue/Green'
  | 'Blue/Black'
  // Green Dual Colors
  | 'Green/White'
  | 'Green/Red'
  | 'Green/Blue'
  | 'Green/Black'
  // Black Dual Colors
  | 'Black/White'
  | 'Black/Red'
  | 'Black/Blue'
  | 'Black/Green';

export type SigniClass = 
  // Idol Tone
  | 'Angel'
  | 'Beauty'
  | 'Brave'
  | 'Demon'
  | 'Pripara'
  | 'PriOrche'
  | 'Wisdom'
  // Living Tone
  | 'Aerial Beast'
  | 'Aquatic Beast'
  | 'Dragon'
  | 'Insect'
  | 'Outcast'
  | 'Terra Beast'
  // Mech Tone
  | 'Cooking'
  | 'Denonbu'
  | 'Electronics'
  | 'Labyrinth'
  | 'Legacy'
  | "Selene Girls' Academy"
  | 'Vehicle'
  | 'Vermilion'
  | 'Virtual'
  // Nature Tone
  | 'Atom'
  | 'Bacteria'
  | 'Cosmos'
  | 'Jewel'
  | 'Ore'
  | 'Plant'
  // War Tone
  | 'Amuser'
  | 'Armed'
  | 'Blue Archive'
  | 'Venom'
  | 'Trickster'
  | 'Weapon'
  // Additional Variant
  | 'Primal Tone'
  | 'Defense Faction'
  | 'Liberation Faction'
  | 'Struggle Faction';

export type LRIGlimited = 
  // White
  | 'Tama'
  | 'Remember'
  | 'Sashe'
  | 'Iona'
  | 'Dona'
  | 'Yukime'
  | 'Ruuko'
  | 'Tawil'
  | 'Haity'
  | 'Ange'
  | 'Lize'
  | 'Akino'
  | 'LION'
  | 'Nova'
  | 'Yukayuka'
  | 'Gabriela'
  | 'Emma'
  | 'Nijisanji'
  | 'Azusa'
  | 'Make-Up Work Club'
  | 'Saori'
  | 'Neige'
  // Red
  | 'Hanayo'
  | 'Yuzuki'
  | 'Tama'
  | 'Lalaru'
  | 'Ril'
  | 'Carnival'
  | 'Layla'
  | 'Chiyori'
  | 'Tawil'
  | 'Hirana'
  | 'LOVIT'
  | 'Ex'
  | 'Azaela'
  | 'LoV'
  | 'Nijisanji'
  | 'Zeal'
  // Blue
  | 'Piruluk'
  | 'Eldora'
  | 'Milulun'
  | 'Soui'
  | 'Futase'
  | 'Aya'
  | 'Remember'
  | 'Tama'
  | 'Akira'
  | 'Umr'
  | 'Rei'
  | 'Tamago'
  | 'Madoka'
  | 'Mikomiko'
  | 'Michaela'
  | 'Nijisanji'
  | 'Neru'
  | 'C&C'
  | 'Miyako'
  | 'Ripple'
  // Green
  | 'Midoriko'
  | 'Ann'
  | 'Aiyai'
  | 'Mel'
  | 'Mama'
  | 'Yuzuki'
  | 'Piruluk'
  | 'Hitoe'
  | 'At'
  | 'WOLF'
  | 'Bang'
  | 'Sanga'
  | 'Shiroko'
  | 'Foreclosure Task Force'
  | 'Yukari'
  | 'Hoshino'
  | 'Meteor'
  // Black
  | 'Urith'
  | 'Iona'
  | 'Myu'
  | 'Alfou'
  | 'Hanare'
  | 'Nanashi'
  | 'Guzuko'
  | 'Carnival'
  | 'Yamino'
  | 'Umr'
  | 'Toko'
  | 'Muzica'
  | 'Deus'
  | 'Machina'
  | 'Mahomaho'
  | 'Mito'
  | 'Hina'
  | 'Prefect Team'
  | 'Shun'
  | 'Viola'
  // Colorless
  | '?'
  | 'Mugen'
  | 'Bukubu Tama';

export interface WixossCard {
  id: string;             // e.g. "WXDi-P01-001"
  code: string;           // Set code number
  name: string;           // English Name
  japaneseName?: string;  // Japanese Card Name
  type: CardType;
  subType?: string;       // e.g. "Assist", "Key", "Craft"
  color: CardColor;
  rarity: CardRarity;
  level?: number;         // 0, 1, 2, 3, 4
  limit?: number;         // LRIG limit, e.g. 0, 1, 2, 3, 4, 11, 12
  power?: number;         // e.g. 2000, 5000, 8000, 12000
  cost?: string;          // e.g. "White x1, Colorless x1"
  growCost?: string;      // e.g. "Red x0", "Red x1", "Red x2"
  timing?: string | null; // e.g. "Main Phase", "Attack Phase", "Spell Cut-In"
  team?: string;          // e.g. "No Limit", "Card Jockey", "UCHU NO HAJIMARI", "DIAGRAM"
  signiClass?: SigniClass | string;
  lrigType?: string;      // e.g. "Tama", "Piruluk", "Urith", "At", "Yuzuki", "Layla"
  lrigLimited?: LRIGlimited | string; // LRIG limit condition, e.g. "Tama", "Remember"
  ability: string;
  lifeBurst?: string;     // Life Burst effect text if SIGNI/Spell
  flavorText?: string;
  imageUrl?: string;
  wikiUrl?: string;
  artworkSeed?: string;   // Seed for visual card art generation / fallback canvas
  artCredit?: string;
  takaratomyUrl?: string; // Official Takara Tomy Card List / Detail URL
  isFoil: boolean;
  isSerial?: boolean;
  serialNumber?: string;
}

export type BoosterEra = 'All Star' | 'Key' | 'Diva Base' | 'Diva 10 Anniversary' | 'Promotional Pack';

export interface BoosterSet {
  id: string;
  code: string;           // e.g. "WXDi-P01"
  name: string;           // e.g. "PRISMATIC DIVA"
  subName?: string;       // e.g. "Expand Your Stage!"
  era: BoosterEra;        // 'All Star' | 'Key' | 'Diva Base' | 'Diva 10 Anniversary'
  releaseDate: string;
  packPrice: number;      // Price per pack ($3.99)
  boxPrice: number;       // Price per booster box ($69.99)
  cardsPerPack: number;   // 8 cards
  packsPerBox: number;    // 20 packs
  boxesPerCase?: number;  // 18 for All Star & Key, 16 for Diva
  description: string;
  coverImage: string;
  themeColor: string;     // e.g. "from-purple-600 to-pink-600"
  featuredLRIGs: string[];
  wikiUrl?: string;
  takaratomyPages?: { page: number; url: string }[];
  cards: WixossCard[];
  hasPack?: boolean;      // When false, indicates this card set has NO booster pack in PackOpener
  requiredLevel?: number; // Minimum player level required to unlock opening this pack (e.g. 10 for Promotional Pack)
}

export interface CollectionItem {
  cardId: string;
  count: number;
  foilCount: number;
  firstPulledAt: string;
}

export interface PullHistory {
  id: string;
  timestamp: string;
  setId: string;
  setName: string;
  packType: 'single' | 'box' | 'case';
  cards: WixossCard[];
  totalValue: number;
  hasTopHits: boolean; // Has SR, LR, SEC, UR
}

export interface PlayerStats {
  totalPacksOpened: number;
  totalBoxesOpened: number;
  totalSpent: number;
  totalPulledValue: number;
  secretsCount: number;
  lrigRaresCount: number;
  superRaresCount: number;
  rarityCounts?: Record<string, number>;
}

export interface CustomPackConfig {
  id: string;
  name: string;
  description?: string;
  cardsPerPack: number; // Card pool size or cards in pack (1 to 300)
  cardPoolSize?: number; // Total number of cards in the card pool (1 to 300, e.g. 50, 100, 300)
  cardsToOpen?: number; // Number of cards drawn when opening a pack (default: 8 cards, official booster standard)
  allowedTypes: CardType[]; // Empty = all types allowed
  allowedRarities: CardRarity[]; // Empty = all rarities allowed
  allowedArtists: string[]; // Empty = any artist allowed
  sourceSetId: string; // 'all' or specific set id
  colorFilter?: string; // 'all' or specific color
  guaranteeHighRarity?: boolean; // Ensure last card is a top hit
  themeColor?: string; // Gradient color for the pack foil wrapper
  poolLimit?: number; // Size of card pool to sample from (e.g. 100, 200, 300)
  selectedCardIds?: string[]; // Specific hand-picked cards chosen for the pack
  cardRarityOverrides?: Record<string, CardRarity>; // Custom chosen rarity per cardId or slot_X
  slotRarities?: Record<number, CardRarity | 'ANY'>; // Specific chosen rarity constraint for slot 0, 1, 2...
  packMode?: 'filter' | 'exact' | 'hybrid'; // 'exact' = only chosen cards, 'hybrid' = chosen cards + filled, 'filter' = purely rule-based
  createdAt?: string;
}
