const $=id=>document.getElementById(id), board=$('board'),pop=$('pop')
const paths={learn:'M12 6Q7 2 2 5V20Q7 17 12 21Q17 17 22 20V5Q17 2 12 6V21',play:'M9 3H15L21 9V15L15 21H9L3 15V9ZM8 12H16M12 8V16',help:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M9 9A3 3 0 1 1 14 11L12 13V14M12 17v.1',on:'M11 4L6 9H2V15H6L11 20ZM15 9Q18 12 15 15M18 5Q24 12 18 19',off:'M11 4L6 9H2V15H6L11 20ZM16 9L22 15M22 9L16 15',undo:'M9 5L3 11L9 17M3 11H15Q22 11 20 19',reset:'M3 5V11H9M3 11A9 9 0 1 1 5 18',pass:'M5 5L15 12L5 19ZM19 5V19',hint:'M9 17Q9 15 7 13A7 7 0 1 1 17 13Q15 15 15 17ZM10 21H14',next:'M4 12H20M14 6L20 12L14 18',size:'M3 3H21V21H3ZM9 3V21M15 3V21M3 9H21M3 15H21'}
const icon=k=>'<svg class="ic" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
for(let [id,t] of Object.entries({learn:'บทเรียน',play:'เล่นกับครู',help:'',undo:'ย้อนตา',reset:'เริ่มใหม่',pass:'ผ่านตา'}))$(id).innerHTML=icon(id)+t
for(let i=0;i<125;i++){let x=i*12,h=45+Math.random()*100,y=450+Math.sin(x/1500*Math.PI)*240+Math.random()*70;$('trees').innerHTML+='<path transform="translate('+x+' '+y+') scale('+h/100+')" d="M0 -100L-14 -58 -7 -61 -23 -30 -13 -34 -30 0H30L13 -34 23 -30 7 -61 14 -58Z"/>'}
$('trees').innerHTML+='<path d="M0 470Q700 780 1500 470V600H0Z"/>'
let sound=true,ac
function audioIcon(){$('audioBtn').innerHTML=icon(sound?'on':'off')}
function tick(){if(!sound)return;try{ac??=new AudioContext();ac.resume();let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.frequency.value=760;o.frequency.exponentialRampToValueAtTime(270,t+.046);g.gain.setValueAtTime(.23,t);g.gain.exponentialRampToValueAtTime(.001,t+.075);o.connect(g).connect(ac.destination);o.start();o.stop(t+.08)}catch{}}
audioIcon()
const lessons=[
['จับหมากเม็ดแรก','จุดว่างที่ติดกับหมากทางบน ล่าง ซ้าย ขวา เรียกว่า “ลมหายใจ” ลองวางหมากดำบนจุดตัดที่ปิดลมหายใจสุดท้ายของหมากขาวตรงกลางดูสิ',[31,39,49,20,60],[40,21,59],41,'หมากขาวไม่มีลมหายใจเหลือ จึงถูกยกออกจากกระดาน จุดทแยงไม่นับเป็นลมหายใจนะ'],
['ช่วยหมากที่ถูกล้อม','หมากดำตรงกลางเหลือลมหายใจเดียว เรียกว่า “อาตาริ” ลองต่อหมากให้หนีออกไปได้',[40,21,56],[31,39,41,57],49,'หมากดำสองเม็ดใช้ลมหายใจร่วมกัน ตอนนี้มีทางออกถึงสามจุดแล้ว'],
['เชื่อมกลุ่มหมาก','หมากดำสองเม็ดในแถวกลางกำลังโดนบีบ ลองวางเพียงเม็ดเดียวให้ทั้งคู่กลายเป็นกลุ่มเดียวกัน',[39,41],[30,32,48,50],40,'เมื่อเชื่อมตรงกลาง หมากดำทั้งสามเม็ดจะใช้ลมหายใจร่วมกัน แม้ถูกบีบจากสองด้าน'],
['จับหมากเป็นกลุ่ม','หมากขาวสองเม็ดติดกันจึงใช้ลมหายใจร่วมกัน ลองหาจุดที่จับทั้งคู่ได้ในตาเดียว',[30,31,38,41,48],[39,40],49,'ปิดจุดสุดท้ายได้แล้ว หมากที่เชื่อมกันจะถูกจับพร้อมกันทั้งกลุ่ม'],
['ใช้ขอบกระดาน','ที่มุมกระดาน หมากมีเพื่อนบ้านเพียงสองด้าน ลองจับหมากขาวมุมซ้ายบนในตาเดียว',[1,20,50],[0,21,59],9,'ขอบกระดานไม่มีจุดตัดต่อออกไป จึงใช้หมากล้อมน้อยกว่าตรงกลาง'],
['สร้างสองห้อง','ช่องว่างที่ล้อมไว้ตรงกลางยาวสามจุด ลองแบ่งให้เป็นห้องแยกกันสองห้องเพื่อให้กลุ่มดำอยู่รอด',[29,30,31,32,33,38,42,47,48,49,50,51],[20,21,22,23,24,28,37,46,34,43,52,56,57,58,59,60],40,'ขาวลงในห้องหนึ่งไม่ได้ เพราะจะหมดลมหายใจก่อน ขณะที่ดำยังมีอีกห้อง จึงเป็นกลุ่มที่อยู่รอดแน่นอน']]
let n=9,b,idx=0,study=true,done=false,busy=false,hist=[],last=-1,mark=-1,cap,timer,passes,level=0,chosen=9,cleared=[]
try{cleared=JSON.parse(localStorage['kumoV1:'+window.kumoSession.uid]||'[]')}catch{}
const pos=i=>'ABCDEFGHJKLMNOPQRST'[i%n]+(n-Math.floor(i/n))
function near(i){return [i%n?i-1:-1,i%n<n-1?i+1:-1,i-n,i+n].filter(j=>j>=0&&j<n*n)}
function group(a,i){let cells=new Set([i]),air=new Set;for(let j of cells)for(let k of near(j)){if(!a[k])air.add(k);else if(a[k]==a[i])cells.add(k)}return {cells,air}}
function trial(i,c){if(b[i])return 'จุดนี้มีหมากแล้ว ลองจุดว่างนะ';let a=b.slice(),taken=0;a[i]=c
for(let j of near(i))if(a[j]==3-c){let g=group(a,j);if(!g.air.size)for(let k of g.cells){a[k]=0;taken++}}
let g=group(a,i);if(!g.air.size)return 'ลงตรงนี้ไม่ได้ เพราะหมากของเราจะไม่มีลมหายใจและจับคู่ต่อสู้ไม่ได้'
if(taken&&hist.some(h=>h.b.join('')==a.join('')))return 'กฎห้ามซ้ำตำแหน่ง ลองเดินที่อื่นก่อนจับกลับนะ'
return {a,taken,g}}
let generation=0,roundId=0;
function clear(){roundId++;generation++;clearTimeout(timer);b=Array(n*n).fill(0);cap=[0,0,0];passes=0;last=mark=-1;hist=[];busy=done=false}
function lesson(j){idx=j;study=true;n=9;clear();let l=lessons[j];l[2].forEach(i=>b[i]=1);l[3].forEach(i=>b[i]=2);render(l[1])}
function start(){study=false;n=chosen;clear();pop.close();render('เกมนี้ครูถือขาว คุณเริ่มก่อนนะ ลองเลือกมุมที่อยากล้อมเป็นพื้นที่ของตัวเองดู')}
function restart(){if(study)lesson(idx);else modal('เริ่มกระดานใหม่','เกมปัจจุบันจะเริ่มใหม่ในขนาดเดิม','เริ่มใหม่',start)}
function render(message){

$('learn').classList.toggle('selected',study);$('play').classList.toggle('selected',!study)
$('turn').textContent=done?study?'ผ่านบทเรียนแล้ว':'จบเกม':busy?'ครูกำลังคิด…':'ตาคุณ · หมากดำ'
document.querySelector('.dot').classList.toggle('white',busy)
$('size').innerHTML=icon('size')+n+' × '+n+' ﹀'
$('pass').disabled=done||busy;$('pass').style.display=study?'none':'';$('undo').disabled=!hist.length
$('tag').textContent=study?'บทที่ '+(idx+1)+' / '+lessons.length:level?'ขาว · ฝึกกลยุทธ์':'ขาว · มือใหม่'
$('count').textContent=study?'พื้นฐาน':'เดินแล้ว '+hist.length+' ตา'
$('title').textContent=study?lessons[idx][0]:done?'ผลการแข่งขัน':busy?'ตาครู · หมากขาว':'ประลองกับครูคุโมะ'
$('msg').textContent=message
$('action').innerHTML=icon(done?'next':'hint')+(done?study&&idx<5?'บทเรียนถัดไป':'เริ่มประลองใหม่':study?'ขอคำใบ้':'ขอคำแนะนำ')
$('action').disabled=busy;$('action').onclick=done?study&&idx<5?()=>lesson(idx+1):setup:hint
$('list').innerHTML=study?'<div class="row"><h2>เส้นทางฝึกฝน</h2><small>'+cleared.length+' / 6 บท</small></div><progress value="'+cleared.length+'" max="6"></progress>'+lessons.map((l,j)=>'<button class="entry '+(j==idx?'active ':'')+(cleared.includes(j)?'done':'')+'" onclick="lesson('+j+')"><i>'+(cleared.includes(j)?'✓':j+1)+'</i>'+l[0]+'<span>›</span></button>').join(''):'<h2>หมากที่จับได้</h2><p class="row"><span>คุณ (ดำ)　'+cap[1]+'</span><span>ครู (ขาว)　'+cap[2]+'</span></p><small>นับพื้นที่รวมหมากบนกระดาน ขาวได้แต้มชดเชย 6.5 แต้ม ผ่านติดกันสองครั้งเพื่อจบเกม เล่นจับหมากตายออกให้หมดก่อนนับ</small><button class="primary" onclick="setup()">ตั้งค่ากระดานใหม่</button>'
draw();window.chatUpdate?.()}
function draw(){let s='<svg id="grid" viewBox="0 0 '+(n+1)+' '+(n+1)+'">',dots=n==9?[2,6]:n<15?[3,n-4]:[3,(n-1)/2,n-4]
for(let i=1;i<=n;i++){s+='<path stroke="#54381e" stroke-width="'+(n>13?.044:.029)+'" d="M1 '+i+'H'+n+'M'+i+' 1V'+n+'"/><g fill="#724825" font-family="Arial" font-size="'+(n>13?.46:.31)+'" text-anchor="middle"><text x="'+i+'" y=".61">'+pos(i-1)[0]+'</text><text x=".46" y="'+(i+.12)+'">'+(n-i+1)+'</text></g>'}
for(let i of dots)for(let j of dots)s+='<circle cx="'+(i+1)+'" cy="'+(j+1)+'" r=".084" fill="#422915"/>'
if(!dots.includes((n-1)/2))s+='<circle cx="'+((n+1)/2)+'" cy="'+((n+1)/2)+'" r=".084" fill="#422915"/>'
board.innerHTML=s+'</svg>';b.forEach((c,i)=>{if(c||i==mark)stone(i,i==mark?'hint':(c==2?'white ':'')+(i==last?'last':''))})}
function stone(i,cls){let el=document.createElement('i'),d=100/(n+1);el.className='stone '+cls;
if(cls!=='ghost'){
 el.setAttribute?.('role','img');
 el.setAttribute?.('aria-label',(cls==='hint'?'คำใบ้':cls.includes('white')?'หมากขาว':'หมากดำ')+' '+pos(i)+(cls.includes('last')?' ตาล่าสุด':''));
}el.style.cssText='left:'+(i%n+1)*d+'%;top:'+(Math.floor(i/n)+1)*d+'%;width:'+d*.94+'%';board.append(el)}
function point(e){let r=board.getBoundingClientRect(),d=r.width/(n+1),x=Math.round((e.clientX-r.left)/d)-1,y=Math.round((e.clientY-r.top)/d)-1;return x<0||y<0||x>=n||y>=n?-1:y*n+x}
function unghost(){board.querySelector('.ghost')?.remove()}
board.onpointerleave=unghost;board.onpointermove=e=>{unghost();let i=point(e);if(e.pointerType=='mouse'&&!done&&!busy&&i>=0&&!b[i]&&i!=mark)stone(i,'ghost')}
board.onclick=e=>{let i=point(e);if(i>=0&&!done&&!busy)move(i)}
function save(){hist.push({b,last,cap:cap.slice(),passes})}
function apply(i,c,r,reason=""){save();hist[hist.length-1].move={i,c,reason,taken:r?.taken||0};mark=-1;last=i;if(i<0){passes++;return}passes=0;b=r.a;cap[c]+=r.taken;tick()}
function move(i){let r=trial(i,1);if(typeof r=='string')return $('msg').textContent=r
if(study&&i!=lessons[idx][4]){let target=[40,40,39,40,0,39][idx],a=group(r.a,target).air.size
return $('msg').textContent=pos(i)+' ยังไม่ตรงโจทย์ '+(idx==2?'ลองหาจุดที่อยู่ติดกับหมากดำทั้งสองเม็ด':idx==5?'ลองแบ่งช่องว่างให้ซ้ายกับขวาแยกจากกัน':(idx==1?'ดำ':'ขาว')+' ยังเหลือลมหายใจ '+a+' จุด ลองอีกครั้งนะ')}
apply(i,1,r);if(study){done=true;if(!cleared.includes(idx))cleared.push(idx);try{localStorage['kumoV1:'+window.kumoSession.uid]=JSON.stringify(cleared)}catch{}syncLessons();render(lessons[idx][5])}else respond()}
function back(){generation++;if(!hist.length)return;clearTimeout(timer);let h=hist.splice(study?0:Math.floor((hist.length-1)/2)*2)[0];({b,last,cap,passes}=h);busy=done=false;mark=-1;render(study?lessons[idx][1]:'กลับมาที่ตาของคุณ ลองเดินอีกทางได้เลย')}
function candidates(c){let out=[];b.forEach((v,i)=>{if(v)return;let r=trial(i,c);if(typeof r=='string')return
let adj=near(i),own=adj.filter(j=>b[j]==c),enemy=adj.filter(j=>b[j]==3-c),safe=r.g.air.size>1,save=own.some(j=>group(b,j).air.size==1)&&safe,attack=enemy.some(j=>r.a[j]&&group(r.a,j).air.size==1),eye=own.length==adj.length,edge=Math.min(i%n,n-1-i%n,Math.floor(i/n),n-1-Math.floor(i/n)),space=!own.length&&!enemy.length
let score=r.taken*32+save*24+attack*9+(own.length>=2?2:0)+enemy.length*1.3+(safe?0:-19)-(eye?40:0)+(space?4:0)-Math.abs(edge-(n<13?2:3))*.8+Math.random()*2
out.push({i,r,score,why:r.taken?'จับหมากได้ '+r.taken+' เม็ด':save?'ช่วยกลุ่มที่เหลือลมหายใจเดียว':attack?'บีบกลุ่มคู่ต่อสู้ให้เหลือลมหายใจเดียว':own.length?'ต่อหมากกับกลุ่มของเรา':enemy.length?'เข้าประชิดหมากคู่ต่อสู้':'ขยายไปยังจุดว่างที่ยังไม่มีหมากติดกัน'})});return out.sort((a,b)=>b.score-a.score)}
function hint(){if(study){mark=lessons[idx][4];$('msg').textContent='ลองแตะวงเขียวที่ '+pos(mark)+' แล้วสังเกตว่ากลุ่มหมากเปลี่ยนไปอย่างไร'}else{let x=candidates(1)[0];if(!x||x.score<0)return $('msg').textContent='ลองผ่านตา ถ้ายังมีหมากตายในพื้นที่ให้จับออกก่อนนะ';mark=x.i;$('msg').textContent='ลอง '+pos(mark)+' เพื่อ'+x.why+' หลังเดินจะมีลมหายใจ '+x.r.g.air.size+' จุด'}draw()}
function skip(){if(study||busy||done)return;apply(-1,1);respond()}
function respond(){if(passes>=2)return finish();busy=true;render('สังเกตว่าหมากขาวจะตอบตรงไหน');const token=++generation;
timer=setTimeout(async()=>{
let x;
try{
 if(Date.now()<retryBot||hist.length>800)throw Error('local');
 const answer=await cloudCall('kumoMove',{n,b,level,passes,history:hist.map(h=>h.b.join(''))},4800);
 if(token!==generation)return;
 if(!Number.isInteger(answer.i)||answer.i< -1||answer.i>=b.length)throw Error('move');
 if(answer.i>=0){
   const r=trial(answer.i,2);
   if(typeof r==='string')throw Error('illegal');
   x={i:answer.i,r,why:answer.why,score:Infinity};
 }
 $('botMode').textContent='ประมวลผลบน Cloudflare';
}catch{
 if(token!==generation)return;
 retryBot=Date.now()+60000;
 $('botMode').textContent='ประมวลผลในเครื่อง';
 let list=candidates(2);x=list[0];if(!level&&Math.random()<.55)x=list[Math.floor(Math.random()*Math.min(9,list.length))]
}
busy=false;if(!x||x.score<0||(passes&&hist.length>n&&x.score<8)){apply(-1,2,null,'ยังไม่เห็นจุดที่คุ้มจะเดินเพิ่ม');if(passes>=2)return finish();return render('ครูขอผ่านนะ ถ้าพอใจกับพื้นที่ กดผ่านตาเพื่อจบเกม')}
apply(x.i,2,x.r,x.why);let danger=b.findIndex((c,i)=>c==1&&group(b,i).air.size==1);render('ครูเดิน '+pos(x.i)+' '+(danger>=0?'ระวัง! กลุ่มดำที่ '+pos(danger)+' เหลือลมหายใจเดียว':x.why+' ลองมองหาจุดที่คุณอยากป้องกัน'))},520)}
function finish(){done=true;let score=[0,0,6.5],seen=new Set;b.forEach((c,i)=>{if(c){score[c]++;return}if(seen.has(i))return;let region=new Set([i]),border=new Set;for(let j of region){seen.add(j);for(let k of near(j))if(b[k])border.add(b[k]);else region.add(k)}if(border.size==1)score[[...border][0]]+=region.size});render('ดำ '+score[1]+' · ขาว '+score[2]+' (รวมแต้มชดเชย) '+(score[1]>score[2]?'คุณ':'ครู')+'ชนะ '+Math.abs(score[1]-score[2])+' แต้ม')}
function modal(title,body,btn,fn){pop.innerHTML='<div class="row"><h2>'+title+'</h2><button aria-label="ปิด" onclick="pop.close()">✕</button></div><p>'+body+'</p><button class="primary">'+btn+'</button>';pop.lastElementChild.onclick=fn;pop.showModal()}
function setup(){let size=study?9:n;modal('เล่นกับครู','เลือกขนาดกระดาน<div id="sizes"></div><p>ระดับการฝึก <select id="level"><option value="0">มือใหม่</option><option value="1">ฝึกกลยุทธ์</option></select></p><small>คุณเล่นสีดำ เริ่มเกมใหม่จะแทนที่กระดานเดิม</small>','เริ่มเล่น',()=>{chosen=size;level=+$('level').value;start()});$('level').value=level;for(let j=9;j<=19;j+=2){let el=document.createElement('button');el.textContent=j+' × '+j;el.classList.toggle('active',j==size);el.onclick=()=>{pop.querySelector('.active')?.classList.remove('active');el.classList.add('active');size=j};$('sizes').append(el)}}
function guide(){modal('วิธีเล่นหมากล้อม','แตะจุดตัดเพื่อวางหมาก ดำเดินก่อน สลับกับขาวคนละเม็ด หมากที่ติดกันตามเส้นถือว่าเป็นกลุ่มเดียวกัน<p>ล้อมจุดว่างที่ติดกลุ่มคู่ต่อสู้ให้ครบทุกด้านเพื่อจับ ห้ามเดินจนกลุ่มตัวเองไม่มีลมหายใจ เว้นแต่จะจับอีกฝ่ายได้ และห้ามทำให้กระดานซ้ำตำแหน่งเดิม</p><p>ในโหมดประลอง พยายามล้อมพื้นที่ให้มากกว่าอีกฝ่าย จับหมากตายออกก่อนผ่านติดกันสองตา ระบบนับหมากที่เหลือและจุดว่างที่ล้อมไว้ สีขาวได้เพิ่ม 6.5 แต้ม</p>','เข้าใจแล้ว',()=>pop.close())}

let retryBot=0;
async function kumoAPI(data,timeout=40000){
 if(location.hostname.endsWith('.github.io'))throw Error('STATIC_HOST');
 let token,r,body;
 try{token=await window.kumoSession.token()}catch{throw Error('SESSION')}
 const controller=new AbortController();
 const deadline=setTimeout(()=>controller.abort(),timeout);
 try{
   r=await fetch('/api/kumo',{method:'POST',redirect:'error',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(data),signal:controller.signal});
   body=await r.json();
 }catch{
   throw Error(controller.signal.aborted?'CLIENT_TIMEOUT':r?'EDGE_'+r.status:'CLIENT_NETWORK');
 }finally{clearTimeout(deadline)}
 if(!r.ok||!body||typeof body!=='object')throw Error(body?.error||'EDGE_'+r.status);
 return body;
}
async function progress(lessons){
 const {app,sdk,uid}=window.kumoSession;
 const fs=await import(sdk+'firebase-firestore.js');
 const db=fs.getFirestore(app),ref=fs.doc(db,'kumoProgress',uid);
 return fs.runTransaction(db,async tx=>{
   const snap=await tx.get(ref);
   const saved=snap.data()?.lessons||[];
   const merged=[...new Set([...saved,...lessons])].sort((a,b)=>a-b);
   if(merged.length>saved.length)tx.set(ref,{lessons:merged});
   return {lessons:merged};
 });
}
async function cloudCall(name,data,timeout=10000){
 let alarm;
 try{
   return await Promise.race([
     name==='kumoProgress'?progress(data.lessons):kumoAPI({action:'move',...data},timeout),
     new Promise((_,reject)=>{alarm=setTimeout(()=>reject(Error('timeout')),timeout)})
   ]);
 }finally{clearTimeout(alarm)}
}
let syncing=false, pendingSync=false;
async function syncLessons(){
 if(syncing){pendingSync=true;return}
 syncing=true;
 $('cloudState').textContent='กำลังซิงก์บทเรียน…';
 try{
   const result=await cloudCall('kumoProgress',{lessons:[...cleared]});
   if(!Array.isArray(result.lessons))throw Error('format');
   const merged=[...new Set([...cleared,...result.lessons])].filter(v=>Number.isInteger(v)&&v>=0&&v<6);
   if(merged.length!==cleared.length){
     cleared=merged;
     try{localStorage['kumoV1:'+window.kumoSession.uid]=JSON.stringify(cleared)}catch{}
     if(study)render($('msg').textContent);
   }
   $('cloudState').textContent='ซิงก์บทเรียนแล้ว';
 }catch{
   $('cloudState').textContent='ยังไม่ซิงก์ · ลองอีกครั้ง';
 }finally{
   syncing=false;
   if(pendingSync){pendingSync=false;syncLessons()}
 }
}
$('cloudState').onclick=syncLessons;
window.addEventListener('online',()=>{retryBot=0;syncLessons()});
lesson(0);
syncLessons();
