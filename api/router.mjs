import {SupabaseGateway} from './supabase.mjs';

const resources={posts:'posts',vacancies:'vacancies',challenges:'challenges',projects:'projects',members:'community_members'};
const allowedStatus={posts:['draft','published','archived'],vacancies:['draft','published','closed'],challenges:['draft','published','closed'],projects:['idea','active','review','done']};
const text=(value,max=3000)=>String(value??'').replace(/[\u0000-\u001F\u007F]/g,'').trim().slice(0,max);
const bodyLimit=1_000_000;
export async function readJson(req){let size=0,chunks=[];for await(const chunk of req){size+=chunk.length;if(size>bodyLimit)throw Object.assign(new Error('So‘rov juda katta'),{status:413});chunks.push(chunk)}if(!chunks.length)return{};try{return JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{throw Object.assign(new Error('JSON formati noto‘g‘ri'),{status:400})}}
const bearer=req=>String(req.headers.authorization||'').match(/^Bearer\s+(.+)$/i)?.[1]||'';
const send=(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data))};
const fields={posts:['type','title','body','link','deadline','tags','status','published_at'],vacancies:['company','role','track','level','mode','location','stack','apply_url','description','status'],challenges:['title','description','starts_at','ends_at','difficulty','status'],projects:['name','description','stack','repository_url','status','progress'],members:['name','telegram_username','role','track','active']};
const learningFields=['title','category','learned_on','duration_minutes','status','notes','outcome'];
const clean=(resource,input)=>{
  const common={};for(const key of fields[resource]||[])if(input[key]!==undefined)common[key]=input[key];
  for(const key of Object.keys(common)){if(typeof common[key]==='string')common[key]=text(common[key],key==='body'||key==='description'?5000:300)}
  if(resource==='posts'){common.tags=Array.isArray(common.tags)?common.tags.slice(0,20).map(x=>text(x,40)):[];common.status=allowedStatus.posts.includes(common.status)?common.status:'draft'}
  if(resource==='vacancies'){common.stack=Array.isArray(common.stack)?common.stack.slice(0,30).map(x=>text(x,50)):[];common.status=allowedStatus.vacancies.includes(common.status)?common.status:'draft'}
  if(resource==='projects'){common.stack=Array.isArray(common.stack)?common.stack.slice(0,30).map(x=>text(x,50)):[];common.progress=Math.max(0,Math.min(100,Number(common.progress)||0));common.status=allowedStatus.projects.includes(common.status)?common.status:'idea'}
  return common;
};
async function session(db,req){const token=bearer(req);if(!token)throw Object.assign(new Error('Login talab qilinadi'),{status:401});const user=await db.authUser(token);return{token,user}}
async function adminSession(db,req){const current=await session(db,req),profiles=await db.select('profiles',`id=eq.${encodeURIComponent(current.user.id)}&select=id,role`,current.token);if(!['admin','editor'].includes(profiles?.[0]?.role))throw Object.assign(new Error('Admin huquqi talab qilinadi'),{status:403});return{...current,profile:profiles[0]}}

export function createApiRouter({db=new SupabaseGateway()}={}){
  return async function route(req,res,url){
    if(!url.pathname.startsWith('/api/'))return false;
    try{
      if(url.pathname==='/api/v1/health'&&req.method==='GET'){send(res,200,{ok:true,supabase:db.configured,version:'1.0.0'});return true}
      if(url.pathname==='/api/v1/auth/login'&&req.method==='POST'){const input=await readJson(req);send(res,200,await db.signIn(text(input.email,200),String(input.password||'')));return true}
      if(url.pathname==='/api/v1/auth/signup'&&req.method==='POST'){const input=await readJson(req);send(res,201,await db.signUp(text(input.email,200),String(input.password||''),{name:text(input.name,120)}));return true}
      if(url.pathname==='/api/v1/auth/me'&&req.method==='GET'){const current=await session(db,req),profile=await db.select('profiles',`id=eq.${encodeURIComponent(current.user.id)}&select=*`,current.token);send(res,200,{user:current.user,profile:profile?.[0]||null});return true}
      if(url.pathname==='/api/v1/auth/refresh'&&req.method==='POST'){const input=await readJson(req);send(res,200,await db.request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:String(input.refresh_token||'')}}));return true}
      if(url.pathname==='/api/v1/profile'&&req.method==='PATCH'){const current=await session(db,req),input=await readJson(req),data={name:text(input.name,120),track:text(input.track,120),bio:text(input.bio,1000)};send(res,200,await db.update('profiles',current.user.id,data,current.token));return true}
      if(url.pathname==='/api/v1/progress'&&req.method==='GET'){const current=await session(db,req);send(res,200,await db.select('user_progress',`user_id=eq.${encodeURIComponent(current.user.id)}&select=topic_id,completed,completed_at`,current.token));return true}
      if(url.pathname==='/api/v1/progress'&&req.method==='PUT'){const current=await session(db,req),input=await readJson(req),topicId=text(input.topic_id,120);if(!topicId)throw Object.assign(new Error('topic_id talab qilinadi'),{status:400});send(res,200,await db.request('/rest/v1/user_progress?on_conflict=user_id,topic_id',{method:'POST',body:{user_id:current.user.id,topic_id:topicId,completed:input.completed!==false,completed_at:new Date().toISOString()},token:current.token,headers:{Prefer:'resolution=merge-duplicates,return=representation'}}));return true}
      const learningMatch=url.pathname.match(/^\/api\/v1\/learning-entries(?:\/([^/]+))?$/);
      if(learningMatch){const current=await session(db,req),id=learningMatch[1],cleanLearning=input=>{const data={};for(const key of learningFields)if(input[key]!==undefined)data[key]=input[key];data.title=text(data.title,160);data.category=text(data.category,80);data.notes=text(data.notes,3000);data.outcome=text(data.outcome,500);data.duration_minutes=Math.max(1,Math.min(1440,Number(data.duration_minutes)||1));data.status=['learned','practiced','mastered'].includes(data.status)?data.status:'learned';return data};if(req.method==='GET'){send(res,200,await db.select('user_learning_entries',`user_id=eq.${encodeURIComponent(current.user.id)}&select=*&order=learned_on.desc`,current.token));return true}if(req.method==='POST'){const data=cleanLearning(await readJson(req));data.user_id=current.user.id;send(res,201,await db.insert('user_learning_entries',data,current.token));return true}if(req.method==='PATCH'&&id){send(res,200,await db.update('user_learning_entries',id,cleanLearning(await readJson(req)),current.token));return true}if(req.method==='DELETE'&&id){await db.remove('user_learning_entries',id,current.token);send(res,200,{ok:true});return true}}
      const match=url.pathname.match(/^\/api\/v1\/(posts|vacancies|challenges|projects|members)(?:\/([^/]+))?$/);
      if(match){const resource=match[1],table=resources[resource],id=match[2];
        if(req.method==='GET'){const isAdmin=url.searchParams.get('admin')==='1';if(isAdmin)await adminSession(db,req);const publicFilter=isAdmin?'':['posts','vacancies','challenges'].includes(resource)?'status=eq.published&':resource==='members'?'active=eq.true&':'';const query=id?`id=eq.${encodeURIComponent(id)}&select=*`:`${publicFilter}select=*&order=created_at.desc`;send(res,200,await db.select(table,query,bearer(req)));return true}
        const current=await adminSession(db,req);
        if(req.method==='POST'){const data=clean(resource,await readJson(req));data.author_id=current.user.id;send(res,201,await db.insert(table,data,current.token,true));return true}
        if(req.method==='PATCH'&&id){send(res,200,await db.update(table,id,clean(resource,await readJson(req)),current.token,true));return true}
        if(req.method==='DELETE'&&id){await db.remove(table,id,current.token,true);send(res,200,{ok:true});return true}
      }
      if(url.pathname==='/api/v1/admin/overview'&&req.method==='GET'){const current=await adminSession(db,req),result={};for(const [name,table] of Object.entries(resources))result[name]=(await db.select(table,'select=id',current.token,true)).length;send(res,200,result);return true}
      send(res,404,{error:'Endpoint topilmadi'});return true;
    }catch(error){send(res,error.status||500,{error:error.message||'Server xatosi'});return true}
  };
}
