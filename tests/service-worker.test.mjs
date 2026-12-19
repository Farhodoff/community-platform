import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source=fs.readFileSync(new URL('../dist/sw.js',import.meta.url),'utf8');

function createWorker(){
  const handlers={};
  const deletedCaches=[];
  const deletedRequests=[];
  const cacheNames=['aeu-v16','aeu-v17','unrelated-cache'];
  const requests=new Map([
    ['aeu-v17',[{url:'https://app.test/api/v1/learning-entries'}]],
    ['unrelated-cache',[]]
  ]);
  const cache={
    async addAll(){},
    async put(request){const entries=requests.get('aeu-v17')||[];entries.push(request);requests.set('aeu-v17',entries)},
    async keys(){return requests.get('aeu-v17')||[]},
    async delete(request){deletedRequests.push(request.url);requests.set('aeu-v17',(requests.get('aeu-v17')||[]).filter(item=>item!==request))}
  };
  const caches={
    async open(){return cache},
    async keys(){return cacheNames.filter(name=>!deletedCaches.includes(name))},
    async delete(name){deletedCaches.push(name);return true},
    async match(){return null}
  };
  let fetchCount=0;
  const self={location:{origin:'https://app.test'},addEventListener:(name,handler)=>handlers[name]=handler,skipWaiting:async()=>{},clients:{claim:async()=>{}}};
  const context={self,caches,URL,Response:{error:()=>new Error('offline')},fetch:async request=>{fetchCount++;return{ok:true,clone(){return this},request}}};
  vm.createContext(context);
  vm.runInContext(source,context);
  return{handlers,caches,deletedCaches,deletedRequests,requests,get fetchCount(){return fetchCount}};
}

test('API GET requests bypass the service worker cache',()=>{const worker=createWorker();let intercepted=false;worker.handlers.fetch({request:{method:'GET',url:'https://app.test/api/v1/learning-entries'},respondWith(){intercepted=true}});assert.equal(intercepted,false);assert.equal(worker.fetchCount,0)});
test('static asset GET responses are cached',async()=>{const worker=createWorker();let response;worker.handlers.fetch({request:{method:'GET',url:'https://app.test/app.js?v=2'},respondWith(value){response=value}});await response;assert.equal(worker.fetchCount,1);assert.equal(worker.requests.get('aeu-v17').some(item=>item.url.includes('/app.js')),true)});
test('activation removes prior app caches and cached API entries',async()=>{const worker=createWorker();let activation;worker.handlers.activate({waitUntil(value){activation=value}});await activation;assert.deepEqual(worker.deletedCaches,['aeu-v16']);assert.deepEqual(worker.deletedRequests,['https://app.test/api/v1/learning-entries'])});
