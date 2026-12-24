const http = require('node:http');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '../dist');
const PORT = Number(process.env.PORT || 4173);
const MIME = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.wasm':'application/wasm','.ktx2':'image/ktx2','.glb':'model/gltf-binary','.riv':'application/octet-stream','.woff2':'font/woff2','.woff':'font/woff','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.mp4':'video/mp4','.webm':'video/webm'};
http.createServer(async(req,res)=>{
  try {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405).end(); return; }
    if(url.pathname === '/') {res.writeHead(302,{Location:'/editions/winter2026'+url.search}).end();return;}
    let requestPath = decodeURIComponent(url.pathname);
    if(requestPath === '/editions/winter2026' || requestPath === '/editions/winter2026/') requestPath='/editions/winter2026/index.html';
    if(requestPath === '/editions/winter2026/key' || requestPath === '/editions/winter2026/key/') requestPath='/editions/winter2026/key/index.html';
    const file = path.resolve(ROOT,'.'+requestPath);
    if(!file.startsWith(ROOT+path.sep)) {res.writeHead(403).end();return;}
    let stat=await fsp.stat(file);
    if(!stat.isFile()) {res.writeHead(404).end();return;}
    let served=file,encoding;
    const accepts=req.headers['accept-encoding']||'';
    for(const [name,extension] of [['br','.br'],['gzip','.gz']]) {
      if(!accepts.includes(name))continue;
      try{stat=await fsp.stat(file+extension);served=file+extension;encoding=name;break;}catch{}
    }
    res.writeHead(200,{'Content-Type':MIME[path.extname(file)]||'application/octet-stream','Content-Length':stat.size,'Cache-Control':'no-cache','Vary':'Accept-Encoding',...(encoding?{'Content-Encoding':encoding}:{}),'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin'});
    if(req.method==='HEAD')res.end();else fs.createReadStream(served).pipe(res);
  }catch{res.writeHead(404,{'Content-Type':'text/plain'}).end('Not found');}
}).listen(PORT,'127.0.0.1',()=>console.log(`Local: http://localhost:${PORT}/editions/winter2026`));
