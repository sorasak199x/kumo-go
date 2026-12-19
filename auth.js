(async()=>{
 const el=id=>document.getElementById(id),button=el('signin'),notice=el('notice');
 const sdk='https://www.gstatic.com/firebasejs/13.5.1/';
 if(typeof firebaseConfig==='undefined'||!['apiKey','authDomain','projectId','appId'].every(k=>firebaseConfig[k]?.trim())){
   notice.textContent='ผู้ดูแลต้องกรอกค่าเว็บ Firebase ทั้ง 4 ช่องใน firebase-config.js ก่อน';return
 }
 let session='';
 try{
  const [base,sign]=await Promise.all([import(sdk+'firebase-app.js'),import(sdk+'firebase-auth.js')]);
  const app=base.initializeApp(firebaseConfig),auth=sign.getAuth(app);
  button.onclick=async()=>{
   button.disabled=true;notice.textContent='กำลังเข้าสู่ระบบ…';
   try{await sign.signInWithPopup(auth,new sign.GoogleAuthProvider())}
   catch(err){
    notice.textContent=({'auth/unauthorized-domain':'เพิ่มโดเมน '+location.hostname+' ใน Authentication → Settings → Authorized domains','auth/popup-blocked':'เปิดใน Chrome หรือ Safari และอนุญาตป๊อปอัป','auth/operation-not-allowed':'เปิด Google ใน Authentication → Sign-in method','auth/popup-closed-by-user':'ปิดหน้าต่างลงชื่อเข้าใช้แล้ว ลองอีกครั้งได้'})[err.code]||'เข้าสู่ระบบไม่สำเร็จ ตรวจ Firebase Web config และอินเทอร์เน็ต '+(err.code||'');
   }finally{button.disabled=false}
  };
  el('logout').onclick=()=>sign.signOut(auth).catch(()=>alert('ออกจากระบบไม่สำเร็จ กรุณาลองใหม่'));
  sign.onAuthStateChanged(auth,user=>{
    if(session&&session!==user?.uid){el('game').hidden=true;location.reload();return}
    if(!user){notice.textContent='ลงชื่อเข้าใช้เพื่อเริ่มฝึกหมากล้อม';button.disabled=false;return}
    if(session)return;
    session=user.uid;
    window.kumoSession={app,uid:user.uid,sdk,token:()=>user.getIdToken()};
    el('uid').textContent='UID ของคุณ • '+user.uid;
    el('account').textContent=user.email||'Google';
    const load=file=>new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=file;script.onload=resolve;script.onerror=reject;document.body.append(script)});
    load('game.js').then(()=>load('coach.js')).then(()=>{
      if(auth.currentUser?.uid!==session)return;
      el('gate').hidden=true;el('game').hidden=false
    }).catch(()=>{notice.textContent='โหลดเกมไม่สำเร็จ ตรวจไฟล์ game.js และ coach.js แล้วรีเฟรช'});
  });
 }catch{notice.textContent='เชื่อมต่อ Firebase ไม่สำเร็จ ตรวจอินเทอร์เน็ตและ firebase-config.js แล้วรีเฟรช'}
})();
