# Setup instructions for running Thai fuel price scraper on Vercel

## Option 1: Test via Deployments Page (Recommended)
This is the simplest way to test cron jobs manually:

1. Go to https://vercel.com/dashboard
2. Select your "oil-price" project
3. Click **"Deployments"** tab at the top
4. Click **"Create new deployment"** button in top-right corner
5. Don't modify any files - just click **"Automatic"** → **"Continue"** → **"Deploy"**
6. Wait ~1 minute for deployment to complete
7. Check Vercel logs: Go to your deployed URL → **"Settings"** → **"Functions"** tab
8. Look for "scheduled" or "cron" functions in the list

## Option 2: Manual Trigger via API (Quick Test)
You can manually trigger the scraper before setting up cron:

```bash
# Using curl
curl -X POST https://your-.vercel-url.com/api/scrape-thai-prices.js

# Using browser console (open your Vercel URL and type in DevTools):
fetch('https://your-verbatim-url.com/api/scrape-thai-prices.js', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' }
}).then(r => r.text()).then(console.log)
```

## Option 3: Set Up Cron Scheduling in Vercel

### Prerequisites:
- Vercel Pro plan or higher (required for scheduled functions)
- Account at https://vercel.com/dashboard

### Steps:

1. **Go to Settings → Functions** on your project
2. Scroll down to **"Scheduled Functions"** section
3. Click **"Add new scheduled function"**
4. Configure:
   - **Name:** `oil-price-scraper`
   - **Schedule:** `0 22 * * *` (runs at 22:00 UTC daily)
   - **Timeout:** `60` seconds (adjust as needed)
5. Click **"Save"**

### Environment Variables for Scheduled Functions:
The scheduled function inherits all environment variables from your project settings:
- `LINE_CHANNEL_TOKEN`
- `LINE_RECEIVER_ID`
- `VERCEL_URL`

These are automatically available without additional configuration.

### Important Notes:
⚠️ **Vercel requires Pro plan** for scheduled functions (free tier doesn't support this)  
⚠️ **Scheduled functions use Node.js 20.x runtime** by default in Vercel  
⚠️ **First run might take ~1 minute** after cron job is enabled

## Alternative: GitHub Actions Cron (Cheaper Option)

If you don't have a Vercel Pro plan, use GitHub Actions:

1. Go to https://github.com/your-username/oil-price/settings/actions
2. Create `.github/workflows/scrape.yaml`:

```yaml
name: Scrape Thai Fuel Prices
on:
  schedule:
    - cron: '0 22 * * *' # UTC time (14:00 Thailand)
  workflow_dispatch: # Allow manual trigger
jobs:
  scrape:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'
      - name: Install dependencies
        run: npm install
      - name: Run scraper
        env:
          LINE_CHANNEL_TOKEN: ${{ secrets.LINE_CHANNEL_TOKEN }}
          LINE_RECEIVER_ID: ${{ secrets.LINE_RECEIVER_ID }}
        run: node scripts/run-scraper.js
```

3. Add secrets in GitHub repository Settings → Secrets → Actions
4. Push the workflow file to trigger first run

## Verifying Success

After running (manual or scheduled):
1. Check Vercel logs under **Settings → Functions → Scheduled**
2. Look for success messages with scraped price data
3. Verify LINE notification was sent (check your LINE app)
4. Check `/api/logs.json` endpoint for last run details

## Troubleshooting

### "Permission denied" errors:
- Make sure you're on Vercel Pro plan (check billing settings)
- Scheduled functions are not available on free tier

### "Runtime not found" errors:
- Ensure `nodejs20.x` runtime is set in Vercel Functions settings
- Check `.vercel/config.json` for runtime configuration

### Empty/no data scraped:
- Verify Kapook website HTML structure hasn't changed
- Check browser console for JavaScript errors when visiting the site
- Review regex patterns in `/api/scrape-thai-prices.js`

### LINE notifications not sent:
- Double-check environment variables are set correctly in Vercel dashboard
- Verify token/ID format matches Line API requirements
- Check LINE webhook URL is accessible (use curl to test)
