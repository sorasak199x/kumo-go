const fs=require('fs'), assert=require('assert/strict');
const window={kumoSession:{uid:'example'},addEventListener(){}}, localStorage={};
const els={},el=()=>({style:{},classList:{toggle(){}},append(){},showModal(){},close(){},innerHTML:''});
const document={getElementById:k=>els[k]??=el(),createElement:el,querySelector:el};
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
let offline=false;
const mock={getFunctions(){},httpsCallable:(_,name)=>async data=>{
 if(offline)throw Error('offline');
 if(name==='kumoProgress')return {data:{lessons:[...data.lessons,5]}};
 await pause(80);
 return {data:require('../server/functions/bot')(data)};
}};
eval(fs.readFileSync(__dirname+'/../game.js','utf8').replace("import(sdk+'firebase-functions.js')","Promise.resolve(mock)")+`
;(async()=>{
 await pause(10);assert(cleared.includes(5));
 for(let j=0;j<6;j++){lesson(j);move(lessons[j][4]);assert(done);back();assert(!done)}
 chosen=19;start();move(90);await pause(750);assert.equal(hist.length,2);assert.equal($('botMode').textContent,'บอทบน Firebase');
 back();move(90);await pause(550);back();await pause(150);assert.equal(hist.length,0);
 offline=true;move(91);await pause(700);assert.equal(hist.length,2);assert.equal($('botMode').textContent,'บอทในเครื่อง');
 console.log('Lesson sync, 6 lessons, remote bot, stale response after undo, local fallback OK');
})()`)
