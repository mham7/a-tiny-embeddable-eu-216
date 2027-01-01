// Cloudflare Worker – simple proxy with 1‑minute cache
const CACHE_TTL = 60; // seconds
let cache = null;
let cacheTimestamp = 0;

addEventListener('fetch', event => {
  event.respondWith(handleRequest(event.request));
});

async function handleRequest(request) {
  const url = new URL(request.url);
  const symbols = url.searchParams.get('symbols');
  if (!symbols) {
    return new Response(JSON.stringify({error: 'missing symbols'}), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Simple validation – only allow allowed characters
  if (!/^[A-Za-z0-9.,]+$/.test(symbols)) {
    return new Response(JSON.stringify({error: 'invalid symbols'}), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Return cached data if fresh
  const now = Date.now() / 1000;
  if (cache && now - cacheTimestamp < CACHE_TTL) {
    return new Response(JSON.stringify(cache), jsonHeaders());
  }

  // Use Yahoo Finance as a free public source (covers EU symbols)
  const apiUrl = `https://query1.finance.yahoo.com/v7/finance/quote?symbols=${encodeURIComponent(symbols)}`;
  const apiResp = await fetch(apiUrl);
  if (!apiResp.ok) {
    return new Response(JSON.stringify({error: 'upstream error'}), {
      status: 502,
      headers: jsonHeaders(),
    });
  }
  const data = await apiResp.json();

  // Transform to simple array [{symbol, price}]
  const result = (data.quoteResponse?.result || []).map(q => ({
    symbol: q.symbol,
    price: q.regularMarketPrice,
  }));

  // Cache and return
  cache = result;
  cacheTimestamp = now;
  return new Response(JSON.stringify(result), jsonHeaders());
}

function jsonHeaders() {
  return { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
}
