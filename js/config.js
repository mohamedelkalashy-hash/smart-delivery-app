// ============================================================
// Smart Delivery — API Configuration
//
// LOCAL DEVELOPMENT:  window.__API_BASE = 'http://localhost:5000';
// PRODUCTION:         window.__API_BASE = 'https://YOUR-APP.up.railway.app';
//
// ⚠️  UPDATE this URL after you deploy the backend to Railway,
//     then push to GitHub so Netlify picks up the change.
// ============================================================

// Auto-detect: use localhost when running locally, production URL otherwise
window.__API_BASE = (
  window.location.hostname === 'localhost' ||
  window.location.hostname === '127.0.0.1'
)
  ? 'http://localhost:5000'
  : 'https://YOUR-APP.up.railway.app';  // ← Replace with your Railway URL
