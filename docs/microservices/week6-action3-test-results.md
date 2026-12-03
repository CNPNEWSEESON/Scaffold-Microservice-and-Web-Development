# Week 6 – Action 3: บันทึกผลการตรวจ

**วันที่และเวลา:** 3 ธันวาคม 2026 เวลา 15:42 น. (เวลาไทย)
**โครงงาน:** mini-ecommerce — จัดการรายการสินค้า
**ฐานข้อมูลทดสอบ / path:** `/home/claude/check/week6-check.sqlite` (สร้างใหม่ทุกครั้งที่รัน; บนเครื่องจริงใช้ `microservices/data/week6-check.sqlite`)
**คำสั่งที่รัน:** `node --no-warnings check.mjs` (สคริปต์ใช้ `node:sqlite` กับ SQL ที่เทียบเท่า `schema.ts`)
**ผลรวมของ test และ check:** รันจริง 5 check ระดับฐานข้อมูล ผ่าน 5 / ไม่ผ่าน 0 — ส่วนที่ต้องผ่าน HTTP (status code, response body, validation 422) **ยังไม่ได้รัน**

> **ขอบเขตของผลนี้:** สภาพแวดล้อมที่ใช้ไม่มี Bun / Elysia / Drizzle และไม่มีไฟล์ `catalog.ts`, `db/client.ts`
> จึงรันผ่าน API จริงไม่ได้ ผลจริงด้านล่างมาจากการรัน SQL ตรงบน SQLite จริงด้วย schema เดียวกับ `schema.ts`
> ซึ่งยืนยันพฤติกรรมของฐานข้อมูล (UNIQUE, rollback, ลำดับ, DELETE) แต่ยังไม่ยืนยันว่า route แปลงเป็น 409/404/422 ถูกต้อง

| กรณีที่ตรวจ | ข้อมูลตั้งต้น / สิ่งที่ทำ | ผลที่คาดจาก contract | ผลจริง | สถานะ / สิ่งที่ต้องแก้ |
| --- | --- | --- | --- | --- |
| อ่านรายการสินค้า | เตรียมสินค้า B02 และ A01 แล้วอ่านด้วย `ORDER BY code ASC` | ได้ 2 รายการ เรียง A01 ก่อน B02 | ได้ `["A01","B02"]` | ผ่าน (ระดับ DB) — HTTP 200 ยังไม่ได้ตรวจ |
| เพิ่ม code ซ้ำ | เตรียม E-USB-C แล้ว insert code เดิมอีกครั้ง | ล้มด้วย UNIQUE constraint (route แปลงเป็น 409 `DUPLICATE_CODE`) และมี E-USB-C แถวเดียว | error `UNIQUE constraint failed: products.code`, จำนวนแถว E-USB-C = 1 | ผ่าน (ระดับ DB) — การแปลงเป็น 409 ยังไม่ได้ตรวจ |
| Transaction rollback | code R01 ที่ยังไม่มี, insert R01 สองครั้งใน transaction เดียว | ครั้งที่สองล้ม ทั้ง transaction ถูก rollback ไม่พบ R01 เลย | ครั้งที่สองล้มด้วย `UNIQUE constraint failed: products.code`, หลัง ROLLBACK จำนวนแถว R01 = **0** | ผ่าน |
| แก้ไขแล้ว code ชนกับสินค้าอื่น | `UPDATE` code ของ A01 ให้เป็น B02 | ล้มด้วย UNIQUE (route แปลงเป็น 409) และ A01 ไม่เปลี่ยน | error `UNIQUE constraint failed: products.code`, A01 ยังเป็น A01 | ผ่าน (ระดับ DB) — การแปลงเป็น 409 ยังไม่ได้ตรวจ |
| ลบสินค้า | `DELETE ... RETURNING id` กับ id เดิมสองครั้ง | ครั้งแรกได้ id, ครั้งที่สองไม่ได้แถว (route ตอบ 404) | ครั้งแรกได้ `{"id":"id-e"}`, ครั้งที่สองได้ `undefined` | ผ่าน (ระดับ DB) — 200/404 ยังไม่ได้ตรวจ |
| ข้อมูลไม่ครบ / ผิดรูปแบบ | `POST /products` ด้วย `{ "code": "P4" }`, `priceSatang: 10.5`, `-1` | 422 `VALIDATION_ERROR` ข้อความ `ข้อมูลที่ส่งมาไม่ถูกต้อง` | ยังไม่ได้รัน | ต้องรันผ่าน API จริง |
| code ว่างหลัง trim | `POST /products` ด้วย `{ "code": "   ", "name": "x", "priceSatang": 0 }` | 422 `code และ name ต้องไม่ว่าง` | ยังไม่ได้รัน | ต้องรันผ่าน API จริง |
| ดึงสินค้าที่ไม่มี | `GET /products/not-exist` | 404 `PRODUCT_NOT_FOUND` | ยังไม่ได้รัน | ต้องรันผ่าน API จริง |

**ปัญหาที่พบและวิธีแก้:** ไม่พบปัญหาในส่วนที่รันได้ ส่วนที่ยังไม่ได้ตรวจคือชั้น HTTP ทั้งหมด

ข้อสังเกตจากการอ่านโค้ด:
- route ใน `products.ts` ไม่ได้ใช้ transaction เลย กรณี Transaction rollback จึงต้องทดสอบที่ชั้น `db` ด้วย `db.transaction()` ซึ่งผลที่ได้ด้านบนยืนยันพฤติกรรมของ SQLite ว่า rollback ถูกต้อง
- `schema.ts` ยังมีโค้ด `products` แบบเก่า (`sku`, `priceCents`) ที่ถูกคอมเมนต์ทิ้งไว้ ควรลบออก

**สถานะ contract:** ชั้นฐานข้อมูลสอดคล้องกับ contract; ชั้น HTTP ยังไม่ยืนยัน (รอรันบนเครื่องที่มี Bun)
**ผู้บันทึก:** __
s