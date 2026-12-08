#!/usr/bin/env node
/**
 * Headless Thai retail fuel price scraper + LINE price-change notifier.
 *
 * Designed to run in GitHub Actions (see .github/workflows/scrape.yml)
 * but also works locally: `node scripts/run-scraper.js`
 *
 * Flow:
 *   1. Fetch Kapook Gas Price HTML (server-side, no CORS issues).
 *   2. Extract fuel prices per brand using regex parsing.
 *   3. Compare with previous prices (state file, or RESTful-API.dev cloud DB
 *      when available) to detect price changes.
 *   4. If any tracked fuel changed by >= threshold, send a LINE notification
 *      (push to LINE_RECEIVER_ID, or broadcast if not set).
 *
 * Environment variables:
 *   LINE_CHANNEL_TOKEN  (required for sending) LINE Messaging API channel access token
 *   LINE_RECEIVER_ID    (optional)             If empty, uses broadcast instead of push
 *   SCRAPE_STATE_URL    (optional)             RESTful-API.dev object endpoint for cloud state
 *   SCRAPE_STATE_FILE   (optional)             Local state file path (default: .last-prices.json)
 *   PRICE_THRESHOLD     (optional)             Min absolute change in THB to trigger alert (default: 0.10)
 */

const KAPOOK_URL = 'https://gasprice.kapook.com/';
const DEFAULT_STATE_FILE = '.last-prices.json';
const DEFAULT_CLOUD_STATE_URL =
  'https://api.restful-api.dev/objects/ff8081819ff5b11001a00e019e2f31ea';
const DEFAULT_THRESHOLD = 0.1;

// Ordered substring rules — first match wins (mirrors src/services/oilService.js)
const NAME_RULES = [
  { keys: ['แก๊สโซฮอล์ 99 พรีเมียม', 'แก๊สโซฮอล์ 99'], id: 'prem_g99' },
  { keys: ['แก๊สโซฮอล์ 95 พรีเมียม', 'พรีเมียม แก๊สโซฮอล์ 95'], id: 'prem_g95' },
  { keys: ['แก๊สโซฮอล์ 95', 'แก๊สโซฮอล์95'], id: 'g95' },
  { keys: ['แก๊สโซฮอล์ 91', 'แก๊สโซฮอล์91'], id: 'g91' },
  { keys: ['แก๊สโซฮอล์ E20', 'แก๊สโซฮอล์E20'], id: 'e20' },
  { keys: ['แก๊สโซฮอล์ E85', 'แก๊สโซฮอล์E85'], id: 'e85' },
  { keys: ['เบนซิน 95', 'เบนซิน95'], id: 'ben95' },
  { keys: ['ไฮ พรีเมียม ดีเซล', 'ดีเซลพรีเมียม', 'วี-เพาเวอร์ ดีเซล'], id: 'prem_diesel' },
  { keys: ['ไฮดีเซล', 'ดีเซล B7', 'ดีเซลB7'], id: 'diesel_b7' },
  { keys: ['ดีเซล B10', 'ดีเซลB10'], id: 'diesel_b10' },
  { keys: ['ดีเซล B20', 'ดีเซลB20'], id: 'diesel_b20' },
];

// ---------- HTML helpers ----------

function decodeHtml(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function stripTags(html) {
  return decodeHtml(html.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}

/**
 * Parse brand sections from Kapook HTML.
 * Structure (per src/services/oilService.js):
 *   <section id="brand-..."> ... <li> ... <p class="...font-medium...">ชื่อ Fuel</p>
 *       <p class="...tabular-nums...">36.15</p> ... บาท/ลิตร ... </li> ... </section>
 */
function parseKapookHtml(html) {
  const prices = [];
  const sectionRegex = /<section[^>]*id="brand-([a-z0-9_-]+)"[^>]*>([\s\S]*?)<\/section>/gi;
  let sectionMatch;

  while ((sectionMatch = sectionRegex.exec(html)) !== null) {
    const brand = sectionMatch[1].toUpperCase();
    const body = sectionMatch[2];
    const liRegex = /<li[\s\S]*?<\/li>/gi;
    let liMatch;

    while ((liMatch = liRegex.exec(body)) !== null) {
      const li = liMatch[0];
      // Skip NGV entries (unit "บาท/กก") and non-liquid fuels
      if (li.includes('บาท/กก') || /NGV|ก๊าซธรรมชาติ/.test(li)) continue;
      // Only liquid fuels priced per liter
      if (!li.includes('บาท/ลิตร')) continue;

      const text = stripTags(li);
      const priceMatch = text.match(/(\d+\.\d{1,2}|\d{2,3})(?=\s|$)/g);
      if (!priceMatch || priceMatch.length === 0) continue;
      const price = parseFloat(priceMatch[priceMatch.length - 1]);
      if (!Number.isFinite(price) || price < 10 || price > 200) continue;

      // Fuel name = first chunk that maps to a known fuel id
      let fuelId = null;
      for (const rule of NAME_RULES) {
        if (rule.keys.some((k) => text.includes(k))) {
          fuelId = rule.id;
          break;
        }
      }
      if (!fuelId) continue;

      prices.push({ id: fuelId, brand, price });
    }
  }

  // Dedupe by id — first occurrence (PTT section usually first) wins
  const seen = new Set();
  return prices.filter((p) => {
    if (seen.has(p.id)) return false;
    seen.add(p.id);
    return true;
  });
}

// ---------- State persistence ----------

async function loadState() {
  // Prefer cloud state so GitHub Actions runs (ephemeral runners) share history
  const cloudUrl = process.env.SCRAPE_STATE_URL || DEFAULT_CLOUD_STATE_URL;
  try {
    const res = await fetch(cloudUrl, { method: 'GET' });
    if (res.ok) {
      const json = await res.json();
      const payload = Array.isArray(json) ? json[0] : json;
      if (payload?.data?.prices) {
        console.log('[state] Loaded previous prices from cloud DB');
        return payload.data.prices;
      }
    }
  } catch (err) {
    console.warn(`[state] Cloud state unavailable (${err.message}); trying local file`);
  }

  const stateFile = process.env.SCRAPE_STATE_FILE || DEFAULT_STATE_FILE;
  try {
    const { readFile } = await import('node:fs/promises');
    const raw = await readFile(stateFile, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed?.prices) {
      console.log(`[state] Loaded previous prices from ${stateFile}`);
      return parsed.prices;
    }
  } catch {
    console.log('[state] No previous state found — first run, will save baseline');
  }
  return null;
}

async function saveState(prices) {
  const payload = { prices, updatedAt: new Date().toISOString() };

  // Save to local file (used by actions/cache between runs)
  const stateFile = process.env.SCRAPE_STATE_FILE || DEFAULT_STATE_FILE;
  try {
    const { writeFile } = await import('node:fs/promises');
    await writeFile(stateFile, JSON.stringify(payload, null, 2), 'utf8');
    console.log(`[state] Saved prices to ${stateFile}`);
  } catch (err) {
    console.warn(`[state] Failed to write local state: ${err.message}`);
  }

  // Also try cloud DB (best-effort)
  const cloudUrl = process.env.SCRAPE_STATE_URL || DEFAULT_CLOUD_STATE_URL;
  try {
    const res = await fetch(cloudUrl, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ data: payload }),
    });
    console.log(res.ok ? '[state] Saved prices to cloud DB' : `[state] Cloud save failed: HTTP ${res.status}`);
  } catch (err) {
    console.warn(`[state] Cloud save unavailable: ${err.message}`);
  }
}

// ---------- Diff ----------

function detectChanges(current, previous, threshold) {
  if (!previous) return { firstRun: true, changes: [] };
  const prevMap = new Map(previous.map((p) => [p.id, p]));
  const changes = [];
  for (const cur of current) {
    const prev = prevMap.get(cur.id);
    if (!prev) continue;
    const diff = +(cur.price - prev.price).toFixed(2);
    if (Math.abs(diff) >= threshold) {
      changes.push({ ...cur, prevPrice: prev.price, change: diff });
    }
  }
  return { firstRun: false, changes };
}

// ---------- LINE notify ----------

function formatThaiFuelName(id) {
  const names = {
    prem_g99: 'แก๊สโซฮอล์ 99 พรีเมียม',
    prem_g95: 'แก๊สโซฮอล์ 95 พรีเมียม',
    g95: 'แก๊สโซฮอล์ 95',
    g91: 'แก๊สโซฮอล์ 91',
    e20: 'แก๊สโซฮอล์ E20',
    e85: 'แก๊สโซฮอล์ E85',
    ben95: 'เบนซิน 95',
    prem_diesel: 'ไฮ พรีเมียม ดีเซล',
    diesel_b7: 'ไฮดีเซล (B7)',
    diesel_b10: 'ดีเซล B10',
    diesel_b20: 'ดีเซล B20',
  };
  return names[id] || id;
}

function buildLineMessage(changes) {
  const now = new Date().toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' });
  const lines = changes.map((c) => {
    const arrow = c.change > 0 ? '▲' : '▼';
    const sign = c.change > 0 ? '+' : '';
    return `• ${c.brand} ${formatThaiFuelName(c.id)}: ${c.prevPrice.toFixed(2)} → ${c.price.toFixed(2)} บาท/ลิตร (${arrow} ${sign}${c.change.toFixed(2)})`;
  });
  return [
    '📢 แจ้งเตือนราคาขายปลีกน้ำมันเปลี่ยน!',
    '',
    ...lines,
    '',
    `🕐 ${now} น. (เวลาไทย)`,
    '📊 Dashboard: https://oil-price-nine.vercel.app',
  ].join('\n');
}

async function sendLineNotification(message) {
  const token = process.env.LINE_CHANNEL_TOKEN;
  if (!token) {
    console.warn('[line] LINE_CHANNEL_TOKEN not set — skipping LINE send');
    return false;
  }

  const receiverId = process.env.LINE_RECEIVER_ID;
  const endpoint = receiverId
    ? 'https://api.line.me/v2/bot/message/push'
    : 'https://api.line.me/v2/bot/message/broadcast';
  const body = receiverId
    ? { to: receiverId, messages: [{ type: 'text', text: message }] }
    : { messages: [{ type: 'text', text: message }] };

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    console.error(`[line] Send failed: HTTP ${res.status} ${text}`);
    return false;
  }
  console.log(`[line] Sent via ${receiverId ? 'push' : 'broadcast'} successfully`);
  return true;
}

// ---------- Main ----------

async function main() {
  console.log(`[scraper] Fetching ${KAPOOK_URL} ...`);
  const res = await fetch(KAPOOK_URL, {
    headers: {
      Accept: 'text/html,application/xhtml+xml',
      'User-Agent': 'Mozilla/5.0 (compatible; OilPriceBot/1.0)',
    },
  });
  if (!res.ok) throw new Error(`Kapook fetch failed: HTTP ${res.status}`);
  const html = await res.text();
  console.log(`[scraper] Fetched ${html.length} bytes`);

  const current = parseKapookHtml(html);
  if (current.length === 0) {
    throw new Error('No fuel prices extracted — Kapook HTML structure may have changed');
  }
  console.log(`[scraper] Extracted ${current.length} fuel prices:`);
  for (const p of current) console.log(`  - ${p.brand} ${p.id}: ${p.price}`);

  const threshold = parseFloat(process.env.PRICE_THRESHOLD || DEFAULT_THRESHOLD);
  const previous = await loadState();
  const { firstRun, changes } = detectChanges(current, previous, threshold);

  if (firstRun) {
    console.log('[scraper] First run — saving baseline prices, no alert sent');
  } else if (changes.length === 0) {
    console.log(`[scraper] No price changes >= ${threshold} THB detected — no alert`);
  } else {
    console.log(`[scraper] Detected ${changes.length} price change(s):`);
    for (const c of changes) {
      console.log(`  - ${c.brand} ${c.id}: ${c.prevPrice} -> ${c.price} (${c.change > 0 ? '+' : ''}${c.change})`);
    }
    const message = buildLineMessage(changes);
    const sent = await sendLineNotification(message);
    if (!sent) process.exitCode = 1;
  }

  // Always persist latest snapshot (so next run can diff)
  await saveState(current);
}

main().catch((err) => {
  console.error(`[scraper] FATAL: ${err.message}`);
  process.exit(1);
});
