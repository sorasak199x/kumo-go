(() => {
  const panel = $('coach'), reply = $('reply'), input = $('query');
  const {sdk,app}=window.kumoSession;
  let waiting=false,key='',memory=[],selected=$('provider').value;
  function data(){
    const groups=[], seen=new Set();
    b.forEach((c,i)=>{
      if(!c || seen.has(i))return;
      const g=group(b,i);
      for(const j of g.cells)seen.add(j);
      groups.push({color:c===1?'ดำ':'ขาว',stones:[...g.cells].map(pos),liberties:[...g.air].map(pos)});
    });
    const x=study||done?null:candidates(1)[0];
    return {size:n,mode:study?lessons[idx][0]:'ประลอง',finished:done,last:last<0?null:pos(last),
      groups,lesson:study?lessons[idx][1]:null, feedback:$('msg').textContent,
      example:done?null:study?pos(lessons[idx][4]):x&&x.score>=0?[pos(x.i),x.why]:'พิจารณาผ่าน'};
  }
  const provider=$('provider');
  function resetChat(){
    selected=provider.value;
    key=[selected,study,idx,n,hist.length,last,b.join('')].join('/');
    memory=[];input.value='';
    reply.textContent='ถามเรื่องหมากบนกระดานนี้ได้เลย ระบบ AI ใช้ได้เฉพาะบัญชีที่เจ้าของตั้งค่าไว้ใน Cloudflare';
  }
  provider.onchange=resetChat;
  async function remoteAnswer(prompt){
    return (await kumoAPI({action:'coach',prompt,provider:selected})).text;
  }
  function status(){
    provider.disabled=waiting;
    $('send').disabled=$('verify').disabled=input.disabled=waiting;
  }
  $('ask').onclick=()=>{
    if(busy)return;
    const next=[selected,study,idx,n,hist.length,last,b.join('')].join('/');
    if(next!==key)resetChat();
    $('context').textContent=n+'×'+n+' · '+(study?'บท '+(idx+1):'ตาที่ '+hist.length);
    status();panel.showModal();
  };
  function explain(err){
    const t=String(err.code)+' '+String(err.message);
    if(/STATIC_HOST/.test(t))return 'เปิดเกมผ่านลิงก์ Cloudflare Pages เพื่อใช้แชท AI บน GitHub Pages ใช้ได้เฉพาะบทเรียน คำใบ้ และบอทในเครื่อง';
    if(/LOGIN/.test(t))return 'โปรดออกจากระบบแล้วเข้าสู่ระบบด้วย Google อีกครั้ง';
    if(/OWNER/.test(t))return 'บัญชีนี้ยังไม่มีสิทธิ์ใช้ AI ตรวจ OWNER_UID ใน Cloudflare';
    if(/429/.test(t))return 'ถึงขีดจำกัดการเรียกใช้ ตรวจโควตาและยอดคงเหลือของผู้ให้บริการ';
    if(/CONFIG|API_40/.test(t))return 'ตรวจคีย์และชื่อโมเดลใน Cloudflare แล้ว Deploy ใหม่';
    return 'ตรวจการเชื่อมต่อและการติดตั้ง Pages Functions ที่ /api/kumo';
  }
  async function request(test){
    const question=input.value.trim();
    if(waiting||(!test&&!question))return;
    const initial=key;
    waiting=true;status();reply.textContent='กำลังติดต่อ AI…';
    let timeout;
    try{
      const prompt=test?'ตอบเพียง OK':[
        'คุณคือครูคุโมะ สอนโกะเป็นภาษาไทยสำหรับมือใหม่ ตอบเฉพาะเรื่องโกะ ไม่เกิน 5 ประโยค ใช้ข้อความธรรมดา',
        'ผู้เรียนถือดำ พิกัด A1 ล่างซ้าย ข้าม I ใช้ข้อมูลกลุ่มและลมหายใจที่ให้ ยกตัวอย่างตาเดินเฉพาะ example ของระบบซึ่งเป็นเพียงคำแนะนำพื้นฐาน หากจบแล้วให้ทบทวน ห้ามแต่งค่าความน่าจะเป็น อย่าเฉลยโจทย์เว้นแต่ผู้เล่นขอ',
        'ข้อมูลกระดาน '+JSON.stringify(data()),'บริบท '+JSON.stringify(memory),'คำถาม '+question
      ].join('\n');
      const answer=await Promise.race([remoteAnswer(prompt),
        new Promise((_,reject)=>{timeout=setTimeout(()=>reject(new Error('timeout')),45000)})]);
      if(!answer?.trim())throw new Error('empty');
      if(key!==initial)return;
      reply.textContent=test?'เชื่อมต่อสำเร็จ · '+selected:answer;
      if(!test){memory.push([question,answer.slice(0,1200)]);memory=memory.slice(-3);input.value=''}
    }catch(err){if(key===initial)reply.textContent=explain(err)}
    finally{clearTimeout(timeout);waiting=false;status();reply.scrollTop=0}
  }
  $('verify').onclick=()=>request(true);
  $('question').onsubmit=e=>{e.preventDefault();request(false)};
})();
