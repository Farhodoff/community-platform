import {expect,test} from '@playwright/test';

test.use({trace:'off'});
const baseOrigin=new URL(process.env.PLAYWRIGHT_BASE_URL||'http://127.0.0.1:4175').origin;

test.beforeEach(async({page})=>{
  const healthResponse=page.waitForResponse(response=>response.url().endsWith('/api/v1/health'));
  await page.goto('/');
  expect(await (await healthResponse).json()).toMatchObject({supabase:true,supabaseConnected:true,databaseReady:true});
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

test('login and registration forms expose validation and safe API errors',async({page})=>{
  await page.locator('.nav-item[data-view="integrations"]').click();
  await page.locator('[data-integration-tab="cloud-admin"]').click();
  const loginCalls=[];
  await page.route('**/api/v1/auth/login',async route=>{
    loginCalls.push(route.request().postDataJSON());
    await route.fulfill({status:401,contentType:'application/json',body:JSON.stringify({error:'Kirish ma’lumotlari noto‘g‘ri yoki sessiya tugagan.'})});
  });
  await page.route('**/api/v1/auth/signup',async route=>{
    await route.fulfill({status:400,contentType:'application/json',body:JSON.stringify({error:'Kiritilgan ma’lumotlarni tekshirib qayta urinib ko‘ring.'})});
  });

  await page.locator('#cloudLogin').click();
  const dialog=page.locator('#cloudAuthDialog');
  await expect(dialog).toBeVisible();
  await page.locator('#cloudAuthEmail').fill('not-an-email');
  await page.locator('#cloudAuthForm button[type="submit"]').click();
  expect(loginCalls).toHaveLength(0);

  await page.locator('#cloudAuthEmail').fill('qa@example.invalid');
  await page.locator('#cloudAuthPassword').fill('not-a-real-password');
  await page.locator('#cloudAuthForm button[type="submit"]').click();
  await expect(page.locator('#toast')).toContainText('Kirish ma’lumotlari noto‘g‘ri');
  expect(loginCalls).toHaveLength(1);

  await page.locator('#cloudAuthName').fill('QA User');
  await page.locator('#cloudSignup').click();
  await expect(page.locator('#toast')).toContainText('Kiritilgan ma’lumotlarni');
});

test('dedicated QA account can log in, persist its session, and log out',async({page})=>{
    const email=process.env.E2E_SUPABASE_EMAIL,password=process.env.E2E_SUPABASE_PASSWORD;
    test.skip(!email||!password,'Dedicated QA credentials must be set in ignored .env.e2e');
    await page.locator('.nav-item[data-view="integrations"]').click();
    await page.locator('[data-integration-tab="cloud-admin"]').click();
    await page.locator('#cloudLogin').click();
    await page.locator('#cloudAuthEmail').fill(email);
    await page.locator('#cloudAuthPassword').fill(password);
    await page.locator('#cloudAuthForm button[type="submit"]').click();
    await expect(page.locator('#cloudLogout')).toBeVisible();
    await page.reload();
    await expect(page.locator('#cloudLogout')).toBeVisible();
    await page.locator('#cloudLogout').click();
    await expect(page.locator('#cloudSessionState')).toContainText('Admin account ulanmagan');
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
