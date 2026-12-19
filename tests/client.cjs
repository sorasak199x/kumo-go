const fs=require('fs'), assert=require('assert/strict');
const location={hostname:'example.pages.dev'};const window={kumoSession:{uid:'example',token:async()=>'mock'},addEventListener(){}}, localStorage={};
const els={},el=()=>({style:{},classList:{toggle(){}},append(){},showModal(){},close(){},innerHTML:''});
const document={getElementById:k=>els[k]??=el(),createElement:el,querySelector:el};
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
let offline=false;
const mock={getFirestore(){},doc(){},runTransaction:(_,work)=>work({get:async()=>({data:()=>({lessons:[5]})}),set(){}})};
const fetch=async(_,options)=>{
 if(offline)throw Error('offline');
 await pause(80);
 const choose=(await import('../bot.js')).default;
 return {ok:true,json:()=>choose(JSON.parse(options.body))};
};
eval(fs.readFileSync(__dirname+'/../game.js','utf8').replace("import(sdk+'firebase-firestore.js')","Promise.resolve(mock)")+`
;(async()=>{
 await pause(10);assert(cleared.includes(5));
 for(let j=0;j<6;j++){lesson(j);move(lessons[j][4]);assert(done);back();assert(!done)}
 chosen=19;start();move(90);await pause(750);assert.equal(hist.length,2);assert.equal($('botMode').textContent,'ประมวลผลบน Cloudflare');
 back();move(90);await pause(550);back();await pause(150);assert.equal(hist.length,0);
 offline=true;move(91);await pause(700);assert.equal(hist.length,2);assert.equal($('botMode').textContent,'ประมวลผลในเครื่อง');
 location.hostname='sorasak199x.github.io';await assert.rejects(kumoAPI({}),/STATIC_HOST/);
 console.log('Lesson sync, 6 lessons, remote bot, stale response after undo, local fallback OK');
})()`)
