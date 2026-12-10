# Act 3 — บันทึกผลตรวจ Week 7

ชื่อ: ตูน เลขที่: 8

## 1. bun test test/auth.test.ts
- ผล: ผ่าน 4 tests 
- output จริง:
```
microservices/test/auth.test.ts:
✓ week7 auth demo > ไม่มี cookie และ session ไม่รู้จัก -> 401 UNAUTHENTICATED [36.21ms]
✓ week7 auth demo > buyer ดูรายการสินค้าได้ -> 200 [1.87ms]
✓ week7 auth demo > buyer ดู admin audit -> 403 FORBIDDEN และไม่มีข้อมูล audit [3.62ms]
✓ week7 auth demo > admin ดู admin audit -> 200 allowed: true [0.80ms]

 4 pass
 0 fail
 11 expect() calls
Ran 4 tests across 1 file. [476.00ms]
```

## 2. bun run check
- ผล: ผ่าน (eslint, tsc --noEmit, bun test)
- output จริง:
```
bun test v1.4.2 (744846f84)

test/catalog.test.ts:
✓ คืน fixture ทั้งหมดเมื่อไม่ส่ง available [14.67ms]
✓ กรอง available=true [0.54ms]
✓ กรอง available=false [0.19ms]
✓ ปฏิเสธ available=yes ด้วย error body ตามข้อเสนอ [0.40ms]
✓ ปฏิเสธ available= ด้วย status และ body เดียวกัน [0.20ms]

test/health.test.ts:
✓ health route > returns the validated health response [0.82ms]

test/auth.test.ts:
✓ week7 auth demo > ไม่มี cookie และ session ไม่รู้จัก -> 401 UNAUTHENTICATED [4.70ms]
✓ week7 auth demo > buyer ดูรายการสินค้าได้ -> 200 [0.15ms]
✓ week7 auth demo > buyer ดู admin audit -> 403 FORBIDDEN และไม่มีข้อมูล audit [0.39ms]
✓ week7 auth demo > admin ดู admin audit -> 200 allowed: true [0.14ms]

test/week2-product.test.ts:
✓ quantity 1 [0.04ms]
✓ quantity 2 [0.01ms]
✓ quantity 5 [0.01ms]
✓ zero quantity [0.01ms]
✓ quantity above five
✓ fractional quantity [0.02ms]
✓ unavailable product [0.02ms]
✓ product remains unchanged [0.02ms]
✓ unavailable pen product [0.01ms]

test/products.test.ts:
✓ POST /products > ข้อมูลถูกต้อง -> 201 และอ่านกลับมาได้ [12.75ms]
✓ POST /products > code มีช่องว่างหน้า-หลัง -> ตัดช่องว่างก่อนบันทึก [7.45ms]
✓ POST /products > code ซ้ำ -> 409 และไม่เพิ่มแถวใหม่ [7.02ms]
✓ POST /products > code ว่าง -> 422 และไม่เพิ่มแถว [7.70ms]
✓ POST /products > code มีแต่ช่องว่าง -> 422 และไม่เพิ่มแถว [4.71ms]
✓ POST /products > name ว่างหรือไม่ส่งมา -> 422 [12.99ms]
✓ POST /products > priceSatang ติดลบ / เป็นทศนิยม / ไม่ส่งมา -> 422 [8.94ms]
✓ GET /products > ไม่มีข้อมูล -> 200 และได้ array ว่าง [6.20ms]
✓ GET /products > เพิ่ม B02 แล้ว A01 -> ได้ A01, B02 (เรียงตาม code) [7.88ms]
✓ GET /products/:id > id ที่มีอยู่ -> 200 [6.40ms]
✓ GET /products/:id > id ที่ไม่มี -> 404 [6.50ms]
✓ PUT /products/:id > แก้ข้อมูลได้ -> 200 และ id, createdAt ไม่เปลี่ยน [9.26ms]
✓ PUT /products/:id > ส่ง code เดิมของตัวเอง -> 200 (ไม่ถือว่าซ้ำ) [8.11ms]
✓ PUT /products/:id > id ที่ไม่มี -> 404 [5.71ms]
✓ PUT /products/:id > เปลี่ยน code ให้ซ้ำกับสินค้าอื่น -> 409 และข้อมูลเดิมไม่เปลี่ยน [8.17ms]
✓ PUT /products/:id > ส่งไม่ครบ field -> 422 [7.37ms]
✓ PUT /products/:id > name ว่าง -> 422 [6.43ms]
✓ PUT /products/:id > isActive ไม่ใช่ boolean -> 422 [8.89ms]
✓ PUT /products/:id > priceSatang ติดลบ -> 422 [9.00ms]
✓ DELETE /products/:code > ลบด้วย code ที่มีอยู่ -> 200 และ deleted: true [9.72ms]
✓ DELETE /products/:code > code ที่ไม่มี -> 404 [6.01ms]

src/db/schema.test.ts:
✓ ข้อมูลถูกต้องบันทึกสำเร็จและ isActive เริ่มต้นเป็น true [2.21ms]
✓ code ซ้ำถูกปฏิเสธด้วย UNIQUE [1.63ms]
✓ name เป็น NULL ถูกปฏิเสธด้วย NOT NULL [1.35ms]
✓ id เป็น NULL ถูกปฏิเสธด้วย NOT NULL [1.22ms]

 44 pass
 0 fail
 98 expect() calls
Ran 44 tests across 7 files. [282.00ms]
```

## 3. curl ( server รันที่ port: 3000 )
 
| # | กรณี | คำสั่ง | ผลที่คาด | ผลจริง (status + body) | สถานะ |
| --- | --- | --- | --- | --- | --- |
| 1 | ไม่มี cookie ดู products | `curl -i http://localhost:3000/api/v1/week7/demo/products` | 401 UNAUTHENTICATED | 401 Unauthorized `{"error":{"code":"UNAUTHENTICATED"}}` | ผ่าน |
| 2 | buyer ดู products | `curl -i -H "Cookie: demo_session=week7-test-buyer" http://localhost:3000/api/v1/week7/demo/products` | 200 + รายการสินค้า | 200 OK `{"data":[{"id":"res-201","code":"ADP-USB-C-01","name":"USB-C Adapter"},{"id":"res-202","code":"KBD-WL-02","name":"Wireless Keyboard"}]}` | ผ่าน |
| 3 | buyer ดู admin audit | `curl -i -H "Cookie: demo_session=week7-test-buyer" http://localhost:3000/api/v1/week7/demo/admin/audit` | 403 FORBIDDEN | 403 Forbidden `{"error":{"code":"FORBIDDEN"}}` | ผ่าน |
| 4 | admin ดู admin audit | `curl -i -H "Cookie: demo_session=week7-test-admin" http://localhost:3000/api/v1/week7/demo/admin/audit` | 200 allowed: true | 200 OK `{"data":{"allowed":true}}` | ผ่าน |
 
### Output จริงของ curl -i (รอบที่ถูกต้อง)
 
```
C:\Users\CXP>curl -i http://localhost:3000/api/v1/week7/demo/products
HTTP/1.1 401 Unauthorized
Content-Type: application/json;charset=utf-8
Date: Thu, 10 Dec 2026 05:34:31 GMT
Content-Length: 36
 
{"error":{"code":"UNAUTHENTICATED"}}
 
C:\Users\CXP>curl -i -H "Cookie: demo_session=week7-test-buyer" http://localhost:3000/api/v1/week7/demo/products
HTTP/1.1 200 OK
Content-Type: application/json;charset=utf-8
Date: Thu, 10 Dec 2026 05:35:20 GMT
Content-Length: 135
 
{"data":[{"id":"res-201","code":"ADP-USB-C-01","name":"USB-C Adapter"},{"id":"res-202","code":"KBD-WL-02","name":"Wireless Keyboard"}]}
 
C:\Users\CXP>curl -i -H "Cookie: demo_session=week7-test-buyer" http://localhost:3000/api/v1/week7/demo/admin/audit
HTTP/1.1 403 Forbidden
Content-Type: application/json;charset=utf-8
Date: Thu, 10 Dec 2026 05:35:30 GMT
Content-Length: 30
 
{"error":{"code":"FORBIDDEN"}}
 
C:\Users\CXP>curl -i -H "Cookie: demo_session=week7-test-admin" http://localhost:3000/api/v1/week7/demo/admin/audit
HTTP/1.1 200 OK
Content-Type: application/json;charset=utf-8
Date: Thu, 10 Dec 2026 05:35:34 GMT
Content-Length: 25
 
{"data":{"allowed":true}}
```

## 4. คำอธิบายรายบุคคล
- test ที่เรียก `handle(Request)` ยืนยันว่า HTTP port เปิดอยู่หรือไม่: ไม่ยืนยันเพราะ `authDemoRoutes.handle(new Request(...))` ส่ง Request object เข้าไปประมวลผลภายใน process โดยตรงไม่ได้ผ่าน network และไม่ได้เปิด port
- สิ่งที่ผ่าน / ต้องแก้ / ยังไม่ได้ตรวจ: 
  - ผ่าน: `bun run check` (eslint, tsc --noEmit, bun test) 44 pass, 0 fail รวม 4 tests ของ auth
  - ผ่าน: curl ทั้ง 4 กรณีตรงที่คาด 401 → 200 → 403 → 200 และ body ตรงตาม contract
    โดย buyer ที่ได้ 403 ไม่ได้รับข้อมูล admin audit
  - ต้องแก้ (แก้แล้ว): curl รอบแรกใช้ single quote ใน cmd ทำให้ cookie ไม่ถูก
  - ยังไม่ได้ตรวจ: การเรียกจาก Web จริง, session ที่ไม่ใช่ค่าจำลอง, ownership check