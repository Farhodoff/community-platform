class LocalStorageRepository{
  constructor(prefix=''){this.prefix=prefix}
  key(name){return `${this.prefix}${name}`}
  get(name,fallback=null){try{const raw=localStorage.getItem(this.key(name));return raw===null?fallback:JSON.parse(raw)}catch{return fallback}}
  getText(name,fallback=''){return localStorage.getItem(this.key(name))??fallback}
  set(name,value){localStorage.setItem(this.key(name),JSON.stringify(value));return value}
  setText(name,value){localStorage.setItem(this.key(name),String(value));return value}
  remove(name){localStorage.removeItem(this.key(name))}
  exportAll(){const data={};for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(key?.startsWith('aeu-')){try{data[key]=JSON.parse(localStorage.getItem(key))}catch{data[key]=localStorage.getItem(key)}}}return{schemaVersion:1,exportedAt:new Date().toISOString(),data}}
}
class RemoteRepository{
  constructor({baseUrl,headers={}}){this.baseUrl=baseUrl.replace(/\/$/,'');this.headers={'Content-Type':'application/json',...headers}}
  async get(name,fallback=null){try{const response=await fetch(`${this.baseUrl}/store/${encodeURIComponent(name)}`,{headers:this.headers});if(!response.ok)throw new Error('request_failed');return await response.json()}catch{return fallback}}
  async set(name,value){const response=await fetch(`${this.baseUrl}/store/${encodeURIComponent(name)}`,{method:'PUT',headers:this.headers,body:JSON.stringify(value)});if(!response.ok)throw new Error('request_failed');return value}
  async remove(name){return fetch(`${this.baseUrl}/store/${encodeURIComponent(name)}`,{method:'DELETE',headers:this.headers})}
}
window.AEURepository={LocalStorageRepository,RemoteRepository};
window.AEUStore=new LocalStorageRepository();
