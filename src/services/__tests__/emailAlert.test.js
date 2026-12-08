import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  sendAlertNotification,
  getAlertSettings,
  saveAlertSettings
} from '../oilService.js';

describe('Unit Tests: Email Alert Notification Service', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    // Mock global fetch to return OK for all API endpoints
    global.fetch = vi.fn().mockImplementation((url) => {
      return Promise.resolve({
        ok: true,
        json: async () => ({ success: "true", message: "Form submitted successfully" })
      });
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('1. should construct correct FormSubmit payload and post to email endpoint when notifyEmail is true', async () => {
    const settings = {
      enabled: true,
      thresholdTHB: 0.50,
      notifyLine: false,
      notifyEmail: true,
      emailAddress: "puttikorn@live.com",
      targetFuels: ["g95"]
    };

    const fuelName = "Gasohol 95";
    const priceChange = 0.50; // Price Increase
    const newPrice = 36.69;

    const logs = await sendAlertNotification(fuelName, priceChange, newPrice, settings);

    // Find the call targeting FormSubmit API
    const emailCalls = global.fetch.mock.calls.filter(([url]) => url.includes('formsubmit.co'));
    expect(emailCalls.length).toBe(1);

    const [fetchUrl, fetchOptions] = emailCalls[0];
    expect(fetchUrl).toContain('formsubmit.co/ajax/puttikorn%40live.com');
    expect(fetchOptions.method).toBe('POST');
    expect(fetchOptions.headers['Content-Type']).toBe('application/json');

    // Verify payload body
    const body = JSON.parse(fetchOptions.body);
    expect(body._captcha).toBe('false');
    expect(body._template).toBe('table');
    expect(body.email).toBe('puttikorn@live.com');
    expect(body.fuel_type).toBe('Gasohol 95');
    expect(body.price_change).toBe('+0.50 บาท/ลิตร');
    expect(body.new_price).toBe('36.69 บาท/ลิตร');
    expect(body._subject).toContain('Gasohol 95');

    // Verify Audit Log generated
    expect(logs.length).toBe(1);
    expect(logs[0].type).toBe('EMAIL');
    expect(logs[0].status).toBe('SENT_REAL_EMAIL');
    expect(logs[0].fuelName).toBe('Gasohol 95');
    expect(logs[0].newPrice).toBe(36.69);
  });

  it('2. should NOT dispatch email if notifyEmail is set to false', async () => {
    const settings = {
      enabled: true,
      thresholdTHB: 0.50,
      notifyLine: false,
      notifyEmail: false,
      emailAddress: "puttikorn@live.com"
    };

    const logs = await sendAlertNotification("Gasohol 95", 0.50, 36.69, settings);

    // FormSubmit fetch should not be called
    const emailCalls = global.fetch.mock.calls.filter(([url]) => url.includes('formsubmit.co'));
    expect(emailCalls.length).toBe(0);
    expect(logs.length).toBe(0);
  });

  it('3. should handle dynamic email recipient addresses correctly', async () => {
    const customEmail = "analyst@aevooil.com";
    const settings = {
      enabled: true,
      thresholdTHB: 0.50,
      notifyLine: false,
      notifyEmail: true,
      emailAddress: customEmail
    };

    const logs = await sendAlertNotification("Diesel B7", -0.50, 36.69, settings);

    const emailCalls = global.fetch.mock.calls.filter(([url]) => url.includes('formsubmit.co'));
    expect(emailCalls.length).toBe(1);

    const [fetchUrl, fetchOptions] = emailCalls[0];
    expect(fetchUrl).toContain(encodeURIComponent(customEmail));
    const body = JSON.parse(fetchOptions.body);
    expect(body.email).toBe(customEmail);
    expect(body.price_change).toBe('-0.50 บาท/ลิตร');
    expect(logs[0].message).toContain(customEmail);
  });

  it('4. should handle network/API errors gracefully without crashing', async () => {
    // Mock FormSubmit endpoint failure specifically
    global.fetch = vi.fn().mockImplementation((url) => {
      if (url.includes('formsubmit.co')) {
        return Promise.reject(new Error("Network connection error"));
      }
      return Promise.resolve({ ok: true, json: async () => ({}) });
    });

    const settings = {
      enabled: true,
      thresholdTHB: 0.50,
      notifyLine: false,
      notifyEmail: true,
      emailAddress: "test@example.com"
    };

    const logs = await sendAlertNotification("Gasohol E20", 0.50, 31.69, settings);

    // Verify log records payload dispatch fallback state
    expect(logs.length).toBe(1);
    expect(logs[0].type).toBe('EMAIL');
    expect(logs[0].message).toContain('Dispatched payload');
  });

  it('5. should enforce EPPO Once-Only Rule and skip duplicate notification dispatches for the same announcement', async () => {
    const settings = {
      enabled: true,
      thresholdTHB: 0.50,
      notifyLine: false,
      notifyEmail: true,
      emailAddress: "puttikorn@live.com",
      notifiedAnnouncements: [],
      lastNotifiedAnnouncementId: ""
    };

    const announcementOptions = { announcementId: "eppo-announcement-2026-08-18" };

    // 1st Dispatch for this EPPO announcement -> Should succeed
    const firstLogs = await sendAlertNotification("Gasohol 95", 0.50, 36.69, settings, announcementOptions);
    expect(firstLogs.length).toBe(1);
    expect(firstLogs[0].status).toBe('SENT_REAL_EMAIL');

    // Fetch updated settings with saved announcement ID
    const updatedSettings = getAlertSettings();
    expect(updatedSettings.lastNotifiedAnnouncementId).toBe("eppo-announcement-2026-08-18");

    // 2nd Dispatch for the SAME EPPO announcement -> Should be SKIPPED by Once-Only Rule
    const secondLogs = await sendAlertNotification("Gasohol 95", 0.50, 36.69, updatedSettings, announcementOptions);
    expect(secondLogs.length).toBe(1);
    expect(secondLogs[0].status).toBe('SKIPPED_DUPLICATE');
    expect(secondLogs[0].message).toContain('ข้ามการส่งข้อความ');

    // 3rd Dispatch with force: true (e.g. Manual User Test Button) -> Should bypass deduplication
    const forceLogs = await sendAlertNotification("Gasohol 95", 0.50, 36.69, updatedSettings, { ...announcementOptions, force: true });
    expect(forceLogs.length).toBe(1);
    expect(forceLogs[0].status).toBe('SENT_REAL_EMAIL');
  });
});

describe('Edge Case Tests: ดีเซล B20 ปรับขึ้น/ลง 2 บาท', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    localStorage.clear();
    global.fetch = vi.fn().mockImplementation(() => {
      return Promise.resolve({
        ok: true,
        json: async () => ({ success: "true", message: "Form submitted successfully" })
      });
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  const b20Settings = {
    enabled: true,
    thresholdTHB: 0.10,
    notifyLine: false,
    notifyEmail: true,
    emailAddress: "puttikorn@live.com",
    targetFuels: ["diesel_b20"]
  };

  it('6. B20 ปรับขึ้น 2.00 บาท (32.90 -> 34.90) ต้องส่งอีเมลพร้อมเครื่องหมาย + และ subject ถูกต้อง', async () => {
    const logs = await sendAlertNotification("ดีเซล B20", +2.00, 34.90, b20Settings);

    const emailCalls = global.fetch.mock.calls.filter(([url]) => url.includes('formsubmit.co'));
    expect(emailCalls.length).toBe(1);

    const [, fetchOptions] = emailCalls[0];
    const body = JSON.parse(fetchOptions.body);
    expect(body.fuel_type).toBe('ดีเซล B20');
    expect(body.price_change).toBe('+2.00 บาท/ลิตร');
    expect(body.new_price).toBe('34.90 บาท/ลิตร');
    expect(body._subject).toContain('ดีเซล B20');
    expect(body._subject).toContain('+2.00 บาท/ลิตร');

    expect(logs.length).toBe(1);
    expect(logs[0].type).toBe('EMAIL');
    expect(logs[0].fuelName).toBe('ดีเซล B20');
    expect(logs[0].priceChange).toBe(2.00);
    expect(logs[0].newPrice).toBe(34.90);
  });

  it('7. B20 ปรับลง 2.00 บาท (32.90 -> 30.90) ต้องส่งอีเมลพร้อมเครื่องหมาย - และ subject ถูกต้อง', async () => {
    const logs = await sendAlertNotification("ดีเซล B20", -2.00, 30.90, b20Settings);

    const emailCalls = global.fetch.mock.calls.filter(([url]) => url.includes('formsubmit.co'));
    expect(emailCalls.length).toBe(1);

    const [, fetchOptions] = emailCalls[0];
    const body = JSON.parse(fetchOptions.body);
    expect(body.fuel_type).toBe('ดีเซล B20');
    expect(body.price_change).toBe('-2.00 บาท/ลิตร');
    expect(body.new_price).toBe('30.90 บาท/ลิตร');
    expect(body._subject).toContain('ดีเซล B20');
    expect(body._subject).toContain('-2.00 บาท/ลิตร');

    expect(logs.length).toBe(1);
    expect(logs[0].type).toBe('EMAIL');
    expect(logs[0].fuelName).toBe('ดีเซล B20');
    expect(logs[0].priceChange).toBe(-2.00);
    expect(logs[0].newPrice).toBe(30.90);
  });

  it('8. B20 ปรับขึ้น 2 บาท ซ้ำในการประกาศเดิม ต้องถูกข้ามด้วย Once-Only Rule', async () => {
    const announcementOptions = { announcementId: "eppo-b20-up2-2026-12-08" };

    const firstLogs = await sendAlertNotification("ดีเซล B20", +2.00, 34.90, b20Settings, announcementOptions);
    expect(firstLogs[0].status).toBe('SENT_REAL_EMAIL');

    const updatedSettings = getAlertSettings();
    expect(updatedSettings.lastNotifiedAnnouncementId).toBe("eppo-b20-up2-2026-12-08");

    const secondLogs = await sendAlertNotification("ดีเซล B20", +2.00, 34.90, updatedSettings, announcementOptions);
    expect(secondLogs[0].status).toBe('SKIPPED_DUPLICATE');
  });

  it('9. B20 ขึ้น 2 บาท แล้วลง 2 บาท คนละการประกาศ ต้องส่งทั้งสองเคส (dedupe แยกตาม direction/ราคา)', async () => {
    const upLogs = await sendAlertNotification(
      "ดีเซล B20", +2.00, 34.90, b20Settings,
      { announcementId: "eppo-b20-up2026-12-08-a" }
    );
    expect(upLogs[0].status).toBe('SENT_REAL_EMAIL');

    const settingsAfterUp = getAlertSettings();
    const downLogs = await sendAlertNotification(
      "ดีเซล B20", -2.00, 30.90, settingsAfterUp,
      { announcementId: "eppo-b20-up2026-12-08-b" }
    );
    expect(downLogs[0].status).toBe('SENT_REAL_EMAIL');

    const emailCalls = global.fetch.mock.calls.filter(([url]) => url.includes('formsubmit.co'));
    expect(emailCalls.length).toBe(2);

    const bodies = emailCalls.map(([, opts]) => JSON.parse(opts.body));
    expect(bodies[0].price_change).toBe('+2.00 บาท/ลิตร');
    expect(bodies[1].price_change).toBe('-2.00 บาท/ลิตร');
  });
});

describe('Unit Tests: LINE Messaging API Notification Service', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    localStorage.clear();
    global.fetch = vi.fn().mockImplementation(() => {
      return Promise.resolve({
        ok: true,
        json: async () => ({ success: "true" })
      });
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  const lineSettingsBase = {
    enabled: true,
    thresholdTHB: 0.10,
    notifyLine: true,
    notifyEmail: false,
    lineChannelToken: "test-channel-access-token",
    lineUserId: "",
    targetFuels: ["g95"]
  };

  it('10. notifyLine=true ไม่มี lineUserId ต้องส่งผ่าน LINE Broadcast endpoint พร้อมข้อความปรับราคา', async () => {
    const logs = await sendAlertNotification("Gasohol 95", +0.50, 38.69, lineSettingsBase);

    const lineCalls = global.fetch.mock.calls.filter(([url]) =>
      url.includes('api.line.me') && url.includes('broadcast')
    );
    expect(lineCalls.length).toBe(1);

    const [fetchUrl, fetchOptions] = lineCalls[0];
    // ต้องส่งผ่าน CORS proxy ชี้ไปที่ broadcast endpoint
    expect(fetchUrl).toContain(encodeURIComponent('https://api.line.me/v2/bot/message/broadcast'));
    expect(fetchOptions.method).toBe('POST');
    expect(fetchOptions.headers['Authorization']).toBe('Bearer test-channel-access-token');

    const body = JSON.parse(fetchOptions.body);
    expect(body.to).toBeUndefined();
    expect(body.messages.length).toBe(1);
    expect(body.messages[0].type).toBe('text');
    expect(body.messages[0].text).toContain('Gasohol 95');
    expect(body.messages[0].text).toContain('+0.50 บาท/ลิตร');

    expect(logs.length).toBe(1);
    expect(logs[0].type).toBe('LINE_MESSAGING_API');
    expect(logs[0].status).toBe('SENT_LINE_MESSAGING_API');
    expect(logs[0].priceChange).toBe(0.50);
    expect(logs[0].message).toContain('บรอดแคสต์');
  });

  it('11. notifyLine=true มี lineUserId ต้องส่งผ่าน LINE Push endpoint ไปยัง userId ที่ระบุ', async () => {
    const settings = { ...lineSettingsBase, lineUserId: "U1234567890abcdef" };

    const logs = await sendAlertNotification("ดีเซล B7", -1.00, 38.34, settings);

    const lineCalls = global.fetch.mock.calls.filter(([url]) =>
      url.includes('api.line.me') && url.includes('push')
    );
    expect(lineCalls.length).toBe(1);

    const [, fetchOptions] = lineCalls[0];
    const body = JSON.parse(fetchOptions.body);
    expect(body.to).toBe('U1234567890abcdef');
    expect(body.messages[0].text).toContain('ดีเซล B7');
    expect(body.messages[0].text).toContain('-1.00 บาท/ลิตร');

    expect(logs[0].status).toBe('SENT_LINE_MESSAGING_API');
    expect(logs[0].message).toContain('Push Message');
  });

  it('12. B20 ปรับขึ้น 2 บาท ผ่าน LINE ต้องส่งข้อความพร้อม +2.00 บาท/ลิตร และราคาใหม่ 34.90', async () => {
    const settings = { ...lineSettingsBase, lineUserId: "Ub20testuser", targetFuels: ["diesel_b20"] };

    const logs = await sendAlertNotification("ดีเซล B20", +2.00, 34.90, settings);

    const lineCalls = global.fetch.mock.calls.filter(([url]) => url.includes('api.line.me'));
    expect(lineCalls.length).toBe(1);

    const body = JSON.parse(lineCalls[0][1].body);
    expect(body.to).toBe('Ub20testuser');
    expect(body.messages[0].text).toContain('ดีเซล B20');
    expect(body.messages[0].text).toContain('+2.00 บาท/ลิตร');
    expect(body.messages[0].text).toContain('34.90 บาท/ลิตร');
    expect(body.messages[0].text).toContain('ปรับขึ้น');

    expect(logs[0].status).toBe('SENT_LINE_MESSAGING_API');
    expect(logs[0].fuelName).toBe('ดีเซล B20');
    expect(logs[0].priceChange).toBe(2.00);
  });

  it('13. B20 ปรับลง 2 บาท ผ่าน LINE ต้องส่งข้อความพร้อม -2.00 บาท/ลิตร และราคาใหม่ 30.90', async () => {
    const settings = { ...lineSettingsBase, lineUserId: "Ub20testuser", targetFuels: ["diesel_b20"] };

    const logs = await sendAlertNotification("ดีเซล B20", -2.00, 30.90, settings);

    const lineCalls = global.fetch.mock.calls.filter(([url]) => url.includes('api.line.me'));
    expect(lineCalls.length).toBe(1);

    const body = JSON.parse(lineCalls[0][1].body);
    expect(body.messages[0].text).toContain('ดีเซล B20');
    expect(body.messages[0].text).toContain('-2.00 บาท/ลิตร');
    expect(body.messages[0].text).toContain('30.90 บาท/ลิตร');
    expect(body.messages[0].text).toContain('ปรับลด');

    expect(logs[0].status).toBe('SENT_LINE_MESSAGING_API');
    expect(logs[0].priceChange).toBe(-2.00);
    expect(logs[0].newPrice).toBe(30.90);
  });

  it('14. LINE API ตอบกลับ error ต้องบันทึกสถานะ LINE_API_ERROR โดยไม่ crash', async () => {
    global.fetch = vi.fn().mockImplementation(() => {
      return Promise.resolve({
        ok: false,
        statusText: "Unauthorized",
        json: async () => ({ message: "Invalid channel access token" })
      });
    });

    const logs = await sendAlertNotification("ดีเซล B20", +2.00, 34.90, lineSettingsBase);

    expect(logs.length).toBe(1);
    expect(logs[0].type).toBe('LINE_MESSAGING_API');
    expect(logs[0].status).toBe('LINE_API_ERROR');
    expect(logs[0].message).toContain('Invalid channel access token');
  });

  it('15. notifyLine=true แต่ notifyEmail=false ต้องส่งเฉพาะ LINE ไม่เรียก FormSubmit', async () => {
    await sendAlertNotification("Gasohol 95", +0.50, 38.69, lineSettingsBase);

    const emailCalls = global.fetch.mock.calls.filter(([url]) => url.includes('formsubmit.co'));
    expect(emailCalls.length).toBe(0);

    const lineCalls = global.fetch.mock.calls.filter(([url]) => url.includes('api.line.me'));
    expect(lineCalls.length).toBe(1);
  });

  it('16. เปิดทั้ง LINE และ Email พร้อมกัน ต้องส่งครบทั้ง 2 ช่องทางสำหรับ B20 ขึ้น 2 บาท', async () => {
    const settings = {
      ...lineSettingsBase,
      notifyEmail: true,
      emailAddress: "puttikorn@live.com",
      lineUserId: "Ubothchannels"
    };

    const logs = await sendAlertNotification("ดีเซล B20", +2.00, 34.90, settings);

    const lineCalls = global.fetch.mock.calls.filter(([url]) => url.includes('api.line.me'));
    const emailCalls = global.fetch.mock.calls.filter(([url]) => url.includes('formsubmit.co'));
    expect(lineCalls.length).toBe(1);
    expect(emailCalls.length).toBe(1);

    expect(logs.length).toBe(2);
    const types = logs.map(l => l.type).sort();
    expect(types).toEqual(['EMAIL', 'LINE_MESSAGING_API']);
    expect(logs.every(l => ['SENT_LINE_MESSAGING_API', 'SENT_REAL_EMAIL'].includes(l.status))).toBe(true);
  });
});
