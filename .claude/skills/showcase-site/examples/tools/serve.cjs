// Tiny static server for testing a static site the way a host serves it.
// - Serves files under --root.
// - Unknown paths get <root>/404.html with a real 404 status (like Netlify,
//   Cloudflare Pages and GitHub Pages do for a top-level 404.html).
// Usage: node serve.cjs --root ../site --port 4900
// As a module: const { serve } = require('./serve.cjs'); const srv = await serve(root, port);
const http = require('http');
const fs = require('fs');
const path = require('path');

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4',
  '.txt': 'text/plain', '.xml': 'application/xml',
};

function serve(root, port = 4900) {
  root = path.resolve(root);
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://x');
    let file = path.join(root, decodeURIComponent(url.pathname));
    if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    let status = 200;
    if (!fs.existsSync(file)) { status = 404; file = path.join(root, '404.html'); }
    if (!fs.existsSync(file)) { res.writeHead(404).end('not found'); return; }
    res.writeHead(status, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise(r => server.listen(port, '127.0.0.1', () => r(server)));
}

module.exports = { serve };

if (require.main === module) {
  const a = process.argv;
  const root = a[a.indexOf('--root') + 1] || '.';
  const port = +(a.includes('--port') ? a[a.indexOf('--port') + 1] : 4900);
  serve(root, port).then(() => console.log(`http://127.0.0.1:${port}/  (root ${path.resolve(root)})`));
}
