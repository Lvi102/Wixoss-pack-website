import fs from 'fs';
import path from 'path';

async function scrapeSet(productNo: string) {
  const map: Record<string, string> = {};
  let page = 1;
  while (page <= 25) {
    const url = `https://www.takaratomy.co.jp/products/wixoss/card/card_list.php?card_page=${page}&product_type=booster&product_no=${encodeURIComponent(productNo)}`;
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(6000) });
      if (!res.ok) break;
      const html = await res.text();
      const regex = /card_no=([^"&\x27]+)[\s\S]*?<img[^>]*src=["\x27]([^"\x27]*img\/card\/[^"\x27]*)["\x27]/gi;
      let match: RegExpExecArray | null;
      let foundThisPage = 0;
      while ((match = regex.exec(html)) !== null) {
        const code = match[1].trim();
        const img = match[2].trim();
        if (!map[code]) {
          map[code] = img;
          foundThisPage++;
        }
      }
      if (foundThisPage === 0) break;
      page++;
    } catch (e: any) {
      console.warn(`Error on page ${page} of ${productNo}:`, e.message);
      break;
    }
  }
  console.log(`Product ${productNo}: Fetched ${Object.keys(map).length} cards.`);
  return map;
}

async function main() {
  console.log('Fetching official card images from Takara Tomy...');
  const sets = ['WX-01', 'WXDi-P01', 'WX24-P1', 'WX26-P1', 'WX25-CP1'];
  const allImages: Record<string, string> = {};

  for (const set of sets) {
    const setMap = await scrapeSet(set);
    Object.assign(allImages, setMap);
  }

  const outputPath = path.join(process.cwd(), 'src/data/officialCardImageMap.json');
  fs.writeFileSync(outputPath, JSON.stringify(allImages, null, 2), 'utf-8');
  console.log(`Successfully wrote ${Object.keys(allImages).length} cards to ${outputPath}`);
}

main().catch(console.error);
