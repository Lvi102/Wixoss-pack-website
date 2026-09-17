const https = require("https");
const fs = require("fs");

function fetchUrl(url) {
  return new Promise((resolve) => {
    https.get(url, { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" } }, (res) => {
      let data = "";
      res.on("data", chunk => data += chunk);
      res.on("end", () => resolve(data));
    }).on("error", (err) => {
      console.error("Error fetching", url, err.message);
      resolve("");
    });
  });
}

function cleanHtml(str) {
  if (!str) return "";
  return str
    .replace(/<img[^>]*alt="《([^》]+)》"[^>]*>/g, "[$1]")
    .replace(/<img[^>]*alt="【([^】]+)】"[^>]*>/g, "【$1】")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .trim();
}

function cleanWikitext(str) {
  if (!str) return "";
  return str
    .replace(/\[\[(?:[^\]|]+\|)?([^\]]+)\]\]/g, "$1")
    .replace(/\{\{Cost\|([A-Za-z]+)\|(\d+)\}\}/g, (m, c, n) => {
      const colorMap = { W: "White", R: "Red", U: "Blue", B: "Blue", G: "Green", K: "Black", C: "Colorless" };
      return `${colorMap[c] || c} x${n}`;
    })
    .replace(/\{\{([A-Za-z]+)\|(\d+)\}\}/g, "$1 x$2")
    .replace(/\{\{([A-Za-z]+)\}\}/g, "$1")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/\x27\x27\x27/g, "")
    .replace(/\x27\x27/g, "")
    .trim();
}

function mapColor(c) {
  if (!c) return "Colorless";
  c = c.trim();
  if (c.includes("白") || c.toLowerCase() === "white") return "White";
  if (c.includes("赤") || c.toLowerCase() === "red") return "Red";
  if (c.includes("青") || c.toLowerCase() === "blue") return "Blue";
  if (c.includes("緑") || c.toLowerCase() === "green") return "Green";
  if (c.includes("黒") || c.toLowerCase() === "black") return "Black";
  return "Colorless";
}

function mapType(t) {
  if (!t) return "SIGNI";
  t = t.trim();
  if (t === "ルリグ" || t === "LRIG") return "LRIG";
  if (t === "シグニ" || t === "SIGNI") return "SIGNI";
  if (t === "スペル" || t === "SPELL" || t === "Spell") return "SPELL";
  if (t === "アーツ" || t === "ARTS") return "ARTS";
  return "SIGNI";
}

function formatCost(costStr) {
  if (!costStr || costStr === "-" || costStr.trim() === "") return undefined;
  // replace 《白》×１ with White x1
  const colorMap = { "白": "White", "赤": "Red", "青": "Blue", "緑": "Green", "黒": "Black", "無": "Colorless" };
  let formatted = costStr.replace(/《([^》]+)》×(\d+)/g, (m, c, n) => {
    return `${colorMap[c] || c} x${n}`;
  }).replace(/\n/g, ", ").trim();
  if (!formatted || formatted === "-") return undefined;
  return formatted;
}

async function main() {
  console.log("Fetching Promotional table from WIXOSS Wiki...");
  const promoWikiHtml = await fetchUrl("https://wixoss.fandom.com/api.php?action=parse&page=Promotional&prop=wikitext&format=json");
  const promoJson = JSON.parse(promoWikiHtml);
  const promoText = promoJson.parse.wikitext["*"];
  const jpSection = promoText.split("==Japanese==")[1].split(/==[A-Za-z]+==/)[0];
  const rows = jpSection.split(/\|-\s*/);
  
  const wikiPromoMap = {};
  for (const row of rows) {
    const parts = row.split("|").map(p => p.trim()).filter(Boolean);
    const prPart = parts.find(p => /^PR-\d{3}$/.test(p));
    if (prPart) {
      const num = parseInt(prPart.replace("PR-", ""), 10);
      if (num >= 1 && num <= 100) {
        // extract [[title|display]] or [[title]]
        const titleMatch = row.match(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/);
        const wikiTitle = titleMatch ? titleMatch[1].trim() : "";
        const displayName = titleMatch ? (titleMatch[2] ? titleMatch[2].trim() : wikiTitle) : "";
        
        // Obtained from is typically last part
        const lastPart = parts[parts.length - 1];
        wikiPromoMap[prPart] = {
          code: prPart,
          wikiTitle,
          displayName,
          obtainedFrom: cleanWikitext(lastPart)
        };
      }
    }
  }
  console.log(`Mapped ${Object.keys(wikiPromoMap).length} promo entries from Wiki.`);

  console.log("Fetching Takara Tomy and Wiki card detail for PR-001 to PR-100...");
  const cards = [];
  const concurrency = 5;

  for (let i = 1; i <= 100; i += concurrency) {
    const batch = [];
    for (let j = i; j < i + concurrency && j <= 100; j++) {
      const code = "PR-" + String(j).padStart(3, "0");
      batch.push((async () => {
        const ttHtml = await fetchUrl(`https://www.takaratomy.co.jp/products/wixoss/card/card_detail.php?card_no=${code}`);
        const wikiInfo = wikiPromoMap[code] || {};
        
        let wikiDetail = {};
        if (wikiInfo.wikiTitle) {
          const wikiCardData = await fetchUrl(`https://wixoss.fandom.com/api.php?action=parse&page=${encodeURIComponent(wikiInfo.wikiTitle)}&prop=wikitext&format=json`);
          try {
            const wjson = JSON.parse(wikiCardData);
            if (wjson.parse && wjson.parse.wikitext) {
              const wt = wjson.parse.wikitext["*"];
              const effectMatch = wt.match(/\|\s*effect\s*=\s*([\s\S]*?)(?=\n\s*\||\n\}\})/);
              const burstMatch = wt.match(/\|\s*burst\s*=\s*([\s\S]*?)(?=\n\s*\||\n\}\})/);
              const flavorMatch = wt.match(/\|\s*flavor1?\s*=\s*([\s\S]*?)(?=\n\s*\||\n\}\})/);
              wikiDetail.effect = effectMatch ? cleanWikitext(effectMatch[1]) : "";
              wikiDetail.burst = burstMatch ? cleanWikitext(burstMatch[1]) : "";
              wikiDetail.flavor = flavorMatch ? cleanWikitext(flavorMatch[1]) : "";
            }
          } catch(e) {}
        }

        // Parse Takara Tomy HTML
        const cardNum = (ttHtml.match(/<p class="cardNum">([^<]+)<\/p>/) || [])[1] || code;
        const nameRaw = (ttHtml.match(/<p class="cardName">([\s\S]*?)<\/p>/) || [])[1] || "";
        const nameClean = cleanHtml(nameRaw.split("<br")[0]);
        const kana = (nameRaw.match(/<span>＜([^＞]+)＞<\/span>/) || [])[1] || "";
        const rarity = "PR";
        const typeRaw = cleanHtml((ttHtml.match(/<dt>カード種類<\/dt>\s*<dd>([\s\S]*?)<\/dd>/) || [])[1]);
        const cardType = cleanHtml((ttHtml.match(/<dt>カードタイプ<\/dt>\s*<dd>([\s\S]*?)<\/dd>/) || [])[1]);
        const colorRaw = cleanHtml((ttHtml.match(/<dt>色<\/dt>\s*<dd>([\s\S]*?)<\/dd>/) || [])[1]);
        const levelRaw = cleanHtml((ttHtml.match(/<dt>レベル<\/dt>\s*<dd>([\s\S]*?)<\/dd>/) || [])[1]);
        const growCostRaw = cleanHtml((ttHtml.match(/<dt>グロウコスト<\/dt>\s*<dd>([\s\S]*?)<\/dd>/) || [])[1]);
        const costRaw = cleanHtml((ttHtml.match(/<dt>コスト<\/dt>\s*<dd>([\s\S]*?)<\/dd>/) || [])[1]);
        const limitRaw = cleanHtml((ttHtml.match(/<dt>リミット<\/dt>\s*<dd>([\s\S]*?)<\/dd>/) || [])[1]);
        const powerRaw = cleanHtml((ttHtml.match(/<dt>パワー<\/dt>\s*<dd>([\s\S]*?)<\/dd>/) || [])[1]);
        const limitCondition = cleanHtml((ttHtml.match(/<dt>限定条件<\/dt>\s*<dd>([\s\S]*?)<\/dd>/) || [])[1]);
        const timingRaw = cleanHtml((ttHtml.match(/<dt>使用タイミング<\/dt>\s*<dd>([\s\S]*?)<\/dd>/) || [])[1]);
        const skill = cleanHtml((ttHtml.match(/<div class="cardSkill">([\s\S]*?)<\/div>/) || [])[1]);
        const text = cleanHtml((ttHtml.match(/<div class="cardText[^"]*">([\s\S]*?)<\/div>/) || [])[1]);
        const illust = cleanHtml((ttHtml.match(/<p>Illust <span>([^<]+)<\/span><\/p>/) || [])[1]);

        return {
          num: j,
          code,
          nameClean,
          kana,
          wikiTitle: wikiInfo.wikiTitle || nameClean,
          displayName: wikiInfo.displayName || wikiInfo.wikiTitle || nameClean,
          obtainedFrom: wikiInfo.obtainedFrom || "",
          type: mapType(typeRaw),
          color: mapColor(colorRaw),
          rarity,
          level: (levelRaw && levelRaw !== "-") ? parseInt(levelRaw, 10) : undefined,
          limit: (limitRaw && limitRaw !== "-") ? parseInt(limitRaw, 10) : undefined,
          power: (powerRaw && powerRaw !== "-") ? parseInt(powerRaw, 10) : undefined,
          cost: formatCost(costRaw),
          growCost: formatCost(growCostRaw),
          timing: timingRaw && timingRaw !== "-" ? timingRaw.trim() : undefined,
          cardType: cardType && cardType !== "-" ? cardType : undefined,
          limitCondition: limitCondition && limitCondition !== "-" ? limitCondition : undefined,
          skill,
          text,
          illust,
          wikiDetail
        };
      })());
    }
    const results = await Promise.all(batch);
    cards.push(...results);
    console.log(`Processed up to PR-${String(Math.min(i + concurrency - 1, 100)).padStart(3, "0")} / 100`);
  }

  cards.sort((a, b) => a.num - b.num);
  fs.writeFileSync("scripts/pr_cards_raw.json", JSON.stringify(cards, null, 2), "utf8");
  console.log("Saved scripts/pr_cards_raw.json");
}

main();
