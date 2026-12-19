import {defineConfig,devices} from '@playwright/test';
import {loadEnv} from './api/env.mjs';

loadEnv('.env.local');
const productionSupabaseUrl=process.env.SUPABASE_URL||process.env.VITE_SUPABASE_URL||'';
loadEnv('.env.e2e');
const e2eSupabaseUrl=process.env.E2E_SUPABASE_URL||'';
const e2eSupabaseKey=process.env.E2E_SUPABASE_ANON_KEY||'';
const hasTestCredentials=Boolean(process.env.E2E_SUPABASE_EMAIL||process.env.E2E_SUPABASE_PASSWORD||process.env.E2E_USER_B_EMAIL||process.env.E2E_USER_B_PASSWORD);
if(Boolean(e2eSupabaseUrl)!==Boolean(e2eSupabaseKey))throw new Error('Isolated E2E Supabase URL va publishable key ikkalasi ham .env.e2e da bo‘lishi kerak.');
if(hasTestCredentials&&!e2eSupabaseUrl)throw new Error('E2E account credentials uchun alohida test Supabase loyihasi ham sozlanishi kerak.');
if(e2eSupabaseUrl){
  let testUrl,productionUrl;
  try{testUrl=new URL(e2eSupabaseUrl);productionUrl=productionSupabaseUrl?new URL(productionSupabaseUrl):null}catch{throw new Error('E2E Supabase URL yaroqli HTTPS URL bo‘lishi kerak.')}
  if(testUrl.protocol!=='https:'||testUrl.host===productionUrl?.host)throw new Error('E2E Supabase loyihasi production Supabase’dan alohida bo‘lishi shart.');
  if(e2eSupabaseKey.startsWith('sb_secret_'))throw new Error('E2E uchun service-role key ishlatmang; faqat publishable/anon key ruxsat etiladi.');
  if(e2eSupabaseKey.split('.').length===3){
    let payload;
    try{payload=JSON.parse(Buffer.from(e2eSupabaseKey.split('.')[1],'base64url').toString())}catch{}
    if(payload?.role==='service_role')throw new Error('E2E uchun service-role key ishlatmang; faqat publishable/anon key ruxsat etiladi.');
  }
}
const isolatedSupabase=Boolean(e2eSupabaseUrl&&e2eSupabaseKey);
process.env.SUPABASE_URL=e2eSupabaseUrl;
process.env.SUPABASE_ANON_KEY=e2eSupabaseKey;
process.env.VITE_SUPABASE_URL=e2eSupabaseUrl;
process.env.VITE_SUPABASE_PUBLISHABLE_KEY=e2eSupabaseKey;
const baseURL=process.env.PLAYWRIGHT_BASE_URL||'http://127.0.0.1:4175';
const localRun=new URL(baseURL).hostname==='127.0.0.1'||new URL(baseURL).hostname==='localhost';
if(!localRun)throw new Error('To‘liq Playwright E2E production/remote URL’da ishlamaydi; lokal serverdan foydalaning.');

export default defineConfig({
  testDir:'./tests/e2e',
  fullyParallel:false,
  retries:0,
  workers:1,
  reporter:'list',
  use:{
    ...devices['Desktop Chrome'],
    baseURL,
    trace:'off'
  },
  webServer:localRun?{
    command:'npm run dev',
    url:`${baseURL}/api/v1/health`,
    reuseExistingServer:false,
    timeout:30_000,
    env:{
      PORT:'4175',
      SUPABASE_URL:e2eSupabaseUrl,
      SUPABASE_ANON_KEY:e2eSupabaseKey,
      VITE_SUPABASE_URL:e2eSupabaseUrl,
      VITE_SUPABASE_PUBLISHABLE_KEY:e2eSupabaseKey
    }
  }:undefined
});
