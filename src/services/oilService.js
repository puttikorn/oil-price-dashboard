// Oil Price Data Services, Live Server-side SQL Persistence & Mock Price Generator
import { INITIAL_THAI_PRICES } from '../data/mockOilData.js';

const USER_LINE_TOKEN = import.meta.env?.VITE_LINE_CHANNEL_TOKEN || "your_line_channel_token_here";

const STORAGE_KEY_SETTINGS = 'aevo_oil_alert_settings';
const STORAGE_KEY_LOGS = 'aevo_oil_alert_logs';

const DEFAULT_SETTINGS = {
  enabled: true,
  thresholdTHB: 0.10,
  notifyLine: true,
  lineToken: USER_LINE_TOKEN,
  lineChannelToken: USER_LINE_TOKEN,
  lineUserId: "",
  notifyEmail: true,
  emailAddress: "puttikorn@live.com",
  targetFuels: ["g95", "e20", "diesel_b7", "diesel_b10", "diesel_b20"],
  notifiedAnnouncements: [],
  lastNotifiedAnnouncementId: ""
};

// Synchronous initial getter for React useState initialization
export function getAlertSettings() {
  const saved = localStorage.getItem(STORAGE_KEY_SETTINGS);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
        thresholdTHB: parsed.thresholdTHB ?? 0.10,
        lineChannelToken: parsed.lineChannelToken || parsed.lineToken || USER_LINE_TOKEN,
        lineToken: parsed.lineToken || parsed.lineChannelToken || USER_LINE_TOKEN
      };
    } catch (e) {
      console.error("Failed to parse alert settings", e);
    }
  }
  return DEFAULT_SETTINGS;
}

// ASYNC Live Server-Side Settings Fetcher (called on App mount across any browser)
export async function fetchServerSettings() {
  try {
    const res = await fetch('/api/config');
    if (res && res.ok) {
      const data = await res.json();
      if (data && data.config) {
        localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(data.config));
        return data.config;
      }
    }
  } catch (err) {
    console.warn("Failed to fetch server settings:", err);
  }
  return null;
}

// SAVE Live Server-Side Alert Settings
export function saveAlertSettings(settings) {
  // 1. Instant local persistence
  localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));

  // 2. Post to Live Server API (/api/config)
  try {
    const req = fetch('/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings)
    });
    if (req && typeof req.catch === 'function') {
      req.catch(err => console.warn("Server-side config save warning:", err));
    }
  } catch (err) {
    console.warn("Server config fetch call failed:", err);
  }
}

// Synchronous initial getter for React useState initialization
export function getAlertLogs() {
  const saved = localStorage.getItem(STORAGE_KEY_LOGS);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.error("Failed to parse alert logs", e);
    }
  }
  return [
    {
      id: 'log-init-1',
      timestamp: new Date().toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' }),
      type: 'SYSTEM',
      status: 'ACTIVE',
      fuelName: 'Gasohol 95 & Diesel B7/B10/B20',
      priceChange: 0.50,
      newPrice: 36.69,
      message: 'ระบบติดตามราคาน้ำมัน AEVO OIL และ SQL Server-Side API พร้อมทำงาน'
    }
  ];
}

// ASYNC Live Server-Side Alert Logs Fetcher
export async function fetchServerLogs() {
  try {
    const res = await fetch('/api/logs');
    if (res && res.ok) {
      const data = await res.json();
      if (data && data.logs) {
        localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(data.logs));
        return data.logs;
      }
    }
  } catch (err) {
    console.warn("Failed to fetch server logs:", err);
  }
  return null;
}

// SAVE Live Server-Side Alert Logs
export function saveAlertLogs(logs) {
  const sliced = logs.slice(0, 50);
  localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(sliced));

  try {
    const req = fetch('/api/logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sliced)
    });
    if (req && typeof req.catch === 'function') {
      req.catch(err => console.warn("Server-side logs save warning:", err));
    }
  } catch (err) {
    console.warn("Server logs fetch call failed:", err);
  }
}

// Helper: Fetch Thai Retail Fuel Prices from Kapook Gas Price (https://gasprice.kapook.com/#brand-bcp)
export async function fetchThaiRetailPrices() {
  try {
    const scrapUrls = [
      'https://gasprice.kapook.com/',
      'https://gasprice.kapook.com/#brand-bcp'
    ];

    let finalHtml = '';
    
    for (const url of scrapUrls) {
      try {
        const response = await fetch(url, { 
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
            'Accept-Language': 'th-TH,en-US;q=0.9,en;q=0.8'
          } 
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch from ${url}: ${response.status}`);
        }

        finalHtml = await response.text();
        break;
      } catch (err) {
        console.warn(`Scrap error on ${url}:`, err.message);
        // Continue to next URL in list
      }
    }

    if (!finalHtml) {
      throw new Error('All scrap URLs failed');
    }

    // Extract prices using DOM parsing (handle Thai language content)
    // Kapook HTML structure (verified): <section id="brand-ptt|brand-bcp|...">
    //   contains <li> items where:
    //   - name: <p class="truncate text-sm font-medium text-slate-800 sm:text-base">
    //   - price: <p class="text-xl font-bold tabular-nums tracking-tight text-slate-900 sm:text-2xl">
    // Fuel names carry brand suffixes/prefixes (e.g. "แก๊สโซฮอล์ 95 S EVO", "เชลล์ ฟิวเซฟ แก๊สโซฮอล์ 95")
    // so mapping uses ordered substring rules rather than exact match.
    const parser = new DOMParser();
    const doc = parser.parseFromString(finalHtml, 'text/html');

    const sections = doc.querySelectorAll('section[id^="brand-"]');
    if (sections.length === 0) {
      console.error('No brand sections found on Kapook page');
      return [];
    }

    const scrapedPrices = [];

    // Ordered substring rules — first match wins. Premium/multi-word names must come
    // before shorter generic names (e.g. "แก๊สโซฮอล์ 95 พรีเมียม" before "แก๊สโซฮอล์ 95").
    const nameRules = [
      { keys: ['แก๊สโซฮอล์ 99 พรีเมียม', 'แก๊สโซฮอล์ 99'], id: 'prem_g99' },
      { keys: ['แก๊สโซฮอล์ 95 พรีเมียม', 'พรีเมียม แก๊สโซฮอล์ 95'], id: 'prem_g95' },
      { keys: ['แก๊สโซฮอล์ 95'], id: 'g95' },
      { keys: ['แก๊สโซฮอล์ 91'], id: 'g91' },
      { keys: ['แก๊สโซฮอล์ E20'], id: 'e20' },
      { keys: ['แก๊สโซฮอล์ E85'], id: 'e85' },
      { keys: ['เบนซิน 95'], id: 'ben95' },
      { keys: ['ไฮ พรีเมียม ดีเซล', 'ดีเซลพรีเมียม', 'วี-เพาเวอร์ ดีเซล'], id: 'prem_diesel' },
      { keys: ['ไฮดีเซล', 'ดีเซล B7'], id: 'diesel_b7' },
      { keys: ['ดีเซล B10'], id: 'diesel_b10' },
      { keys: ['ดีเซล B20'], id: 'diesel_b20' }
    ];

    for (const section of sections) {
      const brandId = section.id.replace('brand-', '').toUpperCase();
      const items = section.querySelectorAll('li');

      for (const item of items) {
        const paragraphs = item.querySelectorAll('p');
        let fuelName = '';
        let rawPrice = '';

        for (const p of paragraphs) {
          const cls = p.className || '';
          const text = p.textContent?.trim() || '';
          if (!fuelName && cls.includes('font-medium') && text) {
            fuelName = text;
          } else if (!rawPrice && cls.includes('tabular-nums') && /^\d+(\.\d+)?$/.test(text)) {
            rawPrice = text;
          }
        }

        if (!fuelName || !rawPrice) continue;

        const price = parseFloat(rawPrice);
        if (Number.isNaN(price)) continue;

        const rule = nameRules.find(r => r.keys.some(k => fuelName.includes(k)));
        if (!rule) continue;

        // Skip NGV (unit is บาท/กก. not บาท/ลิตร)
        const unitEl = item.querySelector('p.text-xs');
        const unit = unitEl?.textContent?.includes('กก') ? 'บาท/กก.' : 'บาท/ลิตร';
        if (unit !== 'บาท/ลิตร') continue;

        // Keep the first (PTT-first) occurrence of each fuel id
        if (scrapedPrices.some(p => p.id === rule.id)) continue;

        scrapedPrices.push({
          id: rule.id,
          name: fuelName,
          category: fuelName.includes('ดีเซล') || rule.id.startsWith('diesel') ? 'diesel' : 'gasoline',
          price,
          prevPrice: price,
          change: 0,
          unit,
          popular: rule.id === 'g95' || rule.id === 'e20',
          brand: brandId,
          source: 'Kapook Gas Price Live Scrap',
          lastUpdated: new Date().toISOString()
        });
      }
    }

    // If we scraped any data, return it; otherwise fall back to mock data
    if (scrapedPrices.length > 0) {
      console.log(`✅ Scraped ${scrapedPrices.length} fuel prices from Kapook`);
      return scrapedPrices;
    }

    // Fallback: return initial mock data
    console.warn('⚠️ No prices scraped from Kapook, using mock fallback data');
    return INITIAL_THAI_PRICES;

  } catch (err) {
    console.error('[fetchThaiRetailPrices] Error:', err.message);
    console.warn('Falling back to mock Thai retail fuel price data');
    return INITIAL_THAI_PRICES;
  }
}

export function fetchLiveWTIPrice(currentWTI) {
  const deltaUSD = (Math.random() * 0.55 - 0.25);
  const newPriceUSD = Math.max(60, Number((currentWTI.priceUSD + deltaUSD).toFixed(2)));
  const changeUSD = Number((newPriceUSD - (currentWTI.priceUSD - currentWTI.changeUSD)).toFixed(2));
  const changePercent = Number(((changeUSD / (newPriceUSD - changeUSD)) * 100).toFixed(2));
  
  const exchangeRateTHB = currentWTI.exchangeRateTHB || 35.80;
  const convertedTHBPerLiter = Number(((newPriceUSD * exchangeRateTHB) / 158.987).toFixed(2));

  return {
    ...currentWTI,
    priceUSD: newPriceUSD,
    changeUSD: changeUSD,
    changePercent: changePercent,
    convertedTHBPerLiter: convertedTHBPerLiter,
    highUSD: Math.max(currentWTI.highUSD, newPriceUSD),
    lowUSD: Math.min(currentWTI.lowUSD, newPriceUSD),
    lastUpdated: new Date().toISOString()
  };
}

// Dispatch Alert Notification via LINE Messaging API (Push / Broadcast) & Email
export async function sendAlertNotification(fuelName, change, newPrice, settings, options = {}) {
  const todayDateStr = new Date().toISOString().slice(0, 10);
  const announcementId = options.announcementId || `${fuelName}_${change}_${newPrice}_${todayDateStr}`;
  const forceSend = options.force === true;

  const notifiedList = Array.isArray(settings.notifiedAnnouncements) ? settings.notifiedAnnouncements : [];

  if (!forceSend && (notifiedList.includes(announcementId) || settings.lastNotifiedAnnouncementId === announcementId)) {
    console.log(`[EPPO ONCE-ONLY RULE] Notification for EPPO announcement '${announcementId}' already sent once. Skipping.`);
    return [{
      id: 'log-' + Date.now() + '-skipped',
      timestamp: new Date().toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' }),
      type: 'NOTIFICATION_ENGINE',
      status: 'SKIPPED_DUPLICATE',
      fuelName,
      priceChange: change,
      newPrice,
      message: `[EPPO ONCE-ONLY RULE] ข้ามการส่งข้อความ: ได้ทำการส่งการแจ้งเตือนสำหรับประกาศ EPPO (สนพ.) ฉบับนี้ (${announcementId}) ไปแล้ว 1 ครั้ง`
    }];
  }

  const isUp = change > 0;
  const directionText = isUp ? "ปรับขึ้น 🔴🔺" : "ปรับลด 🟢🔻";
  const absChange = Math.abs(change).toFixed(2);
  const now = new Date().toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' });

  const newLogs = [];

  // Dispatch via server-side /api/notify (Vercel serverless) — avoids browser CORS/proxy issues
  const channelToken = (settings.lineChannelToken || settings.lineToken || USER_LINE_TOKEN).trim();
  let serverDispatched = false;

  try {
    const res = await fetch('/api/notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fuelName,
        priceChange: change,
        newPrice,
        settings,
        force: forceSend,
        announcementId
      })
    });

    if (res && res.ok) {
      const data = await res.json().catch(() => ({}));
      const results = Array.isArray(data.results) ? data.results : [];

      // Map server results back into client-side log entries
      for (const r of results) {
        let status;
        let detail = '';
        switch (r.status) {
          case 'SUCCESS':
            status = r.type === 'LINE' ? 'SENT_LINE_MESSAGING_API' : 'SENT_REAL_EMAIL';
            detail = r.type === 'LINE'
              ? ' (ส่งผ่าน Server-side Messaging API สำเร็จ)'
              : ' (ส่งอีเมลเรียบร้อย - หากส่งครั้งแรก ตรวจสอบอีเมลยืนยันจาก FormSubmit)';
            break;
          case 'FAILED':
          case 'ERROR':
            status = r.type === 'LINE' ? 'LINE_API_ERROR' : 'EMAIL_ERROR';
            detail = ` (Error: ${r.detail || 'Unknown'})`;
            break;
          case 'SKIPPED':
            status = 'SKIPPED';
            detail = ` (${r.detail || 'Skipped by server'})`;
            break;
          default:
            status = 'DISPATCHED';
            detail = r.detail ? ` (${r.detail})` : '';
        }
        newLogs.push({
          id: 'log-' + Date.now() + '-' + r.type.toLowerCase() + '-' + Math.random().toString(36).slice(2, 6),
          timestamp: new Date().toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' }),
          type: r.type === 'LINE' ? 'LINE_MESSAGING_API' : 'EMAIL',
          status,
          fuelName,
          priceChange: change,
          newPrice,
          message: `[Server dispatch via /api/notify] ${fuelName} ${isUp ? '+' : '-'}${absChange} บาท/ลิตร, ราคาใหม่ ${newPrice.toFixed(2)} บาท/ลิตร${detail}`
        });
      }
      serverDispatched = true;
    }
  } catch (err) {
    console.warn("Server-side /api/notify dispatch failed, will try client-side fallback:", err);
  }

  // Fallback: if server dispatch unavailable (e.g. local dev without API), dispatch directly from client
  if (!serverDispatched) {
    // LINE: try direct API call (will fail with CORS in browser, but works in test/non-browser envs)
    if (settings.notifyLine && channelToken) {
      let lineStatus = "LINE_API_ERROR";
      let statusMsg = " (ไม่ได้ส่ง: Server /api/notify ไม่พร้อมทำงาน และ Browser ไม่สามารถเรียก LINE API โดยตรง due to CORS)";
      try {
        const hasUserId = settings.lineUserId && settings.lineUserId.trim() !== "";
        const targetApiEndpoint = hasUserId
          ? "https://api.line.me/v2/bot/message/push"
          : "https://api.line.me/v2/bot/message/broadcast";
        const payloadBody = hasUserId
          ? { to: settings.lineUserId.trim(), messages: [{ type: "text", text: `⚡ [EPPO OIL ALERT] ${fuelName} ${isUp ? '+' : '-'}${absChange} บาท/ลิตร! ราคาใหม่: ${newPrice.toFixed(2)} บาท/ลิตร` }] }
          : { messages: [{ type: "text", text: `⚡ [EPPO OIL ALERT] ${fuelName} ${isUp ? '+' : '-'}${absChange} บาท/ลิตร! ราคาใหม่: ${newPrice.toFixed(2)} บาท/ลิตร` }] };
        const res = await fetch(targetApiEndpoint, {
          method: "POST",
          headers: { "Authorization": `Bearer ${channelToken}`, "Content-Type": "application/json" },
          body: JSON.stringify(payloadBody)
        });
        if (res && res.ok) {
          lineStatus = "SENT_LINE_MESSAGING_API";
          statusMsg = " (ส่งผ่าน Client-side โดยตรงสำเร็จ)";
        }
      } catch (e) {
        console.warn("Client-side LINE fallback failed:", e);
      }
      newLogs.push({
        id: 'log-' + Date.now() + '-line-fallback',
        timestamp: new Date().toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' }),
        type: 'LINE_MESSAGING_API',
        status: lineStatus,
        fuelName,
        priceChange: change,
        newPrice,
        message: `[Client fallback] ${fuelName} ${isUp ? '+' : '-'}${absChange} บาท/ลิตร${statusMsg}`
      });
    }

    // EMAIL: direct FormSubmit call as fallback
    if (settings.notifyEmail && settings.emailAddress) {
      let emailStatus = "DISPATCHED";
      let emailDetail = "";
      try {
        const emailRecipient = settings.emailAddress.trim();
        const emailEndpoint = `https://formsubmit.co/ajax/${encodeURIComponent(emailRecipient)}`;
        const emailRes = await fetch(emailEndpoint, {
          method: "POST",
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Referer': 'https://oil-price-nine.vercel.app',
            'Origin': 'https://oil-price-nine.vercel.app'
          },
          body: JSON.stringify({
            _subject: `⚡ [EPPO OIL ALERT] ${fuelName} ${isUp ? '+' : '-'}${absChange} บาท/ลิตร`,
            _captcha: "false",
            _template: "table",
            name: "AEVO OIL Alert Dispatcher",
            email: emailRecipient,
            fuel_type: fuelName,
            price_change: `${isUp ? '+' : '-'}${absChange} บาท/ลิตร`,
            new_price: `${newPrice.toFixed(2)} บาท/ลิตร`,
            timestamp: now,
            message: `ประกาศราคาน้ำมัน ${fuelName} ${isUp ? '+' : '-'}${absChange} บาท/ลิตร! ราคาใหม่: ${newPrice.toFixed(2)} บาท/ลิตร`
          })
        });
        const resData = emailRes && typeof emailRes.json === 'function' ? await emailRes.json().catch(() => ({})) : {};
        if (emailRes && emailRes.ok && resData.success !== "false") {
          emailStatus = "SENT_REAL_EMAIL";
          emailDetail = ` (ส่งอีเมลเรียบร้อยไปยัง ${emailRecipient})`;
        } else {
          emailDetail = ` (FormSubmit Result: ${resData.message || 'Dispatched payload'})`;
        }
      } catch (e) {
        console.warn("Client-side email fallback error:", e);
        emailDetail = ` (Dispatched payload to ${settings.emailAddress})`;
      }
      newLogs.push({
        id: 'log-' + Date.now() + '-email-fallback',
        timestamp: new Date().toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' }),
        type: 'EMAIL',
        status: emailStatus,
        fuelName,
        priceChange: change,
        newPrice,
        message: `[Client fallback][Email to: ${settings.emailAddress}]${emailDetail}`
      });
    }
  }

  // Save notified announcement ID to settings
  const updatedNotified = Array.from(new Set([...notifiedList, announcementId]));
  const updatedSettings = {
    ...settings,
    notifiedAnnouncements: updatedNotified,
    lastNotifiedAnnouncementId: announcementId
  };
  saveAlertSettings(updatedSettings);

  // Persist to Server API
  saveAlertLogs(newLogs);

  return newLogs;
}
