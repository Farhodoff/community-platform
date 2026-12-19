/* P4 core: integration tabs, database adapter and local user session. */
const repo=window.AEUStore;
let profileSession=repo.get('aeu-profile-session',null)||{id:'guest',name:'',professional_level:'Boshlovchi',track:'Backend AI Engineering',bio:'',updatedAt:new Date().toISOString()};
if(profileSession.id==='local-user'&&profileSession.name==='Farhod'&&profileSession.role==='AI Engineer · O‘rganuvchi')profileSession={id:'guest',name:'',professional_level:'Boshlovchi',track:'Backend AI Engineering',bio:''};

function switchIntegrationTab(name){
  $$('[data-integration-tab]').forEach(button=>button.classList.toggle('active',button.dataset.integrationTab===name));
  $$('.integration-pane').forEach(pane=>pane.classList.toggle('active',pane.id===`integration-${name}`));
}
$$('[data-integration-tab]').forEach(button=>button.onclick=()=>switchIntegrationTab(button.dataset.integrationTab));

const savedDatabase=repo.get('aeu-database-config',{provider:'local',url:''});
$('#databaseProvider').value=savedDatabase.provider;
$('#databaseUrl').value=savedDatabase.url||'';
$('#databaseForm').onsubmit=e=>{
  e.preventDefault();
  const provider=$('#databaseProvider').value,url=$('#databaseUrl').value.trim(),anonKey=$('#databaseAnonKey').value.trim(),status=$('#databaseStatus');
  if(provider!=='local'&&!/^https?:\/\//.test(url)){toast('Database API URL’ni to‘g‘ri kiriting');return}
  repo.set('aeu-database-config',{provider,url,updatedAt:new Date().toISOString()});
  if(anonKey)sessionStorage.setItem('aeu-database-anon-key',anonKey);
  status.innerHTML=provider==='local'?'<span class="status ready">LocalStorageRepository faol</span><p class="muted">Barcha lokal ma’lumotlar repository interfeysi orqali boshqariladi.</p>':`<span class="status review">${provider==='supabase'?'Supabase':'PostgreSQL API'} tayyor</span><p class="muted">URL saqlandi. Public key faqat joriy browser session’da turadi.</p>`;
  toast('Database konfiguratsiyasi saqlandi');
};

function renderProfile(){
  const name=profileSession.name||'Mehmon',initials=name.split(/\s+/).map(part=>part[0]).slice(0,2).join('').toUpperCase();
  $('#profileAvatarLarge').textContent=initials;$('.avatar').textContent=initials;
  $('#profileNamePreview').textContent=name;
  $('#profileRolePreview').textContent=`${profileSession.professional_level||'Boshlovchi'} · ${profileSession.track||'Yo‘nalish tanlanmagan'}`;
}
function openProfile(){
  $('#profileName').value=profileSession.name||'';$('#profileUsername').value=profileSession.username||'';
  $('#profileLevel').value=profileSession.professional_level||'Boshlovchi';$('#profileTrack').value=profileSession.track||'Backend AI Engineering';$('#profileBio').value=profileSession.bio||'';
  $('#profileGithub').value=profileSession.github_url||'';$('#profileTelegram').value=profileSession.telegram_url||'';$('#profilePortfolio').value=profileSession.portfolio_url||'';
  $('#profileDialog').showModal();
}
$('#editProfile').onclick=openProfile;$('.avatar').onclick=openProfile;$('[data-close-profile]').onclick=()=>$('#profileDialog').close();
$('#profileForm').onsubmit=async e=>{
  e.preventDefault();const name=$('#profileName').value.trim();
  if(name.length<2){toast('Ism kamida 2 ta belgidan iborat bo‘lsin');return}
  const changes={name,username:$('#profileUsername').value.trim(),professional_level:$('#profileLevel').value,track:$('#profileTrack').value,bio:$('#profileBio').value.trim(),github_url:$('#profileGithub').value.trim(),telegram_url:$('#profileTelegram').value.trim(),portfolio_url:$('#profilePortfolio').value.trim(),updatedAt:new Date().toISOString()};
  try{
    if(window.AEUCloud?.token){const result=await AEUCloud.request('/profile',{method:'PATCH',body:changes,auth:true}),saved=Array.isArray(result)?result[0]:result;profileSession={...profileSession,...changes,...saved}}
    else profileSession={...profileSession,...changes};
    repo.set('aeu-profile-session',profileSession);renderProfile();AEUDialogs.close($('#profileDialog'),{force:true});toast('Profil saqlandi');
  }catch(error){toast(error.message||'Profilni saqlab bo‘lmadi')}
};
window.addEventListener('aeu:cloud-session',event=>{
  if(event.detail?.user){const profile=event.detail.profile||{};profileSession={id:event.detail.user.id,name:profile.name||event.detail.user.email||'Foydalanuvchi',username:profile.username||'',professional_level:profile.professional_level||'Boshlovchi',track:profile.track||'',bio:profile.bio||'',github_url:profile.github_url||'',telegram_url:profile.telegram_url||'',portfolio_url:profile.portfolio_url||''};repo.set('aeu-profile-session',profileSession)}
  else if(profileSession.id!=='guest'){profileSession=repo.get('aeu-guest-profile',{id:'guest',name:'Mehmon',professional_level:'Boshlovchi',track:'Backend AI Engineering',bio:''});if(!profileSession)profileSession={id:'guest',name:'Mehmon',professional_level:'Boshlovchi',track:'Backend AI Engineering',bio:''};repo.set('aeu-profile-session',profileSession)}
  renderProfile();
});
renderProfile();
