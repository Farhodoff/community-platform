import {SupabaseGateway} from './supabase.mjs';
import {randomUUID} from 'node:crypto';

const resources={posts:'posts',vacancies:'vacancies',challenges:'weekly_tasks',projects:'projects',members:'community_members'};
const allowedStatus={posts:['draft','published','archived'],vacancies:['draft','published','closed'],challenges:['draft','published','closed'],projects:['idea','active','review','done']};
const text=(value,max=3000)=>String(value??'').replace(/[\u0000-\u001F\u007F]/g,'').trim().slice(0,max);
const bodyLimit=1_000_000;
export async function readJson(req){let size=0,chunks=[];for await(const chunk of req){size+=chunk.length;if(size>bodyLimit)throw Object.assign(new Error('So‘rov juda katta'),{status:413});chunks.push(chunk)}if(!chunks.length)return{};try{return JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{throw Object.assign(new Error('JSON formati noto‘g‘ri'),{status:400})}}
const bearer=req=>String(req.headers.authorization||'').match(/^Bearer\s+(.+)$/i)?.[1]||'';
const send=(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data))};
const fields={posts:['type','title','body','link','deadline','tags','status','published_at'],vacancies:['company','role','track','level','mode','location','stack','apply_url','description','status'],challenges:['title','description','starts_at','ends_at','difficulty','status'],projects:['name','description','stack','repository_url','status','progress','is_published'],members:['name','telegram_username','role','track','active']};
const learningFields=['title','category','learned_on','duration_minutes','status','notes','outcome'];
const clean=(resource,input,{defaults=false}={})=>{
  const common={};for(const key of fields[resource]||[])if(input[key]!==undefined)common[key]=input[key];
  for(const key of Object.keys(common)){if(typeof common[key]==='string')common[key]=text(common[key],key==='body'||key==='description'?5000:300)}
  if(resource==='posts'){if(common.tags!==undefined)common.tags=Array.isArray(common.tags)?common.tags.slice(0,20).map(x=>text(x,40)):[];if(common.status!==undefined)common.status=allowedStatus.posts.includes(common.status)?common.status:'draft';else if(defaults)common.status='draft'}
  if(resource==='vacancies'){if(common.stack!==undefined)common.stack=Array.isArray(common.stack)?common.stack.slice(0,30).map(x=>text(x,50)):[];if(common.level!==undefined)common.level=text(common.level,40).toLowerCase();if(common.mode!==undefined){const mode=text(common.mode,40).toLowerCase();common.mode=mode==='on-site'||mode==='onsite'?'office':mode}if(common.status!==undefined)common.status=allowedStatus.vacancies.includes(common.status)?common.status:'draft';else if(defaults)common.status='draft'}
  if(resource==='challenges'){if(common.status!==undefined)common.status=allowedStatus.challenges.includes(common.status)?common.status:'draft';else if(defaults)common.status='draft'}
  if(resource==='projects'){if(common.stack!==undefined)common.stack=Array.isArray(common.stack)?common.stack.slice(0,30).map(x=>text(x,50)):[];if(common.progress!==undefined)common.progress=Math.max(0,Math.min(100,Number(common.progress)||0));else if(defaults)common.progress=0;if(common.status!==undefined)common.status=allowedStatus.projects.includes(common.status)?common.status:'idea';else if(defaults)common.status='idea';if(common.is_published!==undefined&&typeof common.is_published!=='boolean')delete common.is_published}
  return common;
};
const slug=(value)=>`${text(value,100).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'project'}-${randomUUID()}`;
const toDatabase=(resource,input,userId,{insert=false}={})=>{
  const data=clean(resource,input,{defaults:insert}),mapped={};
  const copy=(source,target=source)=>{if(data[source]!==undefined)mapped[target]=data[source]};
  if(resource==='posts'){
    copy('title');copy('body','content');copy('type','category');copy('link');copy('deadline');copy('tags');copy('status');copy('published_at');
    if(data.status!==undefined)mapped.is_published=data.status==='published';
    if(insert)mapped.author_id=userId;
  }else if(resource==='vacancies'){
    copy('company');copy('role','title');copy('track');copy('level','experience_level');copy('mode','work_type');copy('location');copy('stack','tech_stack');copy('apply_url');copy('description');copy('status');
    if(data.apply_url!==undefined&&!data.apply_url)mapped.apply_url=null;
    if(data.status!==undefined){mapped.is_published=data.status==='published';mapped.is_active=data.status!=='closed'}
  }else if(resource==='challenges'){
    copy('title');copy('description');copy('starts_at');copy('ends_at','deadline');copy('difficulty');copy('status');
    if(data.status!==undefined)mapped.is_published=data.status==='published';
  }else if(resource==='projects'){
    copy('name','title');copy('description');copy('stack','tech_stack');copy('repository_url','github_url');copy('status');copy('progress');copy('is_published');
    if(insert&&data.name)mapped.slug=slug(data.name);
  }else return data;
  return mapped;
};
const fromDatabase=(resource,row)=>{
  if(!row)return row;
  if(resource==='posts')return{...row,type:row.category,body:row.content,status:row.status||(row.is_published?'published':'draft')};
  if(resource==='vacancies')return{...row,role:row.title,level:row.experience_level,mode:row.work_type,stack:row.tech_stack,status:row.status||(!row.is_active?'closed':row.is_published?'published':'draft')};
  if(resource==='challenges')return{...row,ends_at:row.deadline,status:row.status||(row.is_published?'published':'draft')};
  if(resource==='projects')return{...row,name:row.title,stack:row.tech_stack,repository_url:row.github_url};
  return row;
};
const fromProfile=(profile,role)=>profile?{...profile,name:profile.full_name||'',...(role?{role}:{})}:null;
async function session(db,req){const token=bearer(req);if(!token)throw Object.assign(new Error('Login talab qilinadi'),{status:401});const user=await db.authUser(token);return{token,user}}
async function adminSession(db,req){
  const current=await session(db,req),userId=encodeURIComponent(current.user.id);
  let roles;
  try{roles=await db.select('user_roles',`user_id=eq.${userId}&role=eq.admin&select=role&limit=1`,current.token)}
  catch(error){
    if(!['42P01','42703','PGRST204','PGRST205'].includes(error.code))throw error;
    const profiles=await db.select('profiles',`id=eq.${userId}&select=id,role`,current.token);
    roles=profiles?.filter(profile=>['admin','editor'].includes(profile.role)).map(profile=>({role:profile.role}))
  }
  if(!roles?.length)throw Object.assign(new Error('Admin huquqi talab qilinadi'),{status:403});
  return{...current,profile:{role:roles[0].role}}
}

export function createApiRouter({db=new SupabaseGateway()}={}){
  return async function route(req,res,url){
    if(!url.pathname.startsWith('/api/'))return false;
    try{
      if(url.pathname==='/api/v1/health'&&req.method==='GET'){
        let connected=false,databaseReady=false,message='';
        if(db.configured){
          try{await db.testConnection();connected=true}catch{message='Supabase bilan ulanish muvaffaqiyatsiz.'}
          if(connected)try{await db.testDatabase();databaseReady=true}catch{message='Supabase jadval sxemasi API bilan mos emas yoki bazani tekshirishga ruxsat yo‘q.'}
        }
        send(res,200,{ok:true,supabase:db.configured,supabaseConnected:connected,databaseReady,message,version:'1.0.0'});return true
      }
      if(url.pathname==='/api/v1/auth/login'&&req.method==='POST'){const input=await readJson(req);send(res,200,await db.signIn(text(input.email,200),String(input.password||'')));return true}
      if(url.pathname==='/api/v1/auth/signup'&&req.method==='POST'){const input=await readJson(req);send(res,201,await db.signUp(text(input.email,200),String(input.password||''),{full_name:text(input.name,120)}));return true}
      if(url.pathname==='/api/v1/auth/recover'&&req.method==='POST'){const input=await readJson(req),email=text(input.email,200).toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw Object.assign(new Error('Email manzilini to‘g‘ri kiriting'),{status:400});await db.request('/auth/v1/recover',{method:'POST',body:{email}});send(res,202,{ok:true});return true}
      if(url.pathname==='/api/v1/auth/password'&&req.method==='POST'){const current=await session(db,req),input=await readJson(req),password=String(input.password||'');if(password.length<8||password.length>72)throw Object.assign(new Error('Yangi parol 8–72 ta belgidan iborat bo‘lishi kerak'),{status:400});await db.request('/auth/v1/user',{method:'PUT',body:{password},token:current.token});send(res,200,{ok:true});return true}
      if(url.pathname==='/api/v1/auth/me'&&req.method==='GET'){const current=await session(db,req),userId=encodeURIComponent(current.user.id),profile=await db.select('profiles',`id=eq.${userId}&select=*`,current.token),roles=await db.select('user_roles',`user_id=eq.${userId}&select=role&limit=1`,current.token);send(res,200,{user:current.user,profile:fromProfile(profile?.[0],roles?.[0]?.role||'user')});return true}
      if(url.pathname==='/api/v1/auth/refresh'&&req.method==='POST'){const input=await readJson(req);send(res,200,await db.request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:String(input.refresh_token||'')}}));return true}
      if(url.pathname==='/api/v1/profile'&&req.method==='PATCH'){const current=await session(db,req),input=await readJson(req),data={},nullable=['username','avatar_url','github_url','telegram_url','portfolio_url'],columns={name:'full_name',track:'track',bio:'bio',username:'username',avatar_url:'avatar_url',professional_level:'professional_level',github_url:'github_url',telegram_url:'telegram_url',portfolio_url:'portfolio_url'};for(const [key,column] of Object.entries(columns))if(input[key]!==undefined){const value=text(input[key],key==='bio'?1000:300);data[column]=nullable.includes(key)&&!value?null:value}if(data.full_name!==undefined&&data.full_name.length<2)throw Object.assign(new Error('Ism kamida 2 ta belgidan iborat bo‘lsin'),{status:400});if(data.username!==undefined&&data.username!==null){data.username=data.username.toLowerCase();if(!/^[a-z0-9_]{3,30}$/.test(data.username))throw Object.assign(new Error('Username 3–30 ta harf, raqam yoki _ dan iborat bo‘lishi kerak'),{status:400})}for(const key of ['avatar_url','github_url','telegram_url','portfolio_url'])if(data[key]){try{const parsed=new URL(data[key]);if(!['http:','https:'].includes(parsed.protocol))throw new Error()}catch{throw Object.assign(new Error('Havola http yoki https manzili bo‘lishi kerak'),{status:400})}}if(!Object.keys(data).length)throw Object.assign(new Error('Saqlash uchun profil maydonini kiriting'),{status:400});const result=await db.update('profiles',current.user.id,data,current.token),rows=(Array.isArray(result)?result:[result]).filter(Boolean);if(!rows.length)throw Object.assign(new Error('Profil topilmadi'),{status:404});send(res,200,rows.map(profile=>fromProfile(profile)));return true}
      if(url.pathname==='/api/v1/progress'&&req.method==='GET'){const current=await session(db,req),rows=await db.select('user_progress',`user_id=eq.${encodeURIComponent(current.user.id)}&select=topic_id,status,completed_at`,current.token);send(res,200,rows.map(row=>({...row,completed:row.status==='completed'})));return true}
      if(url.pathname==='/api/v1/progress'&&req.method==='PUT'){const current=await session(db,req),input=await readJson(req),topicId=text(input.topic_id,120),completed=input.completed===undefined?true:input.completed;if(!topicId)throw Object.assign(new Error('topic_id talab qilinadi'),{status:400});if(typeof completed!=='boolean')throw Object.assign(new Error('completed boolean bo‘lishi kerak'),{status:400});const timestamp=completed?new Date().toISOString():null,body={user_id:current.user.id,lesson_id:null,topic_id:topicId,status:completed?'completed':'not_started',progress:completed?100:0,started_at:timestamp,completed_at:timestamp};send(res,200,await db.request('/rest/v1/user_progress?on_conflict=user_id,topic_id',{method:'POST',body,token:current.token,headers:{Prefer:'resolution=merge-duplicates,return=representation'}}));return true}
      const learningMatch=url.pathname.match(/^\/api\/v1\/learning-entries(?:\/([^/]+))?$/);
      if(learningMatch){const current=await session(db,req),id=learningMatch[1],cleanLearning=input=>{const data={};for(const key of learningFields)if(input[key]!==undefined)data[key]=input[key];data.title=text(data.title,160);data.category=text(data.category,80);data.notes=text(data.notes,3000);data.outcome=text(data.outcome,500);data.duration_minutes=Math.max(1,Math.min(1440,Number(data.duration_minutes)||1));data.status=['learned','practiced','mastered'].includes(data.status)?data.status:'learned';return data};if(req.method==='GET'){send(res,200,await db.select('user_learning_entries',`user_id=eq.${encodeURIComponent(current.user.id)}&select=*&order=learned_on.desc`,current.token));return true}if(req.method==='POST'){const data=cleanLearning(await readJson(req));data.user_id=current.user.id;send(res,201,await db.insert('user_learning_entries',data,current.token));return true}if(req.method==='PATCH'&&id){send(res,200,await db.update('user_learning_entries',id,cleanLearning(await readJson(req)),current.token));return true}if(req.method==='DELETE'&&id){await db.remove('user_learning_entries',id,current.token);send(res,200,{ok:true});return true}}
      const match=url.pathname.match(/^\/api\/v1\/(posts|vacancies|challenges|projects|members)(?:\/([^/]+))?$/);
      if(match){const resource=match[1],table=resources[resource],id=match[2];
        if(req.method==='GET'){const isAdmin=url.searchParams.get('admin')==='1';if(isAdmin)await adminSession(db,req);const publicFilters={posts:'is_published=eq.true&',vacancies:'is_published=eq.true&is_active=eq.true&',challenges:'is_published=eq.true&',projects:'is_published=eq.true&',members:'active=eq.true&'},publicFilter=isAdmin?'':publicFilters[resource]||'',query=id?`${publicFilter}id=eq.${encodeURIComponent(id)}&select=*`:`${publicFilter}select=*&order=created_at.desc`;const rows=await db.select(table,query,bearer(req));send(res,200,rows.map(row=>fromDatabase(resource,row)));return true}
        const current=await adminSession(db,req);
        if(req.method==='POST'){const data=toDatabase(resource,await readJson(req),current.user.id,{insert:true});send(res,201,await db.insert(table,data,current.token,true));return true}
        if(req.method==='PATCH'&&id){send(res,200,await db.update(table,id,toDatabase(resource,await readJson(req),current.user.id),current.token,true));return true}
        if(req.method==='DELETE'&&id){await db.remove(table,id,current.token,true);send(res,200,{ok:true});return true}
      }
      if(url.pathname==='/api/v1/admin/overview'&&req.method==='GET'){const current=await adminSession(db,req),result={};for(const [name,table] of Object.entries(resources))result[name]=(await db.select(table,'select=id',current.token,true)).length;send(res,200,result);return true}
      send(res,404,{error:'Endpoint topilmadi'});return true;
    }catch(error){const status=error.status||500,message=error.upstream?({400:'Kiritilgan ma’lumotlarni tekshirib qayta urinib ko‘ring.',401:'Kirish ma’lumotlari noto‘g‘ri yoki sessiya tugagan.',403:'Bu amalni bajarish uchun ruxsat yo‘q.',404:'So‘ralgan ma’lumot topilmadi.',409:'Bu ma’lumot avval ro‘yxatdan o‘tgan.',429:'Juda ko‘p so‘rov yuborildi. Birozdan keyin urinib ko‘ring.'}[status]||'Xizmatda vaqtinchalik xatolik. Keyinroq urinib ko‘ring.'):error.message||'Server xatosi';send(res,status,{error:message});return true}
  };
}
