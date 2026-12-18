/* P4 GitHub and Telegram adapters. */
class GitHubAdapter{
  constructor(owner){this.owner=owner.trim();this.ownerType='unknown'}
  async request(path){const response=await fetch(`https://api.github.com${path}`,{headers:{Accept:'application/vnd.github+json'}});if(!response.ok)throw new Error(`GitHub API: ${response.status}`);return response.json()}
  async listRepositories(){try{const items=await this.request(`/users/${encodeURIComponent(this.owner)}/repos?per_page=100&sort=updated`);this.ownerType='user';return items}catch(error){if(!String(error.message).includes('404'))throw error;const items=await this.request(`/orgs/${encodeURIComponent(this.owner)}/repos?per_page=100&sort=updated`);this.ownerType='organization';return items}}
  listIssues(repository){return this.request(`/repos/${encodeURIComponent(this.owner)}/${encodeURIComponent(repository)}/issues?state=open&per_page=100`)}
  async syncProjectProgress(repository){const issues=await this.listIssues(repository.name),open=issues.filter(issue=>!issue.pull_request).length;return{id:repository.id,name:repository.name,url:repository.html_url,openIssues:open,updatedAt:repository.updated_at,progress:Math.max(10,Math.min(95,100-open*5))}}
}
$('#githubForm').onsubmit=async e=>{
  e.preventDefault();const org=$('#githubOrg').value.trim(),specific=$('#githubRepo').value.trim(),status=$('#githubStatus');
  if(!org){toast('Organization nomini kiriting');return}
  repo.set('aeu-github-config',{org,repository:specific});
  status.innerHTML='<span class="status review">Tekshirilmoqda</span><p class="muted">GitHub API javobi kutilmoqda…</p>';
  try{
    const adapter=new GitHubAdapter(org),repositories=await adapter.listRepositories(),selected=specific?repositories.filter(r=>r.name===specific):repositories.slice(0,3),synced=[];
    for(const repository of selected) synced.push(await adapter.syncProjectProgress(repository));
    repo.set('aeu-github-sync',{owner:org,ownerType:adapter.ownerType,repositories:synced,syncedAt:new Date().toISOString()});
    status.innerHTML=`<span class="status ready">Ulandi</span><p>${adapter.ownerType==='user'?'User':'Organization'} account: ${repositories.length} repository topildi. ${synced.length} tasi sinxronlandi.</p>${synced.map(r=>`<small><a href="${r.url}" target="_blank" rel="noopener">${escapeHtml(r.name)}</a> · ${r.openIssues} issue · ${r.progress}%</small>`).join('<br>')}`;
    toast('GitHub adapter ishladi');
  }catch(error){status.innerHTML=`<span class="status idea">Ulanmadi</span><p class="muted">${escapeHtml(error.message)}. Organization nomini tekshiring.</p>`}
};

function telegramPayload(){return{update_id:10001,message:{message_id:501,chat:{id:123456,type:'private'},from:{id:123456,username:'community_member'},text:'/challenge'},received_at:new Date().toISOString()}}
$('#telegramPayload').textContent=JSON.stringify(telegramPayload(),null,2);
$('#telegramApiForm').onsubmit=e=>{
  e.preventDefault();const baseUrl=$('#telegramBaseUrl').value.trim().replace(/\/$/,''),webhook=$('#telegramWebhook').value.trim();
  if(!/^https?:\/\//.test(baseUrl)||!webhook.startsWith('/')){toast('API URL yoki webhook path noto‘g‘ri');return}
  repo.set('aeu-telegram-config',{baseUrl,webhook,contracts:{webhook:`POST ${webhook}`,challenge:'POST /bot/challenges/send',vacancy:'POST /bot/vacancies/send',health:'GET /bot/health'}});
  $('#telegramPayload').textContent=JSON.stringify({...telegramPayload(),webhook_url:baseUrl+webhook},null,2);toast('Telegram API contract saqlandi');
};
const githubConfig=repo.get('aeu-github-config',null);if(githubConfig){$('#githubOrg').value=githubConfig.org;$('#githubRepo').value=githubConfig.repository||''}
const telegramConfig=repo.get('aeu-telegram-config',null);if(telegramConfig){$('#telegramBaseUrl').value=telegramConfig.baseUrl;$('#telegramWebhook').value=telegramConfig.webhook}
