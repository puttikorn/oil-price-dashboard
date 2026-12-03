// Vercel Serverless Function: GET & POST /api/logs
// Live Server-side Alert Logs persistence for AEVO OIL Analytics

let serverLogsStore = [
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

export default function handler(req, res) {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST,DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method === 'POST') {
    try {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      if (Array.isArray(body)) {
        serverLogsStore = body.slice(0, 100);
      } else if (body.id) {
        serverLogsStore = [body, ...serverLogsStore].slice(0, 100);
      }
      return res.status(200).json({
        status: 'success',
        message: 'Server-side alert log persisted',
        logsCount: serverLogsStore.length
      });
    } catch (err) {
      return res.status(400).json({ status: 'error', message: err.message });
    }
  }

  if (req.method === 'DELETE') {
    serverLogsStore = [];
    return res.status(200).json({ status: 'success', message: 'Server logs cleared' });
  }

  // GET Request
  return res.status(200).json({
    status: 'success',
    logs: serverLogsStore
  });
}
