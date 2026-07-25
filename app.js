const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
const PORT = process.env.PORT || 3004;

// The base URL of the Uzbek API you want to reach through your local (Uzbek) IP
const TARGET = process.env.TARGET_API || 'https://tasnif.soliq.uz/api/cls-api';

// Everything sent to /proxy/* gets forwarded to TARGET/*
app.use(
  '/proxy',
  createProxyMiddleware({
    target: TARGET,
    changeOrigin: true,
    pathRewrite: { '^/proxy': '' },
    on: {
      proxyReq: (proxyReq, req) => {
        console.log(`[proxy] ${req.method} ${req.originalUrl} -> ${TARGET}${req.url}`);
      },
      error: (err, req, res) => {
        console.error('[proxy error]', err.message);
        res.writeHead(502, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({ error: 'Bridge failed to reach target API', detail: err.message })
        );
      },
    },
  })
);

app.get('/health', (req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`Bridge running on http://localhost:${PORT}`);
  console.log(`Forwarding /proxy/* -> ${TARGET}`);
});
