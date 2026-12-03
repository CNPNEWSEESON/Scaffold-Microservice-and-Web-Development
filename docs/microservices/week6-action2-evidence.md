# Action 2 — หลักฐานการพัฒนา CRUD

โครงงาน: Fluorite — Mini E-Commerce Product (จัดการรายการสินค้า สมุด/ปากกา) 
ใช้ `products` แทน `resources` ในสไลด์
วันที่: 03/12/2569
สมาชิก: ตูน 8, ป้อนข้าว 11, ทาม 24, บีม 41, ใต้ 42

ไฟล์ที่แก้:
- microservices/src/db/schema.ts (ตาราง `products` มี `code` UNIQUE, `priceSatang` integer notNull default 0, `isActive`, `createdAt`; คงตาราง `resources` ของ Week 5 ไว้)
- microservices/src/products.ts (`productsRoutes(db)`: list, get by id, create, update, delete)
- microservices/src/app.ts (เสียบ `.use(productsRoutes(db))`; คง `/health` และ `/api/v1/catalog/products` เดิม)
- microservices/test/products.test.ts (test CRUD 18 กรณี ใช้ฐานข้อมูล `:memory:` + migration ใหม่ทุก test)

สรุป diff และเหตุผล:
- list อ่านสินค้าทั้งหมดและเรียงตาม `code` น้อยไปมาก ตอบ `{ data: [...] }` ว่างได้: <วางโค้ดสำคัญและเหตุผล>
- `priceSatang` ในฐานข้อมูลมี default 0 จึงไม่ปฏิเสธเมื่อไม่ส่งมา ต้องให้ TypeBox ปฏิเสธ (422) ที่ชั้น API
- route แยกจาก data access: route รับ HTTP, `products.ts` อ่าน/เขียน SQLite: <สรุปจาก diff จริง>
- ตรวจ request ด้วย TypeBox (`code`/`name` ไม่ว่างหลัง trim, `priceSatang` จำนวนเต็ม ≥ 0) แล้วแปลง error `UNIQUE(code)` เป็น 409: <สรุปจาก diff จริง>
- ผลที่ตั้งใจ: POST 201/409/422, GET list 200, GET id 200/404, PUT 200/404/409/422, DELETE 200/404
- ผล `git diff --stat`: <วางผลจริง>

คำสั่ง test/check ที่รัน:
```bash
# ที่ microservices/ (test ใช้ :memory: ไม่ต้องตั้ง DATABASE_PATH)
bun test test/products.test.ts
bun run check
```

ผลจริงและสถานะ: <ผ่าน / ต้องแก้ไข / ยังไม่ได้ตรวจ>
- `bun test test/products.test.ts`: <วาง output จริง เช่น จำนวน pass / fail>
- `bun run check`: <วาง output จริง>
- `/health` และ `catalog/products` เดิม: <status + response จริง>
- route อ่านฐานข้อมูลจริง (ไม่มี array/Map ใน route, รีสตาร์ท server แล้วข้อมูลยังอยู่): <ผลจริง>

ปัญหาและสิ่งที่ต้องแก้:
- <error หรือ test ที่ล้มเหลว และวิธีแก้ ถ้าไม่พบให้เขียนว่า "ไม่พบ">
- `docs/contracts/products.v1.md` ยังระบุ `PATCH`, soft delete (204), เรียงตาม `createdAt` และไม่มี `priceSatang` ต่างจาก `week6-crud-plan.md` (PUT, hard delete 200, เรียงตาม `code`): <ตัดสินใจ / รอผู้สอนยืนยัน>

บันทึกผลจากการตรวจและรันจริง หากยังไม่ได้ตรวจให้ระบุสถานะตามจริง