import { createRemoteJWKSet, jwtVerify } from 'jose';
import choose from '../../bot.js';
const project='kumo-go';
const keys=createRemoteJWKSet(new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'));
function json(data,status=200){
 return Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
}
export async function onRequestPost({request,env}){
 const token=request.headers.get('authorization')?.match(/^Bearer (\S+)$/)?.[1];
 if(!token)return json({error:'LOGIN'},401);
 let user;
 try{
   const {payload}=await jwtVerify(token,keys,{issuer:'https://securetoken.google.com/'+project,audience:project,algorithms:['RS256'],requiredClaims:['exp','iat','sub','auth_time']});
   if(!payload.sub||payload.sub.length>128||payload.firebase?.sign_in_provider!=='google.com'||!Number.isFinite(payload.auth_time)||!Number.isFinite(payload.iat)||Math.max(payload.iat,payload.auth_time)>Date.now()/1000+30)throw Error();
   user=payload.sub;
 }catch{return json({error:'LOGIN'},401)}
 if(Number(request.headers.get('content-length'))>400000)return json({error:'INPUT'},413);
 try{
   const data=await request.json();
   if(data.action==='move')return move(data);
   if(data.action!=='coach')return json({error:'INPUT'},400);
   if(!env.OWNER_UID||env.OWNER_UID.trim()!==user)return json({error:'OWNER'},403);
   try{return await coach(data,env)}catch{return json({error:'COACH_INTERNAL'},500)}
 }catch{return json({error:'REQUEST'},400)}
}
function move({n,b,level,passes,history}){
 if(![9,11,13,15,17,19].includes(n)||!Array.isArray(b)||b.length!==n*n||
   !b.every(v=>[0,1,2].includes(v))||![0,1].includes(level)||![0,1].includes(passes)||
   !Array.isArray(history)||history.length>800||
   !history.every(v=>typeof v==='string'&&v.length===n*n&&/^[012]+$/.test(v)))
     return json({error:'BOARD'},400);
 return json(choose({n,b,level,passes,history}));
}
const urls={
  openai:'https://api.openai.com/v1/chat/completions',
  deepseek:'https://api.deepseek.com/chat/completions',
  claude:'https://api.anthropic.com/v1/messages',
  google:'https://generativelanguage.googleapis.com/v1beta/models/'
};
async function coach({provider,prompt:input},env){
  const cfg={
    google:{key:env.GEMINI_KEY?.trim()||env.GEMINI_API_KEY?.trim(),model:env.GEMINI_MODEL?.trim().replace(/^models\//,'')||'gemini-3.5-flash-lite'},
    openai:{key:env.OPENAI_KEY,model:env.OPENAI_MODEL||'gpt-4.1-mini'},
    claude:{key:env.CLAUDE_KEY,model:env.CLAUDE_MODEL||'claude-haiku-5-5'},
    deepseek:{key:env.DEEPSEEK_KEY,model:env.DEEPSEEK_MODEL||'deepseek-flash'}
  };
  if(provider==='auto'){
    provider=Object.keys(cfg).find(name=>cfg[name].key?.trim());
    if(!provider)return json({error:'CONFIG'},400);
  }
  if(typeof provider!=='string'||!Object.hasOwn(urls,provider)||typeof input!=='string'||!input.trim()||input.length>32000)
    return json({error:'INPUT'},400);
  const prompt='คุณคือครูคุโมะ ครูสอนโกะที่ใจเย็น เรียกตัวเองว่า “ครู” เรียกผู้เล่นว่า “คุณ” หรือเว้นสรรพนาม ในเกมประลองครูถือขาว ผู้เล่นถือดำ ทุกตาขาวเป็นตาของครูเอง เล่าจากมุมมองบุคคลที่หนึ่ง เช่น “ครูต่อที่ D4 เพราะ…” ห้ามเรียกตัวเองหรือฝ่ายขาวว่าบอท เอไอ หรือคู่แข่งบุคคลที่สาม ในบทเรียนหมากที่ตั้งไว้เป็นโจทย์ อย่าอ้างว่าครูเพิ่งเดิน ชวนคิดจากตำแหน่งจริงทีละประเด็น ไม่ต้องลงท้ายด้วยคำถามทุกครั้ง ถ้าข้อมูลไม่พอให้บอกตรง ๆ\n'+input;
  const {key,model}=cfg[provider]||{};
  if(provider==='google'&&!key)return json({error:'GEMINI_MISSING'},400);
  if(typeof key!=='string'||!key.trim()||typeof model!=='string'||!/^[-a-zA-Z0-9_.:]{1,110}$/.test(model))
    return json({error:provider==='google'?'GEMINI_MODEL':'CONFIG'},400);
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
  if(provider==='google'&&!/^[!-~]+$/.test(key))return json({error:'GEMINI_FORMAT'},400);
  let response,r;
  const controller=new AbortController();
  const deadline=setTimeout(()=>controller.abort(),35000);
  try{
    // Older Pages compatibility dates reject redirect: 'error' before sending.
    // Never forward provider credentials to a redirect target.
    const send=()=>fetch(url,{headers,method:'POST',body:JSON.stringify(body),redirect:'manual',signal:controller.signal});
    response=await send();
    // Only retry a transient Gemini rejection once, within the original deadline.
    if(provider==='google'&&response.status===503&&!response.headers.has('retry-after')){
      await response.body?.cancel();
      await new Promise(resolve=>setTimeout(resolve,1000));
      if(!controller.signal.aborted)response=await send();
    }
    if(response.status>=300&&response.status<400)return json({error:'UPSTREAM_REDIRECT'},502);
    try{r=await response.json()}catch(e){
      if(controller.signal.aborted)throw e;
      if(response.ok)return json({error:'UPSTREAM_FORMAT'},502);
    }
  }catch{
    return json({error:controller.signal.aborted?'UPSTREAM_TIMEOUT':'NETWORK'},502);
  }finally{clearTimeout(deadline)}
  if(!response.ok&&provider==='google'&&response.status>=400&&response.status<500&&response.status!==429){
    // Expose only local codes. Provider messages may include sensitive request details.
    const err=r?.error;
    const reasons=Array.isArray(err?.details)?err.details.map(d=>d?.reason):[];
    const code=reasons.includes('API_KEY_INVALID')||response.status===401?'KEY':
      reasons.includes('SERVICE_DISABLED')?'DISABLED':
      reasons.some(r=>typeof r==='string'&&r.startsWith('API_KEY_')&&r.endsWith('_BLOCKED'))?'RESTRICTED':
      response.status===403?'ACCESS':response.status===404?'NOT_FOUND':
      err?.status==='FAILED_PRECONDITION'?'PRECONDITION':'REQUEST';
    return json({error:'GEMINI_'+code+'_'+response.status},502);
  }
  if(!response.ok)return json({error:'API_'+response.status},response.status===429?429:502);
  if(!r||typeof r!=='object')return json({error:'UPSTREAM_FORMAT'},502);
  if(provider==='google'){
    const finish=r.candidates?.[0]?.finishReason;
    if(r.promptFeedback?.blockReason||['SAFETY','BLOCKLIST','PROHIBITED_CONTENT','RECITATION','SPII'].includes(finish))
      return json({error:'BLOCKED'},422);
    if(finish==='MAX_TOKENS')return json({error:'TOKEN_LIMIT'},502);
  }
  const text=provider==='google'?r?.candidates?.[0]?.content?.parts?.filter(p=>!p.thought).map(p=>p.text).join(''):
    provider==='claude'?r?.content?.filter(p=>p.type==='text').map(p=>p.text).join(''):r?.choices?.[0]?.message?.content;
  if(typeof text!=='string'||!text.trim())return json({error:'EMPTY'},502);
  return json({text,model,provider});
}
