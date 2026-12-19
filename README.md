# Kumo Go บน Firebase Spark และ Cloudflare Pages Free

ชุดนี้เป็นทางเลือกใหม่สำหรับโปรเจกต์ Firebase kumo-go ของคุณ ใช้ Google Login กับ Firestore ของเดิม ส่วนไฟล์เว็บ บอท และตัวกลางแชทอยู่ที่ Cloudflare Pages ไม่ต้องใช้ Firebase Functions, Blaze, reCAPTCHA หรือคำสั่ง deploy.sh เดิม โควตา Cloudflare กับ Firebase แยกกัน ค่าบริการ AI ขึ้นอยู่กับบัญชีผู้ให้บริการ

## 1 • จากหน้า Firestore ที่เปิดอยู่

- ตรวจชื่อโปรเจกต์ Kumo Go และฐานข้อมูล (default) ไม่ต้องสร้างคอลเลกชัน
- กด Rules ข้าง Data สำรองกฎเดิมไว้ก่อน เปิดไฟล์ firestore.rules ใน repository ด้วยโปรแกรมอ่านข้อความ คัดลอกทั้งไฟล์
- ถ้าเป็นฐานข้อมูลใหม่สำหรับเกมอย่างเดียวและมีกฎเริ่มต้นเท่านั้น ให้แทนกฎเดิมแล้ว Publish ถ้ามีข้อมูลหรือกฎของแอปอื่น ให้รวมเฉพาะฟังก์ชันและ match ของเกมไว้ใน match /databases/{database}/documents ระวังกฎกว้างที่ให้คนอื่นเข้าถึงทุกเอกสาร อย่าแก้โปรเจกต์ fable-novel
- กฎต้นแบบให้ผู้ใช้ Google อ่านและเพิ่มบทที่ผ่านใน kumoProgress/{uid} ของตัวเองได้เท่านั้น ตรวจทานก่อนเปิดให้คนจำนวนมากใช้

## 2 • ตรวจ Google Login

- Firebase Console → Authentication → Sign-in method → Google ต้องเป็น Enabled ถ้ายังไม่เปิดให้เลือก Google เปิด Enable เลือกอีเมลสนับสนุนและ Save
- firebase-config.js ใส่ค่าเว็บของ kumo-go ไว้แล้ว ห้ามใส่คีย์ AI หรือไฟล์ Service Account ใน GitHub

## 3 • ใช้ repository เดิม sorasak199x/kumo-go

- ไฟล์เว็บอยู่ที่รากของ main เพื่อรักษาลิงก์ GitHub Pages สำหรับบทเรียน บอทในเครื่อง และการซิงก์บทเรียนผ่าน Firestore เมื่อเผยแพร่กฎแล้ว แชท AI และบอทเซิร์ฟเวอร์ใช้โดเมน Cloudflare
- npm run build คัดลอกเฉพาะไฟล์เว็บไปยัง public ส่วน functions/api/kumo.js ใช้บน Cloudflare Pages เท่านั้น
- สำหรับทดสอบในเครื่อง ใช้ Node.js 22 หรือใหม่กว่า รัน npm ci ตามด้วย npm test และ npm run build

## 4 • เชื่อม Cloudflare Pages

- เข้า https://dash.cloudflare.com/ เลือก Workers & Pages → Create application → Pages → Connect to Git หรือ Import an existing Git repository หากเห็นเฉพาะ Workers ให้มองหา Looking to deploy Pages? กด Get started
- เชื่อมบัญชี GitHub อนุญาตให้เข้าถึงเฉพาะ kumo-go แล้วเลือก repository นี้ หากเลือกไม่ได้ให้ไปแก้สิทธิ์ GitHub App ของ Cloudflare ให้เห็น repo เกม ไม่ต้องแก้เว็บนิยาย
- Project name ตั้ง kumo-go หรือชื่อว่างอื่น Production branch เลือก main, Framework preset เลือก None, Build command ใส่ npm run build, Build output directory ใส่ public, Root directory เว้นว่าง ใช้การติดตั้ง dependencies อัตโนมัติของ Pages
- กด Save and Deploy รอ Success แล้วคัดลอกโดเมน Production ที่ลงท้ายด้วย .pages.dev ใช้ลิงก์หลัก ไม่ใช้ preview ที่มีรหัสนำหน้า ไม่ใช้การอัปโหลด ZIP โดยตรงเพราะต้องมี Pages Functions

## 5 • เพิ่มโดเมนใหม่และทดสอบเกม

- ไปที่ Firebase → Authentication → Settings → Authorized domains → Add domain ใส่เฉพาะชื่อโดเมนจริง เช่น kumo-go.pages.dev ไม่มี https:// หรือเครื่องหมาย / ด้านท้าย ไม่ต้องลบโดเมนเดิม
- เปิด URL Production ใน Chrome หรือ Safari ลงชื่อเข้าใช้ Google ผ่านบทแรกแล้วรอให้ขึ้น ซิงก์บทเรียนแล้ว กลับไป Firestore → Data กดรีเฟรช จะเห็น kumoProgress และเอกสารชื่อ UID ของผู้เล่นหลังบันทึกบทแรก
- เปิดบนอีกเครื่องด้วย Google บัญชีเดิมเพื่อดูผล ครบเฉพาะบทเรียนที่ผ่าน กระดานที่เล่นค้างกับประวัติแชทไม่ได้ซิงก์ หากเคยเล่นใน GitHub Pages ให้เปิดเว็บเดิมด้วยบัญชีและเครื่องเดิมหลังเผยแพร่ Rules รอจนขึ้นซิงก์บทเรียนแล้วจึงเปิดเว็บ Cloudflare
- กดเล่นกับบอท วางหมากแล้วตรวจว่าแสดง บอทบน Cloudflare หากขึ้น บอทในเครื่อง เกมยังเล่นได้และจะลองติดต่อใหม่เมื่อเดินหลังผ่านไปหนึ่งนาที
- หากต้องการฝึกอย่างเดียว หยุดที่นี่ได้เลย ไม่จำเป็นต้องใช้คีย์ AI

## 6 • แชทส่วนตัวกับครูคุโมะ (เลือกทำ)

- ล็อกอินหน้าเกมแล้วคัดลอก UID จาก Firebase → Authentication → Users แถวอีเมลของคุณ ห้ามใช้ Project ID หรือ App ID แทน
- เปิด Cloudflare → Workers & Pages → โปรเจกต์เกม → Settings → Variables and Secrets เลือก Production เพิ่ม OWNER_UID ชนิด Text ใส่ UID ที่ได้ กดบันทึก
- เพิ่มคีย์เฉพาะเจ้าที่ต้องการ เลือกชนิด Secret หรือ Encrypt เท่านั้น และวางค่าโดยไม่ใส่เครื่องหมายคำพูด ห้ามวางใน GitHub แชท หรือภาพหน้าจอ ไม่ต้องตั้งค่า Preview
- Gemini ใช้ GEMINI_API_KEY หรือ GEMINI_KEY (ถ้ามีทั้งสองตัว ระบบใช้ GEMINI_KEY ก่อน) จาก https://aistudio.google.com/apikey เลือกคีย์สำหรับ Gemini Developer API ดูโควตาฟรีและสถานะเรียกเก็บเงินก่อนใช้งาน ไม่ใช้ apiKey ใน firebase-config.js
- OpenAI ใช้ OPENAI_KEY จาก https://platform.openai.com/api-keys
- Claude ใช้ CLAUDE_KEY จาก https://platform.claude.com/
- DeepSeek ใช้ DEEPSEEK_KEY จาก https://platform.deepseek.com/api_keys
- หากต้องเปลี่ยนรุ่น เพิ่ม Text ชื่อ GEMINI_MODEL, OPENAI_MODEL, CLAUDE_MODEL หรือ DEEPSEEK_MODEL แล้วใส่รหัสรุ่นที่บัญชีรองรับตามลำดับ ค่าตั้งต้นอยู่ใน functions/api/kumo.js
- ไปที่ Deployments เลือกการเผยแพร่ Production ล่าสุด กดเมนู … → Retry deployment หรือสร้าง deployment ใหม่โดย commit การแก้ README.md แล้วรอ Success
- เปิดเกม เลือกผู้ให้บริการที่เพิ่มแล้วกดทดสอบการเชื่อมต่อ ปุ่มนี้ส่งคำขอจริงและอาจเสียเงิน ตั้งงบและโควตาที่ผู้ให้บริการก่อนใช้งาน หากไม่ต้องการค่าใช้จ่ายให้ข้ามขั้นตอนนี้
- เฉพาะบัญชี OWNER_UID ใช้แชทได้ ทุกบัญชี Google ที่เข้าเกมได้ใช้บอทและซิงก์บทเรียนของตนเองได้ คำถาม ตำแหน่งหมากและบริบทแชทสูงสุด 5 คู่ข้อความล่าสุดจะส่งผ่าน Cloudflare ไปยังผู้ให้บริการที่เลือก

## แก้ปัญหา

- 404 หน้าแรก ตรวจ Build output directory เป็น public และไฟล์ public/index.html อยู่ตรงตำแหน่ง
- ล็อกอินไม่ได้ ตรวจโดเมน Production ให้ตรงกับ Authorized domains เปิด Google Sign-in และอนุญาตป๊อปอัป
- ยังไม่ซิงก์ ตรวจ Rules และฐานข้อมูล (default) ของ kumo-go แล้วกดข้อความสถานะซิงก์เพื่อลองใหม่
- บอทในเครื่องต่อเนื่อง ตรวจว่า Cloudflare สร้าง Functions จาก functions/api/kumo.js ได้ เปิดบันทึกการ deploy และตรวจว่าติดตั้ง jose จาก package.json หากไม่ได้ติดตั้งอัตโนมัติให้เปลี่ยน Build command เป็น npm ci && npm run build และ deploy ซ้ำ
- ไม่มีสิทธิ์ใช้ AI ตรวจ OWNER_UID ของ Production และลงชื่อเข้าใช้ใหม่ ถ้าโควตาเต็มให้หยุดคำขอแล้วตรวจแดชบอร์ดของผู้ให้บริการ
- เมื่อเลิกใช้ให้ลบ Secret จาก Cloudflare แล้ว deploy ใหม่ และเพิกถอนคีย์กับผู้ให้บริการ

## เอกสาร

https://firebase.google.com/docs/firestore/security/get-started
https://firebase.google.com/docs/firestore/quotas
https://developers.cloudflare.com/pages/get-started/git-integration/
https://developers.cloudflare.com/pages/functions/bindings/
https://developers.cloudflare.com/pages/functions/pricing/

แชทอยู่ข้างกระดานและย่อได้ บนมือถือแชทอยู่ใต้กระดาน คำอธิบายอัตโนมัติใช้ผลตาเดินของบอทโดยไม่เรียก AI เพิ่ม หากต้องการวิเคราะห์เพิ่มให้กด “ทำไมเดินตานี้?” ข้อความอ้างอิงกระดานเมื่อกดส่งและเก็บในหน่วยความจำจนเปลี่ยนบทหรือเริ่มเกมใหม่
