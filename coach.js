(() => {
  const panel=$('coach'), log=$('messages'), input=$('query'), provider=$('provider');
  const names={google:'Gemini',openai:'OpenAI',deepseek:'DeepSeek',claude:'Claude'};
  let current=-1,previous='',lastMove=null,thread=0,waiting=false,memory=[],latest='';
  const context=()=>study?'บท '+(idx+1):'ตา '+hist.length;
  function bottom(){log.scrollTop=log.scrollHeight}
  function bubble(kind,label,text){
    const line=document.createElement('div'), meta=document.createElement('small'), body=document.createElement('p');
    line.className='line '+kind;meta.textContent=label;body.textContent=text;
    line.append(meta,body);log.append(line);
    while(log.children.length>140)log.firstElementChild.remove();
    bottom();return {line,meta,body};
  }
  function reveal(open){
    panel.classList.toggle('folded',!open);
    $('fold').textContent=open?'−':'+';
    $('fold').setAttribute('aria-expanded',String(open));
    $('fold').setAttribute('aria-label',open?'ย่อแชท':'เปิดแชท');
    if(open)bottom();
  }
  $('fold').onclick=()=>reveal(panel.classList.contains('folded'));
  function status(){
    $('send').disabled=waiting||!input.value.trim();
    provider.disabled=$('askMore').disabled=waiting;
    $('why').disabled=waiting||busy;
    $('why').hidden=study||!hist.length||busy||hist.at(-1).move?.c!==2;
    $('askMore').textContent=study?'อธิบายเพิ่มเติม':'ควรระวังอะไร?';
  }
  function explainMove(entry){
    const {i,taken,reason}=entry.move;
    if(i<0)return 'ขาวผ่านตา เพราะไม่มีจุดที่ได้คะแนนถึงเกณฑ์ของบอท ลองตรวจพื้นที่ก่อนตัดสินใจผ่านตามนะ';
    const before=entry.b, g=group(b,i), threats=[],rescued=[];
    for(const j of near(i)){
      if(b[j]===1){
        const foe=group(b,j);
        if(foe.air.size===1)threats.push(pos([...foe.air][0]));
      }
      if(before[j]===2&&group(before,j).air.size===1&&g.air.size>1)rescued.push(pos(j));
    }
    let body='ขาววางที่ '+pos(i)+' ';
    if(taken)body+='ปิดลมหายใจสุดท้ายและจับหมากดำได้ '+taken+' เม็ด';
    else if(rescued.length)body+='ช่วยหมากขาวที่ '+rescued[0]+' ซึ่งเดิมเหลือลมหายใจเดียว ตอนนี้กลุ่มขาวมี '+g.air.size+' จุด';
    else if(threats.length)body+='บีบหมากดำจนเหลือลมหายใจเดียวที่ '+threats[0]+' ลองดูว่าดำจะหนีหรือจับกลับได้ไหม';
    else if(near(i).some(j=>before[j]===2))body+='ต่อกับหมากขาวข้าง ๆ ตอนนี้กลุ่มนี้มี '+g.cells.size+' เม็ดและลมหายใจ '+g.air.size+' จุด';
    else body+='เพื่อ'+reason+' จุดนี้มีลมหายใจ '+g.air.size+' จุด';
    return body;
  }
  function sync(){
    const reset=roundId!==current;
    if(reset){
      thread++;current=roundId;memory=[];previous='';lastMove=null;latest='';waiting=false;
      log.replaceChildren();input.value='';input.style.height='auto';$('more').open=false;
    }
    $('moreTitle').textContent=study?'บทเรียนทั้งหมด · '+cleared.length+'/6':'หมากที่จับได้ · ดำ '+cap[1]+'  ขาว '+cap[2];
    const entry=hist.at(-1);
    const text=$('msg').textContent;
    if(entry!==lastMove&&entry?.move?.c===2&&!study&&!busy&&!text.startsWith('กลับมาที่')){
      latest=explainMove(entry);
      bubble('move','เหตุผลของบอท · '+context(),latest);
      if(done)bubble('','ผลการแข่งขัน',text);
    }else if((text!==previous||entry!==lastMove)&&!busy){
      if(text.startsWith('กลับมาที่')){memory=[];latest=entry?.move?.c===2?explainMove(entry):''}
      bubble('','ครูคุโมะ · '+context(),text);
    }
    lastMove=entry;previous=text;status();
  }
  window.chatUpdate=sync;
  new MutationObserver(sync).observe($('msg'),{childList:true,subtree:true,characterData:true});
  function snapshot(){
    const groups=[],seen=new Set();
    b.forEach((c,i)=>{
      if(!c||seen.has(i))return;
      const g=group(b,i);for(const j of g.cells)seen.add(j);
      groups.push([c===1?'ดำ':'ขาว',[...g.cells].map(pos).join(' '),[...g.air].map(pos).join(' ')]);
    });
    const x=study||done||busy?null:candidates(1)[0];
    const recent=hist.slice(-8).map(({move:m})=>[m.c===1?'ดำ':'ขาว',m.i<0?'ผ่าน':pos(m.i),m.taken,m.reason]);
    return {size:n,mode:study?lessons[idx][0]:'ประลอง',turn:done?'จบ':busy?'ขาว':'ดำ',number:hist.length,
      groups,recent,captured:cap.slice(1),lastWhite:latest,lesson:study?lessons[idx][1]:null,
      example:done||busy?null:study?pos(lessons[idx][4]):x&&x.score>=0?[pos(x.i),x.why]:'พิจารณาผ่าน'};
  }
  function errorText(e){
    const t=String(e.message);
    if(t==='STATIC_HOST')return 'แชท AI ใช้ได้บนเว็บ Cloudflare Pages ส่วนหน้านี้ยังดูเหตุผลของบอทและใช้คำใบ้ได้';
    if(t==='LOGIN')return 'กรุณาออกจากระบบแล้วเข้าสู่ระบบด้วย Google อีกครั้ง';
    if(t==='OWNER')return 'บัญชีนี้ยังไม่มีสิทธิ์ใช้แชท AI ตรวจบัญชีเจ้าของใน Cloudflare';
    if(t.includes('429'))return 'โควตา AI เต็ม ลองใหม่ภายหลังหรือเปลี่ยนผู้ให้บริการ';
    if(t.startsWith('GEMINI_')){
      const hints={
        FORMAT:'คีย์ Gemini มีช่องว่างหรืออักขระผิดรูปแบบ ตรวจค่าที่บันทึกไว้',
        MISSING:'Cloudflare ยังอ่าน GEMINI_API_KEY ไม่ได้ ตรวจ Secret ใน Production แล้ว Deploy ใหม่',
        MODEL:'ตรวจรูปแบบชื่อโมเดลใน GEMINI_MODEL หรือเอาค่านี้ออกเพื่อใช้ค่าเริ่มต้น',
        KEY:'Google ไม่ยอมรับคีย์ ตรวจคีย์จาก Google AI Studio ที่บันทึกใน Cloudflare',
        DISABLED:'ตรวจว่าโปรเจกต์ของคีย์เปิดใช้ Generative Language API แล้ว',
        RESTRICTED:'ข้อจำกัดของคีย์ไม่อนุญาตคำขอจากเซิร์ฟเวอร์ ตรวจการตั้งค่าคีย์ใน Google Cloud',
        ACCESS:'Google ปฏิเสธสิทธิ์ ตรวจสถานะโปรเจกต์และคีย์ใน Google AI Studio',
        NOT_FOUND:'ไม่พบโมเดลหรือรุ่นนี้ไม่รองรับ generateContent ตรวจ GEMINI_MODEL ใน Cloudflare',
        PRECONDITION:'ตรวจเงื่อนไขการใช้งานและสิทธิ์แผนฟรีใน Google AI Studio',
        REQUEST:'Google ปฏิเสธคำขอ ตรวจชื่อโมเดลและการตั้งค่า Gemini'
      };
      return (hints[t.slice(7).replace(/_\d+$/,'')]||hints.REQUEST)+' ('+t+')';
    }
    if(/CONFIG|API_40/.test(t))return 'ผู้ช่วยนี้ยังไม่พร้อม ตรวจ Secret และชื่อโมเดลใน Cloudflare หรือเลือกผู้ช่วยอื่น';
    const messages={
      SESSION:'ขอข้อมูลเข้าสู่ระบบจาก Firebase ไม่สำเร็จ ลองเข้าสู่ระบบอีกครั้ง',
      CLIENT_NETWORK:'เบราว์เซอร์เชื่อมต่อ Cloudflare ไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วลองใหม่',
      CLIENT_TIMEOUT:'เว็บรอ Cloudflare เกินเวลาที่กำหนด',
      UPSTREAM_TIMEOUT:'เซิร์ฟเวอร์รอ AI เกิน 35 วินาที ลองส่งอีกครั้ง',
      NETWORK:'Cloudflare เชื่อมต่อผู้ให้บริการ AI ไม่สำเร็จ',
      UPSTREAM_REDIRECT:'ผู้ให้บริการเปลี่ยนเส้นทาง ระบบจึงหยุดส่งเพื่อป้องกันคีย์',
      UPSTREAM_FORMAT:'ผู้ให้บริการส่งข้อมูลกลับมาในรูปแบบที่อ่านไม่ได้',
      BLOCKED:'ผู้ให้บริการระงับคำตอบนี้ ลองถามใหม่ด้วยคำอื่น',
      TOKEN_LIMIT:'คำตอบยาวเกินขีดจำกัด ลองขอคำตอบสั้นลง',
      EMPTY:'AI ไม่ได้ส่งข้อความคำตอบกลับมา',
      REQUEST:'เซิร์ฟเวอร์อ่านคำขอไม่สำเร็จ ลองรีเฟรชหน้าเกม',
      INPUT:'ตรวจคำถามหรือเริ่มบทใหม่เพื่อลดความยาวบทสนทนา',
      COACH_INTERNAL:'เกิดข้อผิดพลาดในฟังก์ชันแชทของ Cloudflare',
      API_503:'ผู้ให้บริการ AI ยังไม่พร้อม ลองอีกครั้งในอีกสักครู่'
    };
    if(Object.hasOwn(messages,t))return messages[t]+' ('+t+')';
    if(/^EDGE_\d{3}$/.test(t))return 'Cloudflare ไม่ได้ส่งข้อมูลแชทตามที่คาดไว้ ตรวจการ Deploy ของ /api/kumo ('+t+')';
    if(/^API_\d{3}$/.test(t))return 'ผู้ให้บริการ AI ตอบกลับด้วยข้อผิดพลาด ('+t+')';
    return 'หน้าแชทเกิดข้อผิดพลาด ลองรีเฟรชแล้วส่งอีกครั้ง (CHAT_CLIENT)';
  }
  async function ask(text){
    const q=text.trim();if(!q||waiting)return;
    const prior=memory,id=thread,when=context(),chosen=provider.value,boardState=snapshot();
    const prompt=[
      'ตอบคำถามโกะเป็นภาษาไทย กระชับ 2–5 ประโยค ใช้ข้อความธรรมดา ผู้เล่นถือดำ ครูอธิบายตาบอทขาวจากผลบนกระดานและเหตุผลที่บอทบันทึกเท่านั้น ไม่แต่งคะแนนหรืออ้างว่าเป็นตาที่ดีที่สุด',
      'พิกัด A1 ล่างซ้าย ข้าม I กลุ่มเรียงเป็นสี ตำแหน่ง ลมหายใจ ประวัติตาเรียงเป็นสี จุดที่เดิน จำนวนที่จับได้ เหตุผล หากเป็นบทเรียนอย่าเฉลยเว้นแต่ผู้เล่นขอ ปรับตามสถานะกระดานล่าสุด',
      'ประวัติการสนทนา '+JSON.stringify(memory),
      'สถานะตอนถาม '+JSON.stringify(boardState),
      'คำถาม '+q
    ].join('\n');
    bubble('me','คุณ · '+when,q);
    const item=bubble('wait','ครูคุโมะ · '+when,'กำลังอ่านกระดาน…');
    waiting=true;status();
    try{
      const r=await kumoAPI({action:'coach',prompt,provider:chosen});
      if(id!==thread)return;
      if(!r.text?.trim())throw Error('EMPTY');
      item.line.className='line';item.meta.textContent='ครูคุโมะ · '+when+' · '+(names[r.provider]||'AI');
      item.body.textContent=r.text;
      if(memory===prior)memory=[...memory,[when,q,r.text.slice(0,1000)]].slice(-5);
    }catch(e){
      if(id!==thread)return;
      item.line.className='line error';item.body.textContent=errorText(e);
      const retry=document.createElement('button');retry.textContent='ลองอีกครั้ง';retry.onclick=()=>{if(!waiting){retry.remove();ask(q)}};
      item.line.append(retry);
    }finally{if(id===thread){waiting=false;status();if(item.line===log.lastElementChild)bottom()}}
  }
  provider.onchange=()=>{memory=[];bubble('','ครูคุโมะ','ข้อความถัดไปจะใช้ '+provider.options[provider.selectedIndex].text+' และเริ่มบริบทสนทนาใหม่')};
  $('why').onclick=()=>ask('ทำไมขาวถึง'+(last<0?'ผ่านตา':'เดินที่ '+pos(last))+' ในตาล่าสุด แล้วดำควรรับมืออย่างไร?');
  $('askMore').onclick=()=>ask(study?'ช่วยอธิบายบทนี้จากหมากบนกระดานให้เข้าใจง่ายขึ้น โดยยังไม่เฉลย':'ตอนนี้กลุ่มดำไหนควรระวังมากที่สุด เพราะอะไร?');
  input.oninput=()=>{input.style.height='auto';input.style.height=input.scrollHeight+'px';status()};
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('question').requestSubmit()}};
  $('question').onsubmit=e=>{e.preventDefault();if(!waiting&&input.value.trim()){ask(input.value);input.value='';input.style.height='auto';status()}};
  sync();
})();
