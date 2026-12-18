/* P4 core: integration tabs, database adapter and local user session. */
const repo=window.AEUStore;
let profileSession=repo.get('aeu-profile-session',{id:'local-user',name:'Farhod',role:'AI Engineer · O‘rganuvchi',track:'Backend AI Engineering',bio:'',updatedAt:new Date().toISOString()});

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
  const initials=profileSession.name.split(/\s+/).map(part=>part[0]).slice(0,2).join('').toUpperCase();
  $('#profileAvatarLarge').textContent=initials;$('.avatar').textContent=initials;
  $('#profileNamePreview').textContent=profileSession.name;
  $('#profileRolePreview').textContent=`${profileSession.role} · ${profileSession.track}`;
}
function openProfile(){
  $('#profileName').value=profileSession.name;$('#profileRole').value=profileSession.role;
  $('#profileTrack').value=profileSession.track;$('#profileBio').value=profileSession.bio||'';
  $('#profileDialog').showModal();
}
$('#editProfile').onclick=openProfile;$('.avatar').onclick=openProfile;$('[data-close-profile]').onclick=()=>$('#profileDialog').close();
$('#profileForm').onsubmit=e=>{
  e.preventDefault();const name=$('#profileName').value.trim(),role=$('#profileRole').value.trim();
  if(name.length<2||role.length<2){toast('Ism va rolni to‘liq kiriting');return}
  profileSession={...profileSession,name,role,track:$('#profileTrack').value,bio:$('#profileBio').value.trim(),updatedAt:new Date().toISOString()};
  repo.set('aeu-profile-session',profileSession);renderProfile();$('#profileDialog').close();toast('Profil saqlandi');
};
renderProfile();
