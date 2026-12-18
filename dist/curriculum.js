/* P8: every roadmap topic receives a structured, topic-aware curriculum. */
const curriculumStages={
  python:{duration:'4–8 soat',prerequisite:'Kompyuterda fayl va papkalar bilan ishlash',why:'ishonchli Python dasturlari va engineering workflow qurish',foundation:['sintaksis va asosiy atamalar','ma’lumot oqimi va xato holatlari','kichik funksiyalarda amaliyot'],engineering:['type hints va clean code','test va debugging','Git orqali natijani saqlash']},
  backend:{duration:'6–10 soat',prerequisite:'Python, function, class va JSON asoslari',why:'xavfsiz va kengayadigan backend servis yaratish',foundation:['request/response oqimi','schema va validation','database bilan aloqa'],engineering:['authentication va authorization','test, error handling va logging','performance va API design']},
  production:{duration:'5–9 soat',prerequisite:'Backend API va terminal asoslari',why:'servisni real muhitda barqaror ishlatish',foundation:['runtime va konfiguratsiya','resurs va network oqimi','failure holatlari'],engineering:['deployment va rollback','monitoring va alert','security va cost nazorati']},
  ml:{duration:'6–12 soat',prerequisite:'Python, NumPy asoslari va oddiy statistika',why:'ma’lumotdan o‘lchanadigan model natijasi olish',foundation:['dataset va feature tushunchasi','train/validation/test','metrika va baseline'],engineering:['reproducible experiment','model serving','drift va monitoring']},
  llm:{duration:'6–10 soat',prerequisite:'Python API, async va Pydantic',why:'LLM javobini ishonchli mahsulot funksiyasiga aylantirish',foundation:['prompt, token va context','structured output','tool va state'],engineering:['retry, fallback va caching','cost va latency','eval va safety']},
  rag:{duration:'8–12 soat',prerequisite:'LLM API, embeddings va database asoslari',why:'manbaga tayangan AI knowledge system yaratish',foundation:['ingestion va chunking','embedding va retrieval','context va generation'],engineering:['retrieval evaluation','citation va guardrail','latency va indexing']},
  quality:{duration:'5–10 soat',prerequisite:'Production AI yoki RAG servis tajribasi',why:'AI tizimini o‘lchash, himoyalash va kuzatish',foundation:['quality signal va dataset','threat va failure model','trace va metric'],engineering:['regression gate','incident response','cost, latency va reliability']}
};
const curriculumPatterns=[
  [/syntax|sintaksis/i,['o‘zgaruvchi va data type','operator va expression','if/elif/else','for va while','input/output va indentation']],
  [/list|dict|set|tuple|collection/i,['collection tanlash mezoni','index va slicing','CRUD amallari','nested data','comprehension va complexity']],
  [/function|scope|argument/i,['function contract','positional va keyword argument','*args va **kwargs','local/global/nonlocal scope','return, closure va pure function']],
  [/oop|class|inheritance|composition/i,['class va object','constructor va instance state','encapsulation','inheritance va polymorphism','composition va SOLID']],
  [/exception|error handling/i,['exception hierarchy','try/except/else/finally','custom exception','raise va chaining','error boundary va logging']],
  [/module|package|packaging|pyproject|pip|venv/i,['module import oqimi','virtual environment','dependency pinning','pyproject.toml','package build va publish']],
  [/environment variable|\.env|configuration/i,['config va code chegarasi','process environment','development/test/production config','secretlarni Git’dan himoyalash','config validation va fail-fast']],
  [/file|json|serializ/i,['path va encoding','text/binary file','context manager','JSON encode/decode','schema validation va atomic write']],
  [/type hint|typing|pydantic/i,['primitive va collection type','Optional, Union va Literal','Protocol va Generic','static type checking','runtime validation']],
  [/iterator|generator/i,['iterable protocol','iter va next','yield va lazy evaluation','generator expression','memory va streaming']],
  [/decorator/i,['function as object','wrapper va closure','functools.wraps','parameterized decorator','logging/auth/timing use case']],
  [/context manager/i,['resource lifecycle','with protocol','__enter__/__exit__','contextlib','transaction va lock use case']],
  [/async|concurrency|parallel|blocking|thread|multiprocess|gil/i,['sync va async farqi','event loop va coroutine','task va cancellation','thread/process tanlash','race condition va synchronization']],
  [/clean code|solid|design pattern/i,['naming va small function','cohesion va coupling','SOLID tamoyillari','refactoring smell','patternni muammoga mos tanlash']],
  [/git|github|branch|pull request/i,['working tree va staging','commit tarixi','branch va merge','rebase va conflict','pull request va code review']],
  [/terminal|linux|bash|shell/i,['filesystem navigation','pipe va redirection','process va signal','permission va environment','Bash script va exit code']],
  [/go yoki typescript|typescript|golang/i,['tilning type systemi','module va package','error handling','async/concurrency modeli','Python servis bilan integratsiya']],
  [/dsa|algorithm|complexity|stack|queue|tree|graph/i,['Big O tahlili','array/list trade-off','stack va queue','search va sort','tree/graph traversal']],
  [/logging|debug|profil|benchmark|memory/i,['diagnostic signal','structured logging','breakpoint va stack trace','CPU/memory profiling','benchmark va optimization cycle']],
  [/pytest|unit test|integration test|test yozish/i,['test anatomy','fixture va parametrization','mock va dependency override','unit/integration/E2E farqi','coverage va CI gate']],
  [/http|rest|endpoint|request|response|status code|header|cookie/i,['HTTP message anatomy','method va idempotency','status code va error format','header/cookie/cache','REST resource design']],
  [/tcp|dns|tls|network|socket/i,['IP, port va socket','DNS resolution','TCP handshake','TLS va certificate','timeout, retry va connection pool']],
  [/fastapi|api design|openapi/i,['application structure','route va dependency','schema validation','exception handler','OpenAPI va test client']],
  [/sql|postgres|database|query|index|transaction|mvcc/i,['relational model','SELECT/JOIN/GROUP BY','index va query plan','transaction va isolation','constraint, backup va migration']],
  [/sqlalchemy|orm/i,['model va mapping','session lifecycle','select va relationship','N+1 muammosi','async transaction']],
  [/alembic|migration/i,['schema version','upgrade/downgrade','autogenerate audit','data migration','zero-downtime strategy']],
  [/auth|jwt|oauth|permission|authorization/i,['identity va session','password hashing','JWT claim va expiry','OAuth2 flow','RBAC va least privilege']],
  [/redis|cache/i,['cache-aside','key design va TTL','serialization','invalidation','distributed lock va rate limit']],
  [/celery|queue|worker|message/i,['producer/consumer','broker va task lifecycle','retry va idempotency','dead-letter queue','worker monitoring']],
  [/docker|container|compose/i,['image layer','Dockerfile','container runtime','volume va network','Compose va production hardening']],
  [/ci|cd|github actions|pipeline/i,['pipeline stage','lint/test/build','artifact va cache','secret handling','deployment gate va rollback']],
  [/aws|ec2|s3|rds|cloud/i,['shared responsibility','IAM va least privilege','compute/storage/database','network va security group','cost va observability']],
  [/nginx|proxy|load balanc/i,['reverse proxy','TLS termination','routing va upstream','load balancing','rate limit va access log']],
  [/security|owasp|secret|pii|injection/i,['threat modeling','input validation','authentication boundary','secret va PII handling','security test va incident response']],
  [/system design|scal|distributed|cap|replication/i,['requirement va capacity','component boundary','consistency va availability','cache/queue/database scale','failure va trade-off']],
  [/numpy|pandas|jupyter/i,['data structure','vectorized operation','cleaning va missing data','exploratory analysis','reproducible notebook']],
  [/classification|regression|scikit|model|train|feature/i,['problem formulation','feature va label','train/validation/test','baseline model','metric va error analysis']],
  [/overfit|underfit|regular|cross.validation/i,['bias va variance','data leakage','cross-validation','regularization','learning curve']],
  [/precision|recall|f1|metric|evaluation/i,['confusion matrix','precision va recall','F1 va threshold','business metric','confidence interval']],
  [/pytorch|neural|tensor|deep learning/i,['tensor va shape','forward pass','loss va optimizer','training loop','checkpoint va inference']],
  [/llm|openai|claude|gemini|model api/i,['API request anatomy','system/user message','token va context window','streaming va timeout','provider abstraction']],
  [/prompt/i,['instruction hierarchy','context va example','constraint va format','prompt versioning','injection resistance']],
  [/structured output|schema/i,['output contract','JSON schema','validation va repair','enum va optional field','failure fallback']],
  [/agent|langgraph|tool call|workflow|state/i,['goal va state','observe/plan/act loop','tool schema','memory va checkpoint','loop limit va human approval']],
  [/mcp/i,['host/client/server roli','transport va lifecycle','tool/resource/prompt','schema va permission','server test va observability']],
  [/embedding|vector|similarity/i,['embedding space','dimension va normalization','cosine/dot/euclidean','batch embedding','quality va cost']],
  [/chunk|document|ingestion|parser/i,['source loading','cleaning va metadata','chunk strategy','deduplication','incremental ingestion']],
  [/retriev|search|rerank|hybrid/i,['query understanding','dense va sparse search','filter va top-k','reranking','recall va relevance']],
  [/pgvector|qdrant|pinecone|weaviate|vector database/i,['collection/schema','index turi','upsert va delete','metadata filter','backup va performance']],
  [/rag/i,['ingestion pipeline','retrieval pipeline','prompt context','citation','end-to-end evaluation']],
  [/eval|ragas|promptfoo|judge/i,['golden dataset','metric rubric','LLM-as-judge','regression test','human review']],
  [/observ|opentelemetry|trace|sentry|prometheus|grafana/i,['log/metric/trace','trace context','dashboard va SLI','alert va incident','privacy va retention']],
  [/latency|throughput|cost|token/i,['measurement boundary','p50/p95/p99','bottleneck profiling','batch/cache/concurrency','budget va regression']],
  [/terraform|kubernetes|k8s/i,['declarative resource','state va lifecycle','deployment/service/config','secret va access','plan, rollout va rollback']]
];
function curriculumDetail(item){
  const stage=curriculumStages[item.stage.id]||curriculumStages.python,title=item.title;
  const override=window.backendCurriculum?.[item.id]||window.productionCurriculum?.[item.id]||window.mlCurriculum?.[item.id]||window.llmCurriculum?.[item.id]||window.ragCurriculum?.[item.id]||window.qualityCurriculum?.[item.id],match=curriculumPatterns.find(([pattern])=>pattern.test(`${item.id} ${title} ${item.desc}`));
  const concepts=override?.concepts||match?.[1]||[`${title} asosiy tushunchalari`,`${title} ishlash oqimi`,`${title} konfiguratsiyasi`,`${title} xato holatlari`,`${title} production qo‘llanilishi`];
  return{duration:override?.duration||stage.duration,prerequisite:override?.prerequisite||stage.prerequisite,summary:`${title} mavzusida ${concepts.slice(0,3).join(', ')} o‘rganiladi. Maqsad — ${stage.why}.`,outcomes:concepts.map(x=>`${x}ni tushuntirish va amalda qo‘llash`),modules:[{title:'1. Poydevor',items:concepts.slice(0,2)},{title:'2. Amaliy ishlash',items:[concepts[2],concepts[3],`kichik ${title} misolini noldan qurish`]},{title:'3. Engineering darajasi',items:[concepts[4],...stage.engineering.slice(0,2)]}],practice:[`Eng kichik ishlaydigan ${title} misolini yarating.`,`${concepts[2]} bo‘yicha ikkinchi variantni qo‘shing.`,`${concepts[3]} uchun kamida 2 ta xato holatini tekshiring.`,`Natijani test, README va Git commit bilan yakunlang.`],project:override?.project||`${title} ishlatiladigan kichik modul yarating; kirish/chiqish contracti, xato boshqaruvi, testlar va foydalanish misolini README’da ko‘rsating.`,checklist:[...concepts.slice(0,4).map(x=>`${x}ni yordamsiz tushuntira olaman`),'Amaliy vazifani dokumentatsiyaga qaramasdan qayta qura olaman','Xato holati uchun test yozdim'],questions:[`“${concepts[0]}” nima va qachon kerak?`,`“${concepts[2]}” ishlash jarayonini bosqichma-bosqich ayting.`,`Bu mavzuda eng ko‘p uchraydigan xato qaysi va uni qanday aniqlaysiz?`]};
}
window.curriculumDetail=curriculumDetail;
