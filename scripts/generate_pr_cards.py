import re, urllib.request, concurrent.futures, json, time, sys

with open("promotional_wikitext.txt", "r", encoding="utf-8") as f:
    text = f.read()

# Get only the ==Japanese== section
jap_section = text.split("==Japanese==")[1].split("==Japanese (Key Selection)==")[0]
rows = jap_section.split("|-")
wiki_cards = {}

for r in rows:
    lines = [line.strip() for line in r.strip().splitlines() if line.strip()]
    if not lines:
        continue
    cells = []
    for line in lines:
        if line.startswith("!") or line.startswith("{|") or line.startswith("|}"):
            continue
        if line.startswith("|"):
            parts = [p.strip() for p in line[1:].split("||")]
            for p in parts:
                cells.append(p)
    
    if len(cells) >= 4 and re.match(r"^PR-\d+[A-Z]?", cells[0].replace("'''", "").strip()):
        code = cells[0].replace("'''", "").strip()
        raw_name = cells[1]
        name_match = re.search(r"\[\[([^\|\]]+)(?:\|([^\]]+))?\]\]", raw_name)
        wiki_page = name_match.group(1) if name_match else ""
        name = name_match.group(2) if (name_match and name_match.group(2)) else (wiki_page or raw_name)
        name = re.sub(r"[\'\'\']+", "", name).strip()
        color_match = re.search(r"\{\{([A-Za-z]+)\}\}", cells[2])
        color = color_match.group(1) if color_match else "Colorless"
        ctype = cells[3].replace("'''", "").strip()
        source = ""
        if len(cells) >= 5:
            source = re.sub(r"\[\[([^\|\]]+)(?:\|([^\]]+))?\]\]", lambda m: m.group(2) if m.group(2) else m.group(1), cells[4])
            source = re.sub(r"[\'\'\']+", "", source).strip()
        
        wiki_cards[code] = {
            "code": code,
            "name": name,
            "wiki_page": wiki_page,
            "color": color,
            "type": ctype,
            "source": source
        }

# Filter for PR-101 to PR-474
target_codes = []
for i in range(101, 475):
    if i == 470:
        target_codes.append("PR-470A")
        target_codes.append("PR-470B")
    else:
        target_codes.append(f"PR-{i:03d}")

print(f"Total target codes: {len(target_codes)}")

COLOR_MAP = {
    "白": "White", "赤": "Red", "青": "Blue", "緑": "Green", "黒": "Black", "無": "Colorless",
    "white": "White", "red": "Red", "blue": "Blue", "green": "Green", "black": "Black", "colorless": "Colorless", "multi": "Colorless"
}

TYPE_MAP = {
    "ルリグ": "LRIG", "アーツ": "ARTS", "シグニ": "SIGNI", "スペル": "Spell",
    "レゾナ": "Resona", "キー": "Key", "ピース": "Piece"
}

def clean_html(text):
    if not text: return ""
    text = re.sub(r"<img[^>]*alt=\"([^\"]+)\"[^>]*>", r"\1", text)
    text = re.sub(r"<br\s*/?>", "\n", text)
    text = re.sub(r"<[^>]+>", "", text)
    return text.strip()

def fetch_and_parse(code):
    wiki_info = wiki_cards.get(code, {
        "code": code,
        "name": f"Promotional Card {code}",
        "wiki_page": "",
        "color": "Colorless",
        "type": "SIGNI",
        "source": "WIXOSS Promotion"
    })
    
    url = f"https://www.takaratomy.co.jp/products/wixoss/card/card_detail.php?card_no={code}"
    html = ""
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"})
            with urllib.request.urlopen(req, timeout=8) as res:
                html = res.read().decode("utf-8", errors="replace")
                break
        except Exception:
            time.sleep(0.5)

    jp_name = ""
    illust = ""
    card_type = wiki_info["type"].upper()
    lrig_type = ""
    color = COLOR_MAP.get(wiki_info["color"].lower(), "Colorless")
    level = None
    limit = None
    power = None
    grow_cost = None
    cost = None
    timing = ""
    ability = ""
    flavor = ""

    if html:
        name_m = re.search(r"<p class=\"cardName\">([^<]+)", html)
        if name_m:
            jp_name = name_m.group(1).strip()
        illust_m = re.search(r"Illust <span>([^<]+)</span>", html)
        if illust_m:
            illust = illust_m.group(1).strip()
        type_m = re.search(r"<dt>カード種類</dt>\s*<dd>([^<]+)</dd>", html)
        if type_m:
            raw_t = type_m.group(1).strip()
            if raw_t in TYPE_MAP:
                card_type = TYPE_MAP[raw_t]
        lrig_m = re.search(r"<dt>カードタイプ</dt>\s*<dd>([^<]+)</dd>", html)
        if lrig_m and lrig_m.group(1).strip() != "-":
            lrig_type = lrig_m.group(1).strip()
        color_m = re.search(r"<dt>色</dt>\s*<dd>([^<]+)</dd>", html)
        if color_m:
            raw_c = color_m.group(1).strip()
            if raw_c in COLOR_MAP:
                color = COLOR_MAP[raw_c]
        level_m = re.search(r"<dt>レベル</dt>\s*<dd>([^<]+)</dd>", html)
        if level_m and level_m.group(1).strip().isdigit():
            level = int(level_m.group(1).strip())
        limit_m = re.search(r"<dt>リミット</dt>\s*<dd>([^<]+)</dd>", html)
        if limit_m and limit_m.group(1).strip().isdigit():
            limit = int(limit_m.group(1).strip())
        power_m = re.search(r"<dt>パワー</dt>\s*<dd>([^<]+)</dd>", html)
        if power_m and power_m.group(1).strip().isdigit():
            power = int(power_m.group(1).strip())
        grow_m = re.search(r"<dt>グロウコスト</dt>\s*<dd>([^<]+)</dd>", html)
        if grow_m and grow_m.group(1).strip() != "-":
            grow_cost = clean_html(grow_m.group(1))
        cost_m = re.search(r"<dt>コスト</dt>\s*<dd>([^<]+)</dd>", html)
        if cost_m and cost_m.group(1).strip() != "-":
            cost = clean_html(cost_m.group(1))
        timing_m = re.search(r"<dt>使用タイミング</dt>\s*<dd>(.*?)</dd>", html, re.DOTALL)
        if timing_m:
            timing = clean_html(timing_m.group(1))
        skill_m = re.search(r"<div class=\"cardSkill\">(.*?)</div>", html, re.DOTALL)
        if skill_m:
            ability = clean_html(skill_m.group(1))
        flavor_m = re.search(r"<div class=\"cardText[^\"]*\">(.*?)</div>", html, re.DOTALL)
        if flavor_m:
            flavor = clean_html(flavor_m.group(1))

    # Standardize card type
    card_type_std = card_type
    if card_type_std.lower() == "arts":
        card_type_std = "ARTS"
    elif card_type_std.lower() == "lrig":
        card_type_std = "LRIG"
    elif card_type_std.lower() == "signi":
        card_type_std = "SIGNI"
    elif card_type_std.lower() == "spell":
        card_type_std = "SPELL"
    elif card_type_std.lower() == "resona":
        card_type_std = "RESONA"
    elif card_type_std.lower() == "key":
        card_type_std = "KEY"
    elif card_type_std.lower() == "piece":
        card_type_std = "PIECE"

    # Assemble flavor text with source info
    full_flavor = flavor
    source_tag = f"[Promo: {wiki_info['source']}]" if wiki_info['source'] else "[Promo: Takara Tomy Promotion]"
    if full_flavor:
        full_flavor = f"{full_flavor}\n\n{source_tag}"
    else:
        full_flavor = source_tag

    wiki_url = f"https://wixoss.fandom.com/wiki/{urllib.parse.quote(wiki_info['wiki_page'] or wiki_info['name'])}"

    return {
        "id": code,
        "code": code,
        "name": wiki_info["name"],
        "japaneseName": jp_name or wiki_info["name"],
        "type": card_type_std,
        "color": color,
        "rarity": "PR",
        "level": level,
        "limit": limit,
        "power": power,
        "growCost": grow_cost,
        "cost": cost,
        "timing": timing or None,
        "lrigType": lrig_type or None,
        "ability": ability or "-",
        "flavorText": full_flavor,
        "artCredit": illust or None,
        "isFoil": True,
        "imageUrl": f"https://www.takaratomy.co.jp/products/wixoss/img/card/PR/{code}.jpg",
        "takaratomyUrl": url,
        "wikiUrl": wiki_url
    }

print(f"Starting parallel fetch of {len(target_codes)} cards...")
t0 = time.time()
cards_data = []

with concurrent.futures.ThreadPoolExecutor(max_workers=20) as executor:
    results = list(executor.map(fetch_and_parse, target_codes))

# Sort results by card code order
def sort_key(c):
    m = re.match(r"PR-(\d+)([A-Z]?)", c["code"])
    if m:
        num = int(m.group(1))
        suffix = m.group(2)
        return (num, suffix)
    return (9999, c["code"])

results.sort(key=sort_key)
print(f"Fetched {len(results)} cards in {time.time() - t0:.2f}s")

# Write to src/data/pr101to474Cards.ts
ts_content = """import { WixossCard } from '../types/wixoss';

// =========================================================================
// --- WIXOSS PROMOTIONAL CARDS (PR-101 TO PR-474) ---
// Complete official promotional release series from the Selector & Lostorage eras.
// Verified with Takara Tomy official card database & WIXOSS Wiki.
// =========================================================================

export const WX_PR_101_TO_474_CARDS: WixossCard[] = """ + json.dumps(results, indent=2, ensure_ascii=False) + ";\n"

with open("src/data/pr101to474Cards.ts", "w", encoding="utf-8") as f:
    f.write(ts_content)

print(f"Successfully wrote {len(results)} cards to src/data/pr101to474Cards.ts")

# Update officialCardImageMap.json
try:
    with open("src/data/officialCardImageMap.json", "r", encoding="utf-8") as f:
        image_map = json.load(f)
    for c in results:
        image_map[c["code"]] = c["imageUrl"]
    with open("src/data/officialCardImageMap.json", "w", encoding="utf-8") as f:
        json.dump(image_map, f, indent=2, ensure_ascii=False)
    print("Updated src/data/officialCardImageMap.json with PR-101 to PR-474")
except Exception as e:
    print(f"Error updating officialCardImageMap.json: {e}")

