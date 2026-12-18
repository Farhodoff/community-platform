/* P4 roadmap snapshot importer. */
let roadmapSnapshot=null;
async function loadRoadmapSnapshot(){
  if(roadmapSnapshot)return roadmapSnapshot;
  const response=await fetch('/data/roadmap-import.json');
  if(!response.ok)throw new Error('Roadmap snapshot yuklanmadi');
  roadmapSnapshot=await response.json();
  $('#importStageCount').textContent=roadmapSnapshot.stages.length;
  $('#importTopicCount').textContent=roadmapSnapshot.stages.reduce((sum,stage)=>sum+stage.topics.length,0);
  $('#importProjectCount').textContent=roadmapSnapshot.stages.filter(stage=>stage.project).length;
  return roadmapSnapshot;
}
function renderImportPreview(data){
  $('#roadmapImportPreview').innerHTML=data.stages.map(stage=>`<details class="import-stage"><summary>${stage.number}-bosqich · ${escapeHtml(stage.title)} — ${stage.topics.length} mavzu</summary><p>${stage.topics.slice(0,12).map(topic=>escapeHtml(topic.title)).join(' · ')}${stage.topics.length>12?' · …':''}</p>${stage.project?`<p><strong>Loyiha:</strong> ${escapeHtml(stage.project.title)}</p>`:''}</details>`).join('');
}
function applyImportedTopics(data){
  let added=0;
  data.stages.forEach((source,index)=>{
    const target=stages[index];if(!target)return;
    const known=new Set(target.topics.map(topic=>topic[0]));
    source.topics.forEach(topic=>{if(!known.has(topic.id)){target.topics.push([topic.id,topic.title,`Import qilingan · ${topic.level} daraja`]);known.add(topic.id);added++}});
  });
  repo.set('aeu-roadmap-import',data);
  repo.set('aeu-roadmap-extra-topics',stages.map(stage=>({id:stage.id,topics:stage.topics})));
  renderRoadmap();renderContinue();updateStats();
  return added;
}
function restoreImportedTopics(){
  const imported=repo.get('aeu-roadmap-extra-topics',null);if(!imported)return;
  imported.forEach(source=>{const target=stages.find(stage=>stage.id===source.id);if(!target)return;const known=new Set(target.topics.map(topic=>topic[0]));source.topics.forEach(topic=>{if(!known.has(topic[0]))target.topics.push(topic)})});
}
$('#previewRoadmapImport').onclick=async()=>{try{const data=await loadRoadmapSnapshot();renderImportPreview(data);toast('Roadmap snapshot ko‘rsatildi')}catch(error){toast(error.message)}};
$('#applyRoadmapImport').onclick=async()=>{try{const data=await loadRoadmapSnapshot(),added=applyImportedTopics(data);toast(`${added} ta yangi mavzu roadmapga qo‘shildi`)}catch(error){toast(error.message)}};
restoreImportedTopics();loadRoadmapSnapshot().catch(()=>{});
