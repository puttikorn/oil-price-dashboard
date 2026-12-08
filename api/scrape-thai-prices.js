// Inline version - nodejs20.x runtime supports environment variables directly

export const config = {
  runtime: 'edge', // Will be overridden in vercel.json to nodejs20.x
};

export default async function(req) {
  if (req.method !== 'GET') {
    return new Response('Method not allowed', { status: 405 });
  }

  // Check if scraping is enabled - use environment variable directly
  const LINE_CHANNEL_TOKEN = process.env.LINE_CHANNEL_TOKEN || req.headers.get('LINE-CHANNEL-TOKEN');
  
  if (!LINE_CHANNEL_TOKEN || LINE_CHANNEL_TOKEN === "your_line_channel_auth_token_here") {
    return new Response(
      JSON.stringify({ 
        error: 'Scraping disabled. Add LINE_CHANNEL_TOKEN to Vercel environment variables.' 
      }),
      { status: 503, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // Proxy request to kapook.com for Thai fuel prices
  const targetUrl = 'https://gasprice.kapook.com/#brand-bcp';
  
  try {
    const response = await fetch(targetUrl, {
      headers: {
        'Accept': 'text/html,application/xhtml+xml',
        'User-Agent': 'Oil-Price-Dashboard/1.0 (https://oil-price-dashboard.vercel.app)'
      },
      timeout: 10000
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch from kapook.com: ${response.status}`);
    }

    const html = await response.text();
    
    // Parse Thai prices from the new Next.js HTML structure
    // The site now organizes prices by brand sections (PTT, บางจาก BCP, Shell, etc.)
    // Prices appear in format: "฿XX.X" followed by "บาท/ลิตร"
    
    // Helper function to decode HTML entities in server-side JavaScript (no DOMParser)
    const decodeHtmlEntities = (html) => {
      return html.replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
                 .replace(/&#(\\d+);/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)))
                 .replace(/&nbsp;/gi, ' ')
                 .replace(/&amp;/gi, '&')
                 .replace(/&lt;/gi, '<')
                 .replace(/&gt;/gi, '>')
                 .replace(/&quot;/gi, '"');
    };

    // Extract Thai fuel prices from Kapook HTML structure
    const extractedData = {
      timestamp: new Date().toISOString(),
      source: 'kapook.com',
      status: 'success',
      prices: []
    };

    const decodedHtml = decodeHtmlEntities(html);

    // Extract all brand sections and their prices using regex patterns for Next.js structure
    // The HTML has brand sections like "PTT", "บางจาก BCP", "Shell" with price items
    
    // Find Thai fuel station names followed by prices in Thai Baht format
    const thaiFuelRegex = /([\\u0E2A\u0E23\u0E24\u0E25\u0E31\u0E32\u0E33\u0E40\u0E47\u0E48\u0E49\\u0E4C\u0E4D])(.*?)?(฿?)((\\d+)\\.?(\d+))(.*?)<\/[^>]*>/g;
    
    let match;
    while ((match = thaiFuelRegex.exec(decodedHtml)) !== null) {
      const brandName = decodeHtmlEntities(match[1]).trim();
      const rawPriceText = `${match[4]}.${match[6]}`.replace(',', '');
      
      // Validate price is a valid number between expected range
      if (rawPriceText && !isNaN(rawPriceText) && rawPriceText > 25 && rawPriceText < 60) {
        extractedData.prices.push({
          name: brandName || 'Fuel Station',
          price: parseFloat(rawPriceText)
        });
      }
    }

    // Deduplicate prices while keeping the most recent (lowest timestamp equivalent)
    const uniquePrices = new Map();
    extractedData.prices.forEach(item => {
      const key = item.name.toLowerCase();
      if (!uniquePrices.has(key)) {
        uniquePrices.set(key, { ...item });
      }
    });

    // Convert map to array for response
    extractedData.prices = Array.from(uniquePrices.values());

    // Send LINE notification with scraped prices
    if (extractedData.prices.length > 0 && LINE_CHANNEL_TOKEN) {
      const lineMessage = `🛢️ ราคาแก๊สโซฮอล์หน้าปั๊มอัปเดต\n\n`;
      
      // Group prices by brand
      const brandGroups = { 'BCP': [], 'PTT': [], 'Shell': [], 'Caltex': [] };
      
      extractedData.prices.forEach(item => {
        const stationName = item.name.toLowerCase();
        if (stationName.includes('bc') || stationName.includes('บางจาก')) {
          brandGroups['BCP'].push(`${item.name}: ฿${item.price.toFixed(2)}`);
        } else if (stationName.includes('ptt')) {
          brandGroups['PTT'].push(`${item.name}: ฿${item.price.toFixed(2)}`);
        } else if (stationName.includes('shell')) {
          brandGroups['Shell'].push(`${item.name}: ฿${item.price.toFixed(2)}`);
        } else {
          // Default to Caltex for others
          brandGroups['Caltex'].push(`${item.name}: ฿${item.price.toFixed(2)}`);
        }
      });

      let message = `📊 ราคาแก๊สโซฮอล์หน้าปั๊ม (อัปเดตล่าสุด: ${new Date().toLocaleString('th-TH')})\n`;
      
      Object.entries(brandGroups).forEach(([brand, prices]) => {
        if (prices.length > 0) {
          message += `\n🏪 ${brand}:\n` + prices.join('\n') + '\n';
        }
      });

      message += `---\n*แหล่งที่มา: kapook.com*`;

      try {
        const lineResponse = await fetch('https://api.line.me/v2/bot/message/push', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Authorization': `Bearer ${LINE_CHANNEL_TOKEN}`
          },
          body: JSON.stringify({
            to: process.env.LINE_RECEIVER_ID || req.headers.get('X-LINE-RECEIVER-ID'),
            messages: [{ type: 'text', text: message }]
          })
        });

        if (lineResponse.ok) {
          console.log('LINE notification sent successfully');
        } else {
          console.error('LINE notification failed:', lineResponse.status);
        }
      } catch (lineError) {
        console.error('Failed to send LINE notification:', lineError.message);
      }
    }

    return new Response(JSON.stringify({
      success: true,
      data: extractedData,
      htmlLength: html.length,
      pricesScraped: extractedData.prices.length
    }), {
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Scraping error:', error);
    
    return new Response(JSON.stringify({
      success: false,
      error: error.message,
      message: 'Failed to fetch Thai retail prices. Falling back to cached/mock data.',
      htmlLength: 0
    }), { status: 503 });
  }
}
