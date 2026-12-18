/* P5: validation, accessibility, offline diagnostics and safe user input. */
const security=window.AEUSecurity;
document.addEventListener('submit',event=>{
  event.target.querySelectorAll('input:not([type="password"]):not([type="file"]),textarea').forEach(field=>{field.value=security.sanitizeText(field.value,field.tagName==='TEXTAREA'?3000:300)});
},true);

$('#importFile').onchange=async event=>{
  try{
    const file=event.target.files[0];if(!file)return;if(file.size>2_000_000)throw new Error('Fayl juda katta');
    const data=security.validateBackup(JSON.parse(await file.text()));
    state.completed=new Set(data.completed);state.challenge=new Set(data.challenge);state.projects=data.projects;state.selectedStage=data.selectedStage;
    save();renderChallenges();renderProjects();refresh();toast('Tekshirilgan backup tiklandi');
  }catch(error){toast(error.message||'Backup fayli noto‘g‘ri')}finally{event.target.value=''}
};
$('#jobsImportFile').onchange=async event=>{
  try{
    const file=event.target.files[0];if(!file)return;if(file.size>2_000_000)throw new Error('Fayl juda katta');
    const items=security.validateJobs(JSON.parse(await file.text())),known=new Set(adminJobs.map(adminJobKey));
    items.forEach(item=>{if(!known.has(adminJobKey(item))){adminJobs.push(item);known.add(adminJobKey(item))}});
    repo.set('aeu-admin-jobs',adminJobs);renderAdminJobs();renderJobs();toast('Tekshirilgan vakansiyalar import qilindi');
  }catch(error){toast(error.message||'Vakansiya JSON fayli noto‘g‘ri')}finally{event.target.value=''}
};

function configureTabs(selector,attribute){
  const tabs=$$(selector);tabs.forEach((tab,index)=>{tab.setAttribute('role','tab');tab.tabIndex=tab.classList.contains('active')?0:-1;tab.setAttribute('aria-selected',String(tab.classList.contains('active')));tab.addEventListener('keydown',event=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();let next=event.key==='Home'?0:event.key==='End'?tabs.length-1:(index+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;tabs[next].click();tabs.forEach(x=>{x.tabIndex=x===tabs[next]?0:-1;x.setAttribute('aria-selected',String(x===tabs[next]))});tabs[next].focus()})});
}
configureTabs('[data-integration-tab]','integrationTab');configureTabs('[data-community-tab]','communityTab');
$$('dialog').forEach(dialog=>{dialog.setAttribute('aria-modal','true');const heading=dialog.querySelector('h2');if(heading){if(!heading.id)heading.id=`${dialog.id}-title`;dialog.setAttribute('aria-labelledby',heading.id)}});
window.addEventListener('online',()=>showNetworkStatus(true));window.addEventListener('offline',()=>showNetworkStatus(false));
function showNetworkStatus(online=navigator.onLine){const el=$('#networkStatus');el.textContent=online?'Internet qayta ulandi':'Offline rejim: saqlangan ma’lumotlar ishlaydi';el.classList.toggle('offline',!online);el.hidden=online;}
showNetworkStatus();

async function runQualityChecks(){
  const checks=[];const add=(name,ok,detail)=>checks.push({name,ok,detail});
  add('Ma’lumotlar repositorysi',!!window.AEUStore,'LocalStorageRepository faol');
  add('Import himoyasi',!!security?.validateBackup,'Schema va hajm tekshiruvi faol');
  add('Klaviatura navigatsiyasi',$$('[role="tab"]').every(x=>x.hasAttribute('aria-selected')),'Tablar strelka tugmalari bilan boshqariladi');
  add('Service Worker','serviceWorker'in navigator,navigator.serviceWorker?.controller?'Offline cache boshqaruvi faol':'Birinchi yangilashdan keyin faol bo‘ladi');
  try{const response=await fetch('/data/roadmap-import.json',{cache:'no-store'});add('Roadmap snapshot',response.ok,response.ok?'JSON fayl mavjud':'Fayl topilmadi')}catch{add('Roadmap snapshot',false,'Offline cache tekshirilsin')}
  $('#qualityResults').innerHTML=checks.map(x=>`<li class="quality-${x.ok?'pass':'fail'}"><strong>${x.ok?'✓':'!'} ${x.name}</strong><small>${x.detail}</small></li>`).join('');
  $('#qualitySummary').textContent=`${checks.filter(x=>x.ok).length}/${checks.length} tekshiruv muvaffaqiyatli`;
}
$('#runQualityChecks').onclick=runQualityChecks;
