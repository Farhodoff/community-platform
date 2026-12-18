import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {dirname} from 'node:path';

const source=process.argv[2];
const output=process.argv[3];
if(!source||!output)throw new Error('Usage: node scripts/import-roadmap.mjs <content.md> <output.json>');
const markdown=await readFile(source,'utf8');
const stageMatches=[...markdown.matchAll(/^# Stage (\d+) — (.+)$/gm)];
const stages=stageMatches.map((match,index)=>{
  const stageBody=markdown.slice(match.index+(match[0].length),stageMatches[index+1]?.index??markdown.length);
  const boundary=stageBody.search(/\n# (?!Stage )/);
  const block=boundary>=0?stageBody.slice(0,boundary):stageBody;
  let level='B';
  const topics=[];
  for(const raw of block.split('\n')){
    const heading=raw.match(/^## ([A-D]) —/);if(heading){level=heading[1];continue}
    const linked=raw.match(/^- \[([^\]]+)\]\([^)]*topic=([^)]+)\)/);
    const bullet=raw.match(/^- (?:\*\*)?([^\n]+?)(?:\*\*)?(?: — .+)?$/);
    if(linked)topics.push({id:linked[2],title:linked[1].replace(/`/g,''),level,source:'lesson'});
    else if(bullet&&!raw.includes('task qo‘shish')&&!raw.includes('o‘chirish')){const title=bullet[1].replace(/\*\*/g,'').replace(/`/g,'').trim();if(title.length>2)topics.push({id:`stage-${match[1]}-${slug(title)}`,title,level,source:'roadmap'})}
  }
  const projectBlock=block.match(/### Stage yakunidagi loyiha\n\n([^\n]+):([\s\S]*?)(?=\n---|$)/);
  return {id:`stage-${match[1]}`,number:Number(match[1]),title:match[2].trim(),topics:unique(topics),project:projectBlock?{title:projectBlock[1].trim(),details:projectBlock[2].split('\n').filter(x=>x.startsWith('- ')).map(x=>x.slice(2).replace(/[;.]$/,''))}:null};
});
const payload={schemaVersion:1,source:'Backend AI Engineer Roadmap',importedAt:new Date().toISOString(),stages};
await mkdir(dirname(output),{recursive:true});
await writeFile(output,JSON.stringify(payload,null,2)+'\n');
console.log(`Imported ${stages.length} stages and ${stages.reduce((n,s)=>n+s.topics.length,0)} topics`);
function slug(value){return value.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60)||'topic'}
function unique(items){return [...new Map(items.map(item=>[item.id,item])).values()]}
