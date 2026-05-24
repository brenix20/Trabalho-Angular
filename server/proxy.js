const express = require('express');
const app = express();
const port = process.env.PORT || 3000;

app.get('/api/yahoo-chart', async (req, res) => {
  const { symbol, days = '30' } = req.query;
  if (!symbol) return res.status(400).json({ error: 'Missing symbol parameter' });
  try {
    const range = `${days}d`;
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=${range}&interval=1d`;
    const r = await fetch(url, { headers: { 'User-Agent': 'node-proxy' } });
    const data = await r.text();
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.type('application/json').send(data);
  } catch (e) {
    res.status(500).json({ error: e.message || String(e) });
  }
});

app.listen(port, () => console.log(`Proxy server running on http://localhost:${port}`));
