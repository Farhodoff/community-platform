/* P4 vacancy admin and JSON import/export. */
let adminJobs=repo.get('aeu-admin-jobs',[]);
const adminJobKey=job=>`${job.company}-${job.role}-${job.level}`.toLowerCase();
function syncAdminJobsToRuntime(){const known=new Set(jobs.map(adminJobKey));adminJobs.forEach(job=>{if(!known.has(adminJobKey(job))){jobs.push(job);known.add(adminJobKey(job))}})}
function renderAdminJobs(){
  syncAdminJobsToRuntime();
  $('#adminJobList').innerHTML=adminJobs.length?adminJobs.map(job=>`<article class="admin-job"><div><strong>${escapeHtml(job.role)}</strong><small>${escapeHtml(job.company)} · ${job.level} · ${job.track}</small></div><button class="icon-action danger" data-remove-admin-job="${job.id}">O‘chirish</button></article>`).join(''):'<p class="muted">Admin orqali qo‘shilgan vakansiya yo‘q.</p>';
  $$('[data-remove-admin-job]').forEach(button=>button.onclick=()=>confirmDelete('Vakansiyani o‘chirish','Admin orqali qo‘shilgan vakansiya olib tashlanadi.',()=>{adminJobs=adminJobs.filter(job=>String(job.id)!==button.dataset.removeAdminJob);repo.set('aeu-admin-jobs',adminJobs);renderAdminJobs();renderJobs()}));
}
$('#jobAdminForm').onsubmit=e=>{
  e.preventDefault();const company=$('#adminJobCompany').value.trim(),role=$('#adminJobRole').value.trim();
  if(company.length<2||role.length<3){toast('Kompaniya va lavozimni to‘liq kiriting');return}
  const job={id:Date.now(),company,role,track:$('#adminJobTrack').value,level:$('#adminJobLevel').value,mode:'Remote',location:'Uzbekistan',stack:$('#adminJobStack').value.split(',').map(x=>x.trim()).filter(Boolean),age:'Hozirgina'};
  adminJobs.unshift(job);repo.set('aeu-admin-jobs',adminJobs);jobs.push(job);renderAdminJobs();renderJobs();e.target.reset();toast('Vakansiya qo‘shildi');
};
function downloadJson(filename,data){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),link=document.createElement('a');link.href=url;link.download=filename;link.click();URL.revokeObjectURL(url)}
$('#exportJobs').onclick=()=>downloadJson('ai-engineering-uz-vacancies.json',{schemaVersion:1,jobs:[...jobs]});
$('#importJobs').onclick=()=>$('#jobsImportFile').click();
$('#jobsImportFile').onchange=async e=>{
  try{
    const data=JSON.parse(await e.target.files[0].text()),items=Array.isArray(data)?data:data.jobs;if(!Array.isArray(items))throw new Error('invalid');
    const known=new Set(adminJobs.map(adminJobKey));items.forEach(item=>{if(item.company&&item.role&&!known.has(adminJobKey(item))){adminJobs.push({...item,id:item.id||Date.now()+Math.random()});known.add(adminJobKey(item))}});
    repo.set('aeu-admin-jobs',adminJobs);renderAdminJobs();renderJobs();toast('Vakansiyalar import qilindi');
  }catch{toast('Vakansiya JSON fayli noto‘g‘ri')}finally{e.target.value=''}
};
syncAdminJobsToRuntime();renderAdminJobs();
