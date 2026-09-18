import re

with open("promotional_wikitext.txt", "r", encoding="utf-8") as f:
    text = f.read()

# Get only the ==Japanese== section
jap_section = text.split("==Japanese==")[1].split("==Japanese (Key Selection)==")[0]

rows = jap_section.split("|-")
cards = []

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
        name = re.sub(r"\[\[([^\|\]]+)(?:\|([^\]]+))?\]\]", lambda m: m.group(2) if m.group(2) else m.group(1), cells[1])
        name = re.sub(r"[\'\'\']+", "", name).strip()
        color_match = re.search(r"\{\{([A-Za-z]+)\}\}", cells[2])
        color = color_match.group(1) if color_match else "Colorless"
        ctype = cells[3].replace("'''", "").strip()
        source = ""
        if len(cells) >= 5:
            source = re.sub(r"\[\[([^\|\]]+)(?:\|([^\]]+))?\]\]", lambda m: m.group(2) if m.group(2) else m.group(1), cells[4])
            source = re.sub(r"[\'\'\']+", "", source).strip()
        cards.append({
            "code": code,
            "name": name,
            "color": color,
            "type": ctype,
            "source": source
        })

print(f"Total Japanese PR cards parsed: {len(cards)}")
pr101_to_474 = [c for c in cards if int(re.match(r"PR-(\d+)", c["code"]).group(1)) >= 101]
print(f"Total cards from PR-101 to PR-474: {len(pr101_to_474)}")
print("First 3:", pr101_to_474[:3])
print("Last 3:", pr101_to_474[-3:])

