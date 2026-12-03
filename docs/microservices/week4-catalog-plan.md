# แผน Catalog API

## วิธีเรียก API
- Method : GET
- Path : /api/v1/catalog/products
- Query : available (ไม่ส่งก็ได้) ส่งได้แค่ true หรือ false

## Request flow
รับคำขอ -> TypeBox ตรวจรูปแบบ -> handler ตรวจว่าเป็น true/false -> กรองสินค้า -> ส่งผลกลับ

## Response
สำเร็จ (200) :
{"data": [{ "id": "notebook", "name": "สมุดบันทึก", "priceSatang": 12900, "available": true }]}

ค่าผิด (422) :
{"error": { "code": "VALIDATION_ERROR" }}

## ตารางผลที่คาด

| ค่าที่ส่ง | Status | ผลที่คาด | เหตุผล |
|---|---|---|---|
| ไม่ส่ง available | 200 | สมุด + ปากกา | ไม่กรอง |
| available=true | 200 | เฉพาะสมุด | เอาเฉพาะที่พร้อมขาย |
| available=false | 200 | เฉพาะปากกา | เอาเฉพาะที่ไม่พร้อมขาย |
| available=yes | 422 | VALIDATION_ERROR | ไม่ใช่ true/false |
| available= (ว่าง) | 422 | VALIDATION_ERROR | ค่าเป็นข้อความว่าง |


