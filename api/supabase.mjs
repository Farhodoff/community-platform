const trim=value=>String(value||'').replace(/\/$/,'');

export class SupabaseGateway{
  constructor(env=process.env){this.url=trim(env.SUPABASE_URL);this.anonKey=env.SUPABASE_ANON_KEY||'';this.serviceKey=env.SUPABASE_SERVICE_ROLE_KEY||''}
  get configured(){return Boolean(this.url&&this.anonKey)}
  headers(token='',admin=false){const key=admin&&this.serviceKey?this.serviceKey:this.anonKey;return{apikey:key,Authorization:`Bearer ${token||key}`,'Content-Type':'application/json',Prefer:'return=representation'}}
  async request(path,{method='GET',body,token='',admin=false,headers={}}={}){
    if(!this.configured)throw Object.assign(new Error('Supabase hali sozlanmagan'),{status:503});
    const response=await fetch(`${this.url}${path}`,{method,headers:{...this.headers(token,admin),...headers},body:body===undefined?undefined:JSON.stringify(body)});
    const text=await response.text();let data=null;try{data=text?JSON.parse(text):null}catch{data=text}
    if(!response.ok)throw Object.assign(new Error(data?.message||data?.error_description||`Supabase ${response.status}`),{status:response.status,data});
    return data;
  }
  authUser(token){return this.request('/auth/v1/user',{token})}
  signIn(email,password){return this.request('/auth/v1/token?grant_type=password',{method:'POST',body:{email,password}})}
  signUp(email,password,metadata={}){return this.request('/auth/v1/signup',{method:'POST',body:{email,password,data:metadata}})}
  select(table,query='',token='',admin=false){return this.request(`/rest/v1/${table}?${query}`,{token,admin})}
  insert(table,data,token='',admin=false){return this.request(`/rest/v1/${table}`,{method:'POST',body:data,token,admin})}
  update(table,id,data,token='',admin=false){return this.request(`/rest/v1/${table}?id=eq.${encodeURIComponent(id)}`,{method:'PATCH',body:data,token,admin})}
  remove(table,id,token='',admin=false){return this.request(`/rest/v1/${table}?id=eq.${encodeURIComponent(id)}`,{method:'DELETE',token,admin})}
}
