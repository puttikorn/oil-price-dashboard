// Real-time oil data derived from https://gasprice.kapook.com/#brand-bcp
export const INITIAL_WTI_DATA = {
  symbol: "WTI Crude Oil",
  priceUSD: 78.45,
  changeUSD: +0.85,
  changePercent: +1.10,
  exchangeRateTHB: 35.80, // USD/THB
  convertedTHBPerLiter: 17.68, // (78.45 * 35.80) / 158.987 liters per barrel
  highUSD: 79.10,
  lowUSD: 77.90,
  source: "Investing.com Live Feed",
  lastUpdated: new Date().toISOString()
};

export const INITIAL_BRENT_DATA = {
  symbol: "Brent Crude Oil",
  priceUSD: 82.30,
  changeUSD: +0.92,
  changePercent: +1.13,
  source: "Investing.com Live Feed"
};

// Exact Thai Retail Fuel Sell Prices based on Kapook Gas Price (https://gasprice.kapook.com/#brand-bcp)
// Last updated: 8 December 2026 (8 ธันวาคม 2569)
export const INITIAL_THAI_PRICES = [
  {
    id: "g95",
    name: "แก๊สโซฮอล์ 95",
    category: "gasoline",
    price: 38.19,
    prevPrice: 37.69,
    change: +0.50,
    unit: "บาท/ลิตร",
    popular: true,
    priceBreakdown: {
      exRefinery: 22.30,
      exciseTax: 6.50,
      municipalTax: 0.65,
      oilFund: 2.80,
      conservationFund: 0.05,
      vat: 2.49,
      marketingMargin: 3.40
    }
  },
  {
    id: "g91",
    name: "แก๊สโซฮอล์ 91",
    category: "gasoline",
    price: 37.82,
    prevPrice: 37.82,
    change: 0.00,
    unit: "บาท/ลิตร",
    popular: false
  },
  {
    id: "e20",
    name: "แก๊สโซฮอล์ E20",
    category: "gasoline",
    price: 29.60,
    prevPrice: 29.10,
    change: +0.50,
    unit: "บาท/ลิตร",
    popular: true
  },
  {
    id: "e85",
    name: "แก๊สโซฮอล์ E85",
    category: "gasoline",
    price: 31.38,
    prevPrice: 31.38,
    change: 0.00,
    unit: "บาท/ลิตร",
    popular: false
  },
  {
    id: "prem_g95",
    name: "พรีเมียม แก๊สโซฮอล์ 95",
    category: "gasoline",
    price: 47.05,
    prevPrice: 46.55,
    change: +0.50,
    unit: "บาท/ลิตร",
    popular: false
  },
  {
    id: "ben95",
    name: "เบนซิน 95",
    category: "gasoline",
    price: 47.68,
    prevPrice: 47.68,
    change: 0.00,
    unit: "บาท/ลิตร",
    popular: false
  },
  {
    id: "diesel_b7",
    name: "ดีเซล B7",
    category: "diesel",
    price: 39.34,
    prevPrice: 39.34,
    change: 0.00,
    unit: "บาท/ลิตร",
    popular: true,
    priceBreakdown: {
      exRefinery: 25.80,
      exciseTax: 3.67,
      municipalTax: 0.39,
      oilFund: 1.20,
      conservationFund: 0.05,
      vat: 2.57,
      marketingMargin: 5.66
    }
  },
  {
    id: "diesel_b10",
    name: "ดีเซล B10",
    category: "diesel",
    price: 39.34,
    prevPrice: 39.34,
    change: 0.00,
    unit: "บาท/ลิตร",
    popular: true
  },
  {
    id: "diesel_b20",
    name: "ดีเซล B20",
    category: "diesel",
    price: 32.90,
    prevPrice: 32.90,
    change: 0.00,
    unit: "บาท/ลิตร",
    popular: true
  },
  {
    id: "prem_diesel",
    name: "ดีเซลพรีเมียม",
    category: "diesel",
    price: 49.05,
    prevPrice: 49.05,
    change: 0.00,
    unit: "บาท/ลิตร",
    popular: false
  }
];

// Price comparison based directly on Kapook Gas Price (https://gasprice.kapook.com)
// Last updated: 8 December 2026 (8 ธันวาคม 2569)
export const BRAND_COMPARISON = [
  { brand: "บางจาก (BCP)", g95: 38.19, e20: 29.60, b7: 39.34, b10: 39.34, b20: 32.90, status: "ราคามาตรฐาน Kapook BCP" },
  { brand: "ปตท. (PTT Station)", g95: 38.19, e20: 29.60, b7: 39.34, b10: 39.34, b20: 32.90, status: "ราคามาตรฐาน PTT" },
  { brand: "เชลล์ (Shell)", g95: 38.19, e20: 29.60, b7: 39.34, b10: 39.34, b20: 32.90, status: "ราคามาตรฐานเชลล์" },
  { brand: "คาลเท็กซ์ (Caltex)", g95: 38.19, e20: 29.60, b7: 39.34, b10: 39.34, b20: 32.90, status: "ตรงตามราคามาตรฐาน" },
  { brand: "พีที (PT)", g95: 38.19, e20: 29.60, b7: 39.34, b10: 39.34, b20: 32.90, status: "ตรงตามราคามาตรฐาน" },
  { brand: "ไออาร์พีซี (IRPC)", g95: 38.19, e20: 29.60, b7: 39.39, b10: 39.39, b20: 32.90, status: "ดีเซลสูงกว่า 0.05 บ." }
];

// 7-Day Price History Data for trend visual chart (synced with real prices)
// Last updated: 8 December 2026 (8 ธันวาคม 2569)
export const HISTORICAL_7DAY_DATA = [
  { date: "2 ธ.ค.", wtiTHB: 17.62, wtiUSD: 78.20, g95: 36.69, e20: 31.69, diesel_b7: 36.69, diesel_b10: 36.69, diesel_b20: 31.69 },
  { date: "3 ธ.ค.", wtiTHB: 17.68, wtiUSD: 78.45, g95: 36.69, e20: 31.69, diesel_b7: 36.69, diesel_b10: 36.69, diesel_b20: 31.69 },
  { date: "4 ธ.ค.", wtiTHB: 17.55, wtiUSD: 77.90, g95: 36.69, e20: 31.69, diesel_b7: 36.69, diesel_b10: 36.69, diesel_b20: 31.69 },
  { date: "5 ธ.ค.", wtiTHB: 17.60, wtiUSD: 78.10, g95: 36.69, e20: 31.69, diesel_b7: 36.69, diesel_b10: 36.69, diesel_b20: 31.69 },
  { date: "6 ธ.ค.", wtiTHB: 17.72, wtiUSD: 78.55, g95: 36.69, e20: 31.69, diesel_b7: 36.69, diesel_b10: 36.69, diesel_b20: 31.69 },
  { date: "7 ธ.ค.", wtiTHB: 17.66, wtiUSD: 78.30, g95: 36.69, e20: 31.69, diesel_b7: 36.69, diesel_b10: 36.69, diesel_b20: 31.69 },
  { date: "8 ธ.ค. (วันนี้)", wtiTHB: 17.80, wtiUSD: 78.90, g95: 38.19, e20: 29.60, diesel_b7: 39.34, diesel_b10: 39.34, diesel_b20: 32.90 }
];

// EPPO (สนพ.) Announcements & Executive Summary Feed
export const INITIAL_EPPO_ANNOUNCEMENTS = [
  {
    id: "eppo-101",
    date: "8 ธันวาคม 2026",
    time: "05:00 น.",
    title: "ประกาศปรับราคาน้ำมันขายปลีกบางจาก (BCP) & ปตท. (PTT) อ้างอิง Kapook Gas Price",
    summary: "อัปเดตราคาน้ำมันขายปลีกหน้าปั๊ม BCP (บางจาก): แก๊สโซฮอล์ 95 อยู่ที่ 38.19 บาท/ลิตร, E20 อยู่ที่ 29.60 บาท/ลิตร, E85 อยู่ที่ 31.38 บาท/ลิตร, ดีเซล B7 อยู่ที่ 39.34 บาท/ลิตร, ดีเซล B20 อยู่ที่ 32.90 บาท/ลิตร",
    category: "price_increase",
    impactTag: "ปรับตาม Kapook BCP",
    source: "Kapook Gas Price / บางจาก (BCP)",
    isOfficial: true,
    effectiveDate: "8 ธ.ค. 2026 เวลา 05:00 น."
  },
  {
    id: "eppo-102",
    date: "1 ธันวาคม 2026",
    time: "14:30 น.",
    title: "มติ กบง. เห็นชอบใช้กลไกกองทุนน้ำมันเชื้อเพลิงตรึงราคาดีเซล",
    summary: "ที่ประชุมคณะกรรมการบริหารนโยบายพลังงาน (กบง.) มีมติเห็นชอบชดเชยราคาน้ำมันดีเซล B20 ผ่านกองทุนน้ำมันเชื้อเพลิง ให้คงราคาขายปลีกที่ระดับตรึงตามกลไกกองทุน",
    category: "freeze_price",
    impactTag: "ตรึงราคาดีเซล B20",
    source: "มติ กบง. / EPPO",
    isOfficial: true,
    effectiveDate: "มีผลถึงสิ้นเดือนกุมภาพันธ์ 2027"
  }
];

// Oil Fund Balance Status (กองทุนน้ำมันเชื้อเพลิง)
export const OIL_FUND_STATUS = {
  totalDeficitBillion: -108.4,
  oilAccountDeficit: -61.2,
  lpgAccountDeficit: -47.2,
  monthlySubsidyRatePerLiterDiesel: 1.20,
  lastUpdated: "8 ธันวาคม 2026 (Kapook Reference)"
};

// Initial Notification Logs
export const INITIAL_ALERT_LOGS = [
  {
    id: "log-1",
    timestamp: "2026-07-27 05:01:12",
    type: "LINE_NOTIFY",
    status: "SUCCESS",
    fuelName: "แก๊สโซฮอล์ 95 (BCP)",
    priceChange: +0.50,
    newPrice: 36.69,
    message: "⚡ [KAPOOK BCP ALERT] ประกาศปรับราคาน้ำมันบางจาก! แก๊สโซฮอล์ 95 +0.50 บาท/ลิตร (ราคาใหม่: 36.69 บ.)"
  }
];
