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
