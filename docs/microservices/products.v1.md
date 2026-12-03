# API Contract: products.v1

| รายการ | ค่า |
|---|---|
| สถานะ | **PROPOSED** (รอผู้สอนยืนยัน) |
| เวอร์ชัน | v1 |
| ระบบ | Mini E-commerce |
| แผนที่เกี่ยวข้อง | [`docs/microservices/week6-crud-plan.md`](../microservices/week6-crud-plan.md) |

## 1. ข้อตกลงทั่วไป

- Content type ของ request และ response ที่มี body: `application/json`
- เวลาใช้รูปแบบ ISO 8601 (UTC) เช่น `2026-12-03T09:00:00.000Z`
- `id` และ `createdAt` เซิร์ฟเวอร์สร้างเอง client ส่งมาไม่ได้
- ข้อความ `code` และ `name` ถูก trim ช่องว่างหน้า-หลังก่อนตรวจและก่อนบันทึก
- ฟิลด์ที่ไม่ได้ระบุใน contract ถือว่าไม่ถูกต้อง (422)

## 2. Product object

```json
{
  "id": "prd_01",
  "code": "NOTE-001",
  "name": "สมุดบันทึก",
  "isActive": true,
  "createdAt": "2026-12-03T09:00:00.000Z"
}
```

| Field | ชนิด | ข้อกำหนด |
|---|---|---|
| `id` | string | ไม่ซ้ำ, เซิร์ฟเวอร์สร้าง |
| `code` | string | ไม่ซ้ำ, ความยาวอย่างน้อย 1 ตัวอักษรหลัง trim |
| `name` | string | ความยาวอย่างน้อย 1 ตัวอักษรหลัง trim |
| `isActive` | boolean | `true` = เปิดขาย, `false` = ปิดขาย |
| `createdAt` | string (ISO 8601) | เซิร์ฟเวอร์สร้าง ไม่เปลี่ยนภายหลัง |

> `isActive` บอกเพียงว่าสินค้าเปิดขายหรือไม่ ไม่ได้บอกว่ามีสินค้าคงเหลือ

## 3. Endpoints

| Method | Path | Success | Error |
|---|---|---|---|
| `POST` | `/products` | 201 | 409, 422 |
| `GET` | `/products` | 200 | 422 |
| `GET` | `/products/:id` | 200 | 404 |
| `PATCH` | `/products/:id` | 200 | 404, 409, 422 |
| `DELETE` | `/products/:id` | 204 | 404 |

### 3.1 POST /products

สร้างสินค้าใหม่

**Request body**

```json
{ "code": "NOTE-001", "name": "สมุดบันทึก", "isActive": true }
```

| Field | จำเป็น | หมายเหตุ |
|---|---|---|
| `code` | ใช่ | string, `minLength 1` |
| `name` | ใช่ | string, `minLength 1` |
| `isActive` | ไม่ | boolean, ค่าเริ่มต้น `true` |

**201 Created** — body คือ product object

**409 Conflict** — `code` ซ้ำกับสินค้าที่มีอยู่ (`DUPLICATE_CODE`)

**422 Unprocessable Entity** — ข้อมูลไม่ผ่านการตรวจ (`VALIDATION_ERROR`) เช่น ไม่ส่ง `name`, `code` เป็น `""`, ส่ง `id` มาด้วย

### 3.2 GET /products

ดึงรายการสินค้า

**Query parameters**

| ชื่อ | จำเป็น | ค่า | ความหมาย |
|---|---|---|---|
| `isActive` | ไม่ | `true` หรือ `false` | กรองตามสถานะ ถ้าไม่ส่งจะคืนทั้งหมด |

**200 OK**

```json
{
  "items": [
    {
      "id": "prd_01",
      "code": "NOTE-001",
      "name": "สมุดบันทึก",
      "isActive": true,
      "createdAt": "2026-12-03T09:00:00.000Z"
    }
  ]
}
```

- ไม่มีข้อมูล → 200 พร้อม `{ "items": [] }` (ไม่ใช่ 404)
- เรียงตาม `createdAt` จากเก่าไปใหม่

**422** — `isActive` ไม่ใช่ `true` หรือ `false`

### 3.3 GET /products/:id

**200 OK** — body คือ product object

**404 Not Found** — ไม่พบ `id` (`PRODUCT_NOT_FOUND`)

### 3.4 PATCH /products/:id

แก้ไขบางฟิลด์

**Request body** — ส่งอย่างน้อย 1 ฟิลด์จาก `code`, `name`, `isActive`

```json
{ "name": "สมุดบันทึกปกแข็ง" }
```

- แก้ `id` หรือ `createdAt` ไม่ได้ (422)
- body ว่าง `{}` ไม่ผ่าน (422)

**200 OK** — body คือ product object ที่อัปเดตแล้ว

**404** — ไม่พบ `id` (`PRODUCT_NOT_FOUND`)

**409** — `code` ใหม่ซ้ำกับสินค้าอื่น (`DUPLICATE_CODE`) การส่ง `code` เดิมของสินค้านั้นเองไม่ถือว่าซ้ำ

**422** — ข้อมูลไม่ผ่านการตรวจ (`VALIDATION_ERROR`)

### 3.5 DELETE /products/:id

**Soft delete** — ตั้ง `isActive = false` ไม่ลบแถวออกจากฐานข้อมูล (เพื่อไม่ให้ชนกับ foreign key ของ `orders` ในอนาคต)

**204 No Content** — ไม่มี body ถ้าสินค้าปิดขายอยู่แล้วก็ตอบ 204 เช่นกัน

**404** — ไม่พบ `id` (`PRODUCT_NOT_FOUND`)

## 4. รูปแบบ error

ใช้ร่วมกันทุก endpoint

```json
{
  "error": {
    "code": "DUPLICATE_CODE",
    "message": "code นี้ถูกใช้แล้ว"
  }
}
```

| HTTP | `error.code` | สาเหตุ |
|---|---|---|
| 404 | `PRODUCT_NOT_FOUND` | ไม่พบ `id` |
| 409 | `DUPLICATE_CODE` | ชน `UNIQUE` ของ `code` |
| 422 | `VALIDATION_ERROR` | ข้อมูลไม่ผ่านการตรวจ |

ข้อความใน `message` ใช้แสดงผลได้ แต่ client ควรตัดสินใจจาก HTTP status และ `error.code`

## 5. ตัวอย่างการเรียกใช้

**สร้างสินค้า**

```
POST /products
{ "code": "NOTE-001", "name": "สมุดบันทึก" }

→ 201
{ "id": "prd_01", "code": "NOTE-001", "name": "สมุดบันทึก", "isActive": true, "createdAt": "2026-12-03T09:00:00.000Z" }
```

**สร้างซ้ำด้วย code เดิม**

```
POST /products
{ "code": "NOTE-001", "name": "สมุดบันทึกเล่มอื่น" }

→ 409
{ "error": { "code": "DUPLICATE_CODE", "message": "code นี้ถูกใช้แล้ว" } }
```

**ชื่อว่าง**

```
POST /products
{ "code": "NOTE-002", "name": "" }

→ 422
{ "error": { "code": "VALIDATION_ERROR", "message": "name ต้องมีอย่างน้อย 1 ตัวอักษร" } }
```

**ปิดขายสินค้า**

```
DELETE /products/prd_01

→ 204
```

## 6. ความสัมพันธ์กับฐานข้อมูล

| Contract | ฐานข้อมูล |
|---|---|
| `code` ซ้ำ → 409 | `UNIQUE` ใน SQLite (แปลง error เป็น 409 ที่ชั้น API) |
| `name` ขาดหาย → 422 | `NOT NULL` เป็นด่านสุดท้าย; ชั้น API ตรวจก่อน |
| `code` / `name` เป็น `""` → 422 | ฐานข้อมูลไม่ป้องกัน ต้องตรวจที่ TypeBox |

## 7. นอกขอบเขตของ v1

- ราคา (`priceCents`) และจำนวนคงเหลือ (`stock`)
- Endpoint ของคำสั่งซื้อ (`/orders`)
- Pagination และการค้นหาด้วยชื่อ
- การยืนยันตัวตนและสิทธิ์ผู้ใช้

## 8. นโยบายเปลี่ยนแปลง

- เพิ่มฟิลด์ที่ไม่บังคับหรือ endpoint ใหม่ → คง `v1` ได้
- เปลี่ยนชื่อ ลบฟิลด์ หรือเปลี่ยนความหมายของ status → ต้องออก `v2`
- เปลี่ยนสถานะเป็น **ACCEPTED** เมื่อผู้สอนยืนยัน และบันทึกวันที่ไว้ที่นี่

| วันที่ | การเปลี่ยนแปลง | สถานะ |
|---|---|---|
| 2026-12-03 | ร่างแรก | PROPOSED |