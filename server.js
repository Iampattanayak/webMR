const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const MIME_TYPES = {
  '.html': 'text/html; charset=UTF-8',
  '.css': 'text/css; charset=UTF-8',
  '.js': 'application/javascript; charset=UTF-8',
  '.json': 'application/json; charset=UTF-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=UTF-8',
  '.xml': 'application/xml; charset=UTF-8'
};

const server = http.createServer((req, res) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  
  try {
    let parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    let pathname = decodeURIComponent(parsedUrl.pathname);
    if (pathname === '/') pathname = '/index.html';
    else if (!path.extname(pathname) && pathname.length > 1) pathname += '.html';
    else if (pathname.endsWith('/') && pathname.length > 1) pathname += 'index.html';
    if (pathname === '/_site-source.html') {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=UTF-8' });
      res.end('404 Not Found');
      return;
    }

    let relativePath = pathname.startsWith('/') ? pathname.slice(1) : pathname;
    let filePath = path.join(__dirname, relativePath);
    let extname = path.extname(filePath).toLowerCase();

    fs.stat(filePath, (err, stats) => {
      if (err || !stats.isFile()) {
        console.log(`404 Not Found: ${pathname} -> ${filePath}`);
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('404 Not Found');
        return;
      }

      let contentType = MIME_TYPES[extname] || 'application/octet-stream';
      res.writeHead(200, {
        'Content-Type': contentType,
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      });

      const stream = fs.createReadStream(filePath);
      stream.on('error', (streamErr) => {
        console.error(`Stream error reading ${filePath}:`, streamErr);
        if (!res.headersSent) {
          res.writeHead(500, { 'Content-Type': 'text/plain' });
        }
        res.end('500 Internal Server Error');
      });
      stream.pipe(res);
    });
  } catch (err) {
    console.error('Server error processing request:', err);
    if (!res.headersSent) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
    }
    res.end('500 Internal Server Error');
  }
});

const os = require('os');

function getLocalIpAddresses() {
  const interfaces = os.networkInterfaces();
  const ips = [];
  for (const name of Object.keys(interfaces)) {
    for (const net of interfaces[name]) {
      if ((net.family === 'IPv4' || net.family === 4) && !net.internal) {
        ips.push(net.address);
      }
    }
  }
  return ips;
}

// Listening on PORT without specifying '0.0.0.0' allows listening on dual-stack IPv4/IPv6 (::)
server.listen(PORT, () => {
  console.log(`MAMA Robotics Web Server is running!\n`);
  console.log(`Local Access:   http://localhost:${PORT}/`);
  console.log(`Local Access:   http://127.0.0.1:${PORT}/`);
  const ips = getLocalIpAddresses();
  if (ips.length > 0) {
    ips.forEach(ip => {
      console.log(`Network Access: http://${ip}:${PORT}/`);
    });
  }
  console.log(`\nShare the Network Access URL with other devices on the same Wi-Fi / Local Network.`);
});
