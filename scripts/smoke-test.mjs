import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),dist=path.join(root,'dist'),html=fs.readFileSync(path.join(dist,'index.html'),'utf8');
const refs=[...html.matchAll(/(?:src|href)="\/(?!\/|#)([^"?]+)"/g)].map(x=>x[1]);const missing=[...new Set(refs)].filter(ref=>!fs.existsSync(path.join(dist,ref)));if(missing.length)throw new Error(`Topilmagan assetlar: ${missing.join(', ')}`);
const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(x=>x[1]),duplicates=ids.filter((id,index)=>ids.indexOf(id)!==index);if(duplicates.length)throw new Error(`Takroriy ID: ${duplicates.join(', ')}`);
for(const required of ['mainContent','globalSearch','roadmap','qualityResults','networkStatus'])if(!ids.includes(required))throw new Error(`Majburiy element yo‘q: ${required}`);
console.log(`Smoke test: ${refs.length} asset, ${ids.length} ID — OK`);
