const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, 'dist');
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp'};
types['.mp3'] = 'audio/mpeg';
http.createServer((req,res)=>{
  let file;
  try { file = path.resolve(root, '.' + decodeURIComponent(req.url.split('?')[0])); }
  catch { res.writeHead(400); return res.end('Bad request'); }
  if (file === root) file = path.join(root,'index.html');
  if (!file.startsWith(root + path.sep)) {res.writeHead(403);return res.end('Forbidden');}
  fs.readFile(file,(error,data)=>{
    if(error){res.writeHead(404);return res.end('Not found');}
    res.setHeader('Content-Type',types[path.extname(file)] || 'application/octet-stream');res.end(data);
  });
}).listen(4173,'0.0.0.0',()=>console.log('SCC Gallery is running on port 4173. Open http://localhost:4173 on this computer. Press Ctrl+C to stop.'));
