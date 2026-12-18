/* Shared input sanitization and import schema validation. */
(function(root){
  const text=(value,max=500)=>String(value??'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,'').replace(/<\/?(?:script|iframe|object|embed|style)[^>]*>/gi,'').trim().slice(0,max);
  const id=value=>text(value,120).replace(/[^\p{L}\p{N}_.:-]/gu,'-');
  const list=(value,max=1000)=>Array.isArray(value)?value.slice(0,max):[];
  const safeProject=value=>({id:value?.id||Date.now(),name:text(value?.name,120),desc:text(value?.desc,1000),stack:list(value?.stack,30).map(x=>text(x,50)),progress:Math.min(100,Math.max(0,Number(value?.progress)||0)),status:['idea','active','review','done'].includes(value?.status)?value.status:'idea'});
  function validateBackup(data){
    if(!data||typeof data!=='object'||!Array.isArray(data.completed)||!Array.isArray(data.challenge)||!Array.isArray(data.projects))throw new Error('Backup sxemasi noto‘g‘ri');
    if(data.completed.length>5000||data.challenge.length>1000||data.projects.length>500)throw new Error('Backup hajmi chegaradan oshgan');
    return{version:Number(data.version)||1,completed:data.completed.map(id),challenge:data.challenge.map(id),projects:data.projects.map(safeProject).filter(x=>x.name),selectedStage:id(data.selectedStage||'python')};
  }
  function validateJobs(data){
    const items=Array.isArray(data)?data:data?.jobs;
    if(!Array.isArray(items)||items.length>1000)throw new Error('Vakansiya sxemasi noto‘g‘ri');
    return items.map((job,index)=>({id:job?.id||Date.now()+index,company:text(job?.company,120),role:text(job?.role,120),track:text(job?.track||'AI Engineering',60),level:text(job?.level||'Junior',30),mode:text(job?.mode||'Remote',30),location:text(job?.location||'Uzbekistan',100),stack:list(job?.stack,30).map(x=>text(x,50)),age:text(job?.age||'Hozirgina',30)})).filter(x=>x.company&&x.role);
  }
  root.AEUSecurity={sanitizeText:text,sanitizeId:id,validateBackup,validateJobs};
})(typeof window==='undefined'?globalThis:window);
