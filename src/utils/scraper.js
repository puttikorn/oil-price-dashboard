/**
 * Utility for scraping and decoding Thai fuel prices from Kapook.
 */

/**
 * Decodes HTML entities in a string.
 * @param {string} str - The string to decode.
 * @returns {string} The decoded string.
 */
export function decodeHtmlEntities(str) {
  if (!str) return "";
  const entities = {
    "&nbsp;": " ",
    "&amp;": "&",
    "&lt;": "<",
    "&gt;": ">",
    "&quot;": '"',
    "&apos;": "'",
    "&copy;": "©",
    "&reg;": "®",
    "&trade;": "™",
  };
  return str.replace(/&[a-z0-9]+;/gi, (match) => entities[match] || match);
}

/**
 * Regex for matching fuel names and prices in Kapook's Next.js structure.
 * Captures the price part (e.g., 36.69).
 */
export const thaiFuelRegex = /([a-zA-Z0-9\s\.\-\(\)]+)\s*(\d+\.\d+)\s*(บ\.\/ลิตร|บาท\/ลิตร)/;

/**
 * Scrapes fuel prices from a given URL using DOMParser (Client-side only).
 * @param {string} url - The URL to scrape.
 * @returns {Promise<Array<{name: string, price: number}>>} The list of scraped prices.
 */
export async function scrapeKapookPrices(url) {
  if (typeof window === "undefined" || typeof DOMParser === "undefined") {
    throw new Error("DOMParser is only available in a browser environment. Use a server-side scraper for Node.js.");
  }

  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
        "Accept-Language": "th-TH,en-US;q=0.9,en;q=0.8",
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch from ${url}: ${response.status}`);
    }

    const html = await response.text();
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");

    // Look for BCP brand price cards
    const cards = doc.querySelectorAll(".post-body .flex.bg-slate-50.rounded-xl.p-4.space-y-3[data-bcp]");
    const results = [];

    for (const card of cards) {
      const nameEl = card.querySelector(".text-lg.font-semibold");
      const priceEl = card.querySelector(".text-3xl.font-bold.text-blue-600");

      if (nameEl && priceEl) {
        const name = nameEl.textContent?.trim() || "";
        const rawPrice = priceEl.textContent?.trim() || "";
        const decodedPrice = decodeHtmlEntities(rawPrice);
        
        const match = decodedPrice.match(/(\d+\.\d+)/);
        if (match) {
          results.push({
            name: name,
            price: parseFloat(match[1]),
          });
        }
      }
    }

    return results;
  } catch (error) {
    console.error(`Error scraping ${url}:`, error);
    throw error;
  }
}
