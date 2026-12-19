# Kumo Go บน Firebase

ใช้โครงการ kumo-go เท่านั้น โค้ดเกมอยู่ที่รากเพื่อให้ GitHub Pages ยังทำงานได้ สคริปต์คัดลอกเฉพาะไฟล์เกม 7 ไฟล์ไปยัง Firebase Hosting และไม่ส่งโฟลเดอร์เซิร์ฟเวอร์ขึ้น Hosting

## เผยแพร่จาก Google Cloud Shell

เปิด [Cloud Shell](https://console.cloud.google.com/cloudshell?project=kumo-go) ด้วยบัญชีเจ้าของโครงการ ตรวจชื่อโครงการก่อนอนุญาตสิทธิ์ หากใช้เครื่องตัวเองให้ติดตั้ง Node.js 22 กับ Firebase CLI แล้วลงชื่อเข้าใช้ด้วย firebase login ก่อน ใช้ Bash หรือ Git Bash

1. ใน Firebase Console เปิด [Firestore](https://console.firebase.google.com/project/kumo-go/firestore) หากยังไม่มี ให้สร้างฐานข้อมูล (default) แบบ Standard ในโหมด Production เลือกที่ตั้งให้เหมาะกับผู้ใช้ เช่นสิงคโปร์ ตรวจค่าใช้จ่ายและที่ตั้งก่อนยืนยัน ถ้ามีอยู่แล้วให้คงข้อมูลและกฎเดิม ตรวจว่าผู้ใช้เว็บทั่วไปอ่านหรือเขียนคอลเลกชัน kumoProgress โดยตรงไม่ได้ แอปนี้เรียกผ่าน Admin SDK ฝั่งเซิร์ฟเวอร์เท่านั้น
2. Hosting สามารถแยก deploy ได้ ส่วน Cloud Functions ต้องใช้แผน Blaze ที่อาจคิดค่าบริการ ตรวจแผนและงบก่อนดำเนินการ สคริปต์ไม่เปิดบัญชีเรียกเก็บเงินให้เอง การเผยแพร่ Hosting จะอัปเดตไซต์เริ่มต้นของ kumo-go
3. รันใน Cloud Shell ครั้งแรก

```bash
git clone https://github.com/sorasak199x/kumo-go.git
cd kumo-go
bash deploy.sh game
```

ถ้าโคลนแล้ว ให้เข้าโฟลเดอร์เดิม รัน git pull --ff-only แล้วค่อยสั่ง deploy หากต้องการเฉพาะหน้าเว็บใช้ bash deploy.sh hosting แทน game

4. เปิด https://kumo-go.web.app/ เข้าด้วย Google ตรวจว่าขึ้น “ซิงก์บทเรียนแล้ว” ทดลองผ่านบทเรียนและเปิดด้วยบัญชีเดียวกันอีกอุปกรณ์ ในโหมดบอทตรวจว่าแสดง “บอทบน Firebase” หลังเดิน หากเห็น “บอทในเครื่อง” ระบบจะลองเชื่อมต่อใหม่หลังหนึ่งนาที
5. เพื่อย้ายบทเรียนที่อยู่ในเครื่องบน GitHub Pages ให้เปิดเว็บเดิมด้วยบัญชีและเบราว์เซอร์เดิมหลังติดตั้งฟังก์ชัน รอจนซิงก์สำเร็จ แล้วเปิดเว็บ Firebase ด้วยบัญชีเดียวกัน ระบบรวมเฉพาะบทที่ผ่านแล้ว ไม่บันทึกแชทหรือกระดานที่ยังเล่นอยู่
6. หากใช้ URL อื่นเพิ่มโดเมนใน Authentication → Settings → Authorized domains โดยคง Google Sign-in ไว้ ทุกบัญชี Google ที่เข้าเกมได้จะเรียกบอทและซิงก์ข้อมูลของตนได้ ตรวจโควตาและตั้งงบประมาณ การแจ้งเตือนไม่ใช่เพดานค่าใช้จ่าย

## แชทครูคุโมะ

แยกคำสั่งติดตั้งเพื่อให้เกมทำงานได้ก่อนมีคีย์ AI หากมี KUMO_AI อยู่แล้วให้ตรวจข้อมูลเดิมก่อนแก้ไข เปิด [Secret Manager](https://console.cloud.google.com/security/secret-manager?project=kumo-go) สร้าง Secret ชื่อ KUMO_AI ในโครงการเดียวกัน ใส่ JSON โดยใช้ UID จากหน้าแชทหรือ Authentication → Users และแทนเฉพาะค่าของบริการที่คุณใช้ ลบบรรทัดบริการที่ไม่มีออกและตรวจจุลภาค อย่าบันทึกคีย์จริงลง GitHub หรือส่งในแชท

```json
{
  "ownerUid": "YOUR_FIREBASE_USER_UID",
  "google": {"key":"YOUR_KEY","model":"gemini-3.5-flash-lite"},
  "openai": {"key":"YOUR_KEY","model":"gpt-4.1-mini"},
  "claude": {"key":"YOUR_KEY","model":"claude-haiku-5-5"},
  "deepseek": {"key":"YOUR_KEY","model":"deepseek-flash"}
}
```

เลือกโมเดลที่บัญชีของคุณรองรับ จากรูทของ repository รันคำสั่งนี้หลังสร้างหรือหมุนคีย์

```bash
bash deploy.sh coach
```

เข้าเกม เลือกผู้ให้บริการแล้วทดสอบการเชื่อมต่อ คำขอจริงอาจมีค่าใช้จ่าย เฉพาะ UID ที่กำหนดเท่านั้นที่ใช้แชทได้ ไม่มีการส่งคีย์ AI ไปยังหน้าเว็บ ระบบใช้ Firebase Auth โดยไม่ต้องใช้ reCAPTCHA หากโครงการบังคับ App Check สำหรับ Cloud Functions ให้ตรวจนโยบายที่มีอยู่ก่อนใช้

## ตรวจโค้ดโดยไม่ใช้คีย์

จากรูทของ repository รัน node tests/cloud.cjs สำหรับการทดสอบด้วยบริการจำลอง
