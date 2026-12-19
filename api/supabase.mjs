const trim=value=>String(value||'').replace(/\/$/,'');

export class SupabaseGateway{
  constructor(env=process.env){
    this.url=trim(env.VITE_SUPABASE_URL||env.SUPABASE_URL);
    this.anonKey=env.VITE_SUPABASE_PUBLISHABLE_KEY||env.SUPABASE_ANON_KEY||'';
    this.serviceKey=env.SUPABASE_SERVICE_ROLE_KEY||'';
  }
  get configured(){
    try{
      const url=new URL(this.url),local=['localhost','127.0.0.1','[::1]'].includes(url.hostname);
      return Boolean(this.anonKey)&&(url.protocol==='https:'||(local&&url.protocol==='http:'))
    }
    catch{return false}
  }
  async testConnection(){return this.request('/auth/v1/settings')}
  async testDatabase(){
    const schema={
      profiles:'id,full_name,username,avatar_url,bio,track,professional_level,github_url,telegram_url,portfolio_url,created_at,updated_at',
      user_progress:'id,user_id,lesson_id,topic_id,status,progress,completed_at',
      posts:'id,author_id,title,content,category,link,deadline,tags,status,is_published,published_at,created_at',
      vacancies:'id,title,company,description,location,work_type,experience_level,track,tech_stack,apply_url,status,is_active,is_published,created_at',
      weekly_tasks:'id,title,description,starts_at,deadline,difficulty,status,is_published,created_at',
      projects:'id,title,slug,description,tech_stack,github_url,status,progress,is_published,created_at',
      community_members:'id,name,telegram_username,role,track,active,created_at',
      user_learning_entries:'id,user_id,title,category,learned_on,duration_minutes,status,notes,outcome,created_at'
    };
    await Promise.all(Object.entries(schema).map(([table,columns])=>this.request(`/rest/v1/${table}?select=${columns}&limit=0`)));
  }
  headers(token='',admin=false){const key=admin&&this.serviceKey?this.serviceKey:this.anonKey;return{apikey:key,Authorization:`Bearer ${token||key}`,'Content-Type':'application/json',Prefer:'return=representation'}}
  async request(path,{method='GET',body,token='',admin=false,headers={}}={}){
    if(!this.configured)throw Object.assign(new Error('Supabase hali sozlanmagan'),{status:503});
    const response=await fetch(`${this.url}${path}`,{method,headers:{...this.headers(token,admin),...headers},body:body===undefined?undefined:JSON.stringify(body)});
    const text=await response.text();let data=null;try{data=text?JSON.parse(text):null}catch{data=text}
    if(!response.ok)throw Object.assign(new Error('Supabase upstream request failed'),{status:response.status,upstream:true,code:data&&typeof data==='object'?data.code:undefined});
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
