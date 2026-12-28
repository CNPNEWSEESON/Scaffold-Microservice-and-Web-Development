# แผนหน้าเว็บ Week 7

## Route plan
| URL | ไฟล์หน้า | เมนูร่วม / layout | แหล่งข้อมูล | สิ่งที่คาดว่าเห็น |
| --- | --- | --- | --- | --- |
| /week7 | web/src/routes/week7/+page.svelte (โหลดข้อมูลด้วย +page.ts) | +layout.svelte | web/static/week7/resources.json | เมนูและปุ่มทดลอง login/logout ใน header (จาก layout) รายการ USB-C Adapter และ Wireless Keyboard |
| /week7/account | web/src/routes/week7/account/+page.svelte | +layout.svelte | ไม่มีข้อมูลรายการ | เมนูและปุ่มทดลองใน header (จาก layout) และข้อความหน้าบัญชีตัวอย่าง |

## Page outline
- ทุกหน้า (header จาก layout): โลโก้, เมนู, ข้อความสถานะ UI และปุ่มทดลองเข้าสู่ระบบ/ออกจากระบบ
- /week7: ชื่อหน้า และรายการข้อมูล (หรือข้อความไม่พบรายการ/ข้อผิดพลาด) พร้อมข้อความเตือนว่า demo login ไม่ได้ป้องกันข้อมูล
- /week7/account: ชื่อหน้าบัญชี การ์ดโปรไฟล์ตัวอย่าง และข้อความว่าเปิดตรงได้และยังไม่ตรวจสิทธิ์

## DOM map
- ทุกหน้า (จาก layout): header มี nav กับลิงก์ a, p (role="status") และ button
- /week7: main มี h1, section ที่มี h2 และ ul ที่มี li (หรือ p เมื่อไม่มีข้อมูล/ผิดพลาด) และ p ข้อความเตือน
- /week7/account: header จาก layout; main มี h1, section และ p

## คำอธิบายแผน
- /week7/account มาจากโฟลเดอร์ account ภายใต้ web/src/routes/week7
- เมนูอยู่ใน +layout.svelte เพราะทั้งสองหน้าใช้เมนูเดียวกัน เขียนครั้งเดียวและแสดงเนื้อหาแต่ละหน้าตรง children
- ปุ่ม login เป็นตัวอย่างสำหรับหน้าจอ ยังไม่ได้ตรวจสิทธิ์จริง และอยู่ใน +layout.svelte (header) เพราะต้องการให้เห็นทุกหน้า

## ข้อมูลตัวอย่าง
web/static/week7/resources.json มี 2 รายการ (id, code, name, isActive) เป็นข้อมูลสมมติเท่านั้น

---

## Action 2 — ผลการตรวจ
| กรณีที่ตรวจ | ผลที่คาด | ผลที่ตรวจจริง | สถานะ |
| --- | --- | --- | --- |
| หน้า /week7 | แสดงรายการและเมนู | เทสต์ E2E `loads layout and resources from the Web mock` ผ่าน | ผ่าน |
| ข้อมูลว่าง | แสดงข้อความไม่พบ resources ใน mock | เทสต์ E2E `shows empty state from an empty fixture on client navigation` ผ่าน | ผ่าน |
| ข้อมูลผิดรูปแบบ | แสดงข้อความผิดพลาด | เทสต์ E2E `rejects JSON with the wrong shape` ผ่าน | ผ่าน |
| เปิดหน้าบัญชีโดยตรง | แสดงหน้าบัญชีตัวอย่าง | เทสต์ E2E `account preview is directly accessible and not protected` ผ่าน | ผ่าน |

อธิบาย load, การตรวจข้อมูล และข้อจำกัด demo:
- load: +page.ts ใช้ fetch('/week7/resources.json') เป็น universal load เปิดหน้าครั้งแรกทำงานบน server (SSR) และเมื่อเปลี่ยนหน้าภายในเว็บทำงานบน browser (CSR) แล้วแยกผลเป็น มีข้อมูล / ว่าง / HTTP error หรือ network error / ข้อมูลผิดรูปแบบ
- การตรวจข้อมูล: isResourceList (web/src/lib/week7/resource.ts) ตรวจว่าเป็น array และทุกรายการมี id, code, name เป็นข้อความ และ isActive เป็น boolean ก่อนส่งให้หน้าเว็บ เพราะข้อมูลจากภายนอกอาจผิดรูปแบบ
- ข้อจำกัด demo: ปุ่มเปลี่ยนค่า $state บนหน้าจอเท่านั้น ไม่มี session/token ไม่ตรวจสิทธิ์ที่ server state อยู่ใน layout จึงคงอยู่เมื่อเปลี่ยนหน้าภายในเว็บ แต่ reload แล้วกลับเป็นค่าเริ่มต้น และ /week7/account เปิดตรงได้เสมอ

---

## Action 3

### ไฟล์ทดสอบ
web/e2e/week7-routing-load.spec.ts มี 7 เทสต์ ครอบคลุม โหลด layout และรายการจาก mock, ปุ่ม demo login/logout, เปิด account ตรง, ข้อมูลว่าง, HTTP error, network error, ข้อมูลรูปแบบไม่ถูกต้อง (ใช้ page.route จำลอง resources.json)

### บันทึกผลการรัน (รันที่โฟลเดอร์ web/)
| คำสั่ง | วันที่ | ผลที่คาด | ผลที่ได้จริง |
| --- | --- | --- | --- |
| bun run check | 2026-12-19 | lint, svelte-check และ E2E ผ่านทั้งหมด | eslint ผ่าน; svelte-check 0 errors 0 warnings; Playwright 21 passed (เทสต์ Week 7 ผ่านทั้ง 7 ข้อ) |

### ตอบคำถามรายบุคคล
1. /week7/account ตรงกับ web/src/routes/week7/account/+page.svelte ส่วน +layout.svelte กำหนดโครงหน้าที่ใช้ร่วมกัน (เมนู) ของ /week7 และ route ย่อย
2. +page.ts เป็น universal load: เปิดหน้าครั้งแรกทำงานบน server (SSR) แล้ว browser hydrate; เมื่อเปลี่ยนหน้าภายในเว็บทำงานบน browser
3. ข้อมูลจากภายนอกอาจผิดรูปแบบหรือไม่ครบ และ TypeScript ไม่ตรวจตอนรันจริง การตรวจก่อนแสดงกันหน้าพังและแสดงผลผิด
4. เพราะเป็นแค่สถานะบนหน้าจอ ไม่มี session จริง ผู้ใช้เปิด URL ตรงได้ และการซ่อนปุ่มหรือลิงก์ไม่ได้กันการเข้าถึง สิทธิ์ต้องตรวจที่ server เสมอ ดังนั้นการเปิด /week7/account ตรงจึงไม่ใช่การตรวจสิทธิ์จริง

### ประยุกต์กับโครงงาน
- Route: /products
- แสดง: รายการสินค้าตัวอย่างให้ผู้ซื้อ (ข้อมูล mock จาก resources e-commerce) และปุ่มดูรายละเอียด
- UI ที่ซ่อนปุ่มหรือเปิด route ได้ ไม่ใช่การตรวจสิทธิ์จริง