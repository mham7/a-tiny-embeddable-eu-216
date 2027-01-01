# EU Stock Ticker Widget

A tiny embeddable widget that shows live EU stock prices.

## How it works

* **public/** – static site with a demo page (`index.html`), CSS and the widget script (`widget.js`).
* **worker.js** – Cloudflare Worker that proxies a free public finance API, sanitises the request and caches the response for 1 minute.

## Running locally

```bash
# 1️⃣ Serve the static files
python -m http.server 8000 --directory public

# 2️⃣ Test the worker locally (optional)
# Install wrangler: npm i -g @cloudflare/wrangler
wrangler dev worker.js
```

Open <http://localhost:8000> and you’ll see the demo widget.

## Deploying the worker

1. Create a Cloudflare account (free tier).  
2. Install `wrangler` and run `wrangler publish worker.js`.  
3. The worker will be available at `https://<your-subdomain>.workers.dev/worker`.

Copy the script tag from `public/index.html` into any site you own and set `data-symbols` to the tickers you want.

## Security

* Input symbols are validated (`^[A-Za-z0-9.,]+$`).  
* All user‑provided text is inserted via `textContent` to avoid XSS.

Enjoy!
