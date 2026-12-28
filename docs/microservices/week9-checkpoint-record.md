# Week 9 Checkpoint Record

- **Branch:** `week9-microservice`
- **OS / Runtime:** Windows, Bun
- **วันที่ตรวจ:** 29/12/2569

| กรณีตรวจ | คำสั่ง | ผลที่คาด | ผลจริง | สถานะ |
|---|---|---|---|---|
| Migration Catalog - Generate | `bunx drizzle-kit generate --config=services/catalog/drizzle.config.ts` | สร้าง Migration ได้เมื่อมี Schema changes | ตรวจพบ 1 ตาราง (`products`) และ 3 columns แต่ไม่มี Schema changes จึงไม่มี Migration ใหม่ | ผ่าน* |
| Migration Catalog - Migrate | `bunx drizzle-kit migrate --config=services/catalog/drizzle.config.ts` | Migration สำเร็จ | ไม่สามารถเชื่อมต่อ SQLite ได้ เนื่องจากยังไม่ได้ติดตั้ง `better-sqlite3` หรือ `@libsql/client` | ไม่ผ่าน |
| Migration Order - Generate | `bunx drizzle-kit generate --config=services/orders/drizzle.config.ts` | สร้าง Migration ได้เมื่อมี Schema changes | ตรวจพบ 2 ตาราง (`order_items`, `orders`) แต่ไม่มี Schema changes จึงไม่มี Migration ใหม่ | ผ่าน* |
| Migration Order - Migrate | `bunx drizzle-kit migrate --config=services/orders/drizzle.config.ts` | Migration สำเร็จ | ไม่สามารถเชื่อมต่อ SQLite ได้ เนื่องจากยังไม่ได้ติดตั้ง `better-sqlite3` หรือ `@libsql/client` | ไม่ผ่าน |
| Check | `bun run check` | ไม่มี error | ยังไม่มีผลการทดสอบ | ยังไม่ได้ตรวจ |
| Health Catalog | `curl -i http://localhost:3101/health` | HTTP 200 และระบุ `catalog.sqlite` | ได้รับ `{"status":"ok","service":"catalog","database":"catalog.sqlite"}` | ผ่าน** |
| Health Order | `curl -i http://localhost:3102/health` | HTTP 200 และระบุ `orders.sqlite` | ได้รับ `{"status":"ok","service":"orders","database":"orders.sqlite"}` | ผ่าน** |
| แยก process | หยุด Catalog แล้วเรียก Order | Order ตอบ HTTP 200 | ยังไม่มีผลการทดสอบ | ยังไม่ได้ตรวจ |
| ขอบเขตข้อมูล | อ่าน import และ path | ไม่ข้าม Service | ยังไม่มีผลการตรวจ diff/import | ยังไม่ได้ตรวจ |
| Git | `git status`, `git diff --check` | ไม่มี SQLite ถูก stage และไม่มี whitespace errors | ยังไม่มีผลการตรวจ | ยังไม่ได้ตรวจ |

\* **หมายเหตุ Generate:** คำสั่งทำงานและอ่าน Schema ได้ แต่รายงานว่าไม่มีการเปลี่ยนแปลง จึงไม่มี Migration ใหม่ให้สร้าง ไม่ได้ยืนยันว่า Migration ถูกนำไปใช้กับฐานข้อมูลแล้ว

\** **หมายเหตุ Health:** ได้รับ JSON ตอบกลับตามที่คาดจากทั้งสอง Service แต่ log ที่ให้มายังไม่แสดง HTTP status line จึงควรยืนยันรหัส HTTP 200 ด้วย `curl -i` อีกครั้ง

## ข้อค้นพบจาก diff

- Catalog Service ตรวจพบตาราง `products` จำนวน 1 ตาราง มี 3 columns
- Order Service ตรวจพบตาราง `order_items` และ `orders` รวม 2 ตาราง โดย `order_items` มี Foreign Key 1 รายการ
- ทั้งสองคำสั่ง `drizzle-kit generate` รายงานว่าไม่มี Schema changes และไม่มี Migration ใหม่
- คำสั่ง `drizzle-kit migrate` ของทั้ง Catalog และ Order ยังทำงานไม่สำเร็จ เพราะขาด SQLite driver ที่ Drizzle Kit ต้องใช้ ได้แก่ `better-sqlite3` หรือ `@libsql/client`
- ยังไม่ได้ตรวจสอบรายละเอียดจาก `git diff` จริง จึงยังสรุปเรื่อง import และการเข้าถึงฐานข้อมูลข้าม Service ไม่ได้

## ยังไม่ได้ตรวจ

- การสร้างคำสั่งซื้อ
- การสื่อสารระหว่าง Service
- การหยุด Catalog Service แล้วตรวจว่า Order Service ยังทำงานได้
- ผล `bun run check`
- การตรวจ import และ path เพื่อยืนยันขอบเขตข้อมูล
- ผล `git status` และ `git diff --check`
- การยืนยัน HTTP status code 200 จาก Health endpoint ด้วย `curl -i`

## แนวทางแก้ไขที่พบ

ติดตั้ง SQLite driver ที่ Drizzle Kit รองรับใน workspace/package ที่ใช้รันคำสั่ง Migration จากนั้นทดลองคำสั่ง `drizzle-kit migrate` อีกครั้ง โดยเลือกติดตั้ง driver ให้ตรงกับการตั้งค่า Drizzle และ Bun ของโปรเจกต์

## คำตอบและ feedback รายบุคคล

### ชื่อ: [ระบุชื่อ]

- **คำตอบ:** [กรอกคำตอบ]
- **Feedback:** [กรอกความคิดเห็นหรือข้อเสนอแนะ]