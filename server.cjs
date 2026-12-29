// Local RateWise main project. Only serve the six listed application files on loopback.
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const { spawn } = require('node:child_process');
const address='127.0.0.1:49328';
const allowed = new Map([['/index.html','text/html; charset=utf-8'],['/manifest.webmanifest','application/manifest+json'],['/sw.js','text/javascript; charset=utf-8'], ...[180,192,512].map(n=>['/icon-'+n+'.png','image/png'])]);
const server=http.createServer((req,res)=>{
  let name=req.url.split('?')[0]; if(name==='/')name='/index.html';
  if(req.headers.host!==address || !['GET','HEAD'].includes(req.method) || !allowed.has(name)){res.writeHead(404);return res.end();}
  fs.readFile(path.join(__dirname,'app',name.slice(1)),(err,content)=>{
    if(err){res.writeHead(500);return res.end('Extract the whole ZIP before starting RateWise.');}
    res.writeHead(200,{'Content-Type':allowed.get(name),'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer'});
    res.end(content);
  });
});
server.on('error',()=>{console.error('Cannot start RateWise. Close any earlier RateWise launcher and try again.');process.exitCode=1});
server.listen(49328,'127.0.0.1',()=>{
  const url='http://'+address+'/';
  console.log('RateWise is running only on this computer. Keep this window open.\nIf the app does not open, paste this address in Edge: '+url+'\nClose this window when finished.');
  if(process.platform==='win32'){
    const edge=[process.env['ProgramFiles(x86)'],process.env.ProgramFiles,process.env.LOCALAPPDATA].filter(Boolean).map(p=>path.join(p,'Microsoft','Edge','Application','msedge.exe')).find(x=>fs.existsSync(x));
    const child=spawn(edge || 'explorer.exe',[url],{detached:true,stdio:'ignore'});
    child.on('error',()=>console.log('Use the address above in Edge.'));child.unref();
  }
});
