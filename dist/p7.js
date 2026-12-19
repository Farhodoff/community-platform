/* P7: Supabase authentication and cloud administration. */
const cloud=window.AEUCloud;let cloudUser=null;
function cloudTitle(item){return escapeHtml(item.title||item.role||item.name||item.company||'Nomsiz yozuv')}
function setCloudSession(user=null){cloudUser=user;const profile=user?.profile;$('#cloudSessionState').textContent=profile?`${profile.name||user.user.email} · ${profile.role}`:'Admin account ulanmagan';$('#cloudLogin').hidden=!!profile;$('#cloudLogout').hidden=!profile;$('#syncLocalCloud').disabled=!['admin','editor'].includes(profile?.role);window.dispatchEvent(new CustomEvent('aeu:cloud-session',{detail:user}))}
async function initializeCloud(){try{const health=await cloud.health();if(!health.supabase){$('#cloudSessionState').textContent='Supabase link va key kutilmoqda. Local API tayyor.';$('#cloudLogin').disabled=true;$('#cloudSignup').disabled=true;return}if(!health.databaseReady){$('#cloudSessionState').textContent=health.message||'Supabase bazasi API sxemasi bilan mos emas. Cloud amallari vaqtincha bloklangan.';$('#cloudLogin').disabled=true;$('#cloudSignup').disabled=true;return}$('#cloudLogin').disabled=false;$('#cloudSignup').disabled=false;if(cloud.token){const me=await cloud.me();setCloudSession(me);await refreshCloudAdmin()}}catch(error){$('#cloudSessionState').textContent=error.message;$('#cloudLogin').disabled=true;$('#cloudSignup').disabled=true}}
let progressOwner=null;
const progressWrites=new Map();
window.AEUProgress={save(topicId,completed){if(!cloud.token)return Promise.resolve();const previous=progressWrites.get(topicId)||Promise.resolve(),write=previous.catch(()=>{}).then(()=>cloud.request('/progress',{method:'PUT',body:{topic_id:topicId,completed},auth:true})),settled=write.finally(()=>{if(progressWrites.get(topicId)===settled)progressWrites.delete(topicId)});progressWrites.set(topicId,settled);return settled}};
async function syncCloudProgress(user){
  if(!user?.user){if(progressOwner){state.completed=new Set(AEUStore.get('aeu-guest-completed',[]));save();refresh();progressOwner=null}return}
  const userId=user.user.id;
  if(progressOwner&&progressOwner!==userId){state.completed=new Set(AEUStore.get('aeu-guest-completed',[]));save()}
  progressOwner=userId;
  try{
    const guest=new Set(AEUStore.get('aeu-guest-completed',[]));
    const rows=await cloud.request('/progress',{auth:true});
    const remote=new Set(rows.filter(row=>row.completed).map(row=>row.topic_id));
    state.completed=new Set([...remote,...guest]);save();refresh();
    for(const topicId of guest)if(!remote.has(topicId))await cloud.request('/progress',{method:'PUT',body:{topic_id:topicId,completed:true},auth:true});
  }catch{toast('Progress cloud bilan sinxronlanmadi. Lokal nusxa saqlandi.')}
}
window.addEventListener('aeu:cloud-session',event=>syncCloudProgress(event.detail));
$('#cloudLogin').onclick=()=>$('#cloudAuthDialog').showModal();
$('#cloudLogout').onclick=()=>{cloud.logout();setCloudSession();$('#cloudAdminList').innerHTML='<div class="empty-state">Admin sifatida kiring.</div>';toast('Cloud session yakunlandi')};
$('#cloudAuthForm').onsubmit=async event=>{event.preventDefault();try{const me=await cloud.login($('#cloudAuthEmail').value.trim(),$('#cloudAuthPassword').value);setCloudSession(me);AEUDialogs.close($('#cloudAuthDialog'),{force:true});await refreshCloudAdmin();toast('Hisobga muvaffaqiyatli kirdingiz')}catch(error){toast(error.message)}};
$('#cloudSignup').onclick=async()=>{try{await cloud.signup($('#cloudAuthName').value.trim(),$('#cloudAuthEmail').value.trim(),$('#cloudAuthPassword').value);toast('Account yaratildi. Email tasdiqlash talab qilinishi mumkin.')}catch(error){toast(error.message)}};
async function refreshCloudAdmin(){if(!cloud.token)return;const resource=$('#cloudResource').value;try{const items=await cloud.list(resource),publishable=['posts','vacancies','challenges','projects'].includes(resource);$('#cloudAdminList').innerHTML=items.length?items.map(item=>`<article class="cloud-row"><div><strong>${cloudTitle(item)}</strong><small>${escapeHtml(item.status||item.role||'faol')} · ${new Date(item.created_at).toLocaleDateString('uz-UZ')}</small></div><div class="card-actions">${publishable?`<button class="icon-action" data-cloud-publish="${item.id}">${resource==='projects'?(item.is_published?'Unpublish':'Publish'):(item.status==='published'?'Draft qilish':'Nashr qilish')}</button>`:''}<button class="icon-action danger" data-cloud-delete="${item.id}">O‘chirish</button></div></article>`).join(''):'<div class="empty-state">Cloud’da yozuv yo‘q.</div>';$$('[data-cloud-publish]').forEach(button=>button.onclick=async()=>{const item=items.find(x=>String(x.id)===button.dataset.cloudPublish),changes=resource==='projects'?{is_published:!item.is_published}:{status:item.status==='published'?'draft':'published',published_at:item.status==='published'?null:new Date().toISOString()};await cloud.update(resource,item.id,changes);await refreshCloudAdmin();toast('Status yangilandi')});$$('[data-cloud-delete]').forEach(button=>button.onclick=()=>confirmDelete('Cloud yozuvini o‘chirish','Bu amal Supabase ma’lumotini o‘chiradi.',async()=>{try{await cloud.remove(resource,button.dataset.cloudDelete);await refreshCloudAdmin();toast('Cloud yozuvi o‘chirildi')}catch(error){toast(error.message)}}))}catch(error){$('#cloudAdminList').innerHTML=`<div class="empty-state">${escapeHtml(error.message)}</div>`}}
$('#refreshCloudAdmin').onclick=refreshCloudAdmin;$('#cloudResource').onchange=refreshCloudAdmin;
$('#publishCloudPost').onclick=async()=>{if(!validateCommunityPost())return;if(!cloud.token){$('#cloudAuthDialog').showModal();toast('Avval admin sifatida kiring');return}try{await cloud.create('posts',{...postData(),status:'published',published_at:new Date().toISOString()});toast('Post Supabase’ga nashr qilindi');switchIntegrationTab('cloud-admin');showView('integrations');$('#cloudResource').value='posts';await refreshCloudAdmin()}catch(error){toast(error.message)}};
function localCloudPayloads(){return{
  vacancies:adminJobs.map(x=>({company:x.company,role:x.role,track:x.track,level:x.level,mode:x.mode,location:x.location,stack:x.stack,status:'published'})),
  challenges:customChallenges.map(x=>({title:x.title,description:`${x.day} · ${x.time}`,status:'published'})),
  projects:state.projects.map(x=>({name:x.name,description:x.desc||'',stack:x.stack,status:x.status,progress:x.progress})),
  members:communityMembers.map(x=>({name:x.name,telegram_username:x.username,role:x.role,track:x.track,active:true}))
}}
$('#syncLocalCloud').onclick=async()=>{if(!cloud.token){$('#cloudAuthDialog').showModal();return}const payloads=localCloudPayloads();let count=0;try{for(const [resource,items] of Object.entries(payloads))for(const item of items){await cloud.create(resource,item);count++}toast(`${count} ta yozuv cloud’ga yuborildi`);await refreshCloudAdmin()}catch(error){toast(`${count} tadan keyin xato: ${error.message}`)}};
initializeCloud();
