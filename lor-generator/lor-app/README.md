# Letter of Recommendation Generator

AI-powered LoR generator. No Claude account needed for end users.

## Files
- `public/index.html` — the complete frontend app
- `netlify/functions/enhance.js` — serverless function (API key stays secret)
- `netlify.toml` — Netlify configuration
- `server.js` — local Node.js server (for testing)

---

## Deploy to Netlify (recommended, free)

1. Go to [netlify.com](https://netlify.com) and create a free account
2. Click **Add new site → Deploy manually**
3. Drag and drop this entire folder
4. Go to **Site settings → Environment variables → Add variable**
   - Key: `ANTHROPIC_API_KEY`
   - Value: `sk-ant-...` (from console.anthropic.com → API Keys)
5. Go to **Site settings → Build & deploy** and confirm:
   - Publish directory: `public`
   - Functions directory: `netlify/functions`
6. Trigger a redeploy — your site is live!

Share the URL with teachers. No account needed.

---

## Deploy to Railway (alternative)

1. Push this folder to a GitHub repo
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Add environment variable: `ANTHROPIC_API_KEY = sk-ant-...`
4. Railway auto-detects Node.js and runs `node server.js`

---

## Run locally (for testing)

```bash
ANTHROPIC_API_KEY=sk-ant-your-key node server.js
```

Then open http://localhost:3000

---

## Cost
- Hosting: free on Netlify/Railway free tier
- AI enhancement: ~$0.01–0.03 per letter (Claude Haiku)
- 100 letters/month ≈ $1–3 total
