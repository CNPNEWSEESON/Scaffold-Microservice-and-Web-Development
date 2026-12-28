# Week 8 — Checkpoint record
- ผู้เรียน: ตูน
- Branch: week9-microservice
- สภาพแวดล้อม: Bun 1.4.2, Linux (WSL)
- คำสั่ง: `bun test test/orders.test.ts` (`bun run check`: [ยังไม่ได้บันทึกผล])
- ผลจริง: 15 pass, 0 fail, 29 expect() calls, Ran 15 tests across 1 file [155.00ms]
- จำนวน tests: 15 | ผ่าน: 15 | ไม่ผ่าน: 0

## กรณีที่ตรวจ
| กรณี | ข้อมูลเข้า | ผลที่คาด | ผลจริง | ผ่าน/ไม่ผ่าน |
|---|---|---|---|---|
| สร้างสำเร็จ | pen-01, quantity 2 | pending, ราคา 12900, รวม 25800 | test สร้าง order pending พร้อมราคา snapshot ผ่าน | ผ่าน |
| จำนวนขอบเขต | 1, 5 | สร้างได้ | test quantity 1 และ 5 ผ่าน | ผ่าน |
| จำนวนผิด | 0, 6, -1, 1.5 | invalid_input ไม่บันทึก | test quantity 0, 6, -1, 1.5 ผ่าน | ผ่าน |
| ไม่พบสินค้า | productId=nope | product_not_found ไม่มี order/item ค้าง | test ไม่พบสินค้า ไม่เหลือ order ผ่าน | ผ่าน |
| ราคาจาก client | priceCents=1 | ใช้ 12900 จากฐานข้อมูล | test ไม่ใช้ราคาและ owner ที่ client ส่งมา ผ่าน | ผ่าน |
| ราคาเปลี่ยน | เปลี่ยนเป็น 14900 หลังสั่ง | order เดิมยังเป็น 12900 | test order เดิมไม่เปลี่ยน ผ่าน | ผ่าน |
| rollback | บังคับให้บันทึก item ล้มเหลว | ไม่มี order ค้าง | test rollback order ผ่าน | ผ่าน |
| เจ้าของยกเลิก | A ยกเลิก order pending ของตน | cancelled | test เจ้าของยกเลิก pending ได้ ผ่าน | ผ่าน |
| ผู้ใช้อื่นยกเลิกคำสั่งซื้อ | B ขอให้ยกเลิก order ของ A ที่ pending | ปฏิเสธและสถานะไม่เปลี่ยน | test ผู้อื่นอ่านและยกเลิกไม่ได้ ผ่าน | ผ่าน |
| สถานะห้ามยกเลิก | confirmed, cancelled | invalid_transition สถานะไม่เปลี่ยน | test confirmed และ cancelled ยกเลิกไม่ได้ ผ่าน | ผ่าน |

## ข้อจำกัด
ผลตรวจครอบคลุม service และฐานข้อมูลด้วยข้อมูลจำลอง ยังไม่ยืนยัน API หรือการเข้าสู่ระบบจริง
