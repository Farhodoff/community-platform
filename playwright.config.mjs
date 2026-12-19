import {defineConfig,devices} from '@playwright/test';
import {loadEnv} from './api/env.mjs';

loadEnv('.env.e2e');
const baseURL=process.env.PLAYWRIGHT_BASE_URL||'http://127.0.0.1:4175';
const localRun=new URL(baseURL).hostname==='127.0.0.1'||new URL(baseURL).hostname==='localhost';

export default defineConfig({
  testDir:'./tests/e2e',
  fullyParallel:false,
  retries:0,
  workers:1,
  reporter:'list',
  use:{
    ...devices['Desktop Chrome'],
    baseURL,
    trace:'retain-on-failure'
  },
  webServer:localRun?{
    command:'npm run dev',
    url:`${baseURL}/api/v1/health`,
    reuseExistingServer:false,
    timeout:30_000,
    env:{PORT:'4175'}
  }:undefined
});
