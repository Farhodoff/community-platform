import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const data=JSON.parse(fs.readFileSync(new URL('../dist/data/roadmap-import.json',import.meta.url),'utf8'));
test('roadmap 7 bosqichdan iborat',()=>assert.equal(data.stages.length,7));
test('roadmap IDlari takrorlanmaydi',()=>{const ids=data.stages.flatMap(stage=>stage.topics.map(topic=>topic.id));assert.equal(new Set(ids).size,ids.length)});
