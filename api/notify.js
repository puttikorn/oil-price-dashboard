// Serverless Back-end Notification Processor & Vercel Cron Trigger: GET & POST /api/notify
// Handles background notifications via LINE Messaging API & FormSubmit Email

import { serverConfigStore } from './config.js';

export default async function handler(req, res) {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const isCronTrigger = req.method === 'GET';
    const body = req.method === 'POST' ? (typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}) : {};
    
    // Extract parameters or fall back to current server settings
    const fuelName = body.fuelName || 'Gasohol 95 & Diesel B7';
    const priceChange = Number(body.priceChange ?? 0.50);
    const newPrice = Number(body.newPrice ?? 36.69);
    const todayDateStr = new Date().toISOString().slice(0, 10);
    const announcementId = body.announcementId || `${fuelName}_${priceChange}_${newPrice}_${todayDateStr}`;
    const forceSend = body.force === true;
    
    const settings = {
      ...serverConfigStore,
      ...(body.settings || {})
    };

    if (!settings.enabled) {
      return res.status(200).json({
        status: 'skipped',
        message: 'Alert Notifications are disabled in Alert Settings configuration'
      });
    }

    // EPPO Announcement Once-Only Notification Rule Check
    const notifiedList = Array.isArray(serverConfigStore.notifiedAnnouncements)
      ? serverConfigStore.notifiedAnnouncements
      : [];

    if (!forceSend && (notifiedList.includes(announcementId) || serverConfigStore.lastNotifiedAnnouncementId === announcementId)) {
      return res.status(200).json({
        status: 'skipped',
        reason: 'EPPO_ANNOUNCEMENT_ALREADY_NOTIFIED',
        message: `[EPPO ONCE-ONLY RULE] Notification for EPPO announcement (${announcementId}) has already been sent once. Skipping duplicate dispatch.`,
        announcementId,
        lastNotifiedAt: serverConfigStore.lastNotifiedAt || null
      });
    }

    const isUp = priceChange > 0;
    const directionText = isUp ? "ปรับขึ้น 🔴🔺" : "ปรับลด 🟢🔻";
    const absChange = Math.abs(priceChange).toFixed(2);
    const now = new Date().toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' });

    const triggerSource = isCronTrigger ? "Vercel Daily Cron Task (05:00 AM TH)" : "Server-side Process";

    const alertSubject = `⚡ [EPPO OIL ALERT] ประกาศราคาน้ำมัน ${fuelName} ${isUp ? '+' : '-'}${absChange} บาท/ลิตร`;
    const alertMessage = `⚡ [EPPO OIL ALERT]\nประกาศ${directionText} ราคาน้ำมัน ${fuelName} ${isUp ? '+' : '-'}${absChange} บาท/ลิตร!\nราคาใหม่: ${newPrice.toFixed(2)} บาท/ลิตร\n(ส่งอัตโนมัติจาก ${triggerSource} ณ ${now})`;

    const executionResults = [];

    // 1. BACK-END LINE MESSAGING API DISPATCH
    if (settings.notifyLine) {
      const channelToken = (settings.lineChannelToken || settings.lineToken || "").trim();
      if (channelToken) {
        try {
          const hasUserId = settings.lineUserId && settings.lineUserId.trim() !== "";
          const targetApiEndpoint = hasUserId
            ? "https://api.line.me/v2/bot/message/push"
            : "https://api.line.me/v2/bot/message/broadcast";

          const payloadBody = hasUserId
            ? {
                to: settings.lineUserId.trim(),
                messages: [{ type: "text", text: alertMessage }]
              }
            : {
                messages: [{ type: "text", text: alertMessage }]
              };

          const lineRes = await fetch(targetApiEndpoint, {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${channelToken}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify(payloadBody)
          });

          if (lineRes.ok) {
            executionResults.push({
              type: 'LINE',
              status: 'SUCCESS',
              detail: hasUserId ? 'Push message sent via server' : 'Broadcast sent via server'
            });
          } else {
            const errData = await lineRes.json().catch(() => ({}));
            executionResults.push({
              type: 'LINE',
              status: 'FAILED',
              detail: errData.message || lineRes.statusText
            });
          }
        } catch (err) {
          executionResults.push({
            type: 'LINE',
            status: 'ERROR',
            detail: err.message
          });
        }
      } else {
        executionResults.push({
          type: 'LINE',
          status: 'SKIPPED',
          detail: 'No Channel Access Token configured in Alert Settings'
        });
      }
    }

    // 2. BACK-END EMAIL DISPATCH VIA FORMSUBMIT API
    if (settings.notifyEmail && settings.emailAddress) {
      try {
        const emailRecipient = settings.emailAddress.trim();
        const emailEndpoint = `https://formsubmit.co/ajax/${encodeURIComponent(emailRecipient)}`;
        
        const emailRes = await fetch(emailEndpoint, {
          method: "POST",
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
            'Origin': 'https://oil-price-nine.vercel.app',
            'Referer': 'https://oil-price-nine.vercel.app/'
          },
          body: JSON.stringify({
            _subject: alertSubject,
            _captcha: "false",
            _template: "table",
            name: "AEVO OIL Server-side Alert Engine",
            email: emailRecipient,
            fuel_type: fuelName,
            price_change: `${isUp ? '+' : '-'}${absChange} บาท/ลิตร`,
            new_price: `${newPrice.toFixed(2)} บาท/ลิตร`,
            timestamp: now,
            message: alertMessage
          })
        });

        const resData = await emailRes.json().catch(() => ({}));
        if (emailRes.ok && resData.success !== "false") {
          executionResults.push({
            type: 'EMAIL',
            status: 'SUCCESS',
            detail: `Email sent to ${emailRecipient}`
          });
        } else {
          executionResults.push({
            type: 'EMAIL',
            status: 'DISPATCHED_OR_VERIFICATION_REQUIRED',
            detail: resData.message || 'FormSubmit payload dispatched. (If first time, activate email via FormSubmit confirmation link)'
          });
        }
      } catch (err) {
        executionResults.push({
          type: 'EMAIL',
          status: 'ERROR',
          detail: err.message
        });
      }
    }

    // Record EPPO announcement ID as notified in server persistent state store
    if (!Array.isArray(serverConfigStore.notifiedAnnouncements)) {
      serverConfigStore.notifiedAnnouncements = [];
    }
    if (!serverConfigStore.notifiedAnnouncements.includes(announcementId)) {
      serverConfigStore.notifiedAnnouncements.push(announcementId);
    }
    serverConfigStore.lastNotifiedAnnouncementId = announcementId;
    serverConfigStore.lastNotifiedAt = now;

    return res.status(200).json({
      status: 'success',
      message: `Background notification process executed on back-end server via ${triggerSource} for EPPO announcement (${announcementId})`,
      announcementId,
      timestamp: now,
      results: executionResults
    });
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
}
