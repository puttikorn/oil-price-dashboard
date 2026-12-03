#!/usr/bin/env node

// Standalone scraper for local development/testing
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const targetUrl = 'https://gasprice.kapook.com/#brand-bcp';

async function runScraper() {
  console.log('🔍 Starting Thai fuel price scraper...');
  console.log(`📦 Target: ${targetUrl}`);
  console.log(`🕒 Time: ${new Date().toISOString()}`);

  // Proxy request to kapook.com for Thai fuel prices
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
  console.log(`✅ Scraped ${html.length} bytes from Kapook`);
  
  // Simple price extraction demo - Thai fuel station names
  const thaiBrands = ['PTT', 'BCP', 'บางจาก', 'Shell', 'เชลล์', 'Caltex', 'แคลteks'];
  
  console.log('\n📊 Looking for Thai fuel prices in:', thaiBrands.join(', '));
  
  // Check if we got any response (basic validation)
  if (html.length > 1000) {
    const hasPTT = html.includes('PTT') || html.includes('น้ำมันดีเซล');
    console.log(hasPTT ? '✅ Found Thai content (PTT/น้ำมัน)' : '⚠️ Limited Thai content detected');
  } else {
    console.log('ℹ️ Response too small to process');
  }
  
  console.log('\n✅ Scraper completed successfully!');
}

await runScraper();
