import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {extname,join,normalize} from 'node:path';
const root=join(process.cwd(),'dist');
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.webmanifest':'application/manifest+json','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{try{const url=new URL(req.url,'http://localhost');let path=normalize(url.pathname).replace(/^(\.\.[/\\])+/, '');if(path==='/'||path==='')path='/index.html';let file=join(root,path);try{if((await stat(file)).isDirectory())file=join(file,'index.html')}catch{file=join(root,'index.html')}const body=await readFile(file);res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-cache'});res.end(body)}catch{res.writeHead(500);res.end('Server xatosi')}});
const port=Number(process.env.PORT||4173);server.listen(port,'127.0.0.1',()=>console.log(`AI Engineering Uzbekistan: http://localhost:${port}`));
