// Servidor local para las pruebas de navegador. Con `version`, simula que se publicó esa versión.
const http = require('http'), fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..');
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json' };
exports.servir = (cambiar = (f, b) => b) => {
  const srv = http.createServer((q, r) => {
    const f = path.join(raiz, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (!f.startsWith(raiz) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    let b = fs.readFileSync(f);
    if (srv.version && /sw\.js$|config\.js$/.test(f)) b = String(b).replace(/(v?)\d+\.\d+\.\d+/, `$1${srv.version}`);
    r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'text/plain' }); r.end(cambiar(f, b));
  });
  srv.url = new Promise((ok) => srv.listen(0, () => ok(`http://localhost:${srv.address().port}/`)));
  return srv;
};
