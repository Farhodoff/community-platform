import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import fs from 'node:fs';
const context={};vm.createContext(context);vm.runInContext(fs.readFileSync(new URL('../dist/security.js',import.meta.url),'utf8'),context);const security=context.AEUSecurity;
test('xavfli teglar va control belgilarini tozalaydi',()=>{assert.equal(security.sanitizeText('<script>alert(1)</script>Salom\u0000'), 'alert(1)Salom')});
test('backup sxemasini tekshiradi va progressni chegaralaydi',()=>{const data=security.validateBackup({version:1,completed:['a'],challenge:[],projects:[{name:'Demo',progress:140,stack:['Python']}],selectedStage:'python'});assert.equal(data.projects[0].progress,100);assert.equal(data.selectedStage,'python')});
test('noto‘g‘ri backupni rad etadi',()=>assert.throws(()=>security.validateBackup({completed:[]})));
test('vakansiyalarni normallashtiradi',()=>{const jobs=security.validateJobs({jobs:[{company:'ACME',role:'AI Engineer',stack:['Python']}]});assert.equal(jobs.length,1);assert.equal(jobs[0].level,'Junior')});
