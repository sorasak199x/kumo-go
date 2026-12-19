// One isolated board per invocation. The client also verifies captures and superko.
export default function choose({n,b,history,passes,level}){
const seen=new Set(history);
function near(i){return [i%n?i-1:-1,i%n<n-1?i+1:-1,i-n,i+n].filter(j=>j>=0&&j<n*n)}
function group(a,i){let cells=new Set([i]),air=new Set;for(let j of cells)for(let k of near(j)){if(!a[k])air.add(k);else if(a[k]==a[i])cells.add(k)}return {cells,air}}
function trial(i,c){if(b[i])return 'จุดนี้มีหมากแล้ว ลองจุดว่างนะ';let a=b.slice(),taken=0;a[i]=c
for(let j of near(i))if(a[j]==3-c){let g=group(a,j);if(!g.air.size)for(let k of g.cells){a[k]=0;taken++}}
let g=group(a,i);if(!g.air.size)return 'ลงตรงนี้ไม่ได้ เพราะหมากของเราจะไม่มีลมหายใจและจับคู่ต่อสู้ไม่ได้'
if(taken&&seen.has(a.join('')))return 'กฎห้ามซ้ำตำแหน่ง ลองเดินที่อื่นก่อนจับกลับนะ'
return {a,taken,g}}
function candidates(c){let out=[];b.forEach((v,i)=>{if(v)return;let r=trial(i,c);if(typeof r=='string')return
let adj=near(i),own=adj.filter(j=>b[j]==c),enemy=adj.filter(j=>b[j]==3-c),safe=r.g.air.size>1,save=own.some(j=>group(b,j).air.size==1)&&safe,attack=enemy.some(j=>r.a[j]&&group(r.a,j).air.size==1),eye=own.length==adj.length,edge=Math.min(i%n,n-1-i%n,Math.floor(i/n),n-1-Math.floor(i/n)),space=!own.length&&!enemy.length
let score=r.taken*32+save*24+attack*9+(own.length>=2?2:0)+enemy.length*1.3+(safe?0:-19)-(eye?40:0)+(space?4:0)-Math.abs(edge-(n<13?2:3))*.8+Math.random()*2
out.push({i,r,score,why:r.taken?'จับหมากได้ '+r.taken+' เม็ด':save?'ช่วยกลุ่มที่เหลือลมหายใจเดียว':attack?'บีบกลุ่มคู่ต่อสู้ให้เหลือลมหายใจเดียว':own.length?'ต่อหมากกับกลุ่มของเรา':enemy.length?'เข้าประชิดหมากคู่ต่อสู้':'ขยายไปยังจุดว่างที่ยังไม่มีหมากติดกัน'})});return out.sort((a,b)=>b.score-a.score)}

const list=candidates(2);
let x=list[0];
if(!level&&Math.random()<.55)x=list[Math.floor(Math.random()*Math.min(9,list.length))];
if(!x||x.score<0||(passes&&history.length>n&&x.score<8))return {i:-1};
return {i:x.i,why:x.why};
};
