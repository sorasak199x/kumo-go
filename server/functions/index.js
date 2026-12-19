const {onCall,HttpsError}=require('firebase-functions/v2/https');
const {defineSecret}=require('firebase-functions/params');
const {initializeApp}=require('firebase-admin/app');
initializeApp();
const settings=defineSecret('KUMO_AI');
const urls={
  openai:'https://api.openai.com/v1/chat/completions',
  deepseek:'https://api.deepseek.com/chat/completions',
  claude:'https://api.anthropic.com/v1/messages',
  google:'https://generativelanguage.googleapis.com/v1beta/models/'
};
exports.kumoCoach=onCall({region:'asia-southeast1',secrets:[settings],maxInstances:2,concurrency:2,timeoutSeconds:50},async req=>{
  if(!req.auth || req.auth.token.firebase?.sign_in_provider!=='google.com')
    throw new HttpsError('unauthenticated','LOGIN');
  let cfg;
  try{cfg=JSON.parse(settings.value())}catch{throw new HttpsError('failed-precondition','CONFIG')}
  if(!cfg?.ownerUid||req.auth.uid!==cfg.ownerUid)throw new HttpsError('permission-denied','OWNER');
  const {provider,prompt:input}=req.data||{};
  if(typeof provider!=='string'||!Object.hasOwn(urls,provider)||typeof input!=='string'||!input.trim()||input.length>32000)
    throw new HttpsError('invalid-argument','INPUT');
  const prompt='คุณคือครูคุโมะ สอนโกะเป็นภาษาไทย ใช้ตำแหน่งหมากที่ให้ และบอกเมื่อข้อมูลไม่พอ\n'+input;
  const {key,model}=cfg[provider]||{};
  if(typeof key!=='string'||!key.trim()||typeof model!=='string'||!/^[-a-zA-Z0-9_.:]{1,110}$/.test(model))
    throw new HttpsError('failed-precondition','CONFIG');
  let url=urls[provider],headers={'Content-Type':'application/json'},body={model,messages:[{role:'user',content:prompt}]};
  if(provider==='google'){
    url+=model+':generateContent';
    headers['x-goog-api-key']=key;
    body={contents:[{role:'user',parts:[{text:prompt}]}],generationConfig:{maxOutputTokens:1600}};
  }else if(provider==='claude'){
    headers['x-api-key']=key;headers['anthropic-version']='2023-06-01';body.max_tokens=1200;
  }else{
    headers.Authorization='Bearer '+key;
    if(provider==='openai')body.max_completion_tokens=1600;
    else body.max_tokens=1600;
  }
  let response;
  try{response=await fetch(url,{headers,method:'POST',body:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(35000)})}
  catch{throw new HttpsError('unavailable','NETWORK')}
  if(!response.ok)throw new HttpsError(response.status===429?'resource-exhausted':'failed-precondition','API_'+response.status);
  const r=await response.json().catch(()=>null);
  const text=provider==='google'?r?.candidates?.[0]?.content?.parts?.filter(p=>!p.thought).map(p=>p.text).join(''):
    provider==='claude'?r?.content?.filter(p=>p.type==='text').map(p=>p.text).join(''):r?.choices?.[0]?.message?.content;
  if(typeof text!=='string'||!text.trim())throw new HttpsError('unavailable','EMPTY');
  return {text,model};
});

const {getFirestore}=require('firebase-admin/firestore');
const choose=require('./bot');
const common={region:'asia-southeast1',maxInstances:2,concurrency:8,timeoutSeconds:20};
function player(req){
  if(!req.auth?.uid||req.auth.token.firebase?.sign_in_provider!=='google.com')
    throw new HttpsError('unauthenticated','LOGIN');
  return req.auth.uid;
}
exports.kumoMove=onCall(common,req=>{
  player(req);
  const {n,b,level,passes,history}=req.data||{};
  if(![9,11,13,15,17,19].includes(n)||!Array.isArray(b)||b.length!==n*n||
    !b.every(v=>[0,1,2].includes(v))||![0,1].includes(level)||![0,1].includes(passes)||
    !Array.isArray(history)||history.length>800||
    !history.every(v=>typeof v==='string'&&v.length===n*n&&/^[012]+$/.test(v)))
      throw new HttpsError('invalid-argument','BOARD');
  return choose({n,b,level,passes,history});
});
exports.kumoProgress=onCall(common,async req=>{
  const uid=player(req);
  const input=req.data?.lessons;
  const valid=i=>Number.isInteger(i)&&i>=0&&i<6;
  if(!Array.isArray(input)||input.length>6||!input.every(valid))
    throw new HttpsError('invalid-argument','LESSONS');
  const db=getFirestore();
  const ref=db.collection('kumoProgress').doc(uid);
  return db.runTransaction(async tx=>{
    const snap=await tx.get(ref);
    const saved=snap.data()?.lessons;
    const prior=Array.isArray(saved)?saved.filter(valid):[];
    const lessons=[...new Set([...prior,...input])].sort((a,b)=>a-b);
    if(lessons.some(i=>!prior.includes(i)))tx.set(ref,{lessons},{merge:true});
    return {lessons};
  });
});
