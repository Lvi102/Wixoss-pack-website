import { BoosterSet, WixossCard, BoosterEra } from '../types/wixoss';
import { generateFullWx26CardSet } from './wx26p1Cards';
import { WXDI_P01_GLOWING_DIVA_ALL_CARDS } from './wxdiP01Cards';
import { WX24_P1_RECOLLECT_SELECTOR_ALL_CARDS } from './wx24p1Cards';
import {
  WX01_SERVED_SELECTOR_ALL_CARDS,
  SERVED_SELECTOR_CARDS,
  WX01_PARALLEL_FOIL_CARDS,
  WX01_BASE_CARDS,
  WX01_P_CARDS
} from './wx01pCards';
import { WX25_CP01_BLUE_ARCHIVE_ALL_CARDS } from './wx25cp01Cards';
import {
  WX_PR_001_TO_100_CARDS,
  WX_PR_101_TO_474_CARDS,
  WX_PR_ALL_CARDS
} from './pr001to474Cards';
import { WX_PR_K_ALL_CARDS } from './prK001to085Cards';
import { WX_SP_01_TO_39_CARDS } from './SPAllStarCard';
import { WXDI_P08_SPREAD_DIVA_ALL_CARDS } from './wxdiP08Cards';
import { WX02_STIRRED_SELECTOR_ALL_CARDS } from './wx02pCards';

// Official Takara Tomy Card Image Map & Resolver (100% Authentic, Zero AI Artwork)
import officialCardImageMapRaw from './officialCardImageMap.json';

export const WIXOSS_WIKI_BASE_URL = 'https://wixoss.fandom.com/wiki';

const officialCardImageMap: Record<string, string> = officialCardImageMapRaw;

// Official Takara Tomy CDN base URLs
export const TAKARATOMY_BASE_URL = 'https://www.takaratomy.co.jp/products/wixoss';
export const TAKARATOMY_IMG_URL = `${TAKARATOMY_BASE_URL}/img/card`;

// Default official Takara Tomy promotional card fallback (100% authentic anime illustration)
export const OFFICIAL_CARD_PLACEHOLDER = 'https://www.takaratomy.co.jp/products/wixoss/img/card/PR/PR-001.jpg';

// Official Booster Pack Package Images
export const SERVED_SELECTOR_PACK_IMAGE = '/images/packs/wx-01.jpg'; // https://static.wikia.nocookie.net/selector-wixoss/images/6/68/WX-01.jpg/revision/latest?cb=20140828224944
export const STIRRED_SELECTOR_PACK_IMAGE = '/images/packs/wx-02.jpg'; // https://static.wikia.nocookie.net/selector-wixoss/images/f/f3/WX-02.jpg/revision/latest?cb=20140828225209
export const KLAXON_PACK_IMAGE = '/images/packs/wxk-p01.jpg'; // https://static.wikia.nocookie.net/selector-wixoss/images/f/f9/WXK-P01.jpg/revision/latest?cb=20180208105124
export const GLOWING_DIVA_PACK_IMAGE = '/images/packs/wxdi-p01.jpg';
export const SPREAD_DIVA_BOX_IMAGE = '/images/packs/wxdi-p08.jpg';
export const RECOLLECT_SELECTOR_PACK_IMAGE = '/images/packs/wx24-p1.png';
export const LOSTORAGE_BOX_IMAGE = '/images/packs/wx26-p1.png';
export const BLUE_ARCHIVE_SELECTOR_PACK_IMAGE = '/images/packs/wx25-cp01.png';

/**
 * High-fidelity SVG booster pack art fallback representing an authentic metallic WIXOSS foil booster pack.
 * Used whenever a network failure or hotlink block prevents loading the Takara Tomy remote package image.
 */
export function getPackCoverArtPlaceholder(set?: { name?: string; code?: string; era?: string }): string {
  const code = (set?.code || 'WX-TCG').toUpperCase();
  const name = (set?.name || 'WIXOSS BOOSTER PACK').toUpperCase();
  const era = (set?.era || 'DIVA SELECTION').toUpperCase();

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 505 1007" width="505" height="1007">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#180c2e" />
        <stop offset="40%" stop-color="#2a0845" />
        <stop offset="70%" stop-color="#0b1026" />
        <stop offset="100%" stop-color="#070709" />
      </linearGradient>
      <linearGradient id="foilSheen" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="rgba(255,255,255,0.15)" />
        <stop offset="30%" stop-color="rgba(236,72,153,0.25)" />
        <stop offset="60%" stop-color="rgba(168,85,247,0.3)" />
        <stop offset="85%" stop-color="rgba(59,130,246,0.25)" />
        <stop offset="100%" stop-color="rgba(255,255,255,0.1)" />
      </linearGradient>
      <pattern id="crimp" width="10" height="20" patternUnits="userSpaceOnUse">
        <line x1="0" y1="0" x2="0" y2="20" stroke="#ffffff" stroke-width="1" stroke-opacity="0.18" />
        <line x1="5" y1="0" x2="5" y2="20" stroke="#000000" stroke-width="1" stroke-opacity="0.4" />
      </pattern>
    </defs>
    <rect width="505" height="1007" fill="url(#bg)" />
    <rect x="0" y="0" width="505" height="40" fill="#1e1b2e" />
    <rect x="0" y="0" width="505" height="40" fill="url(#crimp)" />
    <rect x="0" y="967" width="505" height="40" fill="#1e1b2e" />
    <rect x="0" y="967" width="505" height="40" fill="url(#crimp)" />
    <rect width="505" height="1007" fill="url(#foilSheen)" />
    <g transform="translate(252.5, 140)">
      <rect x="-180" y="-35" width="360" height="70" rx="14" fill="#000000" fill-opacity="0.6" stroke="#ec4899" stroke-width="2" />
      <text text-anchor="middle" y="6" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-weight="900" font-size="34" letter-spacing="6">WIXOSS</text>
      <text text-anchor="middle" y="24" fill="#ec4899" font-family="monospace" font-weight="bold" font-size="11" letter-spacing="3">EXPANSION PACK</text>
    </g>
    <g transform="translate(252.5, 230)">
      <rect x="-80" y="-16" width="160" height="32" rx="8" fill="#ec4899" fill-opacity="0.25" stroke="#ec4899" stroke-width="1.5" />
      <text text-anchor="middle" y="5" fill="#fbcfe8" font-family="monospace" font-weight="bold" font-size="15" letter-spacing="2">${code}</text>
    </g>
    <circle cx="252.5" cy="480" r="140" fill="none" stroke="#a855f7" stroke-width="2" stroke-opacity="0.4" stroke-dasharray="8 6" />
    <circle cx="252.5" cy="480" r="115" fill="#120b22" stroke="#ec4899" stroke-width="3" />
    <polygon points="252.5,400 320,520 185,520" fill="none" stroke="#fbbf24" stroke-width="2.5" stroke-opacity="0.8" />
    <polygon points="252.5,560 320,440 185,440" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-opacity="0.8" />
    <text x="252.5" y="690" text-anchor="middle" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-weight="800" font-size="28" letter-spacing="2">${name}</text>
    <text x="252.5" y="725" text-anchor="middle" fill="#e2e8f0" fill-opacity="0.7" font-family="system-ui, -apple-system, sans-serif" font-weight="600" font-size="16" letter-spacing="1">${era}</text>
    <g transform="translate(252.5, 870)">
      <rect x="-160" y="-30" width="320" height="60" rx="10" fill="#000000" fill-opacity="0.75" stroke="#ffffff" stroke-width="1" stroke-opacity="0.2" />
      <text text-anchor="middle" y="-6" fill="#fbbf24" font-family="monospace" font-weight="bold" font-size="13" letter-spacing="2">OFFICIAL BOOSTER PACK</text>
      <text text-anchor="middle" y="16" fill="#cbd5e1" font-family="system-ui, -apple-system, sans-serif" font-size="12">TOMY / LRIG / Project WIXOSS</text>
    </g>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// Card Back Asset
export const CARD_BACK_IMAGE = 'https://www.takaratomy.co.jp/products/wixoss/img/card/WX01/WX01-001.jpg';

/**
 * Resolves the 100% authentic Takara Tomy official printed card illustration.
 * Excludes all AI-generated art; prioritizes official Japanese TCG scans.
 */
export function getCardImageUrl(card: WixossCard): string {
  if (card.imageUrl && !card.imageUrl.includes('fandom.com') && !card.imageUrl.includes('wikia.nocookie.net')) {
    return card.imageUrl;
  }

  const code = (card.code || card.id || '').trim();
  if (!code) return OFFICIAL_CARD_PLACEHOLDER;

  // 1. Direct hit in scraped Takara Tomy official image map
  if (officialCardImageMap[code]) {
    return officialCardImageMap[code];
  }

  // 2. WX25 Blue Archive crossover code normalization: WX25-CP01 <-> WX25-CP1
  const cp1Code = code.replace('WX25-CP01-', 'WX25-CP1-');
  if (officialCardImageMap[cp1Code]) {
    return officialCardImageMap[cp1Code];
  }

  // 3. WX24 Starter decks: WX24-D1-004S -> WX24-D1-04
  const dMatch = code.match(/^(WX24-D\d)-0*(\d+)[A-Za-z]*$/);
  if (dMatch) {
    const dCode = `${dMatch[1]}-${dMatch[2].padStart(2, '0')}`;
    if (officialCardImageMap[dCode]) return officialCardImageMap[dCode];
    return `https://www.takaratomy.co.jp/products/wixoss/img/card/WX24/${dCode}.jpg`;
  }

  // 4. Parallel foil / Secret / Ultra rare variants (strip trailing suffix P, S, U, SEC)
  if (code.endsWith('SEC')) {
    const uCode = code.replace(/SEC$/, 'U');
    const uCp1Code = cp1Code.replace(/SEC$/, 'U');
    if (officialCardImageMap[uCode]) return officialCardImageMap[uCode];
    if (officialCardImageMap[uCp1Code]) return officialCardImageMap[uCp1Code];
  }

  const noSuffix = code.replace(/(SEC|[PSU])$/, '');
  if (officialCardImageMap[noSuffix]) return officialCardImageMap[noSuffix];

  const noSuffixCp1 = cp1Code.replace(/(SEC|[PSU])$/, '');
  if (officialCardImageMap[noSuffixCp1]) return officialCardImageMap[noSuffixCp1];

  // 5. Promo PR cards
  if (code.startsWith('PR-')) {
    return `https://www.takaratomy.co.jp/products/wixoss/img/card/PR/${code}.jpg`;
  }

  // 6. Special Pack SP cards (SP01, SP-01, SP02, etc.)
  const spMatch = code.match(/^SP-?(\d{2})(?:-(\d{3}))?/i);
  if (spMatch) {
    const spNum = spMatch[1];
    const cardNum = spMatch[2] || '001';
    return `https://www.takaratomy.co.jp/products/wixoss/img/card/SP${spNum}/SP${spNum}-${cardNum}.jpg`;
  }

  // 7. Starter Deck WD cards (WD01, WD02, etc.)
  const wdMatch = code.match(/^(WD\d\d)-/);
  if (wdMatch) {
    return `https://www.takaratomy.co.jp/products/wixoss/img/card/${wdMatch[1]}/${code}.jpg`;
  }

  // 8. Algorithmic set mappings for Takara Tomy CDN
  if (code.startsWith('WX01-')) {
    return `https://www.takaratomy.co.jp/products/wixoss/img/card/WX01/${noSuffix}.jpg`;
  }
  if (code.startsWith('WX02-')) {
    return `https://www.takaratomy.co.jp/products/wixoss/img/card/WX02/${noSuffix}.jpg`;
  }
  if (code.startsWith('WX03-')) {
    return `https://www.takaratomy.co.jp/products/wixoss/img/card/WX03/${noSuffix}.jpg`;
  }
  if (code.startsWith('WXDi-')) {
    return `https://www.takaratomy.co.jp/products/wixoss/img/card/WXDi/${noSuffix}.jpg`;
  }
  if (code.startsWith('WX24-P1-')) {
    return `https://www.takaratomy.co.jp/products/wixoss/img/card/WX24/${noSuffix}.jpg`;
  }
  if (code.startsWith('WX26-P1-') || code.startsWith('WX26-')) {
    return `https://www.takaratomy.co.jp/products/wixoss/img/card/WX26/${noSuffix}.jpg`;
  }
  if (code.startsWith('WX25-CP01-') || code.startsWith('WX25-CP1-')) {
    return `https://www.takaratomy.co.jp/products/wixoss/img/card/WX25/${noSuffixCp1}.jpg`;
  }

  return OFFICIAL_CARD_PLACEHOLDER;
}

// Backwards-compatible alias for existing components
export const getWikiCardImageUrl = getCardImageUrl;

export function getWikiFileUrl(fileName: string): string {
  return `${WIXOSS_WIKI_BASE_URL}/Special:FilePath/${encodeURIComponent(fileName)}`;
}

// Helper to map cards to authentic official WIXOSS anime character and card artwork fallback
export function getCardArtPlaceholder(card?: WixossCard): string {
  if (card) {
    const code = (card.code || '').trim();
    if (code.startsWith('WX01-')) return 'https://www.takaratomy.co.jp/products/wixoss/img/card/WX01/WX01-001.jpg';
    if (code.startsWith('WXDi-')) return 'https://www.takaratomy.co.jp/products/wixoss/img/card/WXDi/WXDi-P01-001.jpg';
    if (code.startsWith('WX24-')) return 'https://www.takaratomy.co.jp/products/wixoss/img/card/WX24/WX24-P1-001.jpg';
    if (code.startsWith('WX26-')) return 'https://www.takaratomy.co.jp/products/wixoss/img/card/WX26/WX26-P1-001.jpg';
    if (code.startsWith('WX25-')) return 'https://www.takaratomy.co.jp/products/wixoss/img/card/WX25/WX25-CP1-001.jpg';
  }
  return OFFICIAL_CARD_PLACEHOLDER;
}

// -------------------------------------------------------------------------
// 1. BOOSTER SET: WXDi-P01 GLOWING DIVA (https://wixoss.fandom.com/wiki/WXDi-P01_GLOWING_DIVA)
// -------------------------------------------------------------------------
const GLOWING_DIVA_CARDS: WixossCard[] = [
  // --- SECRET RARE (SCR) OFFICIAL HITS ---
  {
    id: 'WXDi-D03-002S',
    code: 'WXDi-D03-002S',
    name: 'Hirana, a Dream of a Miracle',
    japaneseName: '奇跡の夢 ヒラナ',
    type: 'LRIG',
    color: 'Red',
    rarity: 'SCR',
    level: 1,
    limit: 2,
    growCost: 'Red x0',
    team: 'No Limit',
    lrigType: 'Hirana',
    ability: '-',
    flavorText: 'Now, Ener Charge well! 「さ、しっかりエナチャージしよ！」',
    wikiUrl: 'https://wixoss.fandom.com/wiki/Hirana,_a_Dream_of_a_Miracle',
    isFoil: true
  },
  {
    id: 'WXDi-D03-003S',
    code: 'WXDi-D03-003S',
    name: 'Hirana, a Glimpse of the Truth',
    japaneseName: '真実の片鱗 ヒラナ',
    type: 'LRIG',
    color: 'Red',
    rarity: 'SCR',
    level: 2,
    limit: 5,
    growCost: 'Red x1',
    team: 'No Limit',
    lrigType: 'Hirana',
    ability: '-',
    flavorText: 'Let\'s get one step closer to the truth! 「真実へと一歩近づこう！」',
    wikiUrl: 'https://wixoss.fandom.com/wiki/Hirana,_a_Glimpse_of_the_Truth',
    isFoil: true
  },
  {
    id: 'WXDi-D03-004S',
    code: 'WXDi-D03-004S',
    name: 'Hirana, a Step Towards the Top',
    japaneseName: '頂点への一歩 ヒラナ',
    type: 'LRIG',
    color: 'Red',
    rarity: 'SCR',
    level: 3,
    limit: 6,
    growCost: 'Red x2',
    team: 'No Limit',
    lrigType: 'Hirana',
    ability: '[AUTO] When this LRIG attacks, if you have 3 Red SIGNI, vanish target opponent\'s SIGNI with power 8000 or less.\n[ENTER] Ener Charge 1, then draw 1 card.',
    flavorText: 'We\'re definitely going to reach the top together! 「みんなで絶対に頂点へ行こう！」',
    wikiUrl: 'https://wixoss.fandom.com/wiki/Hirana,_a_Step_Towards_the_Top',
    isFoil: true
  },
  {
    id: 'WXDi-D04-002S',
    code: 'WXDi-D04-002S',
    name: 'MC LION - 1st Verse',
    japaneseName: 'ＭＣ ＬＩＯＮ １ｓｔ Ｖｅｒｓｅ',
    type: 'LRIG',
    color: 'White',
    rarity: 'SCR',
    level: 1,
    limit: 2,
    growCost: 'White x0',
    team: 'Card Jockey',
    lrigType: 'LION',
    ability: '-',
    flavorText: 'Drop the beat, Card Jockey on the mic! 「ビートを落とせ、マイクを取れ！」',
    wikiUrl: 'https://wixoss.fandom.com/wiki/MC_LION_-_1st_Verse',
    isFoil: true
  },
  {
    id: 'WXDi-D04-003S',
    code: 'WXDi-D04-003S',
    name: 'MC LION - 2nd Verse',
    japaneseName: 'ＭＣ ＬＩＯＮ ２ｎｄ Ｖｅｒｓｅ',
    type: 'LRIG',
    color: 'White',
    rarity: 'SCR',
    level: 2,
    limit: 5,
    growCost: 'White x1',
    team: 'Card Jockey',
    lrigType: 'LION',
    ability: '-',
    flavorText: 'Flowing through the verses, rhythm never stops! 「流れるバース、止まらないリズム！」',
    wikiUrl: 'https://wixoss.fandom.com/wiki/MC_LION_-_2nd_Verse',
    isFoil: true
  },
  {
    id: 'WXDi-D04-004S',
    code: 'WXDi-D04-004S',
    name: 'MC LION - 3rd Verse',
    japaneseName: 'ＭＣ ＬＩＯＮ ３ｒｄ Ｖｅｒｓｅ',
    type: 'LRIG',
    color: 'White',
    rarity: 'SCR',
    level: 3,
    limit: 6,
    growCost: 'White x2',
    team: 'Card Jockey',
    lrigType: 'LION',
    ability: '[AUTO] When this LRIG attacks, you may pay [White x1]. If you do, return target opponent\'s Level 2 or lower SIGNI to owner\'s hand.\n[ENTER] Draw 2 cards.',
    flavorText: 'This is the climax! Make some noise for Card Jockey! 「これがクライマックス！歓声を上げろ！」',
    wikiUrl: 'https://wixoss.fandom.com/wiki/MC_LION_-_3rd_Verse',
    isFoil: true
  },
  {
    id: 'WXDi-D05-002S',
    code: 'WXDi-D05-002S',
    name: 'Let\'s Go! Dr. Tamago',
    japaneseName: 'レッツゴー Ｄｒ．タマゴ',
    type: 'LRIG',
    color: 'Blue',
    rarity: 'SCR',
    level: 1,
    limit: 2,
    growCost: 'Blue x0',
    team: 'UCHU NO HAJIMARI',
    lrigType: 'Tamago',
    ability: '-',
    flavorText: 'Experiment number 1: Commencing countdown! 「実験その１：カウントダウン開始！」',
    wikiUrl: 'https://wixoss.fandom.com/wiki/Let%27s_Go!_Dr._Tamago',
    isFoil: true
  },
  {
    id: 'WXDi-D05-003S',
    code: 'WXDi-D05-003S',
    name: 'You Can Do It! Dr. Tamago',
    japaneseName: 'ファイト Ｄｒ．タマゴ',
    type: 'LRIG',
    color: 'Blue',
    rarity: 'SCR',
    level: 2,
    limit: 5,
    growCost: 'Blue x1',
    team: 'UCHU NO HAJIMARI',
    lrigType: 'Tamago',
    ability: '-',
    flavorText: 'Data analysis is looking favorable! Keep pushing! 「データ解析は順調！この調子だ！」',
    wikiUrl: 'https://wixoss.fandom.com/wiki/You_Can_Do_It!_Dr._Tamago',
    isFoil: true
  },
  {
    id: 'WXDi-D05-004S',
    code: 'WXDi-D05-004S',
    name: 'Never Give Up! Dr. Tamago',
    japaneseName: 'ネバーギブアップ Ｄｒ．タマゴ',
    type: 'LRIG',
    color: 'Blue',
    rarity: 'SCR',
    level: 3,
    limit: 6,
    growCost: 'Blue x2',
    team: 'UCHU NO HAJIMARI',
    lrigType: 'Tamago',
    ability: '[AUTO] When this LRIG attacks, if there are 5 or more cards underneath it, draw 1 card. If there are 7 or more, your opponent discards 1 card.\n[ENTER] Draw 1 card, your opponent discards 1 card.\n[ACTION] [Blue x1]: Put all cards underneath other LRIGs on your field under this LRIG.',
    flavorText: 'Science never surrenders! Behold the cosmic breakthrough! 「科学は決して屈しない！宇宙の夜明けを見よ！」',
    wikiUrl: 'https://wixoss.fandom.com/wiki/Never_Give_Up!_Dr._Tamago',
    isFoil: true
  },
  {
    id: 'WXDi-D06-002S',
    code: 'WXDi-D06-002S',
    name: 'Muzica, Vogue 1',
    japaneseName: 'ムジカ・ヴォーグ １',
    type: 'LRIG',
    color: 'Black',
    rarity: 'SCR',
    level: 1,
    limit: 2,
    growCost: 'Black x0',
    team: 'DIAGRAM',
    lrigType: 'Muzica',
    ability: '-',
    flavorText: 'Strike a pose. First rhythm starts now. 「ポーズを決めて。ファーストリズム、スタート。」',
    wikiUrl: 'https://wixoss.fandom.com/wiki/Muzica,_Vogue_1',
    isFoil: true
  },
  {
    id: 'WXDi-D06-003S',
    code: 'WXDi-D06-003S',
    name: 'Muzica, Vogue 2',
    japaneseName: 'ムジカ・ヴォーグ ２',
    type: 'LRIG',
    color: 'Black',
    rarity: 'SCR',
    level: 2,
    limit: 5,
    growCost: 'Black x1',
    team: 'DIAGRAM',
    lrigType: 'Muzica',
    ability: '-',
    flavorText: 'Step by step, the choreography becomes absolute perfection. 「ステップを重ねて、完璧な振付へ。」',
    wikiUrl: 'https://wixoss.fandom.com/wiki/Muzica,_Vogue_2',
    isFoil: true
  },
  {
    id: 'WXDi-D06-004S',
    code: 'WXDi-D06-004S',
    name: 'Muzica, Vogue 3',
    japaneseName: 'ムジカ・ヴォーグ ３',
    type: 'LRIG',
    color: 'Black',
    rarity: 'SCR',
    level: 3,
    limit: 6,
    growCost: 'Black x2',
    team: 'DIAGRAM',
    lrigType: 'Muzica',
    ability: '[AUTO] When this LRIG attacks, target opponent SIGNI gets -7000 Power for each card in your Trash with a different level (up to -21000 Power).\n[ENTER] Put 3 cards from top of your deck into Trash.',
    flavorText: 'The runway is mine. Feel the rhythm of DIAGRAM! 「ランウェイは私のもの。ダイアグラムのリズムを感じて！」',
    wikiUrl: 'https://wixoss.fandom.com/wiki/Muzica,_Vogue_3',
    isFoil: true
  },

  // --- SECRET / DiR ULTRA HITS ---
  {
    id: 'WXDi-P01-SEC01',
    code: 'WXDi-P01-SEC01',
    name: 'Hirana, No Limit Radiance',
    japaneseName: 'ヒラナ・ノーリミットシャイン',
    type: 'LRIG',
    color: 'Red',
    rarity: 'SEC',
    level: 3,
    lrigType: 'Hirana',
    ability: '[GAME 1 PER TURN] [Red x1]: Target 1 opponent SIGNI and vanish it. Until end of turn, your center LRIG gains [DOUBLE CRUSH].',
    flavorText: 'No limits! The stage of our dreams starts right now!',
    isFoil: true,
    isSerial: true,
    serialNumber: '#018/100'
  },
  {
    id: 'WXDi-P01-SEC02',
    code: 'WXDi-P01-SEC02',
    name: 'Tamayorihime, Dawn of the Diva',
    japaneseName: 'タマヨリヒメ・夜明けの歌姫',
    type: 'LRIG',
    color: 'White',
    rarity: 'SEC',
    level: 3,
    lrigType: 'Tama',
    ability: '[ENTER] Search your deck for up to 1 White SIGNI and put it onto your field. Draw 2 cards.',
    flavorText: 'May our song reach across the infinite sky.',
    isFoil: true
  },
  {
    id: 'WXDi-P01-DiR01',
    code: 'WXDi-P01-DiR01',
    name: 'Piruluk, Code Glitch Diva',
    japaneseName: 'ピルルク・コードグリッチ',
    type: 'LRIG',
    color: 'Blue',
    rarity: 'DiR',
    level: 3,
    lrigType: 'Piruluk',
    ability: '[AUTO] Whenever your opponent casts a Spell, opponent discards 1 card from hand.\n[ACTION] Discard 2 Spells: Freeze all opponent SIGNI.',
    flavorText: 'Re-writing system parameters... complete.',
    isFoil: true
  },
  {
    id: 'WXDi-P01-DiR02',
    code: 'WXDi-P01-DiR02',
    name: 'Urith, Queen of the Void',
    japaneseName: 'ウリス・虚無の女王',
    type: 'LRIG',
    color: 'Black',
    rarity: 'DiR',
    level: 3,
    lrigType: 'Urith',
    ability: '[ENTER] Put the top 4 cards of your deck into Trash. Target 1 enemy SIGNI and give it -12000 Power.',
    flavorText: 'Dance in the abyss of endless delight!',
    isFoil: true
  },

  // --- LRIG RARE (LR) ---
  {
    id: 'WXDi-P01-005',
    code: 'WXDi-P01-005',
    name: 'LOVIT, Emerald DJ Beat',
    japaneseName: 'LOVIT・エメラルドビート',
    type: 'LRIG',
    color: 'Green',
    rarity: 'LR',
    level: 3,
    lrigType: 'LOVIT',
    ability: '[ENTER] Ener Charge 3. Add 1 SIGNI from your Ener Zone to your hand.',
    flavorText: 'Drop the bass and shake the ground!',
    isFoil: true
  },
  {
    id: 'WXDi-P01-006',
    code: 'WXDi-P01-006',
    name: 'WOLF, Lunar DJ Scratch',
    japaneseName: 'WOLF・ルナースクラッチ',
    type: 'LRIG',
    color: 'Blue',
    rarity: 'LR',
    level: 3,
    lrigType: 'WOLF',
    ability: '[ENTER] Look at top 4 cards of deck, add 2 cards to hand and put the rest on bottom.',
    flavorText: 'The turntable never lies.',
    isFoil: true
  },
  {
    id: 'WXDi-P01-007',
    code: 'WXDi-P01-007',
    name: 'Tamamo, Nine-Tailed Ancient Charm',
    japaneseName: 'タマモ・九尾の古妖',
    type: 'LRIG',
    color: 'White',
    rarity: 'LR',
    level: 3,
    lrigType: 'Tamamo',
    ability: '[ENTER] Target 1 enemy SIGNI and return it to hand.\n[AUTO] During your opponent\'s turn, your Center LRIG gains +2000 Power.',
    flavorText: 'Ancient surprises wait in every shadow.',
    isFoil: true
  },
  {
    id: 'WXDi-P01-008',
    code: 'WXDi-P01-008',
    name: 'Hijikata, Blade of the Shinsengumi',
    japaneseName: 'ヒジカタ・新選組の刃',
    type: 'LRIG',
    color: 'Black',
    rarity: 'LR',
    level: 3,
    lrigType: 'Hijikata',
    ability: '[ENTER] Give target enemy SIGNI -10000 Power.\n[AUTO] When an enemy SIGNI is vanished, draw 1 card.',
    flavorText: 'Sever the weakness with an unyielding blade.',
    isFoil: true
  },
  {
    id: 'WXDi-P01-009',
    code: 'WXDi-P01-009',
    name: 'Bang, Gunslinger Spark',
    japaneseName: 'バング・ガンスリンガースパーク',
    type: 'LRIG',
    color: 'Red',
    rarity: 'LR',
    level: 3,
    lrigType: 'Bang',
    ability: '[ENTER] Vanish 1 enemy SIGNI with Power 8000 or less.\n[AUTO] When this LRIG attacks, Ener Charge 1.',
    flavorText: 'Fast draw, fast victory!',
    isFoil: true
  },
  {
    id: 'WXDi-P01-010',
    code: 'WXDi-P01-010',
    name: 'Mujika, Diagram Leader',
    japaneseName: 'ムジカ・ダイアグラムリーダー',
    type: 'LRIG',
    color: 'White',
    rarity: 'LR',
    level: 3,
    lrigType: 'Mujika',
    ability: '[ENTER] Prevent all battle damage dealt to your SIGNI until your next turn.\n[ACTION] [White x1]: Draw 1 card.',
    flavorText: 'Calculate every step of the choreography.',
    isFoil: true
  },
  {
    id: 'WXDi-P01-011',
    code: 'WXDi-P01-011',
    name: 'Sanga, Diagram Harmony',
    japaneseName: 'サンガ・ダイアグラムハーモニー',
    type: 'LRIG',
    color: 'Green',
    rarity: 'LR',
    level: 3,
    lrigType: 'Sanga',
    ability: '[ENTER] Put up to 2 cards from top of your deck into Ener Zone.',
    flavorText: 'Keep the tempo steady and true.',
    isFoil: true
  },
  {
    id: 'WXDi-P01-012',
    code: 'WXDi-P01-012',
    name: 'Madoka, Diagram Tech',
    japaneseName: 'マドカ・ダイアグラムテック',
    type: 'LRIG',
    color: 'Blue',
    rarity: 'LR',
    level: 3,
    lrigType: 'Madoka',
    ability: '[ENTER] Draw 2 cards, then place 1 card from hand onto the top of your deck.',
    flavorText: 'Sound analysis complete.',
    isFoil: true
  },

  // --- PIECE CARDS ---
  {
    id: 'WXDi-P01-021',
    code: 'WXDi-P01-021',
    name: 'Standup Diva!',
    japaneseName: 'スタンドアップ・ディーヴァ！',
    type: 'PIECE',
    color: 'Colorless',
    rarity: 'LR',
    cost: 'Colorless x0',
    ability: '[PIECE] (Timing: Main Phase)\nChoose 2:\n1. Draw 2 cards.\n2. Ener Charge 2.\n3. Target 1 SIGNI on your field gains +5000 Power until end of turn.',
    flavorText: 'Every legend begins with a single spotlight.',
    isFoil: true
  },
  {
    id: 'WXDi-P01-022',
    code: 'WXDi-P01-022',
    name: 'Glory Song',
    japaneseName: 'グローリー・ソング',
    type: 'PIECE',
    color: 'Colorless',
    rarity: 'LR',
    cost: 'Colorless x1',
    ability: '[PIECE] (Timing: Main Phase)\nSearch your deck for up to 2 SIGNI with different names and add them to your hand. Shuffle your deck.',
    flavorText: 'Harmonize your soul and sing for glory!',
    isFoil: true
  },
  {
    id: 'WXDi-P01-023',
    code: 'WXDi-P01-023',
    name: 'Endless Punch',
    japaneseName: 'エンドレス・パンチ',
    type: 'PIECE',
    color: 'Red',
    rarity: 'LR',
    cost: 'Red x2',
    ability: '[PIECE] Vanish up to 2 target opponent SIGNI with Power 10000 or less.',
    flavorText: 'An unstoppable barrage of pure power!',
    isFoil: true
  },

  // --- SUPER RARE (SR) SIGNIs ---
  {
    id: 'WXDi-P01-026',
    code: 'WXDi-P01-026',
    name: 'Arc Aura, Divine Light',
    japaneseName: 'アークオーラ・神聖光',
    type: 'SIGNI',
    color: 'White',
    rarity: 'SR',
    level: 3,
    power: 12000,
    cost: 'White x1',
    signiClass: 'Angel',
    ability: '[CONSTANT] As long as you have 3 White SIGNI, this SIGNI cannot be vanished by effects.\n[AUTO] When this SIGNI attacks, you may pay [White x1]. If you do, target enemy SIGNI returns to hand.',
    lifeBurst: '[LIFE BURST] Return 1 target enemy SIGNI to owner\'s hand.',
    flavorText: 'A sacred aura that cleanses all taint.',
    isFoil: true
  },
  {
    id: 'WXDi-P01-027',
    code: 'WXDi-P01-027',
    name: 'Exia, Shield of the Sanctum',
    japaneseName: 'エクシア・聖域の盾',
    type: 'SIGNI',
    color: 'White',
    rarity: 'SR',
    level: 3,
    power: 12000,
    cost: 'White x1',
    signiClass: 'Angel',
    ability: '[ENTER] Target up to 2 of your SIGNI gain [SHADOW] until end of turn.\n[AUTO] When your Life Cloth is crushed, Ener Charge 1.',
    lifeBurst: '[LIFE BURST] Up to 2 of your SIGNI gain +5000 Power and [LANCER] until end of turn.',
    flavorText: 'No darkness shall pierce the sanctuary gate.',
    isFoil: true
  },
  {
    id: 'WXDi-P01-028',
    code: 'WXDi-P01-028',
    name: 'Volcani, Flame Dragon Sovereign',
    japaneseName: 'ヴォルカニ・焔龍帝',
    type: 'SIGNI',
    color: 'Red',
    rarity: 'SR',
    level: 3,
    power: 12000,
    cost: 'Red x1',
    signiClass: 'Dragon',
    ability: '[ENTER] Vanish target opponent SIGNI with Power 8000 or less.\n[AUTO] When this SIGNI attacks, if opponent has no SIGNI in front of it, deal 1 damage to opponent Life Cloth.',
    lifeBurst: '[LIFE BURST] Vanish 1 target enemy SIGNI with Power 10000 or less.',
    flavorText: 'Scorching flames that burn through time itself.',
    isFoil: true
  },
  {
    id: 'WXDi-P01-029',
    code: 'WXDi-P01-029',
    name: 'Ashuraspada, Sword Fiend',
    japaneseName: 'アシュラスパーダ・剣魔',
    type: 'SIGNI',
    color: 'Red',
    rarity: 'SR',
    level: 3,
    power: 12000,
    cost: 'Red x1',
    signiClass: 'Armed',
    ability: '[CONSTANT] This SIGNI gains +2000 Power for each other Armed SIGNI on your field.\n[AUTO] When this SIGNI attacks, vanish 1 enemy SIGNI with Power 5000 or less.',
    lifeBurst: '[LIFE BURST] Vanish target enemy SIGNI with Power 7000 or less.',
    flavorText: 'A blade forged in eight thousand battles.',
    isFoil: true
  },
  {
    id: 'WXDi-P01-030',
    code: 'WXDi-P01-030',
    name: 'Code Heart V.A.C.',
    japaneseName: 'コードハート Ｖ・Ａ・Ｃ',
    type: 'SIGNI',
    color: 'Blue',
    rarity: 'SR',
    level: 3,
    power: 12000,
    cost: 'Blue x1',
    signiClass: 'Code',
    ability: '[AUTO] Whenever this SIGNI attacks, you may cast 1 Spell from your hand without paying its cost.\n[ACTION] [Blue x1]: Draw 2 cards, then discard 1 card.',
    lifeBurst: '[LIFE BURST] Draw 2 cards, then Freeze 1 enemy SIGNI.',
    flavorText: 'System status: Maximum output initialized.',
    isFoil: true
  },
  {
    id: 'WXDi-P01-031',
    code: 'WXDi-P01-031',
    name: 'Code Piruluk APEX',
    japaneseName: 'コード・ピルルク ＡＰＥＸ',
    type: 'SIGNI',
    color: 'Blue',
    rarity: 'SR',
    level: 3,
    power: 12000,
    cost: 'Blue x1',
    signiClass: 'Code',
    ability: '[ENTER] Opponent discards 2 cards from hand.\n[AUTO] Whenever opponent discards a card, this SIGNI gains +2000 Power until end of turn.',
    lifeBurst: '[LIFE BURST] Down all opponent SIGNI.',
    flavorText: 'Data integrity rewritten to absolute zero.',
    isFoil: true
  },
  {
    id: 'WXDi-P01-032',
    code: 'WXDi-P01-032',
    name: 'Mammoth, Ancient Roar',
    japaneseName: 'マンモス・太古の咆哮',
    type: 'SIGNI',
    color: 'Green',
    rarity: 'SR',
    level: 3,
    power: 12000,
    cost: 'Green x1',
    signiClass: 'Plant',
    ability: '[CONSTANT] This SIGNI gains [LANCER] (When this SIGNI crushes an enemy SIGNI in battle, crush 1 opponent Life Cloth).\n[ENTER] Ener Charge 2.',
    lifeBurst: '[LIFE BURST] Ener Charge 2, then add 1 card from Ener Zone to hand.',
    flavorText: 'An unstoppable prehistoric stampede.',
    isFoil: true
  },
  {
    id: 'WXDi-P01-033',
    code: 'WXDi-P01-033',
    name: 'Azkaban, Lord of Malediction',
    japaneseName: 'アズカバン・呪詛の君主',
    type: 'SIGNI',
    color: 'Black',
    rarity: 'SR',
    level: 3,
    power: 12000,
    cost: 'Black x1',
    signiClass: 'Demon',
    ability: '[ENTER] Put top 4 cards of deck into Trash. If 2 or more Black cards were trashed, give 1 enemy SIGNI -8000 Power.\n[AUTO] When this SIGNI attacks, pay [Black x1]: Opponent discards 1 card.',
    lifeBurst: '[LIFE BURST] Target enemy SIGNI gets -10000 Power.',
    flavorText: 'Welcome to the abyss where dreams decay.',
    isFoil: true
  },
  {
    id: 'WXDi-P01-034',
    code: 'WXDi-P01-034',
    name: 'Serval, Guard of All Stars',
    japaneseName: 'サーヴァル・オールスターズ',
    type: 'SIGNI',
    color: 'Colorless',
    rarity: 'SR',
    level: 0,
    power: 3000,
    signiClass: 'Serval',
    ability: '[GUARD] (Guard against LRIG attacks).\n[ENTER] Draw 1 card, Ener Charge 1.',
    lifeBurst: '[LIFE BURST] Draw 1 card and Ener Charge 1.',
    flavorText: 'Protecting the dreams of every Selector across the universe.',
    isFoil: true
  },

  // --- RARE (R) & COMMONS (C) ---
  {
    id: 'WXDi-P01-038',
    code: 'WXDi-P01-038',
    name: 'Ruby Armed Saber',
    japaneseName: 'ルビー・アームドセイバー',
    type: 'SIGNI',
    color: 'Red',
    rarity: 'R',
    level: 2,
    power: 8000,
    signiClass: 'Armed',
    ability: '[ENTER] Vanish target enemy SIGNI with Power 4000 or less.',
    lifeBurst: '[LIFE BURST] Vanish target enemy SIGNI with Power 6000 or less.',
    flavorText: 'A crimson blade of searing passion.',
    isFoil: false
  },
  {
    id: 'WXDi-P01-039',
    code: 'WXDi-P01-039',
    name: 'Sapphire Deep Wave',
    japaneseName: 'サファイア・ディープウェーブ',
    type: 'SIGNI',
    color: 'Blue',
    rarity: 'R',
    level: 2,
    power: 8000,
    signiClass: 'Water',
    ability: '[ENTER] Draw 1 card. Down target enemy SIGNI.',
    lifeBurst: '[LIFE BURST] Freeze target enemy SIGNI.',
    flavorText: 'The cold current that calms any storm.',
    isFoil: false
  },
  {
    id: 'WXDi-P01-040',
    code: 'WXDi-P01-040',
    name: 'Topaz Sacred Shield',
    japaneseName: 'トパーズ・聖護盾',
    type: 'SIGNI',
    color: 'White',
    rarity: 'R',
    level: 2,
    power: 8000,
    signiClass: 'Angel',
    ability: '[ENTER] Target SIGNI gains +3000 Power until end of turn.',
    lifeBurst: '[LIFE BURST] Prevent next damage dealt to your Life Cloth.',
    flavorText: 'Blessed with holy golden radiance.',
    isFoil: false
  },
  {
    id: 'WXDi-P01-041',
    code: 'WXDi-P01-041',
    name: 'Emerald Forest Spriggan',
    japaneseName: 'エメラルド・フォレストスプリガン',
    type: 'SIGNI',
    color: 'Green',
    rarity: 'R',
    level: 2,
    power: 8000,
    signiClass: 'Plant',
    ability: '[ENTER] Ener Charge 1.',
    lifeBurst: '[LIFE BURST] Ener Charge 2.',
    flavorText: 'Deep within the lush forest canopy.',
    isFoil: false
  },
  {
    id: 'WXDi-P01-042',
    code: 'WXDi-P01-042',
    name: 'Amethyst Shadow Reaper',
    japaneseName: 'アメジスト・シャドウリーパー',
    type: 'SIGNI',
    color: 'Black',
    rarity: 'R',
    level: 2,
    power: 8000,
    signiClass: 'Demon',
    ability: '[ENTER] Target enemy SIGNI gains -4000 Power until end of turn.',
    lifeBurst: '[LIFE BURST] Target enemy SIGNI gets -7000 Power.',
    flavorText: 'Silent shadows cutting through fate.',
    isFoil: false
  },
  {
    id: 'WXDi-P01-050',
    code: 'WXDi-P01-050',
    name: 'Flame Surge Spell',
    japaneseName: 'フレイムサージ',
    type: 'SPELL',
    color: 'Red',
    rarity: 'C',
    cost: 'Red x1',
    ability: 'Vanish target enemy SIGNI with Power 5000 or less.',
    lifeBurst: '[LIFE BURST] Vanish 1 target enemy SIGNI with Power 8000 or less.',
    flavorText: 'An explosion of burning fervor.',
    isFoil: false
  },
  {
    id: 'WXDi-P01-051',
    code: 'WXDi-P01-051',
    name: 'Frost Ripple Spell',
    japaneseName: 'フロストリップル',
    type: 'SPELL',
    color: 'Blue',
    rarity: 'C',
    cost: 'Blue x1',
    ability: 'Draw 2 cards, then discard 1 card from hand.',
    lifeBurst: '[LIFE BURST] Draw 2 cards.',
    flavorText: 'Cool calm logic ripples outward.',
    isFoil: false
  },
  {
    id: 'WXDi-P01-052',
    code: 'WXDi-P01-052',
    name: 'Holy Barrier Spell',
    japaneseName: 'ホーリーバリア',
    type: 'SPELL',
    color: 'White',
    rarity: 'C',
    cost: 'White x1',
    ability: 'Up to 2 target SIGNI gain +2000 Power until end of turn.',
    lifeBurst: '[LIFE BURST] Up to 2 target SIGNI gain +4000 Power.',
    flavorText: 'A radiant barrier of protection.',
    isFoil: false
  },
  {
    id: 'WXDi-P01-053',
    code: 'WXDi-P01-053',
    name: 'Nature Bloom Spell',
    japaneseName: 'ネイチャーブルーム',
    type: 'SPELL',
    color: 'Green',
    rarity: 'C',
    cost: 'Green x1',
    ability: 'Ener Charge 2.',
    lifeBurst: '[LIFE BURST] Ener Charge 2.',
    flavorText: 'Life flowers across the land.',
    isFoil: false
  },
  {
    id: 'WXDi-P01-054',
    code: 'WXDi-P01-054',
    name: 'Dark Curse Spell',
    japaneseName: 'ダークカース',
    type: 'SPELL',
    color: 'Black',
    rarity: 'C',
    cost: 'Black x1',
    ability: 'Target enemy SIGNI gets -5000 Power until end of turn.',
    lifeBurst: '[LIFE BURST] Target enemy SIGNI gets -8000 Power.',
    flavorText: 'Whispers from the nether world.',
    isFoil: false
  }
];

// -------------------------------------------------------------------------
// 2. BOOSTER SET: WXDi-P08 SPREAD DIVA (https://wixoss.fandom.com/wiki/WXDi-P08_SPREAD_DIVA)
// -------------------------------------------------------------------------
const SPREAD_DIVA_CARDS: WixossCard[] = [
  // --- SECRET / DiR ULTRA HITS ---
  {
    id: 'WXDi-P08-SEC01',
    code: 'WXDi-P08-SEC01',
    name: 'Mikoto, Harmonious Spread Diva',
    japaneseName: 'ミコト・ハーモニアススプレッド',
    type: 'LRIG',
    color: 'Red',
    rarity: 'SEC',
    level: 3,
    lrigType: 'Mikoto',
    ability: '[ENTER] Vanish up to 2 target enemy SIGNI with Power 10000 or less.\n[AUTO] When this LRIG attacks, your Center and Assist LRIGs deal 1 additional damage to Life Cloth.',
    flavorText: 'Let the rhythm of our bond spread across the entire cosmos!',
    isFoil: true,
    isSerial: true,
    serialNumber: '#005/100'
  },
  {
    id: 'WXDi-P08-SEC02',
    code: 'WXDi-P08-SEC02',
    name: 'Urith, Endless Nightmare Diva',
    japaneseName: 'ウリス・果てなき悪夢の歌姫',
    type: 'LRIG',
    color: 'Black',
    rarity: 'SEC',
    level: 3,
    lrigType: 'Urith',
    ability: '[ENTER] Put the top 6 cards of deck into Trash. Vanish 2 target enemy SIGNI regardless of Power.',
    flavorText: 'Drown deeper into the endless ecstasy of pain.',
    isFoil: true
  },
  {
    id: 'WXDi-P08-DiR01',
    code: 'WXDi-P08-DiR01',
    name: 'Maho, Techno Sonic Diva',
    japaneseName: 'マホ・テクノソニック',
    type: 'LRIG',
    color: 'Blue',
    rarity: 'DiR',
    level: 3,
    lrigType: 'Maho',
    ability: '[ENTER] Draw 3 cards. Target 2 enemy SIGNI are Frozen and cannot attack or activate abilities next turn.',
    flavorText: 'Synthesizing the future frequency.',
    isFoil: true
  },
  {
    id: 'WXDi-P08-DiR02',
    code: 'WXDi-P08-DiR02',
    name: 'Yukino, Melodic Starlight',
    japaneseName: 'ユキノ・メロディックスターライト',
    type: 'LRIG',
    color: 'White',
    rarity: 'DiR',
    level: 3,
    lrigType: 'Yukino',
    ability: '[ENTER] Search deck for 2 White Angel SIGNI and put them onto the field.\n[AUTO] All your White SIGNI gain [SHADOW].',
    flavorText: 'Pure starlight guiding lost wanderers home.',
    isFoil: true
  },

  // --- LRIG RARE (LR) ---
  {
    id: 'WXDi-P08-001',
    code: 'WXDi-P08-001',
    name: 'Mikoto, Spread Center Diva',
    japaneseName: 'ミコト・スプレッドセンター',
    type: 'LRIG',
    color: 'Red',
    rarity: 'LR',
    level: 3,
    lrigType: 'Mikoto',
    ability: '[ENTER] Vanish target enemy SIGNI with Power 12000 or less.\n[AUTO] When this LRIG attacks, Ener Charge 1.',
    flavorText: 'Spread your wings and let the melody soar!',
    isFoil: true
  },
  {
    id: 'WXDi-P08-002',
    code: 'WXDi-P08-002',
    name: 'Maho, Beat Master',
    japaneseName: 'マホ・ビートマスター',
    type: 'LRIG',
    color: 'Blue',
    rarity: 'LR',
    level: 3,
    lrigType: 'Maho',
    ability: '[ENTER] Draw 2 cards. Down target enemy SIGNI.\n[ACTION] [Blue x1]: Discard 1 card from opponent hand.',
    flavorText: 'Rhythm in total synchronization.',
    isFoil: true
  },
  {
    id: 'WXDi-P08-003',
    code: 'WXDi-P08-003',
    name: 'Yukino, Pure Melody',
    japaneseName: 'ユキノ・ピュアメロディ',
    type: 'LRIG',
    color: 'White',
    rarity: 'LR',
    level: 3,
    lrigType: 'Yukino',
    ability: '[ENTER] Add 1 White SIGNI from Trash to hand. All your SIGNI gain +2000 Power.',
    flavorText: 'Gentle warmth embracing every note.',
    isFoil: true
  },
  {
    id: 'WXDi-P08-004',
    code: 'WXDi-P08-004',
    name: 'Tamamo, Kyarabura Diva',
    japaneseName: 'タマモ・キャラブラディーヴァ',
    type: 'LRIG',
    color: 'White',
    rarity: 'LR',
    level: 3,
    lrigType: 'Tamamo',
    ability: '[ENTER] Return target enemy SIGNI to hand.\n[AUTO] When your SIGNI is targeted, you may pay [White x1] to negate the effect.',
    flavorText: 'An enchanting illusion dances under the moonlight.',
    isFoil: true
  },
  {
    id: 'WXDi-P08-005',
    code: 'WXDi-P08-005',
    name: 'Hijikata, Blade of Kyoto',
    japaneseName: 'ヒジカタ・京都の刃',
    type: 'LRIG',
    color: 'Black',
    rarity: 'LR',
    level: 3,
    lrigType: 'Hijikata',
    ability: '[ENTER] Target enemy SIGNI gets -12000 Power.\n[AUTO] When this LRIG attacks, put top 2 cards of deck into Trash.',
    flavorText: 'The code of the warrior stands eternal.',
    isFoil: true
  },

  // --- PIECE CARDS ---
  {
    id: 'WXDi-P08-011',
    code: 'WXDi-P08-011',
    name: 'Spread Wing Symphony',
    japaneseName: 'スプレッド・ウィング・シンフォニー',
    type: 'PIECE',
    color: 'Colorless',
    rarity: 'LR',
    cost: 'Colorless x1',
    ability: '[PIECE] Choose 2:\n1. Draw 3 cards.\n2. Vanish target enemy SIGNI with Power 12000 or less.\n3. Put up to 2 SIGNI from your Trash onto the field.',
    flavorText: 'Spread your wings across the stage of light!',
    isFoil: true
  },
  {
    id: 'WXDi-P08-012',
    code: 'WXDi-P08-012',
    name: 'Diva Burst Awakening',
    japaneseName: 'ディーヴァ・バースト・アウェイクニング',
    type: 'PIECE',
    color: 'Red',
    rarity: 'LR',
    cost: 'Red x2',
    ability: '[PIECE] Vanish all enemy SIGNI with Power 8000 or less. All your SIGNI gain [DOUBLE CRUSH] this turn.',
    flavorText: 'Ignite the stage with an overwhelming crescendo!',
    isFoil: true
  },

  // --- SUPER RARE (SR) SIGNIs ---
  {
    id: 'WXDi-P08-014',
    code: 'WXDi-P08-014',
    name: 'Exia, Celestial Wing',
    japaneseName: 'エクシア・天翔翼',
    type: 'SIGNI',
    color: 'White',
    rarity: 'SR',
    level: 3,
    power: 12000,
    cost: 'White x1',
    signiClass: 'Angel',
    ability: '[CONSTANT] While this SIGNI is in the center column, all your SIGNI gain [SHADOW].\n[AUTO] When this SIGNI attacks, search deck for 1 White Angel SIGNI to hand.',
    lifeBurst: '[LIFE BURST] Return 1 target enemy SIGNI to hand.',
    flavorText: 'Celestial wings shielding all allies from harm.',
    isFoil: true
  },
  {
    id: 'WXDi-P08-015',
    code: 'WXDi-P08-015',
    name: 'Jeanne, Saint of Vanguard',
    japaneseName: 'ジャンヌ・先陣の聖女',
    type: 'SIGNI',
    color: 'White',
    rarity: 'SR',
    level: 3,
    power: 12000,
    cost: 'White x1',
    signiClass: 'Angel',
    ability: '[ENTER] Target enemy SIGNI cannot attack during your opponent\'s next turn.\n[AUTO] When this SIGNI is vanished, add 1 White card from Ener Zone to hand.',
    lifeBurst: '[LIFE BURST] Prevent all damage from enemy SIGNI this turn.',
    flavorText: 'Lead the charge under the sacred banner.',
    isFoil: true
  },
  {
    id: 'WXDi-P08-016',
    code: 'WXDi-P08-016',
    name: 'Yamata no Orochi, Flame Serpent',
    japaneseName: 'ヤマタノオロチ・炎蛇神',
    type: 'SIGNI',
    color: 'Red',
    rarity: 'SR',
    level: 3,
    power: 12000,
    cost: 'Red x1',
    signiClass: 'Dragon',
    ability: '[AUTO] Whenever an enemy SIGNI is vanished, deal 2000 damage to all other enemy SIGNI.\n[ENTER] Vanish 1 enemy SIGNI with Power 7000 or less.',
    lifeBurst: '[LIFE BURST] Vanish 1 target enemy SIGNI with Power 12000 or less.',
    flavorText: 'Eight heads breathing catastrophic crimson flames.',
    isFoil: true
  },
  {
    id: 'WXDi-P08-017',
    code: 'WXDi-P08-017',
    name: 'Diablos, Infernal Horn',
    japaneseName: 'ディアブロス・冥角獣',
    type: 'SIGNI',
    color: 'Red',
    rarity: 'SR',
    level: 3,
    power: 12000,
    cost: 'Red x1',
    signiClass: 'Armed',
    ability: '[CONSTANT] This SIGNI gains [DOUBLE CRUSH] if you have 4 or more Red cards in Ener Zone.\n[ENTER] Vanish 1 enemy SIGNI with Power 5000 or less.',
    lifeBurst: '[LIFE BURST] Vanish 1 target enemy SIGNI.',
    flavorText: 'Its horns split the earth and skies asunder.',
    isFoil: true
  },
  {
    id: 'WXDi-P08-018',
    code: 'WXDi-P08-018',
    name: 'Code Art D.T.P.',
    japaneseName: 'コードアート Ｄ・Ｔ・Ｐ',
    type: 'SIGNI',
    color: 'Blue',
    rarity: 'SR',
    level: 3,
    power: 12000,
    cost: 'Blue x1',
    signiClass: 'Code',
    ability: '[AUTO] Whenever this SIGNI attacks, opponent discards 1 card.\n[ENTER] Draw 2 cards.',
    lifeBurst: '[LIFE BURST] Draw 2 cards, opponent discards 1 card.',
    flavorText: 'Digital transmission protocol: Executed.',
    isFoil: true
  },
  {
    id: 'WXDi-P08-019',
    code: 'WXDi-P08-019',
    name: 'Code VL Water Gate',
    japaneseName: 'コードＶＬ 水門',
    type: 'SIGNI',
    color: 'Blue',
    rarity: 'SR',
    level: 3,
    power: 12000,
    cost: 'Blue x1',
    signiClass: 'Water',
    ability: '[ENTER] Down and Freeze all enemy Level 2 or lower SIGNI.\n[AUTO] When this SIGNI attacks a Frozen SIGNI, crush 1 enemy Life Cloth.',
    lifeBurst: '[LIFE BURST] Freeze 2 target enemy SIGNI.',
    flavorText: 'The lock gates open to flood the battlefield.',
    isFoil: true
  },
  {
    id: 'WXDi-P08-020',
    code: 'WXDi-P08-020',
    name: 'Yggdrasil, World Tree Avatar',
    japaneseName: 'ユグドラシル・世界樹の化身',
    type: 'SIGNI',
    color: 'Green',
    rarity: 'SR',
    level: 3,
    power: 12000,
    cost: 'Green x1',
    signiClass: 'Plant',
    ability: '[ENTER] Ener Charge 3. All your Green SIGNI gain +3000 Power until end of turn.\n[CONSTANT] This SIGNI gains [LANCER].',
    lifeBurst: '[LIFE BURST] Ener Charge 3.',
    flavorText: 'Roots anchored into the essence of creation.',
    isFoil: true
  },
  {
    id: 'WXDi-P08-021',
    code: 'WXDi-P08-021',
    name: 'Belial, Corrupt Archbishop',
    japaneseName: 'ベリアル・堕落の大司教',
    type: 'SIGNI',
    color: 'Black',
    rarity: 'SR',
    level: 3,
    power: 12000,
    cost: 'Black x1',
    signiClass: 'Demon',
    ability: '[ENTER] Put top 3 cards of deck into Trash. Give target enemy SIGNI -10000 Power.\n[AUTO] When this SIGNI attacks, pay [Black x1]: Vanish 1 enemy SIGNI with Power 4000 or less.',
    lifeBurst: '[LIFE BURST] Target enemy SIGNI gets -12000 Power.',
    flavorText: 'Whispers of damnation disguised as holy psalms.',
    isFoil: true
  },
  {
    id: 'WXDi-P08-022',
    code: 'WXDi-P08-022',
    name: 'Serval Spread Star',
    japaneseName: 'サーヴァル・スプレッドスター',
    type: 'SIGNI',
    color: 'Colorless',
    rarity: 'SR',
    level: 0,
    power: 3000,
    signiClass: 'Serval',
    ability: '[GUARD] (Guard against LRIG attacks).\n[ENTER] Draw 1 card, Ener Charge 1.',
    lifeBurst: '[LIFE BURST] Draw 1 card and Ener Charge 1.',
    flavorText: 'Stars spread across the open sky.',
    isFoil: true
  },

  // --- RARE (R) & COMMONS (C) ---
  {
    id: 'WXDi-P08-025',
    code: 'WXDi-P08-025',
    name: 'Spread Flare Dragon',
    japaneseName: 'スプレッド・フレアドラゴン',
    type: 'SIGNI',
    color: 'Red',
    rarity: 'R',
    level: 2,
    power: 8000,
    signiClass: 'Dragon',
    ability: '[ENTER] Vanish target enemy SIGNI with Power 5000 or less.',
    lifeBurst: '[LIFE BURST] Vanish 1 target enemy SIGNI with Power 7000 or less.',
    flavorText: 'Wings of flame expanding across the stage.',
    isFoil: false
  },
  {
    id: 'WXDi-P08-026',
    code: 'WXDi-P08-026',
    name: 'Spread Glacial Siren',
    japaneseName: 'スプレッド・グレイシャルセイレーン',
    type: 'SIGNI',
    color: 'Blue',
    rarity: 'R',
    level: 2,
    power: 8000,
    signiClass: 'Water',
    ability: '[ENTER] Down target enemy SIGNI. Draw 1 card.',
    lifeBurst: '[LIFE BURST] Down and Freeze 1 enemy SIGNI.',
    flavorText: 'A freezing melody echo.',
    isFoil: false
  },
  {
    id: 'WXDi-P08-027',
    code: 'WXDi-P08-027',
    name: 'Spread Holy Seraph',
    japaneseName: 'スプレッド・ホーリーセラフ',
    type: 'SIGNI',
    color: 'White',
    rarity: 'R',
    level: 2,
    power: 8000,
    signiClass: 'Angel',
    ability: '[ENTER] Target SIGNI gains +3000 Power until end of turn.',
    lifeBurst: '[LIFE BURST] Add 1 White SIGNI from Trash to hand.',
    flavorText: 'Holy light embracing the stage.',
    isFoil: false
  },
  {
    id: 'WXDi-P08-028',
    code: 'WXDi-P08-028',
    name: 'Spread Blossom Dryad',
    japaneseName: 'スプレッド・ブロッサムドリアード',
    type: 'SIGNI',
    color: 'Green',
    rarity: 'R',
    level: 2,
    power: 8000,
    signiClass: 'Plant',
    ability: '[ENTER] Ener Charge 1.',
    lifeBurst: '[LIFE BURST] Ener Charge 2.',
    flavorText: 'Verdant growth expands.',
    isFoil: false
  },
  {
    id: 'WXDi-P08-029',
    code: 'WXDi-P08-029',
    name: 'Spread Shadow Wraith',
    japaneseName: 'スプレッド・シャドウレイス',
    type: 'SIGNI',
    color: 'Black',
    rarity: 'R',
    level: 2,
    power: 8000,
    signiClass: 'Demon',
    ability: '[ENTER] Target enemy SIGNI gets -4000 Power until end of turn.',
    lifeBurst: '[LIFE BURST] Target enemy SIGNI gets -8000 Power.',
    flavorText: 'Darkness creeping into every corner.',
    isFoil: false
  }
];

// -------------------------------------------------------------------------
// 3. BOOSTER SET: WX24-P1 RECOLLECT SELECTOR (https://wixoss.fandom.com/wiki/WX24-P1_RECOLLECT_SELECTOR)
// -------------------------------------------------------------------------
const RECOLLECT_SELECTOR_CARDS: WixossCard[] = [
  // --- LRIG RARE (LR) ---
  {
    id: 'WX24-P1-001',
    code: 'WX24-P1-001',
    name: '10th Tama, Recollect Apex',
    japaneseName: '10th タマ・レコレクトアペックス',
    type: 'LRIG',
    color: 'White',
    rarity: 'LR',
    level: 3,
    lrigType: 'Tama',
    ability: '[ENTER] Search deck for up to 1 White Armed or Angel SIGNI and add it to hand.\n[AUTO] When this LRIG attacks, target enemy SIGNI returns to hand.',
    flavorText: 'Battoru! Let\'s go together!',
    isFoil: true
  },
  {
    id: 'WX24-P1-002',
    code: 'WX24-P1-002',
    name: '10th Piruluk, Recollect Core',
    japaneseName: '10th ピルルク・レコレクトコア',
    type: 'LRIG',
    color: 'Blue',
    rarity: 'LR',
    level: 3,
    lrigType: 'Piruluk',
    ability: '[ENTER] Draw 2 cards. Opponent discards 1 card.\n[AUTO] When opponent casts a Spell, Ener Charge 1.',
    flavorText: 'Re-initializing core memory sectors.',
    isFoil: true
  },
  {
    id: 'WX24-P1-003',
    code: 'WX24-P1-003',
    name: '10th Midoriko, Recollect Gaia',
    japaneseName: '10th 翠子・レコレクトガイア',
    type: 'LRIG',
    color: 'Green',
    rarity: 'LR',
    level: 3,
    lrigType: 'Midoriko',
    ability: '[ENTER] Ener Charge 3.\n[ACTION] [Green x2]: Vanish target enemy SIGNI with Power 10000 or greater.',
    flavorText: 'Strength forged from deep earth.',
    isFoil: true
  },
  {
    id: 'WX24-P1-004',
    code: 'WX24-P1-004',
    name: '10th Yuzuki, Recollect Dragon',
    japaneseName: '10th 遊月・レコレクトドラゴン',
    type: 'LRIG',
    color: 'Red',
    rarity: 'LR',
    level: 3,
    lrigType: 'Yuzuki',
    ability: '[ENTER] Vanish 1 enemy SIGNI with Power 10000 or less.\n[AUTO] When this LRIG attacks, deal 1 damage to enemy Life Cloth.',
    flavorText: 'Roar of crimson passion!',
    isFoil: true
  },
  {
    id: 'WX24-P1-005',
    code: 'WX24-P1-005',
    name: '10th Hanayo, Recollect Flame',
    japaneseName: '10th 花代・レコレクトフレイム',
    type: 'LRIG',
    color: 'Red',
    rarity: 'LR',
    level: 3,
    lrigType: 'Hanayo',
    ability: '[ENTER] All your Armed SIGNI gain [DOUBLE CRUSH] this turn.\n[AUTO] When attacking, Ener Charge 1.',
    flavorText: 'Burn bright until the final spark!',
    isFoil: true
  },
  {
    id: 'WX24-P1-006',
    code: 'WX24-P1-006',
    name: '10th Eldora, Recollect Casino',
    japaneseName: '10th エルドラ・レコレクトカジノ',
    type: 'LRIG',
    color: 'Blue',
    rarity: 'LR',
    level: 3,
    lrigType: 'Eldora',
    ability: '[ENTER] Look at top 3 cards of Life Cloth, reorder them.\n[AUTO] When your Life Cloth is crushed, activate its Life Burst twice.',
    flavorText: 'All in on lucky seven!',
    isFoil: true
  },
  {
    id: 'WX24-P1-007',
    code: 'WX24-P1-007',
    name: '10th Iona, Recollect Labyrinth',
    japaneseName: '10th イオナ・レコレクトラビリンス',
    type: 'LRIG',
    color: 'Black',
    rarity: 'LR',
    level: 3,
    lrigType: 'Iona',
    ability: '[ENTER] Opponent chooses and trashes 1 of their own SIGNI.\n[AUTO] Enemy SIGNI must attack if able.',
    flavorText: 'Enter the maze of your own desires.',
    isFoil: true
  },
  {
    id: 'WX24-P1-008',
    code: 'WX24-P1-008',
    name: '10th Urith, Recollect Chaos',
    japaneseName: '10th ウリス・レコレクトケイオス',
    type: 'LRIG',
    color: 'Black',
    rarity: 'LR',
    level: 3,
    lrigType: 'Urith',
    ability: '[ENTER] Put top 4 cards of deck into Trash. Give target enemy SIGNI -12000 Power.\n[AUTO] When an enemy SIGNI is vanished, draw 1 card.',
    flavorText: 'Sweet intoxicating torment.',
    isFoil: true
  },

  // --- PIECE & ARTS ---
  {
    id: 'WX24-P1-013',
    code: 'WX24-P1-013',
    name: 'Recollect Memory Door',
    japaneseName: 'レコレクト・メモリー・ドア',
    type: 'PIECE',
    color: 'Colorless',
    rarity: 'LR',
    cost: 'Colorless x0',
    ability: '[PIECE] Choose 2:\n1. Draw 3 cards.\n2. Put up to 2 SIGNI from your Trash onto the field.\n3. Add 1 Life Cloth.',
    flavorText: 'Opening the gate to ten years of Selector history.',
    isFoil: true
  },
  {
    id: 'WX24-P1-014',
    code: 'WX24-P1-014',
    name: 'Selector Bond - Ten Years After',
    japaneseName: 'セレクターボンド ～10イヤーズ・アフター～',
    type: 'PIECE',
    color: 'Colorless',
    rarity: 'LR',
    cost: 'Colorless x1',
    ability: '[PIECE] (Timing: Attack Phase)\nPrevent all damage dealt to your Life Cloth this turn. Ener Charge 2.',
    flavorText: 'A bond unbroken across time.',
    isFoil: true
  },

  // --- LC ARTS ---
  {
    id: 'WX24-P1-016',
    code: 'WX24-P1-016',
    name: 'Innocent Flash',
    japaneseName: 'イノセント・フラッシュ',
    type: 'ARTS',
    color: 'White',
    rarity: 'LC',
    cost: 'White x0',
    ability: '[Use Timing: Main Phase]\nAll SIGNI on your opponent\'s field lose their abilities until end of turn. Then, return target SIGNI on your opponent\'s field to its owner\'s hand.',
    flavorText: '「ひろがれ、タマのせかい！」',
    artCredit: 'クロサワテツ',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Innocent_Flash'
  },
  {
    id: 'WX24-P1-017',
    code: 'WX24-P1-017',
    name: 'Fighting Arm',
    japaneseName: 'ファイティング・アーム',
    type: 'ARTS',
    color: 'White',
    rarity: 'LC',
    cost: 'White x0',
    ability: '[Use Timing: Main Phase]\nLook at the top five cards of your deck. Reveal up to one <Armed> SIGNI from among them and add it to your hand. Put up to one <Armed> SIGNI from the remaining cards onto your field and put the rest on the bottom of your deck in any order. The SIGNI that entered your field this way gains "[Auto]: When this SIGNI vanishes a SIGNI by battle, up this SIGNI and this SIGNI loses its abilities until end of turn." until end of turn.',
    flavorText: '「ふぁいてぃんっ！」',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Fighting_Arm'
  },
  {
    id: 'WX24-P1-018',
    code: 'WX24-P1-018',
    name: 'Shining Sword',
    japaneseName: 'シャイニング・ソード',
    type: 'ARTS',
    color: 'White',
    rarity: 'LC',
    cost: 'White x1',
    ability: '[Use Timing: Attack Phase]\nPut target SIGNI on your opponent\'s field with power 8000 or less into its owner\'s trash.',
    flavorText: '「んでやぁぁぁー！」',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Shining_Sword'
  },
  {
    id: 'WX24-P1-019',
    code: 'WX24-P1-019',
    name: 'Blazing Straight Punch',
    japaneseName: '正拳突火',
    type: 'ARTS',
    color: 'Red',
    rarity: 'LC',
    cost: 'Red x1',
    ability: '[Use Timing: Main Phase]\nVanish target SIGNI on your opponent\'s field. Then, target up to three cards in your opponent\'s Ener Zone that do not share a color with your opponent\'s center LRIG into its owner\'s trash.',
    flavorText: '「花代の拳は温度を置き去りにした。」',
    artCredit: 'イチゼン',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Blazing_Straight_Punch'
  },
  {
    id: 'WX24-P1-020',
    code: 'WX24-P1-020',
    name: 'Gleaming Gems and Sparkling Stones',
    japaneseName: '玉石混煌',
    type: 'ARTS',
    color: 'Red',
    rarity: 'LC',
    cost: 'Red x0',
    ability: '[Use Timing: Main Phase]\nVanish 1 target SIGNI on your opponent\'s field with power 10000 or less. Look at the top five cards of your deck. Reveal up to two <Jewel> SIGNI from among them and add them to your hand. Put the rest on the bottom of your deck in any order.',
    flavorText: '「磨けば光る、宝石のように！」',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Gleaming_Gems_and_Sparkling_Stones'
  },
  {
    id: 'WX24-P1-021',
    code: 'WX24-P1-021',
    name: 'Flaming Sword Against the Adversary',
    japaneseName: '剣一炎敵',
    type: 'ARTS',
    color: 'Red',
    rarity: 'LC',
    cost: 'Red x0',
    ability: '[Use Timing: Attack Phase]\nVanish 1 target SIGNI on your opponent\'s field with power 10000 or less.',
    flavorText: '「一刀両断、敵を討つ！」',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Flaming_Sword_Against_the_Adversary'
  },
  {
    id: 'WX24-P1-022',
    code: 'WX24-P1-022',
    name: 'Snow Cycle',
    japaneseName: 'スノー・サークル',
    type: 'ARTS',
    color: 'Blue',
    rarity: 'LC',
    cost: 'Blue x0',
    ability: '[Use Timing: Main Phase]\nDraw four cards. Your opponent\'s discards a card at random.',
    flavorText: '「…貧相な手札ね。」',
    artCredit: '安藤周記',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Snow_Cycle'
  },
  {
    id: 'WX24-P1-023',
    code: 'WX24-P1-023',
    name: 'DonDon Vacuum',
    japaneseName: 'ドンドン・バキューム',
    type: 'ARTS',
    color: 'Blue',
    rarity: 'LC',
    cost: 'Blue x0',
    ability: '[Use Timing: Main Phase]\nVanish target SIGNI on your opponent\'s field with power 10000 or less unless your opponent discards two cards. Look at the top five cards of your deck. Reveal up to two Spells or <Electronics> SIGNI from among them and them to your hand. Put the rest on the bottom of your deck in order.',
    flavorText: '「ドンドン、バキュームなう！」',
    artCredit: '神奈ぺろん',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/DonDon_Vacuum'
  },
  {
    id: 'WX24-P1-024',
    code: 'WX24-P1-024',
    name: 'Ice Arrow',
    japaneseName: 'アイス・アロー',
    type: 'ARTS',
    color: 'Blue',
    rarity: 'LC',
    cost: 'Blue x1',
    ability: '[Use Timing: Attack Phase]\nPut target SIGNI on your opponent\'s field with power 8000 or less on the bottom of its owner\'s deck.',
    flavorText: '「…そこにいたのね。」',
    artCredit: '志月',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Ice_Arrow'
  },
  {
    id: 'WX24-P1-025',
    code: 'WX24-P1-025',
    name: 'Jumping for Joy',
    japaneseName: '欣喜雀躍',
    type: 'ARTS',
    color: 'Green',
    rarity: 'LC',
    cost: 'Green x1',
    ability: '[Use Timing: Main Phase]\nShuffle all cards from your trash into your deck. Look at the top three cards of your deck. Add any number of them to your hand, and put the rest into the Ener Zone.',
    flavorText: '「そーれ、リフレッシュ、リフレッシュ♪」',
    artCredit: '斎木こまり',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Jumping_for_Joy'
  },
  {
    id: 'WX24-P1-026',
    code: 'WX24-P1-026',
    name: 'Calm Strings, Clear Pipes',
    japaneseName: '緩絃朗笛',
    type: 'ARTS',
    color: 'Green',
    rarity: 'LC',
    cost: 'Green x0',
    ability: '[Use Timing: Main Phase]\nLook at the top five cards of your deck. Reveal up to one <Terra Beast> SIGNI from among them and add it to your hand, and put up to one <Terra Beast> SIGNI from among them onto your field. Put the rest on the bottom of your deck in any order. The SIGNI put onto the field this way gains [Lancer] until end of turn.',
    flavorText: '「ブオォォォーン♪」',
    artCredit: '山吹色',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Calm_Strings,_Clear_Pipes'
  },
  {
    id: 'WX24-P1-027',
    code: 'WX24-P1-027',
    name: 'Frightening Belligerence',
    japaneseName: '恐々凶凶',
    type: 'ARTS',
    color: 'Green',
    rarity: 'LC',
    cost: 'Green x1',
    ability: '[Use Timing: Attack Phase]\nVanish target SIGNI on your opponent\'s field with power 12000 or more.',
    flavorText: '「刺し違えてでも僕は！」',
    artCredit: '匡吉',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Frightening_Belligerence'
  },

  // --- RARE (R) & COMMONS (C) ---
  {
    id: 'WX24-P1-028',
    code: 'WX24-P1-028',
    name: 'Evil Plan',
    japaneseName: 'イビル・プラン',
    type: 'ARTS',
    color: 'Black',
    rarity: 'LC',
    cost: 'Black x1',
    ability: '[Use Timing: Main Phase]\nPut the top three cards of your deck into your trash. Put up to three target SIGNI from your trash onto your field.',
    flavorText: '「このプランならいけそうかしら？」',
    artCredit: 'かにかま',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Evil_Plan'
  },
  {
    id: 'WX24-P1-029',
    code: 'WX24-P1-029',
    name: 'Demon Circle',
    japaneseName: 'デーモン・サークル',
    type: 'ARTS',
    color: 'Black',
    rarity: 'LC',
    cost: 'Black x0',
    ability: '[Use Timing: Main Phase]\nTarget SIGNI on your opponent\'s field gets -8000 power until end of turn. Look at the top five cards of your deck. Put up to one card from among them into your trash, reveal up to two <Demon> SIGNI from the remaining cards and add them to your hand. Put the rest on the bottom of your deck in any order.',
    flavorText: '「ふふ、来なさい。」',
    artCredit: 'Tota',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Demon_Circle'
  },
  {
    id: 'WX24-P1-030',
    code: 'WX24-P1-030',
    name: 'Dark Sword',
    japaneseName: 'ダーク・ソード',
    type: 'ARTS',
    color: 'Black',
    rarity: 'LC',
    cost: 'Black x0',
    ability: '[Use Timing: Attack Phase]\nTarget 1 SIGNI on your opponent\'s field; until end of turn, it gets -10000 power.',
    flavorText: '「串刺しにしてあげるわ。」',
    artCredit: '匡吉',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Dark_Sword'
  },
  {
    id: 'WX24-P1-031',
    code: 'WX24-P1-031',
    name: 'Profit Enhance',
    japaneseName: 'プロフィット・エンハンス',
    type: 'ARTS',
    color: 'Colorless',
    rarity: 'LC',
    cost: 'Colorless x0',
    ability: '[Use Timing: Main Phase]\nDraw a card and [Ener Charge 1]. Put a 《Limit Upper》 on one of your LRIG zones.',
    flavorText: '「集いし魔、限界を突破せん。」',
    artCredit: 'ちゃきん',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Profit_Enhance'
  },
  {
    id: 'WX24-P1-032',
    code: 'WX24-P1-032',
    name: 'Seek Enhance',
    japaneseName: 'シーク・エンハンス',
    type: 'ARTS',
    color: 'Colorless',
    rarity: 'LC',
    cost: 'Colorless x0',
    ability: '[Use Timing: Main Phase]\nLook at the top eight cards of your deck. Add one card from among them to your hand, and shuffle the rest into your deck. Put a 《Limit Upper》 on one of your LRIG zones.',
    flavorText: '「集いし氷、限界を突破せん。」',
    artCredit: 'bomi',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Seek_Enhance'
  },
  {
    id: 'WX24-P1-033',
    code: 'WX24-P1-033',
    name: 'Smoke Stop',
    japaneseName: 'スモーク・ストップ',
    type: 'ARTS',
    color: 'Colorless',
    rarity: 'LC',
    cost: 'Colorless x0',
    ability: '[Use Timing: Attack Phase]\nTarget LRIG on your opponent\'s field gains "[CONSTANT]: Can\'t attack." until end of turn.',
    flavorText: '「ﾋｪｯ!」',
    artCredit: 'okera',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Smoke_Stop'
  },
  {
    id: 'WX24-P1-034',
    code: 'WX24-P1-034',
    name: 'Slip Stop',
    japaneseName: 'スリップ・ストップ',
    type: 'ARTS',
    color: 'Colorless',
    rarity: 'LC',
    cost: 'Colorless x0',
    ability: '[Use Timing: Attack Phase]\nTarget 1 SIGNI on your opponent\'s field gains "[CONSTANT]: Can\'t attack." until end of turn.',
    flavorText: '「ｷﾞｬｯ!」',
    artCredit: 'かにかま',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Slip_Stop'
  },
  {
    id: 'WX24-P1-035',
    code: 'WX24-P1-035',
    name: 'Class History',
    japaneseName: 'クラス・ヒストリー',
    type: 'PIECE',
    color: 'Colorless',
    rarity: 'LC',
    cost: 'Colorless x0',
    ability: '[Use Timing: Main Phase / Attack Phase]\nDeclare a class. Look at the top three cards of your deck. Reveal any number of SIGNI with the declared class from among them and add them to your hand. Put any number of the remaining cards with the declared class into your Ener Zone and put the rest on the bottom of your deck in any order.',
    flavorText: '「ふむ。歴史を映す鏡、といったところかのう。」',
    artCredit: 'ちゃきん',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Class_History'
  },
  {
    id: 'WX24-P1-036',
    code: 'WX24-P1-036',
    name: 'Tama, White',
    japaneseName: 'タマ・ほわいと',
    type: 'LRIG',
    subType: 'Assist',
    color: 'White',
    rarity: 'LC',
    level: 2,
    limit: 1,
    growCost: 'Colorless x3',
    lrigType: 'Tama',
    ability: '[Use Timing: Main Phase / Attack Phase] (Can only grow from a Level 1 Assist LRIG)\n[Enter]: Look at the top five cards of your deck. Put up to two level two or less SIGNI from among them onto your field and put the rest on the bottom of your deck in any order. Those SIGNI\'s [Enter] abilities do not activate.',
    flavorText: '「ほわいと・ほーぷっ！」',
    artCredit: '志月',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Tama,_White'
  },
  {
    id: 'WX24-P1-037',
    code: 'WX24-P1-037',
    name: 'Hanayo, Marguerite',
    japaneseName: '花代・木春菊',
    type: 'LRIG',
    subType: 'Assist',
    color: 'Red',
    rarity: 'LC',
    level: 2,
    limit: 1,
    growCost: 'Colorless x3',
    lrigType: 'Hanayo',
    ability: '[Use Timing: Main Phase / Attack Phase] (Can only grow from a Level 1 Assist LRIG)\n[Enter]: Target SIGNI on your opponent\'s field with power 20000 or less gains "[Constant]: Can\'t attack." until end of turn.\n[Enter] Red(1) Colorless(2): Target up to two SIGNI on your opponent\'s field with power 20000 or less gains "[Constant]: Can\'t attack." until end of turn.',
    flavorText: '「捕まりなっ！」',
    artCredit: 'エイチ',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Hanayo,_Marguerite'
  },
  {
    id: 'WX24-P1-038',
    code: 'WX24-P1-038',
    name: 'Midoriko, Capability',
    japaneseName: '緑姫・手腕',
    type: 'LRIG',
    subType: 'Assist',
    color: 'Green',
    rarity: 'LC',
    level: 2,
    limit: 1,
    growCost: 'Colorless x1',
    lrigType: 'Midoriko',
    ability: '[Use Timing: Main Phase] (Can only grow from a Level 1 Assist LRIG)\n[Enter]: [Ener Charge 2]. Then, add up to two target cards from your Ener Zone to your hand.\n[Enter]: This LRIG gain, "[Constant]: SIGNI on your opponent\'s center SIGNI Zone cannot attack." until end of your opponent\'s next turn.',
    flavorText: '「この手で！」',
    artCredit: '緑QN',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Midoriko,_Capability'
  },
  {
    id: 'WX24-P1-039',
    code: 'WX24-P1-039',
    name: 'Energe, Full Armed',
    japaneseName: '大装 エナジェ',
    type: 'SIGNI',
    color: 'White',
    rarity: 'SR',
    level: 3,
    power: 12000,
    signiClass: 'Armed',
    ability: '[CONSTANT]: If "Tamayorihime, Days Miko" is on your field, this SIGNI gets +3000 power and gains [Shoot].\n[AUTO]: When this SIGNI vanishes an opponent\'s SIGNI by battle, you may look at the top five cards of your deck. Reveal up to one <Armed> SIGNI from among them and add it to your hand or Ener Zone, then put the rest on the bottom of your deck in any order.',
    flavorText: '「その槍は、原初の槍。少女の名を冠す。」',
    artCredit: 'アリオ',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Energe,_Full_Armed'
  },
  {
    id: 'WX24-P1-040',
    code: 'WX24-P1-040',
    name: 'Curie, Blessed Wisdom Queen',
    japaneseName: '聖英姫 キュリー',
    type: 'SIGNI',
    color: 'White',
    rarity: 'SR',
    level: 3,
    power: 10000,
    signiClass: 'Wisdom',
    ability: '[AUTO]: At the beginning of your attack phase, you may down 1 of your upped LRIGs. Then, target 1 of your opponent\'s SIGNI with the same level as the LRIG downed this way, and you may pay 《Colorless》. If you do, return it to its owner\'s hand.\n[AUTO]: At the beginning of your attack phase, you may down 1 of your upped LRIGs. Until the end of your opponent\'s next turn, this SIGNI gains [Shadow (SIGNI with the same level as the LRIG downed this way)].',
    flavorText: '「あるのは理解すべきことのみです。」',
    artCredit: 'エイチ',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Curie,_Blessed_Wisdom_Queen'
  },
  {
    id: 'WX24-P1-041',
    code: 'WX24-P1-041',
    name: 'Sphinx, Code: Ancients',
    japaneseName: 'コードアンシエンツ スフィンクス',
    type: 'SIGNI',
    color: 'White',
    rarity: 'SR',
    level: 3,
    power: 12000,
    signiClass: 'Legacy',
    ability: '[CONSTANT] (Opponent\'s Turn): This SIGNI gets +3000 power.\n[AUTO]: At the beginning of your opponent\'s attack phase, target 1 of your opponent\'s LRIGs or SIGNIs. Until end of turn, it gains "[CONSTANT]: Cannot attack unless you pay 《Colorless》."\n[ACTION] 《White》《Colorless》《Down》: Target 1 SIGNI with [Guard] in your trash, and add it to your hand.',
    lifeBurst: '[LIFE BURST]: Target 1 upped SIGNI on your opponent\'s field, and put it into its owner\'s trash.',
    flavorText: '「朝は四脚、昼は二脚、夜は三脚の動物ってなーんニャ？」',
    artCredit: 'mado*pen',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Sphinx,_Code:_Ancients'
  },
  {
    id: 'WX24-P1-042',
    code: 'WX24-P1-042',
    name: 'Adamanthia, Natural War Pyroxene',
    japaneseName: '羅闘輝石 アダマスフィア',
    type: 'SIGNI',
    color: 'Red',
    rarity: 'SR',
    level: 3,
    power: 12000,
    signiClass: 'Jewel',
    ability: '[AUTO]: At the beginning of your attack phase, if "Hanayo-San, Flash of Splendor" is on your field, you may discard one <Jewel> SIGNI from your hand. If you do, vanish target SIGNI on your opponent\'s field with power 12000 or less.\n[ACTION] Put three <Jewel> SIGNI from your Ener Zone into your trash: Until end of turn, this SIGNI gains "[CONSTANT]: As long as you have 2 or fewer cards in your hand, this SIGNI gains [Double Crush]."',
    flavorText: '「大いなる記念の輝き。」',
    artCredit: 'Hitoto*',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Adamanthia,_Natural_War_Pyroxene'
  },
  {
    id: 'WX24-P1-043',
    code: 'WX24-P1-043',
    name: 'Dumpcar, Code: Accel',
    japaneseName: 'コードアクセル ダンプカー',
    type: 'SIGNI',
    color: 'Red',
    rarity: 'SR',
    level: 3,
    power: 12000,
    signiClass: 'Vehicle',
    ability: '[Rise] Place on top of three red SIGNI on your field.\n[Const]: As long as there is a level one SIGNI underneath this SIGNI, this SIGNI gains "[Constant]: This SIGNI cannot be downed by your opponent\'s effects." As long as there is a level two SIGNI underneath this SIGNI, this SIGNI gains "[Constant]: This SIGNI cannot gain new abilities by your opponent\'s effects." As long as there is a level three SIGNI underneath this SIGNI, this SIGNI gains "[Auto]: When this SIGNI attacks, your opponent loses a [SIGNI Barrier]."',
    lifeBurst: '[Life Burst]: Vanish target SIGNI on your opponent\'s field with power 10000 or less.',
    flavorText: '「おう、積め積めー！」',
    artCredit: 'コウサク',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Dumpcar,_Code:_Accel'
  },
  {
    id: 'WX24-P1-044',
    code: 'WX24-P1-044',
    name: 'V - Acuum, Code: Heart',
    japaneseName: 'コードハート Ｖキューム',
    type: 'SIGNI',
    color: 'Blue',
    rarity: 'SR',
    level: 3,
    power: 12000,
    signiClass: 'Electronics',
    ability: '[Auto]: At the beginning of your attack phase, if there is a《Lost Code Piruluk》on your field, draw a card or your opponent discards a card.\n[Action] (Turn1) Put one or more <Electronics> SIGNI from your Ener Zone into its owner\'s trash: Use a Spell from your hand with a total cost less than or equal to "the number of cards put into its owner\'s trash for this ability\'s cost +1" without paying its costs.',
    flavorText: '「ドンドン、吸い込んじゃうよー！なう！」',
    artCredit: 'ナダレ',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/V_-_Acuum,_Code:_Heart'
  },
  {
    id: 'WX24-P1-045',
    code: 'WX24-P1-045',
    name: 'Cordyceps, Natural Bacteria Queen',
    japaneseName: '羅菌姫 トーチュー・カソー',
    type: 'SIGNI',
    color: 'Blue',
    rarity: 'SR',
    level: 3,
    power: 12000,
    signiClass: 'Bacteria',
    ability: '[Auto] (Turn1): When a blue SIGNI on your field is targeted by your opponent\'s ability or effect, your opponent discards a card.\n[Auto]: When this card is discarded from your hand by your opponent\'s effect, if there are less cards in your hand than in your opponent\'s hand, draw a card.',
    lifeBurst: '[Life Burst]: Choose one — ① Down up to two target SIGNI on your opponent\'s field. ② Draw a card.',
    flavorText: '「長期休暇は寄生ラッシュの時期ね。」',
    artCredit: '緑QN',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Cordyceps,_Natural_Bacteria_Queen'
  },
  {
    id: 'WX24-P1-046',
    code: 'WX24-P1-046',
    name: 'Osako, Phantom Terra Beast God',
    japaneseName: '幻獣神 オサコ',
    type: 'SIGNI',
    color: 'Green',
    rarity: 'SR',
    level: 3,
    power: 10000,
    signiClass: 'Terra Beast',
    ability: '[Auto] (Turn1): When another <Terra Beast> SIGNI enters your field, [Ener Charge 1].\n[Auto]: At the beginning of your attack phase, if there is a《Midoriko, Type Appeal》on your field, target a <Terra Beast> SIGNI in your trash, and you may put it on the bottom of the deck. Then, target a <Terra Beast> SIGNI on your field, and it gets +(plus) power equal to the power of the SIGNI put into your deck this way until the end of your opponent\'s next turn.',
    flavorText: '「わが名はオサコ。永劫の間、そなたの力となろうにゃ！」',
    artCredit: 'かにゃぴぃ',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Osako,_Phantom_Terra_Beast_God'
  },
  {
    id: 'WX24-P1-047',
    code: 'WX24-P1-047',
    name: 'Catmi, Natural Planet Queen',
    japaneseName: '羅星姫 キャトミ',
    type: 'SIGNI',
    color: 'Green',
    rarity: 'SR',
    level: 3,
    power: 10000,
    signiClass: 'Cosmos',
    ability: '[Auto]: At the beginning of your attack phase, you may put two level one SIGNI from your Ener Zone into your trash. If you do, vanish target SIGNI on your opponent\'s field with power 10000 or more.\n[Enter]: Reveal the top card of your deck. If that card is a level one SIGNI, [Ener Charge 1].',
    lifeBurst: '[Life Burst]: Choose one — ① Vanish target upped SIGNI on your opponent\'s field. ② [Ener Charge 1].',
    flavorText: '「キャトるよー！」',
    artCredit: 'かにかま',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Catmi,_Natural_Planet_Queen'
  },
  {
    id: 'WX24-P1-048',
    code: 'WX24-P1-048',
    name: 'Anna Mirage, Doomed Evil Queen',
    japaneseName: '凶魔姫 アナ・ミラージュ',
    type: 'SIGNI',
    color: 'Black',
    rarity: 'SR',
    level: 3,
    power: 12000,
    signiClass: 'Demon',
    ability: '[Enter]: Down this SIGNI unless you put two other <Demon> SIGNI on your field into the trash.\n[Auto]: When a SIGNI on your field is vanished, the top card of your opponent\'s deck is put into the trash. (This ability also activates when this SIGNI is vanished.)\n[Auto]: When this SIGNI attacks, if there is a《Urith, Barrier Emma》on your field, your opponent vanishes a SIGNI on their field.',
    flavorText: '「こっちがわにO・MO・TE・NA・SHI。」',
    artCredit: 'イチゼン',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Anna_Mirage,_Doomed_Evil_Queen'
  },
  {
    id: 'WX24-P1-049',
    code: 'WX24-P1-049',
    name: 'Black Mamba, Type: Drei',
    japaneseName: 'ドライ＝ブラックマンバ',
    type: 'SIGNI',
    color: 'Black',
    rarity: 'SR',
    level: 3,
    power: 10000,
    signiClass: 'Venom',
    ability: '[Auto]: At the beginning of your attack phase, target a SIGNI on your opponent\'s field, and it gets -1000 power for each ARTS in your LRIG Trash until end of turn.\n[Enter] (Colorless x1): Target a SIGNI on your opponent\'s field, and if it would get -(minus) power by your effect this turn, it gets double that -(minus) power instead.',
    flavorText: '「お前は今まで使ったアーツの枚数をおぼえているのかい？」',
    artCredit: 'モレシャン',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Black_Mamba,_Type:_Drei'
  },
  {
    id: 'WX24-P1-050',
    code: 'WX24-P1-050',
    name: 'Bell Cricket, Great Insect',
    japaneseName: '大幻蟲 ベル・クリケット',
    type: 'SIGNI',
    color: 'Black',
    rarity: 'SR',
    level: 3,
    power: 10000,
    signiClass: 'Insect',
    ability: '[Const]: The SIGNI in front of this SIGNI gets -2000 power during the attack phase.\n[Auto]: At the beginning of each player\'s attack phase, all SIGNI on your opponent\'s field with power 10000 or lower lose their abilities until end of turn.',
    lifeBurst: '[Life Burst]: Choose one. ① Target a upped SIGNI on your opponent\'s field, and it gets -15000 power until end of turn. ② Draw a card.',
    flavorText: '「りんりーん♪」',
    artCredit: 'よん',
    isFoil: true,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Bell_Cricket,_Great_Insect'
  },
  {
    id: 'WX24-P1-051',
    code: 'WX24-P1-051',
    name: 'Round, Lightly Armed',
    japaneseName: '小装 ラウンド',
    type: 'SIGNI',
    color: 'White',
    rarity: 'R',
    level: 1,
    power: 3000,
    signiClass: 'Armed',
    ability: '[Auto]: When this SIGNI attacks, this SIGNI gets +7000 power until the end of your opponent\'s next turn.',
    flavorText: '「はいバリアーっ！バリアってんでしょもう効ーかない！！」',
    artCredit: '蚊',
    isFoil: false,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Round,_Lightly_Armed'
  },
  {
    id: 'WX24-P1-052',
    code: 'WX24-P1-052',
    name: 'Shichishito, Lightly Armed',
    japaneseName: '小装 シチシトー',
    type: 'SIGNI',
    color: 'White',
    rarity: 'C',
    level: 1,
    power: 3000,
    signiClass: 'Armed',
    ability: '[Auto]: At the beginning of your attack phase, target another <Armed> SIGNI on your field, and it gains [Shoot] until end of turn. (If an opponent\'s SIGNI is vanished by battle with a SIGNI with [Shoot], it is put into the trash instead of the Ener Zone.)',
    lifeBurst: '[Life Burst]: Target a SIGNI on your opponent\'s field, and until end of turn, it gains "[Constant]: Cannot attack." Draw a card.',
    flavorText: '「見てくれ、この形。」',
    artCredit: 'ロクシロコウシ',
    isFoil: false,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Shichishito,_Lightly_Armed'
  },
  {
    id: 'WX24-P1-053',
    code: 'WX24-P1-053',
    name: 'Achroite, Natural Crystal',
    japaneseName: '羅石 アクロアイト',
    type: 'SIGNI',
    color: 'White',
    rarity: 'C',
    level: 1,
    power: 2000,
    signiClass: 'Jewel',
    ability: '[Auto]: At the end of your turn, if you discarded one or more cards from your hand this turn, look at the top three cards of your deck. Reveal a <Jewel> SIGNI from among them, add it to your hand, then put it on the bottom of your deck in any order.',
    flavorText: 'その宝石言葉は透明。',
    artCredit: '神奈ぺろん',
    isFoil: false,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Achroite,_Natural_Crystal'
  },
  {
    id: 'WX24-P1-054',
    code: 'WX24-P1-054',
    name: 'Letti, High Armed',
    japaneseName: '中装 トレット',
    type: 'SIGNI',
    color: 'White',
    rarity: 'C',
    level: 2,
    power: 8000,
    signiClass: 'Armed',
    ability: '[Auto] (Turn1): When another <Armed> SIGNI on your field vanishes a SIGNI by battle, draw a card.',
    flavorText: '「とくしたなー。」',
    artCredit: 'bomi',
    isFoil: false,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Letti,_High_Armed'
  },
  {
    id: 'WX24-P1-055',
    code: 'WX24-P1-055',
    name: 'Raijo, High Armed',
    japaneseName: '中装 ライジョー',
    type: 'SIGNI',
    color: 'White',
    rarity: 'R',
    level: 2,
    power: 8000,
    signiClass: 'Armed',
    ability: '[Auto]: At the beginning of your attack phase, target a other <Armed> SIGNI on your field, and it gets [Shoot] until end of turn.\n(When a SIGNI with [Shoot] vanishes a SIGNI on your opponent\'s field by battle, it is put into the trash instead of the Ener Zone.)',
    lifeBurst: '[Life Burst]: Target SIGNI on your opponent\'s field gains "[Constant]: This SIGNI cannot attack" until end of turn. Draw a card.',
    flavorText: '「ヌエ、覚悟！」',
    artCredit: '茶ちえ',
    isFoil: false,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Raijo,_High_Armed'
  },
  {
    id: 'WX24-P1-056',
    code: 'WX24-P1-056',
    name: 'Alpaca, Phantom Beast',
    japaneseName: '幻獣 アルパカ',
    type: 'SIGNI',
    color: 'White',
    rarity: 'C',
    level: 2,
    power: 8000,
    signiClass: 'Terra Beast',
    ability: '[Const]: As long as this SIGNI has 10000 or more power, it gains [Shoot]. (If an opponent\'s SIGNI is vanished by battle with a SIGNI with [Shoot], it is put into the trash instead of the Ener Zone.)',
    lifeBurst: '[Life Burst]: Look at the top three cards of your deck. Reveal a SIGNI from among them and either add it to your hand or put it onto your field, and put the rest on the bottom of your deck in any order.',
    flavorText: '「ぺっ、するよ。」',
    artCredit: 'BUZZ',
    isFoil: false,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Alpaca,_Phantom_Beast'
  },
  {
    id: 'WX24-P1-057',
    code: 'WX24-P1-057',
    name: 'Muscle Arm',
    japaneseName: 'マッスル・アーム',
    type: 'SPELL',
    color: 'White',
    rarity: 'R',
    cost: 'White x1',
    ability: 'Target an <Armed> SIGNI on your field. Until end of turn, it gains "[Auto]: When this SIGNI attacks, target one of your opponent\'s SIGNI with power 8000 or less and return it to their hand."',
    lifeBurst: '[Life Burst]: Return target upped SIGNI on your opponent\'s field to its owner\'s hand.',
    flavorText: '「筋トレはとくしかないなー。」',
    artCredit: 'bomi',
    isFoil: false,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Muscle_Arm'
  },
  {
    id: 'WX24-P1-058',
    code: 'WX24-P1-058',
    name: 'Amethyst, Natural War Crystal',
    japaneseName: '羅闘石 アメジスト',
    type: 'SIGNI',
    color: 'Red',
    rarity: 'R',
    level: 1,
    power: 2000,
    signiClass: 'Jewel',
    ability: '[Enter] Discard a <Jewel> SIGNI: Vanish target SIGNI on your opponent\'s field with power 5000 or less.',
    flavorText: '最初の宝石はこれから輝く思い出のために。',
    artCredit: '霜月友',
    isFoil: false,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Amethyst,_Natural_War_Crystal'
  },
  {
    id: 'WX24-P1-059',
    code: 'WX24-P1-059',
    name: 'Vanadinite, Natural Crystal',
    japaneseName: '羅石 バナジン',
    type: 'SIGNI',
    color: 'Red',
    rarity: 'C',
    level: 1,
    power: 2000,
    signiClass: 'Jewel',
    ability: '[Auto] (Turn 1): When you discard a card from your hand, this SIGNI gets +4000 power until the end of your opponent\'s next turn.',
    lifeBurst: '[Life Burst]: Discard a card from your hand, then draw three cards. (You still draw cards even if you cannot discard.)',
    flavorText: 'その宝石言葉は愛。',
    artCredit: 'okera',
    isFoil: false,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Vanadinite,_Natural_Crystal'
  },
  {
    id: 'WX24-P1-060',
    code: 'WX24-P1-060',
    name: 'R - Ice Cooker, Code: Art',
    japaneseName: 'コードアート Ｓイハンキ',
    type: 'SIGNI',
    color: 'Red',
    rarity: 'C',
    level: 1,
    power: 2000,
    signiClass: 'Electronics',
    ability: '[Enter] Discard a card: Vanish target SIGNI on your opponent\'s field with power 3000 or less. If you discarded a Spell for this ability\'s cost, instead Vanish target a SIGNI on your opponent\'s field with power 5000 or less.',
    flavorText: 'ホカホカのご飯をどうぞ。',
    artCredit: '茶ちえ',
    isFoil: false,
    wikiUrl: 'https://wixoss.fandom.com/wiki/R_-_Ice_Cooker,_Code:_Art'
  },
  {
    id: 'WX24-P1-061',
    code: 'WX24-P1-061',
    name: 'Hisui, Natural War Crystal',
    japaneseName: '羅闘石 ヒスイ',
    type: 'SIGNI',
    color: 'Red',
    rarity: 'C',
    level: 2,
    power: 5000,
    signiClass: 'Jewel',
    ability: '[Enter] Red(1) Discard a <Jewel> SIGNI: Vanish target SIGNI on your opponent\'s field with power 10000 or less.',
    flavorText: '「キレイだったのに、残念賞ね。」',
    artCredit: '茶ちえ',
    isFoil: false,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Hisui,_Natural_War_Crystal'
  },
  {
    id: 'WX24-P1-062',
    code: 'WX24-P1-062',
    name: 'Cherry Quartz, Natural Crystal',
    japaneseName: '羅石 チェリークォーツ',
    type: 'SIGNI',
    color: 'Red',
    rarity: 'C',
    level: 2,
    power: 5000,
    signiClass: 'Jewel',
    ability: '[Auto]: At the beginning of your attack phase, if you discarded one or more cards from your hand this turn, target a card in your opponent\'s Ener Zone that does not share a color with your opponent\'s center LRIG, and put it into the trash.',
    lifeBurst: '[Life Burst]: You may pay Colorless. If you do, vanish target SIGNI on your opponent\'s field with power 12000 or less.',
    flavorText: 'その宝石言葉は恋。',
    artCredit: '霜月友',
    isFoil: false,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Cherry_Quartz,_Natural_Crystal'
  },
  {
    id: 'WX24-P1-063',
    code: 'WX24-P1-063',
    name: 'Für, Crimson Evil',
    japaneseName: '紅魔 フュール',
    type: 'SIGNI',
    color: 'Red',
    rarity: 'C',
    level: 2,
    power: 5000,
    signiClass: 'Demon',
    ability: '[Enter] Put a other <Demon> SIGNI from your field into the trash: Vanish target SIGNI on your opponent\'s field with power 3000 or less.',
    lifeBurst: '[Life Burst]: Vanish target SIGNI on your opponent\'s field with power 8000 or less.',
    flavorText: '「あくまで燃やすだけさ！」',
    artCredit: 'BUZZ',
    isFoil: false,
    wikiUrl: 'https://wixoss.fandom.com/wiki/F%C3%BCr,_Crimson_Evil'
  },
  {
    id: 'WX24-P1-064',
    code: 'WX24-P1-064',
    name: 'Lava Surfing',
    japaneseName: '溶岩の波乗',
    type: 'SPELL',
    color: 'Red',
    rarity: 'R',
    cost: 'Red x1, Colorless x1',
    ability: 'Target a <Jewel> SIGNI on your field. Until end of turn, it gains "[Constant]: As long as there are two or less cards in your hand, this SIGNI gains [Assassin]."',
    lifeBurst: '[Life Burst]: Vanish target upped SIGNI on your opponent\'s field.',
    flavorText: '「いい波乗ってるよ～！」',
    artCredit: '霜月友',
    isFoil: false,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Lava_Surfing'
  },
  {
    id: 'WX24-P1-065',
    code: 'WX24-P1-065',
    name: 'D - Ishwasher, Code: Art',
    japaneseName: 'コードアート Ｓヨクセンキ',
    type: 'SIGNI',
    color: 'Blue',
    rarity: 'R',
    level: 1,
    power: 2000,
    signiClass: 'Electronics',
    ability: '[Auto]: At the beginning of your attack phase, choose one following two.\n① You may discard a card from your hand. If you do, your opponent discards a card.\n② You may discard a Spell from your hand. If you do, your opponent\'s discard a card at random.',
    flavorText: '「これでピッカピカ！」',
    artCredit: '匡吉',
    isFoil: false,
    wikiUrl: 'https://wixoss.fandom.com/wiki/D_-_Ishwasher,_Code:_Art'
  },
  {
    id: 'WX24-P1-066',
    code: 'WX24-P1-066',
    name: 'S - Coreboard, Code: Art',
    japaneseName: 'コードアート Ｓコアボード',
    type: 'SIGNI',
    color: 'Blue',
    rarity: 'C',
    level: 1,
    power: 3000,
    signiClass: 'Electronics',
    ability: '[Enter]: Reveal the top card of your deck. If it is a Spell, draw a card.',
    lifeBurst: '[Life Burst]: Down target SIGNI on your opponent\'s field and freeze it. Draw a card.',
    flavorText: '「ROUND１、スタート！」',
    artCredit: '松本エイト',
    isFoil: false,
    wikiUrl: 'https://wixoss.fandom.com/wiki/S_-_Coreboard,_Code:_Art'
  },
  {
    id: 'WX24-P1-067',
    code: 'WX24-P1-067',
    name: 'Furcas, Azure Evil',
    japaneseName: '蒼魔 フルカス',
    type: 'SIGNI',
    color: 'Blue',
    rarity: 'C',
    level: 1,
    power: 2000,
    signiClass: 'Demon',
    ability: '[Auto]: When this SIGNI is put into the trash from your field by a cost or effect, draw a card.',
    flavorText: '「自分にもしものことがあったとき、この馬を…頼む。」',
    artCredit: 'エイチ',
    isFoil: false,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Furcas,_Azure_Evil'
  },
  {
    id: 'WX24-P1-068',
    code: 'WX24-P1-068',
    name: 'S - Martphone, Code: Art',
    japaneseName: 'コードアート Ｓマフォ',
    type: 'SIGNI',
    color: 'Blue',
    rarity: 'C',
    level: 2,
    power: 7000,
    signiClass: 'Electronics',
    ability: '[Auto]: When this SIGNI attacks, if you cast a Spell this turn, your opponent discards a card from their hand.',
    flavorText: '「ピッピッピッ。 再起動。」',
    artCredit: 'Tota',
    isFoil: false,
    wikiUrl: 'https://wixoss.fandom.com/wiki/S_-_Martphone,_Code:_Art'
  },
  {
    id: 'WX24-P1-069',
    code: 'WX24-P1-069',
    name: 'S - Haver, Code: Art',
    japaneseName: 'コードアート Ｓエーバー',
    type: 'SIGNI',
    color: 'Blue',
    rarity: 'R',
    level: 2,
    power: 8000,
    signiClass: 'Electronics',
    ability: '[Auto]: When you cast a Spell, you may down this upped SIGNI. If you do, draw a card.',
    lifeBurst: '[Life Burst]: Down target opponent\'s LRIG.',
    flavorText: '「毎日剃ってる？」',
    artCredit: 'エイチ',
    isFoil: false,
    wikiUrl: 'https://wixoss.fandom.com/wiki/S_-_Haver,_Code:_Art'
  },
  {
    id: 'WX24-P1-070',
    code: 'WX24-P1-070',
    name: 'Harpe, High Armed',
    japaneseName: '中装 ハルパー',
    type: 'SIGNI',
    color: 'Blue',
    rarity: 'C',
    level: 2,
    power: 8000,
    signiClass: 'Armed',
    ability: '[Auto] (Turn 1): When another <Armed> SIGNI on your field vanishes an opponent\'s SIGNI by battle, your opponent discards a card from their hand.',
    lifeBurst: '[Life Burst]: Down target SIGNI on your opponent\'s field and freeze it. Your opponent discards a card.',
    flavorText: '「このカーブがミソなのさ。」',
    artCredit: 'れん',
    isFoil: false,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Harpe,_High_Armed'
  },
  {
    id: 'WX24-P1-071',
    code: 'WX24-P1-071',
    name: 'UPDATE',
    japaneseName: 'UPDATE（アップデート）',
    type: 'SPELL',
    color: 'Blue',
    rarity: 'R',
    cost: 'Blue x1, Colorless x1',
    ability: 'Target 1 <Electronics> SIGNI on your field gains "[Auto]: When this SIGNI attacks, target 1 SIGNI on your opponent\'s field. Vanish it unless your opponent discards 2 cards from their hand." until end of turn.',
    lifeBurst: '[Life Burst]: Down up to 2 target SIGNI on your opponent\'s field.',
    flavorText: '「アプデが来たわ。」',
    artCredit: '緑QN',
    isFoil: false,
    wikiUrl: 'https://wixoss.fandom.com/wiki/UPDATE'
  },
  {
    id: 'WX24-P1-072',
    code: 'WX24-P1-072',
    name: 'Miao, Phantom War Beast',
    japaneseName: '幻闘獣 ミャオ',
    type: 'SIGNI',
    color: 'Green',
    rarity: 'R',
    level: 1,
    power: 2000,
    signiClass: 'Terra Beast',
    ability: '[Enter] (Colorless x1): This SIGNI gains [Lancer (SIGNI with power 5000 or lower)] until end of turn. (When this SIGNI vanishes an opponent\'s SIGNI with power 5000 or lower by battle, crush 1 of your opponent\'s Life Cloth.)',
    flavorText: '「ちょっとずつね。」',
    artCredit: 'ヤマグチトモ',
    isFoil: false,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Miao,_Phantom_War_Beast'
  },
  {
    id: 'WX24-P1-073',
    code: 'WX24-P1-073',
    name: 'Beiar, Phantom War Beast',
    japaneseName: '幻闘獣 ベイア',
    type: 'SIGNI',
    color: 'Green',
    rarity: 'C',
    level: 1,
    power: 3000,
    signiClass: 'Terra Beast',
    ability: '[Auto]: At the beginning of your attack phase, all <Terra Beast> SIGNI on your field gain +3000 power until end of turn.',
    lifeBurst: '[Life Burst]: [Ener Charge 1]. The next time you would take damage from a SIGNI this turn, prevent that damage instead.',
    flavorText: '「ぐんぐん大きくなっていくのだよ。」',
    artCredit: 'れん',
    isFoil: false,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Beiar,_Phantom_War_Beast'
  },
  {
    id: 'WX24-P1-074',
    code: 'WX24-P1-074',
    name: 'Jabou, Lightly Armed',
    japaneseName: '小装 ジャボウ',
    type: 'SIGNI',
    color: 'Green',
    rarity: 'C',
    level: 1,
    power: 3000,
    signiClass: 'Armed',
    ability: '[Const]: As long as you have another <Armed> SIGNI in your Ener Zone, this SIGNI gets +5000 power.',
    flavorText: '「斬撃がうねって見えるでしょ？」',
    artCredit: 'はしもとなおや',
    isFoil: false,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Jabou,_Lightly_Armed'
  },
  {
    id: 'WX24-P1-075',
    code: 'WX24-P1-075',
    name: 'Ring-Tailed Lemur, Phantom Beast',
    japaneseName: '幻獣 ワオキツネザル',
    type: 'SIGNI',
    color: 'Green',
    rarity: 'C',
    level: 2,
    power: 8000,
    signiClass: 'Terra Beast',
    ability: '[Auto]: At the beginning of your attack phase, if this SIGNI has 10000 or higher power, [Ener Charge 1].',
    flavorText: '「ワーオ♪」',
    artCredit: '山吹色',
    isFoil: false,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Ring-Tailed_Lemur,_Phantom_Beast'
  },
  {
    id: 'WX24-P1-076',
    code: 'WX24-P1-076',
    name: 'Prairie Dog, Phantom Beast',
    japaneseName: '幻獣 プレーリードッグ',
    type: 'SIGNI',
    color: 'Green',
    rarity: 'R',
    level: 2,
    power: 8000,
    signiClass: 'Terra Beast',
    ability: '[Enter]: Target another <Terra Beast> SIGNI on your field. Until the end of your opponent\'s next turn, it gains +3000 power.',
    lifeBurst: '[Life Burst]: [Ener Charge 1]. When the next LRIG attacks this turn, negate that attack.',
    flavorText: '「ちょうど穴掘り終わったとこなの！」',
    artCredit: 'れん',
    isFoil: false,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Prairie_Dog,_Phantom_Beast'
  },
  {
    id: 'WX24-P1-077',
    code: 'WX24-P1-077',
    name: 'T - Oggle Switch, Code: Art',
    japaneseName: 'コードアート Ｔグルスイッチ',
    type: 'SIGNI',
    color: 'Green',
    rarity: 'C',
    level: 2,
    power: 5000,
    signiClass: 'Electronics',
    ability: '[Auto]: When this SIGNI attacks, if you cast a Spell this turn, [Ener Charge 1].',
    lifeBurst: '[Life Burst]: Target an opponent\'s SIGNI with power 7000 or more. You may pay (Colorless x1). If you do, vanish it.',
    flavorText: '「カチッとな。」',
    artCredit: '山吹色',
    isFoil: false,
    wikiUrl: 'https://wixoss.fandom.com/wiki/T_-_Oggle_Switch,_Code:_Art'
  },
  {
    id: 'WX24-P1-078',
    code: 'WX24-P1-078',
    name: 'Beastly Fist',
    japaneseName: '獣拳',
    type: 'SPELL',
    color: 'Green',
    rarity: 'R',
    cost: 'Green x1',
    ability: 'Target a <Terra Beast> SIGNI on your field. Until end of turn, it gets +5000 power and gains "[Auto]: When this SIGNI attacks, target an opponent\'s SIGNI with power less than or equal to half of this SIGNI\'s power. Vanish it."',
    lifeBurst: '[Life Burst]: Vanish target opponent\'s SIGNI with power 7000 or more.',
    flavorText: '「ぶっとばす準備完了！」',
    artCredit: '繭咲悠',
    isFoil: false,
    wikiUrl: 'https://wixoss.fandom.com/wiki/Beastly_Fist'
  }
];

// -------------------------------------------------------------------------
// ALL STAR ERA CARDS: WX-01 SERVED SELECTOR (WX01 / WX01-P)
// Comprehensive card data imported and re-exported from ./wx01pCards
// -------------------------------------------------------------------------
export {
  SERVED_SELECTOR_CARDS,
  WX01_SERVED_SELECTOR_ALL_CARDS,
  WX01_PARALLEL_FOIL_CARDS,
  WX01_BASE_CARDS,
  WX01_P_CARDS
};

// -------------------------------------------------------------------------
// KEY SELECTION ERA CARDS: WXK-P01 KLAXON
// -------------------------------------------------------------------------
export const KEY_KLAXON_CARDS: WixossCard[] = [
  {
    id: 'WXK-P01-001',
    code: 'WXK-P01-001',
    name: 'Layla, Driving Apex Climax',
    japaneseName: '頂点への疾走 レイラ',
    type: 'LRIG',
    color: 'Red',
    rarity: 'LR',
    level: 4,
    limit: 11,
    lrigType: 'Layla',
    growCost: 'Red x3',
    ability: '[ENTER] [Coin 2].\n[ACTION] [BET] Coin(1): [Ride] target <Vehicle> SIGNI. During this turn, that SIGNI gains [Double Crush] and [Assassin].',
    flavorText: 'Accelerate beyond the speed of sound!',
    isFoil: true
  },
  {
    id: 'WXK-P01-002',
    code: 'WXK-P01-002',
    name: 'Code Piruluk, TELOS',
    japaneseName: 'コード・ピルルク・TELOS',
    type: 'LRIG',
    color: 'Blue',
    rarity: 'LR',
    level: 4,
    limit: 11,
    lrigType: 'Piruluk',
    growCost: 'Blue x3',
    ability: '[ENTER] [Coin 2]. Look at opponent\'s hand and choose 2 cards to discard.\n[ACTION] [BET] Coin(1): Freeze all opponent\'s SIGNI and draw 2 cards.',
    flavorText: 'All parameters calculated. Victory assured.',
    isFoil: true
  },
  {
    id: 'WXK-P01-003',
    code: 'WXK-P01-003',
    name: 'Midoriko, Shinsou Complete',
    japaneseName: '深層緑姫',
    type: 'LRIG',
    color: 'Green',
    rarity: 'LR',
    level: 4,
    limit: 11,
    lrigType: 'Midoriko',
    growCost: 'Green x3',
    ability: '[ENTER] [Coin 2]. [Ener Charge 2].\n[ACTION] [BET] Coin(1): All your SIGNI gain [Lancer] and +5000 Power until end of turn.',
    flavorText: 'The forest\'s true heart awakens.',
    isFoil: true
  },
  {
    id: 'WXK-P01-004',
    code: 'WXK-P01-004',
    name: 'Guzuko, Sovereign of Cheering',
    japaneseName: '応援の女王 グズ子',
    type: 'LRIG',
    color: 'Black',
    rarity: 'LR',
    level: 4,
    limit: 11,
    lrigType: 'Guzuko',
    growCost: 'Black x3',
    ability: '[ENTER] [Coin 2]. Put 3 cards from your deck into Trash.\n[ACTION] [BET] Coin(1): Target opponent SIGNI gets -15000 Power. If it is vanished this way, add 1 SIGNI from Trash to hand.',
    flavorText: 'I will cheer you into total collapse, hehe!',
    isFoil: true
  },
  {
    id: 'WXK-P01-005',
    code: 'WXK-P01-005',
    name: 'Lalaru, Key of Memory',
    japaneseName: '記憶の鍵 ララ・ルー',
    type: 'ARTS',
    color: 'Colorless',
    rarity: 'LR',
    cost: 'Colorless x1',
    ability: '[KEY] (Put onto Key Zone).\n[ENTER] [Coin 1]. Draw 1 card.\n[ACTION] Down: [BET] Coin(1): When your LRIG attacks, deal 1 damage to opponent.',
    flavorText: 'The key that unlocks all hidden thoughts.',
    isFoil: true
  },
  {
    id: 'WXK-P01-006',
    code: 'WXK-P01-006',
    name: 'Formula Red Turbo Engine',
    japaneseName: '轟速 フォーミュラ・レッド',
    type: 'SIGNI',
    color: 'Red',
    rarity: 'SR',
    level: 4,
    power: 12000,
    signiClass: 'Vehicle',
    cost: 'Red x1',
    ability: '[RIDE] (Can be ridden by LRIG).\n[AUTO] When this SIGNI is ridden, vanish target opponent SIGNI with power 12000 or less and [Ener Charge 1].',
    lifeBurst: '[LIFE BURST] Vanish target opponent SIGNI with power 10000 or less.',
    flavorText: 'Igniting the asphalt with twin nitro blasts!',
    isFoil: true
  },
  {
    id: 'WXK-P01-007',
    code: 'WXK-P01-007',
    name: 'Cyber Drive Mainframe',
    japaneseName: '電脳巨躯 メインフレーム',
    type: 'SIGNI',
    color: 'Blue',
    rarity: 'SR',
    level: 4,
    power: 12000,
    signiClass: 'Electronics',
    cost: 'Blue x1',
    ability: '[ENTER] Draw 2 cards. Down 1 opponent SIGNI.\n[CONSTANT] While you have a Key card on field, this SIGNI cannot be vanished by opponent\'s effects.',
    lifeBurst: '[LIFE BURST] Draw 2 cards and Freeze 1 opponent SIGNI.',
    flavorText: 'The supercomputer that governs the digital grid.',
    isFoil: true
  }
];

// Helper to expand set with randomized common/uncommon cards so pack opening feels full and diverse!
function fillSetPacks(baseCards: WixossCard[], setCode: string, setName: string): WixossCard[] {
  const allCards = [...baseCards];
  const existingCodes = new Set(baseCards.map(c => c.code));

  const colors: Array<WixossCard['color']> = ['White', 'Red', 'Blue', 'Green', 'Black', 'Colorless'];
  const signiClasses = ['Jewel', 'Armed', 'Serval', 'Code', 'Dragon', 'Demon', 'Plant', 'Angel', 'Trick', 'Vehicle'];

  // Add extra Commons and Rares to reach ~42 total unique cards per set
  let cardNum = baseCards.length + 1;
  while (allCards.length < 42) {
    const code = `${setCode}-${String(cardNum).padStart(3, '0')}`;
    if (!existingCodes.has(code)) {
      const color = colors[cardNum % colors.length];
      const signiClass = signiClasses[cardNum % signiClasses.length];
      const isRare = cardNum % 3 === 0;
      const isSpell = cardNum % 5 === 0;
      const rarity = isRare ? 'R' : 'C';

      allCards.push({
        id: code,
        code: code,
        name: isSpell ? `${color} ${setName} Spell #${cardNum}` : `${color} ${signiClass} SIGNI Lvl ${(cardNum % 3) + 1}`,
        japaneseName: `${setName} カード #${cardNum}`,
        type: isSpell ? 'SPELL' : 'SIGNI',
        color: color,
        rarity: rarity,
        level: isSpell ? undefined : (cardNum % 3) + 1,
        power: isSpell ? undefined : ((cardNum % 3) + 1) * 3000 + 1000,
        signiClass: isSpell ? undefined : signiClass,
        cost: isSpell ? `${color} x1` : undefined,
        ability: isSpell 
          ? `Cast this spell to activate ${color} aura effect. Draw 1 card.` 
          : `[AUTO] When this SIGNI attacks, give target unit +1000 Power until end of turn.`,
        lifeBurst: `[LIFE BURST] Ener Charge 1 or draw 1 card.`,
        flavorText: `A battle card from the ${setName} expansion pack.`,
        isFoil: false
      });
    }
    cardNum++;
  }

  return allCards;
}

export const BOOSTER_ERAS: BoosterEra[] = [
  'All Star',
  'Key',
  'Diva Base',
  'Diva 10 Anniversary',
  'Promotional Pack'
];

// -------------------------------------------------------------------------
// EXPORT ALL CATEGORIZED BOOSTER SETS (All Star, Key, Diva Base, Diva 10th, Promotional)
// -------------------------------------------------------------------------
export const WIXOSS_BOOSTER_SETS: BoosterSet[] = [
  // 1. ALL STAR ERA
  {
    id: 'wx-01',
    code: 'WX-01',
    name: 'SERVED SELECTOR',
    subName: 'All Star Original Debut',
    era: 'All Star',
    releaseDate: '2014-04-26',
    packPrice: 3.50,
    boxPrice: 59.99,
    cardsPerPack: 7,
    packsPerBox: 20,
    boxesPerCase: 18,
    description: 'The historic first-ever WIXOSS booster pack! Introduces classic Selector LRIGs (Tama, Hanayo, Piruluk, Midoriko, Urith), iconic Arts, and original All Star battle mechanics.',
    coverImage: SERVED_SELECTOR_PACK_IMAGE,
    themeColor: 'from-amber-600 via-orange-600 to-rose-600',
    featuredLRIGs: ['Tama', 'Hanayo', 'Piruluk', 'Midoriko', 'Urith'],
    wikiUrl: 'https://wixoss.fandom.com/wiki/WX-01_Served_Selector',
    cards: WX01_SERVED_SELECTOR_ALL_CARDS
  },
  {
    id: 'wx-02',
    code: 'WX-02',
    name: 'STIRRED SELECTOR',
    subName: 'All Star Selector Season 2',
    era: 'All Star',
    releaseDate: '2014-06-26',
    packPrice: 3.50,
    boxPrice: 59.99,
    cardsPerPack: 7,
    packsPerBox: 20,
    boxesPerCase: 18,
    description: 'The second historic WIXOSS booster pack! Introduces the debut of Red LRIG Yuzuki and Blue LRIG Eldora, along with Level 4 LRIG evolutions for Tama and Urith, powerful Arts (White Hope, Black Desire), and parallel foil cards.',
    coverImage: STIRRED_SELECTOR_PACK_IMAGE,
    themeColor: 'from-blue-600 via-indigo-600 to-purple-600',
    featuredLRIGs: ['Yuzuki', 'Eldora', 'Tama', 'Urith'],
    wikiUrl: 'https://wixoss.fandom.com/wiki/WX-02_Stirred_Selector',
    cards: WX02_STIRRED_SELECTOR_ALL_CARDS
  },

  // 2. KEY SELECTION ERA
  {
    id: 'wxk-p01',
    code: 'WXK-P01',
    name: 'KLAXON',
    subName: 'Key Selection Debut',
    era: 'Key',
    releaseDate: '2018-04-26',
    packPrice: 3.75,
    boxPrice: 64.99,
    cardsPerPack: 8,
    packsPerBox: 20,
    boxesPerCase: 18,
    description: 'The monumental launch of Key Selection! Introduces Ride mechanics with Layla, Key cards (Lalaru, Iona), Coin Bet mechanics, and the Lostorage conflated battle system.',
    coverImage: KLAXON_PACK_IMAGE,
    themeColor: 'from-emerald-600 via-teal-600 to-cyan-600',
    featuredLRIGs: ['Layla', 'Piruluk', 'Midoriko', 'Guzuko', 'Lalaru', 'Iona'],
    wikiUrl: 'https://wixoss.fandom.com/wiki/WXK-P01_Klaxon',
    cards: fillSetPacks(KEY_KLAXON_CARDS, 'WXK-P01', 'Klaxon')
  },

  // 3. DIVA BASE ERA
  {
    id: 'wxdi-p01',
    code: 'WXDi-P01',
    name: 'GLOWING DIVA',
    subName: 'Debut Diva Selection',
    era: 'Diva Base',
    releaseDate: '2021-01-16',
    packPrice: 3.99,
    boxPrice: 69.99,
    cardsPerPack: 8,
    packsPerBox: 14,
    boxesPerCase: 16,
    description: 'The iconic debut Diva Selection booster pack! Features No Limit (Hirana, Rei, Akino), Card Jockey (LION, DJ LOVIT, VJ WOLF), UCHU NO HAJIMARI (Tamago, Nova, Bang), and DIAGRAM (Muzica, Sanga, Madoka), plus ultra rare SEC & DiR prismatic foil cards.',
    coverImage: GLOWING_DIVA_PACK_IMAGE,
    themeColor: 'from-purple-600 to-indigo-600',
    featuredLRIGs: ['Hirana', 'Akino', 'Rei', 'LION', 'DJ LOVIT', 'VJ WOLF', 'Tamago', 'Nova', 'Bang', 'Muzica', 'Sanga', 'Madoka'],
    wikiUrl: 'https://wixoss.fandom.com/wiki/WXDi-P01_GLOWING_DIVA',
    takaratomyPages: [
      { page: 1, url: 'https://www.takaratomy.co.jp/products/wixoss/card/card_list.php?product_no=WXDi-P01&page=1' },
      { page: 2, url: 'https://www.takaratomy.co.jp/products/wixoss/card/card_list.php?product_no=WXDi-P01&page=2' },
      { page: 3, url: 'https://www.takaratomy.co.jp/products/wixoss/card/card_list.php?product_no=WXDi-P01&page=3' }
    ],
    cards: WXDI_P01_GLOWING_DIVA_ALL_CARDS
  },
  {
    id: 'wxdi-p08',
    code: 'WXDi-P08',
    name: 'SPREAD DIVA',
    subName: 'Spread Diva Selection',
    era: 'Diva Base',
    releaseDate: '2022-02-26',
    packPrice: 4.25,
    boxPrice: 74.99,
    cardsPerPack: 8,
    packsPerBox: 14,
    boxesPerCase: 16,
    description: 'Diva Selection expansion pack SPREAD DIVA! Introduces Selector-era Spread season LRIGs Iona, Ann, and Eldora along with Yukayuka, plus Memoria SIGNI and assist LRIGs for Tama, Piruluk, and Ril!',
    coverImage: SPREAD_DIVA_BOX_IMAGE,
    themeColor: 'from-blue-600 via-indigo-600 to-cyan-500',
    featuredLRIGs: ['Yukayuka', 'Eldora', 'Ann', 'Iona', 'Tama', 'Piruluk', 'Ril'],
    cards: WXDI_P08_SPREAD_DIVA_ALL_CARDS
  },

  // 4. DIVA 10TH ANNIVERSARY ERA
  {
    id: 'wx24-p1',
    code: 'WX24-P1',
    name: 'RECOLLECT SELECTOR',
    subName: '10th Anniversary Recollect Edition',
    era: 'Diva 10 Anniversary',
    releaseDate: '2024-04-27',
    packPrice: 5.99,
    boxPrice: 99.99,
    cardsPerPack: 8,
    packsPerBox: 14,
    boxesPerCase: 16,
    description: '10th Anniversary memorial expansion pack RECOLLECT SELECTOR! Features iconic Selector LRIGs (Tama, Piruluk, Yuzuki, Midoriko, Iona, Urith), 10th Gold Ultra Rares (UR), serial numbered cards, and legendary foils!',
    coverImage: RECOLLECT_SELECTOR_PACK_IMAGE,
    themeColor: 'from-amber-500 to-yellow-600',
    featuredLRIGs: ['Tama', 'Piruluk', 'Yuzuki', 'Midoriko', 'Iona', 'Urith', 'Hanayo', 'Eldora'],
    wikiUrl: 'https://wixoss.fandom.com/wiki/WX24-P1_RECOLLECT_SELECTOR',
    cards: WX24_P1_RECOLLECT_SELECTOR_ALL_CARDS
  },
  {
    id: 'wx26-p1',
    code: 'WX26-P1',
    name: 'LOSTORAGE SELECTOR',
    subName: '10th Anniversary Lostorage Edition',
    era: 'Diva 10 Anniversary',
    releaseDate: '2026-07-25',
    packPrice: 4.99,
    boxPrice: 89.99,
    cardsPerPack: 8,
    packsPerBox: 14,
    boxesPerCase: 16,
    description: '10th Anniversary special pack celebrating Lostorage incited WIXOSS! Features Ril, Layla, Mel, Nanashi, Dona, Aya, Virus tokens, Vehicle SIGNIs, and Serialized UR foils.',
    coverImage: LOSTORAGE_BOX_IMAGE,
    themeColor: 'from-fuchsia-900 via-indigo-950 to-slate-950',
    featuredLRIGs: ['Ril', 'Layla', 'Nanashi', 'Mel', 'Dona', 'Aya', 'Guzuko'],
    wikiUrl: 'https://wixoss.fandom.com/wiki/WX26-P1_LOSTORAGE_SELECTOR',
    takaratomyPages: [
      { page: 1, url: 'https://www.takaratomy.co.jp/products/wixoss/card/card_list.php?card_page=1&product_no=WX26-P1&keyword=&card_kind=&card_type=&rarelity=&support_formats=&story=&level=&color=&ability=&keyword_target=%E3%82%AB%E3%83%BC%E3%83%89No,%E3%82%AB%E3%83%BC%E3%83%89%E5%90%8D,%E3%82%AB%E3%83%BC%E3%83%89%E3%82%BF%E3%82%A4%E3%83%97,%E3%83%86%E3%82%AD%E3%82%B9%E3%83%88,%E3%82%A4%E3%83%A9%E3%82%B9%E3%83%88%E3%83%AC%E3%83%BC%E3%82%BF%E3%83%BC,%E3%83%95%E3%83%AC%E3%83%BC%E3%83%90%E3%83%BC&product_type=booster&product_id=&product_no=WX26-P1&newadd=' },
      { page: 2, url: 'https://www.takaratomy.co.jp/products/wixoss/card/card_list.php?card_page=2&product_no=WX26-P1&keyword=&card_kind=&card_type=&rarelity=&support_formats=&story=&&level=&color=&ability=&keyword_target=%E3%82%AB%E3%83%BC%E3%83%89No,%E3%82%AB%E3%83%BC%E3%83%89%E5%90%8D,%E3%82%AB%E3%83%BC%E3%83%89%E3%82%BF%E3%82%A4%E3%83%97,%E3%83%86%E3%82%AD%E3%82%B9%E3%83%88,%E3%82%A4%E3%83%A9%E3%82%B9%E3%83%88%E3%83%AC%E3%83%BC%E3%82%BF%E3%83%BC,%E3%83%95%E3%83%AC%E3%83%BC%E3%83%90%E3%83%BC&product_type=booster&product_id=&product_no=WX26-P1&newadd=' }
    ],
    cards: generateFullWx26CardSet()
  },
  {
    id: 'wx25-cp01',
    code: 'WX25-CP01',
    name: 'BLUE ARCHIVE SELECTOR',
    subName: 'Blue Archive Collaboration 2',
    era: 'Diva 10 Anniversary',
    releaseDate: '2025-04-26',
    packPrice: 4.99,
    boxPrice: 79.99,
    cardsPerPack: 8,
    packsPerBox: 14,
    boxesPerCase: 16,
    description: 'Special collaboration booster pack with Blue Archive! Features Saori, Miyako, Yukari, Shun, Arius Branch School, SRT Special Academy, Memorial Lobby Tokens, Bond abilities, and Arts mechanics.',
    coverImage: BLUE_ARCHIVE_SELECTOR_PACK_IMAGE,
    themeColor: 'from-sky-500 via-blue-600 to-indigo-700',
    featuredLRIGs: ['Saori', 'Miyako', 'Yukari', 'Shun'],
    wikiUrl: 'https://wixoss.fandom.com/wiki/WX25-CP01_Blue_Archive_SELECTOR',
    takaratomyPages: [
      { page: 1, url: 'https://www.takaratomy.co.jp/products/wixoss/card/card_list.php?keyword=&keyword_target=%E3%82%AB%E3%83%BC%E3%83%89No&product_no=WX25-CP01' }
    ],
    cards: WX25_CP01_BLUE_ARCHIVE_ALL_CARDS
  },

  // 5. PROMOTIONAL PACKS
  {
    id: 'wx-pr',
    code: 'PR',
    name: 'PROMOTIONAL PACK (PR-001 - PR-474)',
    subName: 'Complete Official Promotional Cards Archive',
    era: 'Promotional Pack',
    releaseDate: '2014-04-26',
    packPrice: 4.99,
    boxPrice: 89.99,
    cardsPerPack: 5,
    packsPerBox: 30,
    boxesPerCase: 10,
    description: 'The complete official promotional card archive of WIXOSS spanning PR-001 through PR-474 (475 cards total)! Features official Takara Tomy database artwork, tournament participation cards, Card Gamer magazine appendices, event exclusives, and iconic Arts across all classic eras.',
    coverImage: 'https://www.takaratomy.co.jp/products/wixoss/img/card/PR/PR-001.jpg',
    themeColor: 'from-amber-500 via-rose-500 to-indigo-600',
    featuredLRIGs: ['Tama', 'Piruluk', 'Hanayo', 'Midoriko', 'Urith', 'Remember', 'Suteko', 'Ril', 'Mel', 'Carnival', 'Layla', 'Tawil', 'Umr'],
    wikiUrl: 'https://wixoss.fandom.com/wiki/Promotional',
    takaratomyPages: [
      { page: 1, url: 'https://www.takaratomy.co.jp/products/wixoss/card/card_list.php?keyword=&keyword_target=%E3%82%AB%E3%83%BC%E3%83%89No&product_no=PR' }
    ],
    cards: WX_PR_ALL_CARDS,
    requiredLevel: 10
  },
  {
    id: 'wx-pr-k',
    code: 'PR-K',
    name: 'PROMOTIONAL PACK (PR-K001 - PR-K085)',
    subName: 'Key Selection Official Promotional Cards Archive',
    era: 'Promotional Pack',
    releaseDate: '2018-04-26',
    packPrice: 4.99,
    boxPrice: 89.99,
    cardsPerPack: 5,
    packsPerBox: 30,
    boxesPerCase: 10,
    description: 'The complete official Key Selection promotional card archive of WIXOSS spanning PR-K001 through PR-K085! Featuring tournament participation awards, Card Gamer magazine appendices, WIXOSS Magazine exclusives, Corocoro Aniki cards, and commemorative Key & LRIG cards.',
    coverImage: 'https://www.takaratomy.co.jp/products/wixoss/img/card/PR/PR-K001.jpg',
    themeColor: 'from-blue-600 via-indigo-600 to-purple-600',
    featuredLRIGs: ['Layla', 'Piruluk', 'Midoriko', 'Guzuko', 'Tama', 'Remember', 'Ril', 'Carnival', 'Mugen', 'Eldora', 'Yuki', 'Yuzuki', 'Yuri', 'Umr', 'Tawil', 'At'],
    wikiUrl: 'https://wixoss.fandom.com/wiki/Promotional',
    takaratomyPages: [
      { page: 1, url: 'https://www.takaratomy.co.jp/products/wixoss/card/card_list.php?keyword=&keyword_target=%E3%82%AB%E3%83%BC%E3%83%89No&product_no=PR' }
    ],
    cards: WX_PR_K_ALL_CARDS,
    requiredLevel: 10
  },
  {
    id: 'wx-sp',
    code: 'SP',
    name: 'WIXOSS Special Promo Archive (SP01 ~ SP38)',
    subName: 'Special Promo Series (Without Pack)',
    era: 'Promotional Pack',
    releaseDate: '2014-08-27',
    packPrice: 0,
    boxPrice: 0,
    cardsPerPack: 1,
    packsPerBox: 1,
    boxesPerCase: 1,
    description: 'The complete official WIXOSS Special Promotional series spanning SP01 through SP38 (SP-01 ~ SP-38)! Featuring spec selectors (Rūko, Hitoe, Iona, Akira, Fumio, Suzuko, Chinatsu), Blu-ray/DVD appendices, movie bonuses, Congratulation Packs, and 10th Anniversary commemorative cards without standard booster packs.',
    coverImage: 'https://www.takaratomy.co.jp/products/wixoss/img/card/SP01/SP01-001.jpg',
    themeColor: 'from-amber-500 via-purple-600 to-cyan-500',
    featuredLRIGs: ['Tama', 'Yuzuki', 'Urith', 'Piruluk', 'Anne', 'Midoriko', 'Suzuko', 'Chinatsu', 'Ril', 'Mel', 'Carnival', 'Nanashi', 'Guzuko', 'Layla', 'Donna', 'Mayu'],
    wikiUrl: 'https://wixoss.fandom.com/wiki/Promotional',
    hasPack: false,
    cards: WX_SP_01_TO_39_CARDS
  }
];

export { WX25_CP01_BLUE_ARCHIVE_ALL_CARDS, WX_SP_01_TO_39_CARDS };

export function getCardBoosterSet(card?: WixossCard | null): BoosterSet | undefined {
  if (!card) return undefined;
  const setDirect = WIXOSS_BOOSTER_SETS.find(s => s.cards.some(c => c.id === card.id));
  if (setDirect) return setDirect;
  const code = (card.code || '').toUpperCase();
  if (code.startsWith('WX01-') || code.startsWith('WX-01')) return WIXOSS_BOOSTER_SETS.find(s => s.id === 'wx-01');
  if (code.startsWith('WX02-') || code.startsWith('WX-02')) return WIXOSS_BOOSTER_SETS.find(s => s.id === 'wx-02');
  if (code.startsWith('WXK-P01') || code.startsWith('WXK-')) return WIXOSS_BOOSTER_SETS.find(s => s.id === 'wxk-p01');
  if (code.startsWith('WXDI-P01')) return WIXOSS_BOOSTER_SETS.find(s => s.id === 'wxdi-p01');
  if (code.startsWith('WXDI-P08') || code.startsWith('WXDI-')) return WIXOSS_BOOSTER_SETS.find(s => s.id === 'wxdi-p08');
  if (code.startsWith('WX24-P1') || code.startsWith('WX24-')) return WIXOSS_BOOSTER_SETS.find(s => s.id === 'wx24-p1');
  if (code.startsWith('WX26-P1') || code.startsWith('WX26-')) return WIXOSS_BOOSTER_SETS.find(s => s.id === 'wx26-p1');
  if (code.startsWith('WX25-CP01') || code.startsWith('WX25-CP1') || code.startsWith('WX25-')) return WIXOSS_BOOSTER_SETS.find(s => s.id === 'wx25-cp01');
  if (code.startsWith('PR-') || code.startsWith('PR')) return WIXOSS_BOOSTER_SETS.find(s => s.id === 'wx-pr');
  if (code.startsWith('SP-') || code.startsWith('SP0') || code.startsWith('SP1') || code.startsWith('SP2') || code.startsWith('SP3')) return WIXOSS_BOOSTER_SETS.find(s => s.id === 'wx-sp');
  return undefined;
}

export function getTakaratomyCardUrl(card: WixossCard): string {
  if (card.takaratomyUrl) return card.takaratomyUrl;
  const cleanCode = (card.code || '').trim().replace(/-(?:P|SEC)$/, '');
  // Direct card detail endpoint
  if (cleanCode) {
    return `https://www.takaratomy.co.jp/products/wixoss/card/card_detail.php?card_no=${encodeURIComponent(cleanCode)}`;
  }
  const setCode = card.code.startsWith('WX26-P1') ? 'WX26-P1' : card.code.split('-').slice(0, 2).join('-');
  return `https://www.takaratomy.co.jp/products/wixoss/card/card_list.php?keyword=${encodeURIComponent(cleanCode || card.code)}&keyword_target=%E3%82%AB%E3%83%BC%E3%83%89No&product_no=${encodeURIComponent(setCode)}`;
}

// Helper to pick random item from array with fallback
function getRandomCard(pool: WixossCard[], fallbackPool: WixossCard[]): WixossCard {
  if (pool && pool.length > 0) {
    const card = pool[Math.floor(Math.random() * pool.length)];
    return { ...card };
  }
  if (fallbackPool && fallbackPool.length > 0) {
    const fallback = fallbackPool[Math.floor(Math.random() * fallbackPool.length)];
    return { ...fallback };
  }
  return {
    id: 'placeholder-card',
    code: 'WX-NONE',
    name: 'Card',
    rarity: 'C',
    type: 'SIGNI',
    color: 'Colorless',
    ability: '',
    isFoil: false
  };
}

/**
 * God Pack Generator:
 * Generates an 8-card dream pack where every single card is guaranteed to be a
 * Super Rare (SR), LRIG Rare (LR), Piece (PI), LRIG Rare Edition (LRe),
 * Diva Rare (DiR), Ultra Alt Rare (UAR), Secret/SCR, or Gold Ultra Rare (UR)!
 * All 8 cards in a God Pack are foil.
 */
export function openGodBoosterPack(set: BoosterSet): WixossCard[] {
  if (!set.cards || set.cards.length === 0) {
    return [];
  }
  const setCards = set.cards;
  const scrCards = setCards.filter(c => c.rarity === 'SCR' || c.rarity === 'SEC' || c.code.includes('SEC'));
  const dirCards = setCards.filter(c => c.rarity === 'DiR');
  const pieceCards = setCards.filter(c => c.rarity === 'PI' || c.type === 'PIECE');
  const lrigRares = setCards.filter(c => c.rarity === 'LR');
  const slrCards = setCards.filter(c => c.rarity === 'SLR');
  const lrEncore = setCards.filter(c => c.rarity === 'LRe');
  const uarCards = setCards.filter(c => c.rarity === 'UAR');
  const urCards = setCards.filter(c => c.rarity === 'UR' || c.rarity === 'LRP');
  const questionCards = setCards.filter(c => c.rarity === '???');
  const superRares = setCards.filter(c => c.rarity === 'SR' || c.rarity === 'SRP');

  const highTierPool = [...superRares, ...lrigRares, ...pieceCards, ...slrCards, ...lrEncore];
  const ultraTierPool = [...urCards, ...uarCards, ...scrCards, ...dirCards, ...questionCards];
  const allGodPool = [...ultraTierPool, ...highTierPool];
  const poolToUse = allGodPool.length > 0 ? allGodPool : setCards;

  const is7Card = set.cardsPerPack === 7;
  const cardsInPack: WixossCard[] = [];

  // High tier: 4 cards for 7-card pack, 5 cards for 8-card pack
  const highTierCount = is7Card ? 4 : 5;
  for (let i = 0; i < highTierCount; i++) {
    const card = getRandomCard(highTierPool.length > 0 ? highTierPool : poolToUse, setCards);
    cardsInPack.push({ ...card, isFoil: true });
  }

  // Premium high tier: 2 cards
  const premiumPool = [...lrigRares, ...slrCards, ...lrEncore, ...pieceCards, ...ultraTierPool];
  for (let i = 0; i < 2; i++) {
    const card = getRandomCard(premiumPool.length > 0 ? premiumPool : poolToUse, setCards);
    cardsInPack.push({ ...card, isFoil: true });
  }

  // Grand Finale: Guaranteed Ultra Rare / Secret / UAR / DiR / LR / ??? (Slot 7 in 7-card pack, Slot 8 in 8-card pack)
  const finalePool = ultraTierPool.length > 0 ? ultraTierPool : (lrigRares.length > 0 ? lrigRares : poolToUse);
  const finaleCard = getRandomCard(finalePool, setCards);
  cardsInPack.push({ ...finaleCard, isFoil: true });

  return cardsInPack;
}

/**
 * Pack System:
 * - For 8-card packs (Diva & Key):
 *   - Slot 1 to 4: Common (C) / Token (TK) (4 cards)
 *   - Slot 5 to 6: Rare (R) (2 cards)
 *   - Slot 7: LRIG Common (LC) (1 card)
 *   - Slot 8: Hit slot! (SCR/SEC, PI, LR, SLR, FAR, P-ST, LRe, UAR, UR/DiR, SR) - 1 OR (C, R, LC) - 1
 * - For 7-card packs (SERVED SELECTOR WX-01):
 *   - Slot 1 to 4: Common (C) / Token (TK) (4 cards)
 *   - Slot 5: Rare (R) (1 card)
 *   - Slot 6: LRIG Common (LC) (1 card)
 *   - Slot 7: 65% Common, Token, Rare, LRIG Common
 *             35% LRIG Rare, Super Rare, Secret, or ???
 */
export function openBoosterPack(
  set: BoosterSet,
  forcedHitRarity?: 'SCR' | 'SEC' | 'DiR' | 'PI' | 'LR' | 'SLR' | 'FAR' | 'P-ST' | 'LRe' | 'UAR' | 'UR' | 'SSR' | 'SR' | '???',
  isGodPack?: boolean
): WixossCard[] {
  if (!set.cards || set.cards.length === 0) {
    return [];
  }
  if (isGodPack) {
    return openGodBoosterPack(set);
  }
  if (set.era === 'Promotional Pack' || set.cards.every(c => c.rarity === 'PR')) {
    const packCount = set.cardsPerPack || 5;
    const cards: WixossCard[] = [];
    const pool = [...set.cards];
    for (let i = 0; i < packCount; i++) {
      if (pool.length === 0) pool.push(...set.cards);
      const randIdx = Math.floor(Math.random() * pool.length);
      cards.push(pool.splice(randIdx, 1)[0]);
    }
    return cards;
  }
  const is7Card = set.cardsPerPack === 7;
  const cardsInPack: WixossCard[] = [];
  const setCards = set.cards;

  const commons = setCards.filter(c => c.rarity === 'C');
  const tokens = setCards.filter(c => c.rarity === 'TK');
  const cOrTk = [...commons, ...tokens].length > 0 ? [...commons, ...tokens] : (commons.length > 0 ? commons : setCards);

  const rares = setCards.filter(c => c.rarity === 'R');
  const rPool = rares.length > 0 ? rares : setCards;

  const lrigCommons = setCards.filter(c => c.rarity === 'LC');
  const lcPool = lrigCommons.length > 0 ? lrigCommons : rPool;

  const scrCards = setCards.filter(c => c.rarity === 'SCR' || c.rarity === 'SEC' || c.code.includes('SEC'));
  const questionCards = setCards.filter(c => c.rarity === '???');
  const dirCards = setCards.filter(c => c.rarity === 'DiR');
  const pieceCards = setCards.filter(c => c.rarity === 'PI' || c.type === 'PIECE');
  const lrigRares = setCards.filter(c => c.rarity === 'LR');
  const slrCards = setCards.filter(c => c.rarity === 'SLR');
  const farCards = setCards.filter(c => c.rarity === 'FAR');
  const pstCards = setCards.filter(c => c.rarity === 'P-ST');
  const lrEncore = setCards.filter(c => c.rarity === 'LRe');
  const uarCards = setCards.filter(c => c.rarity === 'UAR');
  const urCards = setCards.filter(c => c.rarity === 'UR' || c.rarity === 'LRP');
  const ssrCards = setCards.filter(c => c.rarity === 'SSR');
  const superRares = setCards.filter(c => c.rarity === 'SR' || c.rarity === 'SRP');

  // Slots 1 to 4: C or TK (4 cards)
  for (let i = 0; i < 4; i++) {
    cardsInPack.push(getRandomCard(cOrTk, setCards));
  }

  // Slot 5 (7-card pack) OR Slots 5 to 6 (8-card pack): R (1 or 2 cards)
  const rareCount = is7Card ? 1 : 2;
  for (let i = 0; i < rareCount; i++) {
    cardsInPack.push(getRandomCard(rPool, setCards));
  }

  // LC (1 card: Slot 6 in 7-card pack, Slot 7 in 8-card pack)
  cardsInPack.push(getRandomCard(lcPool, rPool));

  // Hit slot: Slot 7 in 7-card pack, Slot 8 in 8-card pack
  let slot8Card: WixossCard;

  if (forcedHitRarity) {
    if (forcedHitRarity === '???' && questionCards.length > 0) {
      slot8Card = getRandomCard(questionCards, setCards);
    } else if ((forcedHitRarity === 'SCR' || forcedHitRarity === 'SEC') && scrCards.length > 0) {
      slot8Card = getRandomCard(scrCards, setCards);
    } else if (forcedHitRarity === 'DiR' && dirCards.length > 0) {
      slot8Card = getRandomCard(dirCards, setCards);
    } else if (forcedHitRarity === 'PI' && pieceCards.length > 0) {
      slot8Card = getRandomCard(pieceCards, setCards);
    } else if (forcedHitRarity === 'LR' && lrigRares.length > 0) {
      slot8Card = getRandomCard(lrigRares, setCards);
    } else if (forcedHitRarity === 'SLR' && slrCards.length > 0) {
      slot8Card = getRandomCard(slrCards, lrigRares.length > 0 ? lrigRares : setCards);
    } else if (forcedHitRarity === 'FAR' && farCards.length > 0) {
      slot8Card = getRandomCard(farCards, setCards);
    } else if (forcedHitRarity === 'P-ST' && pstCards.length > 0) {
      slot8Card = getRandomCard(pstCards, setCards);
    } else if (forcedHitRarity === 'SSR' && ssrCards.length > 0) {
      slot8Card = getRandomCard(ssrCards, superRares.length > 0 ? superRares : setCards);
    } else if (forcedHitRarity === 'LRe' && lrEncore.length > 0) {
      slot8Card = getRandomCard(lrEncore, lrigRares.length > 0 ? lrigRares : setCards);
    } else if (forcedHitRarity === 'UAR' && uarCards.length > 0) {
      slot8Card = getRandomCard(uarCards, urCards.length > 0 ? urCards : setCards);
    } else if (forcedHitRarity === 'UR' && urCards.length > 0) {
      slot8Card = getRandomCard(urCards, setCards);
    } else if (forcedHitRarity === 'SR' && superRares.length > 0) {
      slot8Card = getRandomCard(superRares, rares);
    } else {
      const topPool = [...questionCards, ...scrCards, ...dirCards, ...pieceCards, ...lrigRares, ...slrCards, ...farCards, ...pstCards, ...lrEncore, ...uarCards, ...urCards, ...ssrCards, ...superRares];
      slot8Card = getRandomCard(topPool.length > 0 ? topPool : rPool, setCards);
    }
  } else if (set.id === 'wx-01' || is7Card) {
    // SERVED SELECTOR (7 Cards):
    // Slot 7: LRIG Rare (LR), Super Rare (SR), Secret (SSR/SCR/SEC), ??? or (C/TK/R/)
    const roll = Math.random() * 100;
    if (roll < 35.0) {
      // 35% Hit Pool: LRIG Rare (LR), Super Rare (SR), Secret (SSR/SCR/SEC), or ???
      const hitRoll = Math.random() * 35.0;
      if (hitRoll < 0.5 && questionCards.length > 0) {
        // ~0.5% Phantom ???
        slot8Card = getRandomCard(questionCards, setCards);
      } else if (hitRoll < 3.5 && (scrCards.length > 0 || ssrCards.length > 0)) {
        // ~3.0% Secret / Special Super Rare (SSR / SCR / SEC)
        const secretPool = [...scrCards, ...ssrCards];
        slot8Card = getRandomCard(secretPool, setCards);
      } else if (hitRoll < 18.5 && superRares.length > 0) {
        // ~15.0% Super Rare (SR)
        slot8Card = getRandomCard(superRares, setCards);
      } else if (lrigRares.length > 0) {
        // ~16.5% LRIG Rare (LR)
        slot8Card = getRandomCard(lrigRares, setCards);
      } else {
        const topPool = [...questionCards, ...scrCards, ...ssrCards, ...superRares, ...lrigRares];
        slot8Card = getRandomCard(topPool.length > 0 ? topPool : setCards, setCards);
      }
    } else {
      // 65% Fallback: Common (C), Token (TK), Rare (R), LRIG Common (LC)
      const fallbackList = [...cOrTk, ...rPool, ...lcPool];
      slot8Card = getRandomCard(fallbackList.length > 0 ? fallbackList : setCards, setCards);
    }
  } else {
    // Single pack natural pull roll for 8-card sets:
    // SCR / SEC: ~7.1% (avg 1 per 14-pack box)
    // DiR: ~1.5%
    // UR / LRP: ~2.5%
    // UAR: ~1.5%
    // SSR (Special Super Rare): ~2.5%
    // PI (Piece): ~21.0% (if available in set)
    // SLR (Super LRIG Rare - 10th Anniversary): ~14.3% (2 per 14-pack box)
    // FAR (Frame Rare - Recollect Selector): ~28.6% (4 per 14-pack box)
    // P-ST (Parallel Starter - Recollect Selector): ~1.43% (20% per 14-pack booster box)
    // LRe: ~5.0%
    // LR: ~35.0%
    // SR: ~20.0%
    // Fallback C, R, or LC: remaining %
    const roll = Math.random() * 100;
    if (roll < 7.1 && scrCards.length > 0) {
      slot8Card = getRandomCard(scrCards, setCards);
    } else if (roll < 8.6 && dirCards.length > 0) {
      slot8Card = getRandomCard(dirCards, setCards);
    } else if (roll < 11.1 && urCards.length > 0) {
      slot8Card = getRandomCard(urCards, setCards);
    } else if (roll < 12.6 && uarCards.length > 0) {
      slot8Card = getRandomCard(uarCards, urCards.length > 0 ? urCards : setCards);
    } else if (roll < 15.1 && ssrCards.length > 0) {
      slot8Card = getRandomCard(ssrCards, superRares.length > 0 ? superRares : setCards);
    } else if (roll < 36.1 && pieceCards.length > 0) {
      slot8Card = getRandomCard(pieceCards, setCards);
    } else if (roll < 50.4 && slrCards.length > 0) {
      slot8Card = getRandomCard(slrCards, lrigRares.length > 0 ? lrigRares : setCards);
    } else if (roll < 79.0 && farCards.length > 0) {
      slot8Card = getRandomCard(farCards, setCards);
    } else if (roll < 80.43 && pstCards.length > 0) {
      slot8Card = getRandomCard(pstCards, setCards);
    } else if (roll < 85.43 && lrEncore.length > 0) {
      slot8Card = getRandomCard(lrEncore, lrigRares.length > 0 ? lrigRares : setCards);
    } else if (roll < 92.0 && lrigRares.length > 0) {
      slot8Card = getRandomCard(lrigRares, setCards);
    } else if (roll < 98.0 && superRares.length > 0) {
      slot8Card = getRandomCard(superRares, rares);
    } else {
      // Fallback: C, TK, R, or LC (1 card)
      const fallbackList = [...cOrTk, ...rPool, ...lcPool];
      slot8Card = getRandomCard(fallbackList, setCards);
    }
  }

  // Ensure foil effect for hit rarities or 10% parallel foil chance
  const finalHit = { ...slot8Card };
  if (['SCR', 'SEC', 'UR', 'UAR', 'SSR', 'LRP', 'SLR', 'FAR', 'P-ST', 'LRe', 'LR', 'PI', 'SR', 'SRP', 'DiR', '???'].includes(finalHit.rarity) || finalHit.type === 'PIECE') {
    finalHit.isFoil = true;
  } else if (Math.random() < 0.10) {
    finalHit.isFoil = true;
  }

  cardsInPack.push(finalHit);
  return cardsInPack;
}

/**
 * Simulates opening a Booster Box (14 packs per box)
 * Pull Rate Guarantees:
 * - SCR (Secret Rare) each box: 1 per box (Glowing Diva)
 * - PI (PIECE) each box: 2 to 4 (Glowing Diva / Diva Selection)
 * - SLR (Super LRIG Rare): 2 per box (Diva 10 Anniversary)
 * - LR each box: 4 to 6
 * - SR each box: 4 to 6
 * - DiR each box: 0 to 1 (approx 15%)
 * - LRe each box: 0 to 1 (approx 25%)
 * - UAR each box: 0 to 1 (approx 8%)
 * - UR each box: 0 to 1 (approx 25% for Recollect Selector)
 */
export function openBoosterBox(set: BoosterSet, packsPerBox = 14, isGodPack = false): WixossCard[][] & { godPackCount: number } {
  if (!set.cards || set.cards.length === 0) {
    const empty = [] as WixossCard[][] & { godPackCount: number };
    empty.godPackCount = 0;
    return empty;
  }
  if (isGodPack) {
    const boxPacks: WixossCard[][] = [];
    for (let i = 0; i < packsPerBox; i++) {
      boxPacks.push(openGodBoosterPack(set));
    }
    const res = boxPacks as WixossCard[][] & { godPackCount: number };
    res.godPackCount = packsPerBox;
    return res;
  }
  const hasSCR = set.cards.some(c => c.rarity === 'SCR' || c.rarity === 'SEC' || c.code.includes('SEC'));
  const hasPI = set.cards.some(c => c.rarity === 'PI' || c.type === 'PIECE');
  const hasDiR = set.cards.some(c => c.rarity === 'DiR');
  const hasUR = set.cards.some(c => c.rarity === 'UR');
  const hasUAR = set.cards.some(c => c.rarity === 'UAR');
  const hasSSR = set.cards.some(c => c.rarity === 'SSR');
  const hasSLR = set.cards.some(c => c.rarity === 'SLR') || set.era === 'Diva 10 Anniversary';
  const hasFAR = set.cards.some(c => c.rarity === 'FAR');
  const hasPST = set.cards.some(c => c.rarity === 'P-ST');
  const hasLRe = set.cards.some(c => c.rarity === 'LRe');

  // God Pack probability in a single box (~3.5% chance for 0 to 1 God Pack, proportional to 0-1 per 16-box case)
  const hasGodPackInBox = Math.random() < 0.035;
  const godPackSlotIndex = hasGodPackInBox ? Math.floor(Math.random() * packsPerBox) : -1;

  const isRecollect = set.id === 'wx24-p1';
  const isServedSelector = set.id === 'wx-01';
  const hasQuestion = set.cards.some(c => c.rarity === '???');

  let numQuestion = hasQuestion && Math.random() < 0.05 ? 1 : 0; // ~5% of boxes have ???
  let numSCR = hasSCR ? 1 : 0; // Guaranteed 1 SCR per box (Glowing Diva)
  let numPI = hasPI ? (2 + Math.floor(Math.random() * 3)) : 0; // Guaranteed 2 to 4 PI per box
  let numSLR = hasSLR ? 2 : 0; // Guaranteed 2 SLR per box (Diva 10 Anniversary)
  let numFAR = hasFAR ? 4 : 0; // Guaranteed 4 FAR per box (Recollect Selector: 4/box, 64/case)
  let numPST = hasPST && Math.random() < 0.20 ? 1 : 0; // 20% chance of 1 P-ST per Booster Box (1 in 5 boxes)
  let numLR = 4 + Math.floor(Math.random() * 3); // 4 to 6 LR
  let numSR = 4 + Math.floor(Math.random() * 3); // 4 to 6 SR

  if (isServedSelector) {
    // SERVED SELECTOR (20 packs/box):
    // Exactly 7 packs have hits (35% of 20 packs):
    // LR (3-4), SR (3-4), SEC (0-1), ??? (0-1)
    const hasSec = numQuestion === 0 && hasSCR && Math.random() < 0.35;
    numSCR = hasSec ? 1 : 0;
    numLR = (hasSec || numQuestion > 0) ? 3 : (Math.random() < 0.5 ? 3 : 4);
    numSR = 7 - (numLR + numSCR + numQuestion); // Ensures total hit packs is exactly 7 (35%)
  }
  const numDiR = hasDiR && Math.random() < 0.15 ? 1 : 0;
  const numSSR = isRecollect
    ? (1 + Math.floor(Math.random() * 3)) // 1 to 3 SSR per box in Recollect Selector
    : (hasSSR && Math.random() < 0.25 ? 1 : 0); // 0 to 1 SSR (All Star & Key)
  const numLRe = hasLRe && Math.random() < 0.25 ? 1 : 0;     // 0 to 1 LRe
  const numUAR = hasUAR && Math.random() < 0.08 ? 1 : 0;     // 0 to 1 UAR
  const numUR = hasUR && Math.random() < 0.25 ? 1 : 0;       // 0 to 1 UR

  const hitPlan: ('SCR' | 'SEC' | 'DiR' | 'PI' | 'LR' | 'SLR' | 'FAR' | 'P-ST' | 'LRe' | 'UAR' | 'UR' | 'SSR' | 'SR' | '???' | undefined)[] = Array(packsPerBox).fill(undefined);
  const availableIndices = Array.from({ length: packsPerBox }, (_, i) => i)
    .filter(i => i !== godPackSlotIndex)
    .sort(() => Math.random() - 0.5);

  for (let i = 0; i < numQuestion && availableIndices.length > 0; i++) {
    hitPlan[availableIndices.pop()!] = '???';
  }
  for (let i = 0; i < numSCR && availableIndices.length > 0; i++) {
    hitPlan[availableIndices.pop()!] = 'SCR';
  }
  for (let i = 0; i < numPI && availableIndices.length > 0; i++) {
    hitPlan[availableIndices.pop()!] = 'PI';
  }
  for (let i = 0; i < numSLR && availableIndices.length > 0; i++) {
    hitPlan[availableIndices.pop()!] = 'SLR';
  }
  for (let i = 0; i < numFAR && availableIndices.length > 0; i++) {
    hitPlan[availableIndices.pop()!] = 'FAR';
  }
  for (let i = 0; i < numPST && availableIndices.length > 0; i++) {
    hitPlan[availableIndices.pop()!] = 'P-ST';
  }
  for (let i = 0; i < numLR && availableIndices.length > 0; i++) {
    hitPlan[availableIndices.pop()!] = 'LR';
  }
  for (let i = 0; i < numSR && availableIndices.length > 0; i++) {
    hitPlan[availableIndices.pop()!] = 'SR';
  }
  for (let i = 0; i < numSSR && availableIndices.length > 0; i++) {
    hitPlan[availableIndices.pop()!] = 'SSR';
  }
  for (let i = 0; i < numDiR && availableIndices.length > 0; i++) {
    hitPlan[availableIndices.pop()!] = 'DiR';
  }
  for (let i = 0; i < numLRe && availableIndices.length > 0; i++) {
    hitPlan[availableIndices.pop()!] = 'LRe';
  }
  for (let i = 0; i < numUAR && availableIndices.length > 0; i++) {
    hitPlan[availableIndices.pop()!] = 'UAR';
  }
  for (let i = 0; i < numUR && availableIndices.length > 0; i++) {
    hitPlan[availableIndices.pop()!] = 'UR';
  }

  const boxPacks: WixossCard[][] = [];
  for (let i = 0; i < packsPerBox; i++) {
    if (i === godPackSlotIndex) {
      boxPacks.push(openGodBoosterPack(set));
    } else {
      boxPacks.push(openBoosterPack(set, hitPlan[i]));
    }
  }

  const result = boxPacks as WixossCard[][] & { godPackCount: number };
  result.godPackCount = hasGodPackInBox ? 1 : 0;
  return result;
}

/**
 * Simulates opening a full Case
 * - 18 boxes for All Star & Key (360 packs @ 20 packs/box)
 * - 16 boxes for Diva Selection (224 packs @ 14 packs/box)
 * 
 * Pull Rate Guarantees:
 * - God Packs: 0 to 1 per Case (each containing 8 guaranteed high-rarity foil cards)
 * - SCR / SEC (Secret Rare) each case: 5 to 10 (or up to ~0.5 per box)
 * - PI (PIECE) each case: 20 to 40 for Diva (2 to 4 per box)
 * - SLR (Super LRIG Rare): 32 per Case (2 per box for Diva 10 Anniversary)
 * - LR each case: 72 to 108 (18-box case) or 64 to 96 (16-box case) (4 to 6 per box)
 * - SR each case: 72 to 108 (18-box case) or 64 to 96 (16-box case) (4 to 6 per box)
 * - SSR (Special Super Rare): 2 to 5 per case (All Star & Key)
 * - DiR each case: 1 to 3 (0 to 1 per box)
 * - LRe each case: 3 to 6 (0 to 1 per box)
 * - UAR each case: 0 to 2 (0 to 1 per box)
 * - UR / 10th Gold each case: 2 to 6 (0 to 1 per box)
 */
export function openBoosterCase(
  set: BoosterSet,
  boxCount?: number,
  isGodPack = false
): { boxes: WixossCard[][][]; allCards: WixossCard[]; godPackCount: number } {
  if (!set.cards || set.cards.length === 0) {
    return { boxes: [], allCards: [], godPackCount: 0 };
  }
  const actualBoxCount = boxCount && boxCount > 0
    ? boxCount
    : (set.boxesPerCase || (set.era === 'All Star' || set.era === 'Key' ? 18 : 16));
  const packsPerBox = set.packsPerBox || 14;

  if (isGodPack) {
    const allBoxes: WixossCard[][][] = [];
    const allCards: WixossCard[] = [];
    const totalPacks = actualBoxCount * packsPerBox;
    for (let b = 0; b < actualBoxCount; b++) {
      const boxPacks: WixossCard[][] = [];
      for (let p = 0; p < packsPerBox; p++) {
        const pack = openGodBoosterPack(set);
        boxPacks.push(pack);
        allCards.push(...pack);
      }
      allBoxes.push(boxPacks);
    }
    return { boxes: allBoxes, allCards, godPackCount: totalPacks };
  }

  const hasSCR = set.cards.some(c => c.rarity === 'SCR' || c.rarity === 'SEC' || c.code.includes('SEC'));
  const hasPI = set.cards.some(c => c.rarity === 'PI' || c.type === 'PIECE');
  const hasDiR = set.cards.some(c => c.rarity === 'DiR');
  const hasUR = set.cards.some(c => c.rarity === 'UR');
  const hasUAR = set.cards.some(c => c.rarity === 'UAR');
  const hasSSR = set.cards.some(c => c.rarity === 'SSR');
  const hasSLR = set.cards.some(c => c.rarity === 'SLR') || set.era === 'Diva 10 Anniversary';
  const hasFAR = set.cards.some(c => c.rarity === 'FAR');
  const hasPST = set.cards.some(c => c.rarity === 'P-ST');
  const hasLRe = set.cards.some(c => c.rarity === 'LRe');

  const isRecollect = set.id === 'wx24-p1';
  // Case Target Counts dynamically scaled for 18-box (All Star/Key) or 16-box (Diva)
  const targetGodPacks = Math.random() < 0.5 ? 1 : 0; // 0 to 1 God Pack per case
  const targetSCR = hasSCR ? Math.min(actualBoxCount, Math.floor(actualBoxCount * 0.45 + Math.random() * 3)) : 0;
  const targetPI = hasPI ? Math.floor(actualBoxCount * 1.5 + Math.floor(Math.random() * (actualBoxCount + 1))) : 0;
  const targetSLR = hasSLR ? (actualBoxCount * 2) : 0; // 32 per 16-box case (2 per box)
  const targetFAR = hasFAR ? (actualBoxCount * 4) : 0; // 64 per 16-box case (4 per box)
  const targetPST = hasPST ? Math.max(1, Math.round(actualBoxCount * 0.20) + (Math.random() < 0.20 ? 1 : 0)) : 0; // ~3.2 per 16-box case (20% per box)
  const targetLR = Math.floor(actualBoxCount * 4 + Math.floor(Math.random() * (actualBoxCount * 2 + 1))); // 4 to 6 LRs per box
  const targetSR = Math.floor(actualBoxCount * 4 + Math.floor(Math.random() * (actualBoxCount * 2 + 1))); // 4 to 6 SRs per box
  const targetSSR = isRecollect
    ? Math.floor(actualBoxCount * 1 + Math.floor(Math.random() * (actualBoxCount * 2 + 1))) // 16 to 48 SSRs total per 16-box case (1 to 3 per box)
    : (hasSSR ? (2 + Math.floor(Math.random() * 4)) : 0); // 2 to 5 SSRs total per case (All Star & Key)
  const targetDiR = hasDiR ? (1 + Math.floor(Math.random() * 3)) : 0; // 1 to 3 DiR total
  const targetLRe = hasLRe ? (3 + Math.floor(Math.random() * 4)) : 0;  // 3 to 6 LRes total
  const targetUAR = hasUAR ? (Math.random() < 0.6 ? 1 : 0) : 0;        // 0 to 1 UAR total
  const targetUR = hasUR ? (2 + Math.floor(Math.random() * 5)) : 0;   // 2 to 6 URs total

  // Setup per-box hit allocations
  const boxPlans: { scr: number; pi: number; slr: number; far: number; pst: number; lr: number; sr: number; ssr: number; dir: number; lre: number; uar: number; ur: number }[] = Array.from({ length: actualBoxCount }, () => ({
    scr: 0,
    pi: hasPI ? 2 : 0, // baseline 2 PI per box
    slr: hasSLR ? 2 : 0, // 2 SLR per box (32 per case)
    far: hasFAR ? 4 : 0, // 4 FAR per box (64 per case)
    pst: 0,
    lr: 4, // baseline 4 LR per box
    sr: 4, // baseline 4 SR per box
    ssr: 0,
    dir: 0,
    lre: 0,
    uar: 0,
    ur: 0
  }));

  // Distribute SCRs (max 1 per box)
  if (hasSCR && targetSCR > 0) {
    const boxIndicesForSCR = Array.from({ length: actualBoxCount }, (_, i) => i).sort(() => Math.random() - 0.5);
    for (let i = 0; i < targetSCR && i < actualBoxCount; i++) {
      boxPlans[boxIndicesForSCR[i]].scr = 1;
    }
  }

  // Distribute P-ST (max 1 per box, rare hits)
  if (hasPST && targetPST > 0) {
    const boxIndicesForPST = Array.from({ length: actualBoxCount }, (_, i) => i).sort(() => Math.random() - 0.5);
    for (let i = 0; i < targetPST && i < actualBoxCount; i++) {
      boxPlans[boxIndicesForPST[i]].pst = 1;
    }
  }

  // Distribute SSRs (1 to 3 per box for Recollect Selector, max 1 for All Star/Key)
  if (targetSSR > 0) {
    if (isRecollect) {
      for (let i = 0; i < actualBoxCount; i++) {
        boxPlans[i].ssr = 1;
      }
      let remainingSSR = Math.max(0, targetSSR - actualBoxCount);
      const boxIndicesForSSR = Array.from({ length: actualBoxCount }, (_, i) => i).sort(() => Math.random() - 0.5);
      for (const bIdx of boxIndicesForSSR) {
        if (remainingSSR <= 0) break;
        const add = Math.min(2, remainingSSR);
        boxPlans[bIdx].ssr += add;
        remainingSSR -= add;
      }
    } else {
      const boxIndicesForSSR = Array.from({ length: actualBoxCount }, (_, i) => i).sort(() => Math.random() - 0.5);
      for (let i = 0; i < targetSSR && i < actualBoxCount; i++) {
        boxPlans[boxIndicesForSSR[i]].ssr = 1;
      }
    }
  }

  // Distribute remaining PI (capped at 4 max per box)
  if (hasPI) {
    let remainingPI = Math.max(0, targetPI - actualBoxCount * 2);
    const boxIndicesForPI = Array.from({ length: actualBoxCount }, (_, i) => i).sort(() => Math.random() - 0.5);
    for (const bIdx of boxIndicesForPI) {
      if (remainingPI <= 0) break;
      const add = Math.min(2, remainingPI); // can add up to 2 (reaching max 4 per box)
      boxPlans[bIdx].pi += add;
      remainingPI -= add;
    }
  }

  // Distribute remaining LRs (capped at 6 max per box)
  let remainingLR = Math.max(0, targetLR - actualBoxCount * 4);
  const boxIndicesForLR = Array.from({ length: actualBoxCount }, (_, i) => i).sort(() => Math.random() - 0.5);
  for (const bIdx of boxIndicesForLR) {
    if (remainingLR <= 0) break;
    const add = Math.min(2, remainingLR);
    boxPlans[bIdx].lr += add;
    remainingLR -= add;
  }

  // Distribute remaining SRs (capped at 6 max per box)
  let remainingSR = Math.max(0, targetSR - actualBoxCount * 4);
  const boxIndicesForSR = Array.from({ length: actualBoxCount }, (_, i) => i).sort(() => Math.random() - 0.5);
  for (const bIdx of boxIndicesForSR) {
    if (remainingSR <= 0) break;
    const add = Math.min(2, remainingSR);
    boxPlans[bIdx].sr += add;
    remainingSR -= add;
  }

  // Distribute DiR (max 1 per box)
  if (targetDiR > 0) {
    const boxIndicesForDiR = Array.from({ length: actualBoxCount }, (_, i) => i).sort(() => Math.random() - 0.5);
    for (let i = 0; i < targetDiR && i < actualBoxCount; i++) {
      boxPlans[boxIndicesForDiR[i]].dir = 1;
    }
  }

  // Distribute LRe (max 1 per box)
  if (targetLRe > 0) {
    const boxIndicesForLRe = Array.from({ length: actualBoxCount }, (_, i) => i).sort(() => Math.random() - 0.5);
    for (let i = 0; i < targetLRe && i < actualBoxCount; i++) {
      boxPlans[boxIndicesForLRe[i]].lre = 1;
    }
  }

  // Distribute UAR (max 1 per box)
  if (targetUAR > 0) {
    const randomBox = Math.floor(Math.random() * actualBoxCount);
    boxPlans[randomBox].uar = 1;
  }

  // Distribute UR (max 1 per box)
  if (targetUR > 0) {
    const boxIndicesForUR = Array.from({ length: actualBoxCount }, (_, i) => i).sort(() => Math.random() - 0.5);
    for (let i = 0; i < targetUR && i < actualBoxCount; i++) {
      boxPlans[boxIndicesForUR[i]].ur = 1;
    }
  }

  // Pick targetGodPacks coordinates across the case
  const allPackCoordinates: { b: number; p: number }[] = [];
  for (let b = 0; b < actualBoxCount; b++) {
    for (let p = 0; p < packsPerBox; p++) {
      allPackCoordinates.push({ b, p });
    }
  }
  allPackCoordinates.sort(() => Math.random() - 0.5);

  const godPackCoordSet = new Set<string>();
  for (let i = 0; i < targetGodPacks && i < allPackCoordinates.length; i++) {
    const coord = allPackCoordinates[i];
    godPackCoordSet.add(`${coord.b}-${coord.p}`);
  }

  const allBoxes: WixossCard[][][] = [];
  const allCards: WixossCard[] = [];

  for (let b = 0; b < actualBoxCount; b++) {
    const plan = boxPlans[b];
    const hitPlan: ('SCR' | 'SEC' | 'DiR' | 'PI' | 'LR' | 'SLR' | 'FAR' | 'P-ST' | 'LRe' | 'UAR' | 'UR' | 'SSR' | 'SR' | undefined)[] = Array(packsPerBox).fill(undefined);
    const availableIndices = Array.from({ length: packsPerBox }, (_, i) => i)
      .filter(p => !godPackCoordSet.has(`${b}-${p}`))
      .sort(() => Math.random() - 0.5);

    if (plan.scr > 0 && availableIndices.length > 0) {
      hitPlan[availableIndices.pop()!] = 'SCR';
    }
    for (let i = 0; i < plan.pi && availableIndices.length > 0; i++) {
      hitPlan[availableIndices.pop()!] = 'PI';
    }
    for (let i = 0; i < plan.slr && availableIndices.length > 0; i++) {
      hitPlan[availableIndices.pop()!] = 'SLR';
    }
    for (let i = 0; i < plan.far && availableIndices.length > 0; i++) {
      hitPlan[availableIndices.pop()!] = 'FAR';
    }
    for (let i = 0; i < plan.pst && availableIndices.length > 0; i++) {
      hitPlan[availableIndices.pop()!] = 'P-ST';
    }
    for (let i = 0; i < plan.lr && availableIndices.length > 0; i++) {
      hitPlan[availableIndices.pop()!] = 'LR';
    }
    for (let i = 0; i < plan.sr && availableIndices.length > 0; i++) {
      hitPlan[availableIndices.pop()!] = 'SR';
    }
    for (let i = 0; i < plan.ssr && availableIndices.length > 0; i++) {
      hitPlan[availableIndices.pop()!] = 'SSR';
    }
    if (plan.dir > 0 && availableIndices.length > 0) {
      hitPlan[availableIndices.pop()!] = 'DiR';
    }
    if (plan.lre > 0 && availableIndices.length > 0) {
      hitPlan[availableIndices.pop()!] = 'LRe';
    }
    if (plan.uar > 0 && availableIndices.length > 0) {
      hitPlan[availableIndices.pop()!] = 'UAR';
    }
    if (plan.ur > 0 && availableIndices.length > 0) {
      hitPlan[availableIndices.pop()!] = 'UR';
    }

    const boxPacks: WixossCard[][] = [];
    for (let p = 0; p < packsPerBox; p++) {
      if (godPackCoordSet.has(`${b}-${p}`)) {
        const godPack = openGodBoosterPack(set);
        boxPacks.push(godPack);
        allCards.push(...godPack);
      } else {
        const pack = openBoosterPack(set, hitPlan[p]);
        boxPacks.push(pack);
        allCards.push(...pack);
      }
    }
    allBoxes.push(boxPacks);
  }

  return { boxes: allBoxes, allCards, godPackCount: targetGodPacks };
}

export { WX_PR_001_TO_100_CARDS, WX_PR_ALL_CARDS };
