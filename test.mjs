import assert from 'node:assert/strict';
import {generateKeyPair,exportJWK,SignJWT} from 'jose';
const {privateKey,publicKey}=await generateKeyPair('RS256');
const jwk=await exportJWK(publicKey);jwk.kid='testing';
const now=Math.floor(Date.now()/1000);
const token=await new SignJWT({auth_time:now,firebase:{sign_in_provider:'google.com'}}).setProtectedHeader({alg:'RS256',kid:'testing'}).setIssuedAt().setSubject('user').setAudience('kumo-go').setIssuer('https://securetoken.google.com/kumo-go').setExpirationTime('2m').sign(privateKey);
let count=0,failure;
globalThis.fetch=async (url,options)=>{
 if(String(url).startsWith('https://www.googleapis.com/'))return Response.json({keys:[jwk]});
 assert.equal(options.redirect,'manual');
 count++;
 if(failure)return typeof failure==="function"?failure():failure;
 return Response.json({choices:[{message:{content:'ok'}}],candidates:[{content:{parts:[{text:'ok'}]}}],content:[{type:'text',text:'ok'}]})
};
const {onRequestPost}=await import('./functions/api/kumo.js');
const post=(data,env={},jwt=token)=>onRequestPost({request:new Request('https://example.test/api/kumo',{method:'POST',headers:{authorization:'Bearer '+jwt},body:JSON.stringify(data)}),env});
const payload={action:'coach',provider:'google',prompt:'hi'};
assert.equal((await post(payload,{},'bad')).status,401);
assert.equal((await post(payload)).status,403);
assert.equal(count,0);
const auto={...payload,provider:'auto'};
assert.equal((await post(auto,{OWNER_UID:'user'})).status,400);
assert.equal((await (await post(auto,{OWNER_UID:'user',OPENAI_KEY:'fake'})).json()).provider,'openai');
assert.equal((await post(payload,{GEMINI_API_KEY:'fake',OWNER_UID:'other'})).status,403);
for(const data of [auto,payload]){
 const result=await post(data,{GEMINI_API_KEY:'fake',OWNER_UID:'user'});
 assert.equal((await result.json()).provider,'google');
}
for(let provider of ['google','openai','claude','deepseek']){
 const res=await post({...payload,provider},{OWNER_UID:'user',GEMINI_KEY:'fake',OPENAI_KEY:'fake',DEEPSEEK_KEY:'fake',CLAUDE_KEY:'fake'});
 assert.equal((await res.json()).text,'ok');
}
for(let n of [9,11,13,15,17,19]){
 const b=Array(n*n).fill(0);b[0]=1;b[1]=2;
 assert.equal((await (await post({action:'move',n,b,history:[],passes:0,level:1})).json()).i,n)
}
console.log('Mock auth, owner restriction, 4 coaches, 6 boards passed')

assert.equal((await (await post(payload,{OWNER_UID:'user'})).json()).error,'GEMINI_MISSING');
for(const [status,reason,code] of [[400,'API_KEY_INVALID','KEY'],[403,'SERVICE_DISABLED','DISABLED'],[403,'API_KEY_HTTP_REFERRER_BLOCKED','RESTRICTED'],[403,'','ACCESS'],[404,'','NOT_FOUND'],[400,'','REQUEST']]){
 failure=Response.json({error:{message:'private',details:[{reason}]}},{status});
 const res=await post(payload,{OWNER_UID:'user',GEMINI_API_KEY:'fake'});
 assert.deepEqual(await res.json(),{error:'GEMINI_'+code+'_'+status});
}
const ask=()=>post(payload,{OWNER_UID:'user',GEMINI_API_KEY:'fake'});
for(const [body,code] of [[{},'EMPTY'],[{promptFeedback:{blockReason:'SAFETY'}},'BLOCKED'],[{candidates:[{finishReason:'MAX_TOKENS'}]},'TOKEN_LIMIT']]){
 failure=Response.json(body);
 assert.equal((await (await ask()).json()).error,code);
}
failure=()=>{throw Error('private')};
assert.deepEqual(await (await ask()).json(),{error:'NETWORK'});
failure=new Response('html');
assert.equal((await (await ask()).json()).error,'UPSTREAM_FORMAT');
let tries=0;
failure=()=>++tries===1?new Response('busy',{status:503}):Response.json({candidates:[{content:{parts:[{text:'ok'}]}}]});
assert.equal((await (await ask()).json()).text,'ok');
assert.equal(tries,2);
failure=new Response('busy',{status:429});
assert.equal((await (await ask()).json()).error,'API_429');
console.log('Gemini retry, errors and response handling passed')

const beforeRedirect=count;
failure=Response.redirect('https://example.invalid/redirect',307);
assert.deepEqual(await (await ask()).json(),{error:'UPSTREAM_REDIRECT'});
assert.equal(count,beforeRedirect+1);
console.log('Redirect blocked with no follow-up request')
