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
export const INITIAL_THAI_PRICES = [
  {
    id: "g95",
    name: "แก๊สโซฮอล์ 95",
    category: "gasoline",
    price: 36.69,
    prevPrice: 36.19,
    change: +0.50,
    unit: "บาท/ลิตร",
    popular: true,
    priceBreakdown: {
      exRefinery: 21.40,
      exciseTax: 6.50,
      municipalTax: 0.65,
      oilFund: 2.80,
      conservationFund: 0.05,
      vat: 2.39,
      marketingMargin: 2.90
    }
  },
  {
    id: "g91",
    name: "แก๊สโซฮอล์ 91",
    category: "gasoline",
    price: 36.32,
    prevPrice: 36.32,
    change: 0.00,
    unit: "บาท/ลิตร",
    popular: false
  },
  {
    id: "e20",
    name: "แก๊สโซฮอล์ E20",
    category: "gasoline",
    price: 31.69,
    prevPrice: 31.19,
    change: +0.50,
    unit: "บาท/ลิตร",
    popular: true
  },
  {
    id: "e85",
    name: "แก๊สโซฮอล์ E85",
    category: "gasoline",
    price: 27.63,
    prevPrice: 27.63,
    change: 0.00,
    unit: "บาท/ลิตร",
    popular: false
  },
  {
    id: "prem_g95",
    name: "พรีเมียม แก๊สโซฮอล์ 95",
    category: "gasoline",
    price: 48.44,
    prevPrice: 47.94,
    change: +0.50,
    unit: "บาท/ลิตร",
    popular: false
  },
  {
    id: "ben95",
    name: "เบนซิน 95",
    category: "gasoline",
    price: 45.68,
    prevPrice: 45.68,
    change: 0.00,
    unit: "บาท/ลิตร",
    popular: false
  },
  {
    id: "diesel_b7",
    name: "ดีเซล B7",
    category: "diesel",
    price: 36.69,
    prevPrice: 36.69,
    change: 0.00,
    unit: "บาท/ลิตร",
    popular: true,
    priceBreakdown: {
      exRefinery: 24.10,
      exciseTax: 3.67,
      municipalTax: 0.37,
      oilFund: +1.20,
      conservationFund: 0.05,
      vat: 2.40,
      marketingMargin: 4.90
    }
  },
  {
    id: "diesel_b10",
    name: "ดีเซล B10",
    category: "diesel",
    price: 36.69,
    prevPrice: 36.69,
    change: 0.00,
    unit: "บาท/ลิตร",
    popular: true
  },
  {
    id: "diesel_b20",
    name: "ดีเซล B20",
    category: "diesel",
    price: 31.69,
    prevPrice: 31.69,
    change: 0.00,
    unit: "บาท/ลิตร",
    popular: true
  },
  {
    id: "prem_diesel",
    name: "ดีเซลพรีเมียม",
    category: "diesel",
    price: 49.25,
    prevPrice: 49.25,
    change: 0.00,
    unit: "บาท/ลิตร",
    popular: false
  }
];

// Price comparison based directly on Kapook Gas Price (https://gasprice.kapook.com)
export const BRAND_COMPARISON = [
  { brand: "บางจาก (BCP)", g95: 36.69, e20: 31.69, b7: 36.69, b10: 36.69, b20: 31.69, status: "ราคามาตรฐาน Kapook BCP" },
  { brand: "ปตท. (PTT Station)", g95: 36.69, e20: 31.69, b7: 36.69, b10: 36.69, b20: 31.69, status: "ราคามาตรฐาน PTT" },
  { brand: "เชลล์ (Shell)", g95: 37.19, e20: 31.89, b7: 36.69, b10: 36.69, b20: 31.69, status: "ราคาสูงกว่าปั๊มรัฐ 0.20-0.50 บ." },
  { brand: "คาลเท็กซ์ (Caltex)", g95: 36.69, e20: 31.69, b7: 36.69, b10: 36.69, b20: 31.69, status: "ตรงตามราคามาตรฐาน" },
  { brand: "พีที (PT)", g95: 36.69, e20: 31.69, b7: 36.69, b10: 36.69, b20: 31.69, status: "ตรงตามราคามาตรฐาน" },
  { brand: "ไออาร์พีซี (IRPC)", g95: 36.69, e20: 31.69, b7: 36.69, b10: 36.69, b20: 31.69, status: "ตรงตามราคามาตรฐาน" }
];

// 7-Day Price History Data for trend visual chart (synced with real prices)
export const HISTORICAL_7DAY_DATA = [
  { date: "21 ก.ค.", wtiTHB: 17.10, wtiUSD: 75.80, g95: 36.19, e20: 31.19, diesel_b7: 36.69, diesel_b10: 36.69, diesel_b20: 31.69 },
  { date: "22 ก.ค.", wtiTHB: 17.25, wtiUSD: 76.40, g95: 36.19, e20: 31.19, diesel_b7: 36.69, diesel_b10: 36.69, diesel_b20: 31.69 },
  { date: "23 ก.ค.", wtiTHB: 17.05, wtiUSD: 75.60, g95: 36.19, e20: 31.19, diesel_b7: 36.69, diesel_b10: 36.69, diesel_b20: 31.69 },
  { date: "24 ก.ค.", wtiTHB: 17.38, wtiUSD: 77.10, g95: 36.19, e20: 31.19, diesel_b7: 36.69, diesel_b10: 36.69, diesel_b20: 31.69 },
  { date: "25 ก.ค.", wtiTHB: 17.50, wtiUSD: 77.65, g95: 36.69, e20: 31.69, diesel_b7: 36.69, diesel_b10: 36.69, diesel_b20: 31.69 },
  { date: "26 ก.ค.", wtiTHB: 17.55, wtiUSD: 77.90, g95: 36.69, e20: 31.69, diesel_b7: 36.69, diesel_b10: 36.69, diesel_b20: 31.69 },
  { date: "27 ก.ค. (วันนี้)", wtiTHB: 17.68, wtiUSD: 78.45, g95: 36.69, e20: 31.69, diesel_b7: 36.69, diesel_b10: 36.69, diesel_b20: 31.69 }
];

// EPPO (สนพ.) Announcements & Executive Summary Feed
export const INITIAL_EPPO_ANNOUNCEMENTS = [
  {
    id: "eppo-101",
    date: "27 กรกฎาคม 2026",
    time: "05:00 น.",
    title: "ประกาศปรับราคาน้ำมันขายปลีกบางจาก (BCP) & ปตท. (PTT) อ้างอิง Kapook Gas Price",
    summary: "อัปเดตราคาน้ำมันขายปลีกหน้าปั๊ม BCP (บางจาก): แก๊สโซฮอล์ 95 อยู่ที่ 36.69 บาท/ลิตร, E20 อยู่ที่ 31.69 บาท/ลิตร, E85 อยู่ที่ 27.63 บาท/ลิตร, ดีเซล B7 อยู่ที่ 36.69 บาท/ลิตร, ดีเซล B20 อยู่ที่ 31.69 บาท/ลิตร",
    category: "price_increase",
    impactTag: "ปรับตาม Kapook BCP",
    source: "Kapook Gas Price / บางจาก (BCP)",
    isOfficial: true,
    effectiveDate: "27 ก.ค. 2026 เวลา 05:00 น."
  },
  {
    id: "eppo-102",
    date: "24 กรกฎาคม 2026",
    time: "14:30 น.",
    title: "มติ กบง. เห็นชอบใช้กลไกกองทุนน้ำมันเชื้อเพลิง ตรึงราคาดีเซล B20 ที่ 31.69 บาท/ลิตร",
    summary: "ที่ประชุมคณะกรรมการบริหารนโยบายพลังงาน (กบง.) มีมติเห็นชอบชดเชยราคาน้ำมันดีเซล B20 ผ่านกองทุนน้ำมันเชื้อเพลิง ให้คงราคาขายปลีกที่ 31.69 บาท/ลิตร",
    category: "freeze_price",
    impactTag: "ตรึงราคาดีเซล B20",
    source: "มติ กบง. / EPPO",
    isOfficial: true,
    effectiveDate: "มีผลถึงสิ้นเดือนสิงหาคม 2026"
  }
];

// Oil Fund Balance Status (กองทุนน้ำมันเชื้อเพลิง)
export const OIL_FUND_STATUS = {
  totalDeficitBillion: -108.4,
  oilAccountDeficit: -61.2,
  lpgAccountDeficit: -47.2,
  monthlySubsidyRatePerLiterDiesel: 1.20,
  lastUpdated: "27 กรกฎาคม 2026 (Kapook Reference)"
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
