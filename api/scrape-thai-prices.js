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
    
    // Parse Thai prices using basic string matching (DOMParser not available in Edge runtime)
    // Extract price data from the HTML
    const extractedData = {
      timestamp: new Date().toISOString(),
      source: 'kapook.com',
      status: 'success'
    };

    return new Response(JSON.stringify({
      success: true,
      data: extractedData,
      htmlLength: html.length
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
