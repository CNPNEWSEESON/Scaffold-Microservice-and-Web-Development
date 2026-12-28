# Week 9 Checkpoint Record

- Branch: week9-microservice
- OS / Runtime: Windows, Bun
- วันที่ตรวจ: 29/12/2569

| กรณีตรวจ | คำสั่ง | ผลที่คาด | ผลจริง | สถานะ |
|---|---|---|---|---|
| Migration Catalog | drizzle-kit generate, migrate | สำเร็จ |  | ยังไม่ได้ตรวจ |
| Migration Order | drizzle-kit generate, migrate | สำเร็จ |  | ยังไม่ได้ตรวจ |
| Check | bun run check | ไม่มี error |  | ยังไม่ได้ตรวจ |
| Health Catalog | curl -i :3101/health | 200, catalog.sqlite |  | ยังไม่ได้ตรวจ |
| Health Order | curl -i :3102/health | 200, orders.sqlite |  | ยังไม่ได้ตรวจ |
| แยก process | หยุด Catalog แล้วเรียก Order | Order ตอบ 200 |  | ยังไม่ได้ตรวจ |
| ขอบเขตข้อมูล | อ่าน import และ path | ไม่ข้าม Service |  | ยังไม่ได้ตรวจ |
| Git | git status, diff --check | ไม่มี SQLite ถูก stage |  | ยังไม่ได้ตรวจ |

## ข้อค้นพบจาก diff

## ยังไม่ได้ตรวจ
- การสร้างคำสั่งซื้อ
- การสื่อสารระหว่าง Service

## คำตอบและ feedback รายบุคคล
### ชื่อ:
- คำตอบ:
- Feedback:
