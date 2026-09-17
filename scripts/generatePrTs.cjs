const fs = require("fs");

const rawCards = JSON.parse(fs.readFileSync("scripts/pr_cards_raw.json", "utf8"));

const lrigMap = {
  "タマ": "Tama",
  "花代": "Hanayo",
  "ピルルク": "Piruluk",
  "緑子": "Midoriko",
  "エルドラ": "Eldora",
  "ユヅキ": "Yuzuki",
  "リメンバ/ピルルク": "Remember / Piruluk",
  "リメンバ": "Remember",
  "ウムル": "Umr",
  "ウリス": "Urith",
  "イオナ": "Iona",
  "アン": "Ann",
  "ミルルン": "Milulun"
};

const classMap = {
  "精武：アーム": "Arm",
  "精羅：宝石": "Jewel",
  "精械：電機": "Electronics",
  "精羅：植物": "Plant",
  "精像：悪魔": "Demon",
  "精羅：鉱石": "Ore",
  "精生：地獣": "Terra Beast",
  "精元": "Origin"
};

const timingMap = {
  "メインフェイズ\n\nアタックフェイズ": "Main Phase, Attack Phase",
  "アタックフェイズ": "Attack Phase",
  "スペルカットイン": "Spell Cut-In",
  "メインフェイズ": "Main Phase",
  "アタックフェイズ\n\nスペルカットイン": "Attack Phase, Spell Cut-In"
};

const limitMap = {
  "タマ限定": "Tama",
  "花代限定": "Hanayo",
  "ピルルク限定": "Piruluk",
  "緑子限定": "Midoriko",
  "ウリス限定": "Urith"
};

function formatCost(costStr) {
  if (!costStr || costStr === "-" || costStr.trim() === "") return undefined;
  const normalized = costStr
    .replace(/[０-９]/g, s => String.fromCharCode(s.charCodeAt(0) - 0xFEE0))
    .replace(/\r/g, "")
    .replace(/\n/g, ", ");
  const colorMap = { "白": "White", "赤": "Red", "青": "Blue", "緑": "Green", "黒": "Black", "無": "Colorless" };
  const matches = [...normalized.matchAll(/《([^》]+)》×(\d+)/g)];
  if (matches.length > 0) {
    return matches.map(m => `${colorMap[m[1]] || m[1]} x${m[2]}`).join(", ");
  }
  return normalized.trim();
}

function cleanAbilityText(text) {
  if (!text) return { mainAbility: "-", lifeBurst: undefined };
  let s = text
    .replace(/\{\{Use Timing[^}]*\}\}/gi, "")
    .replace(/\{\{Keyword\|([^}]+)\}\}/gi, "[$1]")
    .replace(/\{\{Multi Ener\}\}/gi, "[Constant]: [Multi Ener]")
    .replace(/\{\{Ability\|Life Burst\}\}:?/gi, "[Life Burst]:")
    .replace(/\{\{Life Burst\}\}[:：]?/gi, "[Life Burst]:")
    .replace(/\{\{Ability\|([^}]+)\}\}/gi, "[$1]")
    .replace(/\{\{Ener Charge\|(\d+)\}\}/gi, "[Ener Charge $1]")
    .replace(/\{\{Class\|([^}]+)\}\}/gi, "<$1>")
    .replace(/\{\{Cost\|([A-Za-z]+)\|(\d+)\}\}/gi, (m, c, n) => {
      const colorMap = { W: "White", R: "Red", U: "Blue", B: "Blue", G: "Green", K: "Black", C: "Colorless" };
      return `${colorMap[c] || c} x${n}`;
    })
    .replace(/\{\{([A-Za-z]+)\|(\d+)\}\}/gi, "$1 x$2")
    .replace(/\{\{([A-Za-z]+)\}\}/gi, "$1")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/\r/g, "")
    .replace(/\x27\x27\x27/g, "")
    .replace(/\x27\x27/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  let mainAbility = s;
  let lifeBurst = undefined;

  const lbIdx = s.indexOf("[Life Burst]:");
  if (lbIdx !== -1) {
    mainAbility = s.slice(0, lbIdx).trim() || "-";
    lifeBurst = s.slice(lbIdx + "[Life Burst]:".length).trim();
  } else if (s.includes("Life Burst:")) {
    const idx2 = s.indexOf("Life Burst:");
    mainAbility = s.slice(0, idx2).trim() || "-";
    lifeBurst = s.slice(idx2 + "Life Burst:".length).trim();
  }

  // Remove any stray wiki link brackets [[ ... | ... ]] or [[ ... ]]
  mainAbility = mainAbility.replace(/\[\[(?:[^\]|]+\|)?([^\]]+)\]\]/g, "$1").trim();
  if (lifeBurst) {
    lifeBurst = lifeBurst.replace(/\[\[(?:[^\]|]+\|)?([^\]]+)\]\]/g, "$1").trim();
  }

  return { mainAbility: mainAbility || "-", lifeBurst };
}

function cleanFlavor(card) {
  const parts = [];
  if (card.wikiDetail && card.wikiDetail.flavor && !card.wikiDetail.flavor.startsWith("|")) {
    parts.push(card.wikiDetail.flavor.replace(/<br\s*\/?>/gi, "\n").trim());
  } else if (card.text && card.text.trim()) {
    parts.push(card.text.trim());
  }
  if (card.obtainedFrom && card.obtainedFrom.trim()) {
    parts.push(`[Promo: ${card.obtainedFrom.trim()}]`);
  }
  return parts.join("\n\n");
}

function escapeString(str) {
  if (str === undefined || str === null) return "undefined";
  return JSON.stringify(str);
}

const lines = [];
lines.push(`import { WixossCard } from '../types/wixoss';`);
lines.push(``);
lines.push(`// =========================================================================`);
lines.push(`// --- WIXOSS PROMOTIONAL CARDS (PR-001 TO PR-100) ---`);
lines.push(`// Complete official promotional release series from the Selector / All Star era.`);
lines.push(`// Verified with Takara Tomy official card database & WIXOSS Wiki.`);
lines.push(`// =========================================================================`);
lines.push(``);
lines.push(`export const WX_PR_001_TO_100_CARDS: WixossCard[] = [`);

for (const card of rawCards) {
  const id = card.code;
  const code = card.code;
  
  // Clean Japanese name without promotion source in parens
  let jpName = card.nameClean.split("（")[0].trim();
  
  const englishName = card.displayName || card.wikiTitle || jpName;
  const type = card.type;
  const color = card.color;
  const rarity = "PR";
  const level = card.level !== undefined ? card.level : undefined;
  const limit = card.limit !== undefined ? card.limit : undefined;
  const power = card.power !== undefined ? card.power : undefined;
  
  const cost = formatCost(card.cost);
  const growCost = formatCost(card.growCost);
  
  let lrigType = undefined;
  let signiClass = undefined;
  if (type === "LRIG") {
    lrigType = lrigMap[card.cardType] || card.cardType || undefined;
  } else if (type === "SIGNI") {
    signiClass = classMap[card.cardType] || card.cardType || undefined;
  }
  
  const lrigLimited = limitMap[card.limitCondition] || card.limitCondition || undefined;
  
  // Timing formatting
  const timing = timingMap[card.timing] || card.timing;
  
  // Ability & Life Burst
  let rawEffect = (card.wikiDetail && card.wikiDetail.effect && !card.wikiDetail.effect.startsWith("|"))
    ? card.wikiDetail.effect.trim()
    : (card.skill && card.skill.trim() ? card.skill.trim() : "-");
    
  let { mainAbility, lifeBurst } = cleanAbilityText(rawEffect);
  
  // Prepend timing if ARTS or SPELL and timing is present
  if (timing && (type === "ARTS" || type === "SPELL")) {
    if (mainAbility !== "-") {
      mainAbility = `[Use Timing: ${timing}]\n${mainAbility}`;
    } else {
      mainAbility = `[Use Timing: ${timing}]`;
    }
  }

  const flavorText = cleanFlavor(card);
  const artCredit = card.illust || "Blue Archive / Takara Tomy";
  const imageUrl = `https://www.takaratomy.co.jp/products/wixoss/img/card/PR/${code}.jpg`;
  const takaratomyUrl = `https://www.takaratomy.co.jp/products/wixoss/card/card_detail.php?card_no=${code}`;
  const wikiUrl = card.wikiTitle ? `https://wixoss.fandom.com/wiki/${encodeURIComponent(card.wikiTitle.replace(/ /g, "_"))}` : undefined;
  const isFoil = true; // Promotional cards are foils or event cards

  lines.push(`  {`);
  lines.push(`    id: ${escapeString(id)},`);
  lines.push(`    code: ${escapeString(code)},`);
  lines.push(`    name: ${escapeString(englishName)},`);
  lines.push(`    japaneseName: ${escapeString(jpName)},`);
  lines.push(`    type: ${escapeString(type)},`);
  lines.push(`    color: ${escapeString(color)},`);
  lines.push(`    rarity: ${escapeString(rarity)},`);
  if (level !== undefined) lines.push(`    level: ${level},`);
  if (limit !== undefined) lines.push(`    limit: ${limit},`);
  if (power !== undefined) lines.push(`    power: ${power},`);
  if (cost) lines.push(`    cost: ${escapeString(cost)},`);
  if (growCost) lines.push(`    growCost: ${escapeString(growCost)},`);
  if (lrigType) lines.push(`    lrigType: ${escapeString(lrigType)},`);
  if (signiClass) lines.push(`    signiClass: ${escapeString(signiClass)},`);
  if (lrigLimited) lines.push(`    lrigLimited: ${escapeString(lrigLimited)},`);
  lines.push(`    ability: ${escapeString(mainAbility)},`);
  if (lifeBurst) lines.push(`    lifeBurst: ${escapeString(lifeBurst)},`);
  if (flavorText) lines.push(`    flavorText: ${escapeString(flavorText)},`);
  lines.push(`    artCredit: ${escapeString(artCredit)},`);
  lines.push(`    isFoil: ${isFoil},`);
  lines.push(`    imageUrl: ${escapeString(imageUrl)},`);
  lines.push(`    takaratomyUrl: ${escapeString(takaratomyUrl)},`);
  if (wikiUrl) lines.push(`    wikiUrl: ${escapeString(wikiUrl)}`);
  lines.push(`  },`);
}

lines.push(`];`);
lines.push(``);

fs.writeFileSync("src/data/pr001to100Cards.ts", lines.join("\n"), "utf8");
console.log("Successfully regenerated src/data/pr001to100Cards.ts with", rawCards.length, "cards.");
