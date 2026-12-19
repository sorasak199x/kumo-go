const fs=require('fs'),assert=require('assert/strict')
const cfg={ownerUid:'me'}
const fn={},fake={getFirestore:()=>database(),initializeApp(){},onCall:(opts,fn)=>fn,defineSecret:()=>({value:()=>JSON.stringify(cfg)}),HttpsError:class extends Error{constructor(c,msg){super(msg)}}}
let count=0
new Function('exports','require','fetch',fs.readFileSync(__dirname+'/../server/functions/index.js','utf8'))(fn,name=>name==='./bot'?require('../server/functions/bot'):fake,async (url,options)=>{
 count++
 const {model}=JSON.parse(options.body),p=(model||'google').split('-')[0]
 assert(Object.values(options.headers).some(h=>h.endsWith('private-'+p)))
 assert(!options.body.includes('private-'))
 return {ok:true,json:async()=>url.includes('googleapis')?{candidates:[{content:{parts:[{text:'ok'}]}}]}:url.includes('anthropic')?{content:[{type:'text',text:'ok'}]}:{choices:[{message:{content:'ok'}}]}}
})
;(async()=>{
const auth={uid:'me',token:{firebase:{sign_in_provider:'google.com'}}}
const call=(provider,uid='me')=>fn.kumoCoach({auth:{...auth,uid},data:{provider,prompt:'test'}})
await assert.rejects(fn.kumoCoach({}),/LOGIN/)
await assert.rejects(call('openai','other'),/OWNER/)
await assert.rejects(call('openai'),/CONFIG/)
await assert.rejects(call('__proto__'),/INPUT/)
assert.equal(count,0)
for(const provider of ['openai','google','claude','deepseek']){
 cfg[provider]={key:'private-'+provider,model:provider+'-test'}
 assert.equal((await call(provider)).text,'ok')
}
console.log('4 adapters OK; denied login/owner/unknown/unconfigured OK')
})()
const docs=new Map();
const database=()=>({
 collection:name=>({doc:uid=>name+'/'+uid}),
 runTransaction:cb=>cb({get:async key=>({data:()=>docs.get(key)}),set:(key,value)=>docs.set(key,value)})
});
(async()=>{
 const login=uid=>({uid,token:{firebase:{sign_in_provider:'google.com'}}});
 const save=(uid,lessons)=>fn.kumoProgress({auth:login(uid),data:{uid:'wrong',lessons}});
 await assert.rejects(fn.kumoProgress({}),/LOGIN/);
 await assert.rejects(save('a',[6]),/LESSONS/);
 await save('a',[2]);await save('a',[1,2]);
 assert.deepEqual(await save('a',[]),{lessons:[1,2]});
 assert.deepEqual(await save('b',[]),{lessons:[]});
 assert.throws(()=>fn.kumoMove({}),/LOGIN/);
 assert.throws(()=>fn.kumoMove({auth:login('a'),data:{n:90}}),/BOARD/);
 for(const n of [9,11,13,15,17,19]){
   const b=Array(n*n).fill(0);b[0]=1;b[1]=2;
   const r=fn.kumoMove({auth:login('a'),data:{n,b,level:1,passes:0,history:[]}});
   assert.equal(r.i,n);
 }
 console.log('Progress merge, per-user isolation, board validation and six capture sizes OK');
})();
