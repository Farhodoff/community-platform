import {expect,test} from '@playwright/test';

test.use({trace:'off'});
const baseOrigin=new URL(process.env.PLAYWRIGHT_BASE_URL||'http://127.0.0.1:4175').origin;
const isolatedSupabase=Boolean(process.env.E2E_SUPABASE_URL&&process.env.E2E_SUPABASE_ANON_KEY);
const runId=Date.now().toString(36);
const emailForRun=(email,tag)=>{if(!email)return'';const separator=email.lastIndexOf('@');return separator<0?email:`${email.slice(0,separator)}-${runId}-${tag}${email.slice(separator)}`};
const emailA=emailForRun(process.env.E2E_SUPABASE_EMAIL,'a'),passwordA=process.env.E2E_SUPABASE_PASSWORD;
const emailB=emailForRun(process.env.E2E_USER_B_EMAIL,'b'),passwordB=process.env.E2E_USER_B_PASSWORD;
const mailboxUrl=(process.env.E2E_MAILBOX_URL||'').replace(/\/$/,'');

async function waitForAuthLink(page,email,type){
  if(!mailboxUrl)throw new Error('E2E_MAILBOX_URL local test mailbox uchun sozlanmagan.');
  for(let attempt=0;attempt<40;attempt++){
    const inbox=await page.request.get(`${mailboxUrl}/api/v1/messages`);
    if(inbox.ok()){
      const listed=await inbox.json(),messages=listed.messages||[];
      for(const message of messages){
        const recipients=(message.To||[]).map(recipient=>recipient.Address?.toLowerCase());
        if(!message.ID||!recipients.includes(email.toLowerCase()))continue;
        const detailResponse=await page.request.get(`${mailboxUrl}/api/v1/message/${encodeURIComponent(message.ID)}`);
        if(!detailResponse.ok())continue;
        const detail=await detailResponse.json();
        const content=[detail.HTML,detail.Text,detail.Snippet,JSON.stringify(detail)].filter(Boolean).join('\n');
        for(const candidate of content.match(/https?:\/\/[^\s"'<>\\]+/g)||[]){
          const href=candidate.replace(/&amp;/g,'&').replace(/\\u003d/g,'=').replace(/\\u0026/g,'&').replace(/[),.]+$/,'');
          try{const parsed=new URL(href);if(parsed.searchParams.get('type')===type)return href}catch{}
        }
      }
    }
    await page.waitForTimeout(500);
  }
  throw new Error(`Local test mailbox did not receive a ${type} link for the dedicated QA account.`);
}

async function signupAndConfirm(page,{email,name,password}){
  await page.locator('.nav-item[data-view="integrations"]').click();
  await page.locator('[data-integration-tab="cloud-admin"]').click();
  await page.locator('#cloudLogin').click();
  await page.locator('#cloudAuthName').fill(name);
  await page.locator('#cloudAuthEmail').fill(email);
  await page.locator('#cloudAuthPassword').fill(password);
  await page.locator('#cloudSignup').click();
  await expect(page.locator('#toast')).toContainText('Account yaratildi');
  const confirmationLink=await waitForAuthLink(page,email,'signup');
  await page.goto(confirmationLink);
  await page.waitForURL(url=>url.origin===baseOrigin);
  await page.locator('.nav-item[data-view="integrations"]').click();
  await page.locator('[data-integration-tab="cloud-admin"]').click();
  await page.locator('#cloudLogin').click();
  await page.locator('#cloudAuthEmail').fill(email);
  await page.locator('#cloudAuthPassword').fill(password);
  await page.locator('#cloudAuthForm button[type="submit"]').click();
  await expect(page.locator('#cloudLogout')).toBeVisible();
}

test.beforeEach(async({page})=>{
  const healthResponse=page.waitForResponse(response=>response.url().endsWith('/api/v1/health'));
  await page.goto('/');
  const health=await(await healthResponse).json();
  if(isolatedSupabase)expect(health).toMatchObject({supabase:true,supabaseConnected:true,databaseReady:true});
  else expect(health).toMatchObject({supabase:false,supabaseConnected:false,databaseReady:false});
  await expect(page.locator('#dashboard')).toHaveClass(/active/);
});

test('profile dialog closes with X, Escape, and overlay while restoring scroll',async({page})=>{
  const dialog=page.locator('#profileDialog');
  await page.getByRole('button',{name:'Profil'}).click();
  await expect(dialog).toHaveJSProperty('open',true);
  await expect(page.locator('body')).toHaveCSS('overflow','hidden');
  await dialog.getByRole('button',{name:'Yopish'}).click();
  await expect(dialog).not.toHaveJSProperty('open',true);
  await expect(page.locator('body')).not.toHaveCSS('overflow','hidden');

  await page.getByRole('button',{name:'Profil'}).click();
  await page.keyboard.press('Escape');
  await expect(dialog).not.toHaveJSProperty('open',true);

  await page.getByRole('button',{name:'Profil'}).click();
  await page.mouse.click(8,8);
  await expect(dialog).not.toHaveJSProperty('open',true);
});

test('login and registration forms enforce browser validation without sending credentials',async({page})=>{
  await page.locator('.nav-item[data-view="integrations"]').click();
  await page.locator('[data-integration-tab="cloud-admin"]').click();
  const dialog=page.locator('#cloudAuthDialog');
  await dialog.evaluate(element=>element.showModal());
  const authRequests=[];
  page.on('request',request=>{if(/\/api\/v1\/auth\/(login|signup)$/.test(request.url()))authRequests.push(request.url())});
  await page.locator('#cloudAuthEmail').fill('not-an-email');
  await page.locator('#cloudAuthForm button[type="submit"]').click();
  expect(await page.locator('#cloudAuthEmail').evaluate(element=>element.validity.valid)).toBe(false);
  expect(authRequests).toHaveLength(0);
  expect(await page.locator('#cloudLogin').isDisabled()).toBe(!isolatedSupabase);
  expect(await page.locator('#cloudSignup').isDisabled()).toBe(!isolatedSupabase);
});

test('real signup confirms email and automatically creates the profile',async({page})=>{
  test.skip(!isolatedSupabase||!emailA||!passwordA||!mailboxUrl,'An isolated local Supabase project, QA credentials, and Inbucket mailbox are required.');
  await signupAndConfirm(page,{email:emailA,name:'QA User A',password:passwordA});
  const token=await page.evaluate(()=>window.AEUCloud.session.access_token);
  const response=await page.request.get(`${baseOrigin}/api/v1/auth/me`,{headers:{Authorization:`Bearer ${token}`}});
  expect(response.ok()).toBe(true);
  expect((await response.json()).profile.name).toBe('QA User A');
  await page.locator('#cloudLogout').click();
});

test('second real QA account confirms email independently',async({page})=>{
  test.skip(!isolatedSupabase||!emailB||!passwordB||!mailboxUrl,'An isolated local Supabase project, second QA account, and Inbucket mailbox are required.');
  await signupAndConfirm(page,{email:emailB,name:'QA User B',password:passwordB});
  await page.locator('#cloudLogout').click();
});

test('dedicated QA account can log in, persist its session, and log out',async({page})=>{
  test.skip(!isolatedSupabase||!emailA||!passwordA,'Isolated QA project and credentials must be set in ignored .env.e2e');
  await page.locator('.nav-item[data-view="integrations"]').click();
  await page.locator('[data-integration-tab="cloud-admin"]').click();
  await page.locator('#cloudLogin').click();
  await page.locator('#cloudAuthEmail').fill(emailA);
  await page.locator('#cloudAuthPassword').fill(passwordA);
  await page.locator('#cloudAuthForm button[type="submit"]').click();
  await expect(page.locator('#cloudLogout')).toBeVisible();
  const persistedSession=page.waitForResponse(response=>response.url().endsWith('/api/v1/auth/me'));
  await page.reload();
  expect((await persistedSession).ok()).toBe(true);
  await page.locator('.nav-item[data-view="integrations"]').click();
  await page.locator('[data-integration-tab="cloud-admin"]').click();
  await expect(page.locator('#cloudLogout')).toBeVisible();
  await page.locator('#cloudLogout').click();
  await expect(page.locator('#cloudSessionState')).toContainText('Admin account ulanmagan');
});

test('authenticated profile and roadmap progress persist in the isolated QA database',async({page})=>{
  test.skip(!isolatedSupabase||!emailA||!passwordA,'Isolated QA project and user A credentials must be set in ignored .env.e2e');
  await page.locator('.nav-item[data-view="integrations"]').click();
  await page.locator('[data-integration-tab="cloud-admin"]').click();
  await page.locator('#cloudLogin').click();
  await page.locator('#cloudAuthEmail').fill(emailA);
  await page.locator('#cloudAuthPassword').fill(passwordA);
  await page.locator('#cloudAuthForm button[type="submit"]').click();
  await expect(page.locator('#cloudLogout')).toBeVisible();

  await page.locator('[data-integration-tab="profile"]').click();
  const originalName=(await page.locator('#profileNamePreview').textContent()).trim();
  const updatedName=`E2E QA ${Date.now()}`;
  await page.locator('#editProfile').click();
  await page.locator('#profileName').fill(updatedName);
  await page.locator('#profileForm button[value="default"]').click();
  await expect(page.locator('#profileNamePreview')).toHaveText(updatedName);
  await page.reload();
  await expect(page.locator('#profileNamePreview')).toHaveText(updatedName);

  await page.locator('.nav-item[data-view="roadmap"]').click();
  const firstTopic=page.locator('#topicPanel [data-topic]').first();
  const topicId=await firstTopic.getAttribute('data-topic');
  const progressSave=page.waitForResponse(response=>response.url().endsWith('/api/v1/progress')&&response.request().method()==='PUT');
  await firstTopic.check();
  expect((await progressSave).ok()).toBe(true);
  await page.reload();
  await page.locator('.nav-item[data-view="integrations"]').click();
  await page.locator('[data-integration-tab="cloud-admin"]').click();
  await expect(page.locator('#cloudLogout')).toBeVisible();
  await page.locator('.nav-item[data-view="roadmap"]').click();
  await expect(page.locator(`#topic-${topicId}`)).toBeChecked();

  await page.locator('.nav-item[data-view="integrations"]').click();
  await page.locator('[data-integration-tab="profile"]').click();
  await page.locator('#editProfile').click();
  await page.locator('#profileName').fill(originalName||'QA User');
  await page.locator('#profileForm button[value="default"]').click();
});

test('two isolated QA users cannot read each other profile or roadmap progress',async({page})=>{
  test.skip(!isolatedSupabase||!emailA||!passwordA||!emailB||!passwordB,'An isolated QA project and two test users are required in ignored .env.e2e');
  const signIn=async(email,password)=>{const response=await page.request.post(`${baseOrigin}/api/v1/auth/login`,{data:{email,password}});expect(response.status(),'isolated QA account login response').toBe(200);return response.json()};
  const userA=await signIn(emailA,passwordA),userB=await signIn(emailB,passwordB);
  expect(userA.user.id).not.toBe(userB.user.id);
  const topicId=`e2e-isolation-${Date.now()}`;
  const save=await page.request.put(`${baseOrigin}/api/v1/progress`,{headers:{Authorization:`Bearer ${userA.access_token}`},data:{topic_id:topicId,completed:true}});
  expect(save.ok()).toBe(true);
  const progressB=await page.request.get(`${baseOrigin}/api/v1/progress`,{headers:{Authorization:`Bearer ${userB.access_token}`}});
  expect((await progressB.json()).some(row=>row.topic_id===topicId)).toBe(false);
  const key=process.env.E2E_SUPABASE_ANON_KEY,url=process.env.E2E_SUPABASE_URL;
  for(const [table,idColumn,id] of [['profiles','id',userA.user.id],['user_progress','user_id',userA.user.id]]){
    const response=await fetch(`${url}/rest/v1/${table}?${idColumn}=eq.${encodeURIComponent(id)}&select=${idColumn}`,{headers:{apikey:key,Authorization:`Bearer ${userB.access_token}`}});
    expect(response.ok).toBe(true);
    expect(await response.json()).toEqual([]);
  }
});

test('switching isolated test users clears private cache and uses the next account session',async({page})=>{
  test.skip(!isolatedSupabase||!emailA||!passwordA||!emailB||!passwordB,'An isolated QA project and two test users are required in ignored .env.e2e');
  const login=async(email,password)=>{const authResponse=page.waitForResponse(response=>response.url().endsWith('/api/v1/auth/login'));await page.locator('#cloudLogin').click();await page.locator('#cloudAuthEmail').fill(email);await page.locator('#cloudAuthPassword').fill(password);await page.locator('#cloudAuthForm button[type="submit"]').click();expect((await authResponse).status(),'account-switch login response').toBe(200);await expect(page.locator('#cloudLogout')).toBeVisible();return page.evaluate(()=>window.AEUCloud.session.user.id)};
  await page.locator('.nav-item[data-view="integrations"]').click();
  await page.locator('[data-integration-tab="cloud-admin"]').click();
  const firstId=await login(emailA,passwordA);
  await page.evaluate(async()=>{const cache=await caches.open('aeu-v17');await cache.put(new Request(`${location.origin}/api/v1/account-private`),new Response('private QA cache entry'))});
  await page.locator('#cloudLogout').click();
  await expect.poll(()=>page.evaluate(async()=>Boolean(await caches.match(`${location.origin}/api/v1/account-private`)))).toBe(false);
  const secondId=await login(emailB,passwordB);
  expect(secondId).not.toBe(firstId);
});

test('real password recovery email resets the password and allows a new login',async({page})=>{
  test.skip(!isolatedSupabase||!emailA||!passwordA||!mailboxUrl,'Isolated local Supabase, a confirmed QA account, and Inbucket mailbox are required.');
  await page.locator('.nav-item[data-view="integrations"]').click();
  await page.locator('[data-integration-tab="cloud-admin"]').click();
  await page.locator('#cloudLogin').click();
  await page.locator('#cloudAuthEmail').fill(emailA);
  await page.locator('#cloudForgotPassword').click();
  await expect(page.locator('#toast')).toContainText('Agar bu email ro‘yxatdan o‘tgan bo‘lsa');
  const recoveryLink=await waitForAuthLink(page,emailA,'recovery');
  await page.goto(recoveryLink);
  await expect(page.locator('#passwordResetDialog')).toHaveJSProperty('open',true);
  expect(page.url()).not.toContain('access_token');
  const newPassword=`Qa-${runId}-Password9!`;
  await page.locator('#resetPassword').fill(newPassword);
  await page.locator('#resetPasswordConfirm').fill(newPassword);
  await page.locator('#passwordResetForm button[type="submit"]').click();
  await expect(page.locator('#toast')).toContainText('Parol yangilandi');
  await page.locator('.nav-item[data-view="integrations"]').click();
  await page.locator('[data-integration-tab="cloud-admin"]').click();
  await page.locator('#cloudLogin').click();
  await page.locator('#cloudAuthEmail').fill(emailA);
  await page.locator('#cloudAuthPassword').fill(newPassword);
  await page.locator('#cloudAuthForm button[type="submit"]').click();
  await expect(page.locator('#cloudLogout')).toBeVisible();
});

test('recovery callback clears the URL token and validates both password fields',async({page})=>{
  await page.goto(`${baseOrigin}/?e2e-recovery=1#access_token=not-a-real-token&type=recovery`);
  const dialog=page.locator('#passwordResetDialog');
  await expect(dialog).toHaveJSProperty('open',true);
  expect(page.url()).not.toContain('access_token');
  expect(await page.evaluate(()=>JSON.stringify(localStorage))).not.toContain('not-a-real-token');
  await page.locator('#resetPassword').fill('short');
  await page.locator('#resetPasswordConfirm').fill('short');
  await page.locator('#passwordResetForm button[type="submit"]').click();
  await expect(page.locator('#toast')).toContainText('8–72 ta belgidan');
  await page.locator('#resetPassword').fill('a-secure-password');
  await page.locator('#resetPasswordConfirm').fill('a-different-password');
  await page.locator('#passwordResetForm button[type="submit"]').click();
  await expect(page.locator('#toast')).toContainText('Parollar bir xil emas');
});

test('guest profile editing persists through reload',async({page})=>{
  await page.locator('.nav-item[data-view="integrations"]').click();
  await page.locator('[data-integration-tab="profile"]').click();
  await page.locator('#editProfile').click();
  await page.locator('#profileName').fill('E2E Foydalanuvchi');
  await page.locator('#profileBio').fill('Local Playwright profile smoke test');
  await page.locator('#profileForm button[value="default"]').click();
  await expect(page.locator('#profileNamePreview')).toHaveText('E2E Foydalanuvchi');
  await page.reload();
  await expect(page.locator('#profileNamePreview')).toHaveText('E2E Foydalanuvchi');
});

test('roadmap navigation and checkbox progress persist across reload',async({page})=>{
  await page.locator('.nav-item[data-view="roadmap"]').click();
  await expect(page.locator('#roadmap')).toHaveClass(/active/);
  const firstTopic=page.locator('#topicPanel [data-topic]').first();
  const topicId=await firstTopic.getAttribute('data-topic');
  await firstTopic.check();
  await expect(firstTopic).toBeChecked();
  await page.reload();
  await page.locator('.nav-item[data-view="roadmap"]').click();
  await expect(page.locator(`#topic-${topicId}`)).toBeChecked();
});

test('search and filters respond to user input',async({page})=>{
  await page.locator('#globalSearch').fill('Python');
  await expect(page.locator('#searchResults')).toContainText('Python');

  await page.locator('.nav-item[data-view="jobs"]').click();
  await page.locator('#jobSearch').fill('no-such-role-123');
  await expect(page.locator('#jobList')).toContainText('Mos vakansiya topilmadi');
  await page.locator('#jobSearch').fill('');
  await page.locator('#jobTrack').selectOption({label:'Backend'});
  await expect(page.locator('#jobList .job-card').first()).toBeVisible();
});

test('mobile navigation opens and closes after route selection',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.locator('#menuToggle').click();
  await expect(page.locator('#sidebar')).toHaveClass(/open/);
  await page.locator('.nav-item[data-view="roadmap"]').click();
  await expect(page.locator('#roadmap')).toHaveClass(/active/);
  await expect(page.locator('#sidebar')).not.toHaveClass(/open/);
});

test('logout message clears cached private API responses from service worker caches',async({page})=>{
  await page.waitForFunction(()=>navigator.serviceWorker?.getRegistration().then(Boolean),null,{timeout:10_000});
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.reload();
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker?.controller),null,{timeout:10_000});
  await page.evaluate(async()=>{
    const cache=await caches.open('aeu-v17');
    await cache.put(new Request(`${location.origin}/api/v1/private-test`),new Response('private user data'));
    navigator.serviceWorker.controller.postMessage({type:'CLEAR_PRIVATE_DATA'});
  });
  await expect.poll(()=>page.evaluate(async()=>Boolean(await caches.match(`${location.origin}/api/v1/private-test`)))).toBe(false);
});

test('page reports no browser console errors or failed same-origin requests',async({page})=>{
  const consoleErrors=[],requestFailures=[],httpErrors=[];
  page.on('console',message=>{if(message.type()==='error')consoleErrors.push(message.text())});
  page.on('pageerror',error=>consoleErrors.push(error.message));
  page.on('requestfailed',request=>requestFailures.push(`${request.method()} ${request.url()}`));
  page.on('response',response=>{if(response.url().startsWith(`${baseOrigin}/`)&&response.status()>=400)httpErrors.push(`${response.status()} ${response.url()}`)});
  const healthResponse=page.waitForResponse(response=>response.url().endsWith('/api/v1/health'));
  await page.goto('/');
  await healthResponse;
  await page.waitForTimeout(1000);
  expect(consoleErrors).toEqual([]);
  expect(requestFailures).toEqual([]);
  expect(httpErrors).toEqual([]);
});
