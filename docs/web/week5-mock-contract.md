# Web Week 5 mock — web-week5-catalog.mock.v1

- Owner: Web Development
- Source file: web/static/week5/catalog.json
- URL ใน dev server: GET /week5/catalog.json
- Fields: id (string), name (string), unitPriceSatang (integer)
- Success: JSON array ของรายการสินค้า
- Empty: JSON array ว่าง
- HTTP error: response.ok เป็น false เช่น 404
- Network error: ไม่มี HTTP response
- สถานะ: ข้อมูลจำลองสำหรับฝึก ไม่ใช่ Microservice contract ที่ตกลงแล้ว
- ข้อจำกัด: type assertion ไม่ตรวจ JSON จริง ให้เทียบ fixture กับ type ด้วยตนเอง 