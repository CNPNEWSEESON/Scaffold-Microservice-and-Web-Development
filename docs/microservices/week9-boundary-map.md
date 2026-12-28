# Week 9: Service boundary map

## Catalog Service

- **หน้าที่และตาราง/fields:** ดูแลข้อมูลสินค้าและราคาปัจจุบัน
  - ตาราง `products`
  - Fields: `id`, `sku`, `name`, `priceCents`, `createdAt`
- **Entry point:** `services/catalog/src/index.ts`
- **Config:** `services/catalog/src/config.ts`
- **Schema:** `services/catalog/src/db/schema.ts`
- **Migration folder:** `services/catalog/drizzle/`
- **SQLite path:** `services/catalog/data/catalog.sqlite`
- **Port และ health URL:** Port `3101` — `http://localhost:3101/health`

## Order Service

- **หน้าที่และตาราง/fields:** ดูแลคำสั่งซื้อและราคาขณะสั่งซื้อ
  - ตาราง `orders`
    - Fields: `id`, `ownerId`, `status`
  - ตาราง `order_items`
    - Fields: `orderId`, `productId`, `productNameSnapshot`, `unitPriceCents`, `quantity`
- **Entry point:** `services/orders/src/index.ts`
- **Config:** `services/orders/src/config.ts`
- **Schema:** `services/orders/src/db/schema.ts`
- **Migration folder:** `services/orders/drizzle/`
- **SQLite path:** `services/orders/data/orders.sqlite`
- **Port และ health URL:** Port `3102` — `http://localhost:3102/health`

## Dependency ที่อนุญาตและที่ห้าม

- **อนุญาต:**
  - แต่ละ Service สามารถ import ไฟล์ภายในของตนเอง และเชื่อมต่อฐานข้อมูลของตนเองได้
  - Order Service เก็บ `productId` เป็น Reference ID และเก็บ Snapshot ของชื่อสินค้าและราคาไว้ในคำสั่งซื้อ
  - Web เรียกใช้งาน Service ผ่าน API ตาม Contract ที่กำหนด
  - **แผน Week 10:** ให้ Order Service เรียก Catalog Service ผ่าน HTTP (สัปดาห์นี้ยังไม่ดำเนินการ)
- **ห้าม:**
  - ห้าม import Schema หรือ Database Client ของอีก Service
  - ห้ามเปิดหรือเข้าถึงไฟล์ SQLite ของอีก Service โดยตรง
  - ห้ามสร้าง Foreign Key ที่เชื่อมข้ามฐานข้อมูลระหว่าง Service

## Trade-off

- **ประโยชน์:** สามารถแยกพัฒนา Deploy และ Scale แต่ละ Service ตามหน้าที่และเจ้าของข้อมูลได้อย่างอิสระ
- **ต้นทุน:** ต้องดูแลหลาย Process และหลายฐานข้อมูล รวมถึงต้องจัดการปัญหาการสื่อสารผ่าน Network และกรณีที่ Service อื่นไม่พร้อมใช้งาน

## Acceptance cases (สำหรับตรวจใน Action ถัดไป)

| กรณีที่ตรวจ | ผลที่คาด | ผลจริง | สถานะ |
|---|---|---|---|
| ฐานข้อมูลของแต่ละ Service | ใช้ไฟล์ SQLite แยกจากกัน | รอตรวจ | รอตรวจ |
| Port ของ Catalog Service | ใช้ Port `3101` | รอตรวจ | รอตรวจ |
| Port ของ Order Service | ใช้ Port `3102` | รอตรวจ | รอตรวจ |
| `GET /health` ของ Catalog Service | ตอบกลับ HTTP `200` พร้อม `service=catalog` และ `database=catalog.sqlite` | รอตรวจ | รอตรวจ |
| `GET /health` ของ Order Service | ตอบกลับ HTTP `200` พร้อม `service=orders` และ `database=orders.sqlite` | รอตรวจ | รอตรวจ |
| การเข้าถึงฐานข้อมูลข้าม Service | ไม่มีการเข้าถึงฐานข้อมูลของ Service อื่นโดยตรง | รอตรวจ | รอตรวจ |
| หยุด Catalog Service | Order Service ยังเรียก `GET /health` และได้รับ HTTP `200` | รอตรวจ | รอตรวจ |

> **หมายเหตุ:** Path, Port, ตาราง และ Fields ในเอกสารนี้ยึดตาม Boundary Map ที่ได้รับมา ยังไม่ได้ตรวจสอบกับ Source Code จริง ส่วนคอลัมน์ “ผลจริง” และ “สถานะ” ให้กรอกหลังจากทดสอบใน Action ถัดไป
