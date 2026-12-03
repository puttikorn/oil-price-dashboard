// Vercel Serverless Function: GET & POST /api/config
// Persistent Server-side Cloud Storage Persistence for AEVO OIL Analytics

const DEFAULT_LINE_TOKEN = process.env.LINE_CHANNEL_TOKEN || "your_line_channel_token_here";
const CLOUD_DB_ENDPOINT = "https://api.restful-api.dev/objects/ff8081819ff5b11001a00e019e2f31ea";

export let serverConfigStore = {
  enabled: true,
  thresholdTHB: 0.10,
  notifyLine: true,
  lineToken: DEFAULT_LINE_TOKEN,
  lineChannelToken: DEFAULT_LINE_TOKEN,
  lineUserId: "",
  notifyEmail: true,
  emailAddress: "puttikorn@live.com",
  targetFuels: ["g95", "e20", "diesel_b7", "diesel_b10", "diesel_b20"],
  notifiedAnnouncements: [],
  lastNotifiedAnnouncementId: "",
  updatedAt: new Date().toISOString()
};

export default async function handler(req, res) {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  // POST Request - Update Persistent Cloud Storage
  if (req.method === 'POST') {
    try {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      serverConfigStore = {
        ...serverConfigStore,
        ...body,
        updatedAt: new Date().toISOString()
      };

      // Save to Cloud DB Endpoint across cold starts and all lambda containers
      try {
        await fetch(CLOUD_DB_ENDPOINT, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: "AEVO_OIL_CONFIG",
            data: serverConfigStore
          })
        });
      } catch (cloudErr) {
        console.warn("Cloud DB save warning:", cloudErr);
      }

      return res.status(200).json({
        status: 'success',
        message: 'Server-side configuration persisted to Cloud DB live',
        config: serverConfigStore
      });
    } catch (err) {
      return res.status(400).json({ status: 'error', message: err.message });
    }
  }

  // GET Request - Read from Persistent Cloud Storage
  try {
    const cloudRes = await fetch(CLOUD_DB_ENDPOINT);
    if (cloudRes.ok) {
      const cloudData = await cloudRes.json();
      if (cloudData && cloudData.data) {
        serverConfigStore = {
          ...serverConfigStore,
          ...cloudData.data
        };
      }
    }
  } catch (cloudGetErr) {
    console.warn("Cloud DB fetch warning:", cloudGetErr);
  }

  return res.status(200).json({
    status: 'success',
    config: serverConfigStore
  });
}
