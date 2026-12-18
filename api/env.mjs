import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';

export function loadEnv(file='.env'){
  try{
    const content=readFileSync(resolve(process.cwd(),file),'utf8');
    for(const line of content.split(/\r?\n/)){
      const match=line.match(/^\s*([A-Z][A-Z0-9_]*)\s*=\s*(.*)\s*$/);if(!match||process.env[match[1]]!==undefined)continue;
      let value=match[2];if((value.startsWith('"')&&value.endsWith('"'))||(value.startsWith("'")&&value.endsWith("'")))value=value.slice(1,-1);
      process.env[match[1]]=value;
    }
  }catch{}
}
