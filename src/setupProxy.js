const { createProxyMiddleware } = require('http-proxy-middleware');

// In development, send /api requests from the website (port 2000) to the server (port 5001).
module.exports = function setupProxy(app) {
  app.use(
    '/api',
    createProxyMiddleware({
      target: 'http://localhost:5001',
      changeOrigin: true,
    })
  );
};
