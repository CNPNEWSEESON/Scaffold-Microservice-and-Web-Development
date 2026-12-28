# Week 8 — บันทึกผลการตรวจ

- ผู้ตรวจ / เลขที่: ตูน
- วันที่: 29/12/2569
- branch (`git branch --show-current`): week8-web
- environment (OS, `bun --version`, browser): Window, 1.4.2, Chrome

## คำสั่งและ output จริง (รันใน web/)
### bun run test:e2e -- e2e/week8-order-flow.spec.ts
```
Running 17 tests using 2 workers
  ✓   1 [chromium] › e2e/week8-order-flow.spec.ts:44:1 › สำเร็จ: สมุด 1 เล่ม (476ms)
  ✓   2 [chromium] › e2e/week8-order-flow.spec.ts:28:0 › rejects quantity zero before sending (488ms)
  ✓   3 [chromium] › e2e/week8-order-flow.spec.ts:44:1 › สำเร็จ: สมุด 2 เล่ม (386ms)
  ✓   4 [chromium] › e2e/week8-order-flow.spec.ts:44:1 › สำเร็จ: สมุด 99 เล่ม (359ms)
  ✓   5 [chromium] › e2e/week8-order-flow.spec.ts:56:1 › จำนวนไม่ถูกต้อง "": ไม่ส่ง request (375ms)
  ✓   6 [chromium] › e2e/week8-order-flow.spec.ts:56:1 › จำนวนไม่ถูกต้อง "100": ไม่ส่ง request (315ms)
  ✓   7 [chromium] › e2e/week8-order-flow.spec.ts:56:1 › จำนวนไม่ถูกต้อง "1.5": ไม่ส่ง request (343ms)
  ✓   8 [chromium] › e2e/week8-order-flow.spec.ts:66:0 › ไม่เลือกสินค้า: ไม่ส่ง request (281ms)
  ✓   9 [chromium] › e2e/week8-order-flow.spec.ts:81:1 › ส่งตรงไป mock ได้ 422: {"productId":"notebook","quantity":0} (234ms)
  ✓  10 [chromium] › e2e/week8-order-flow.spec.ts:81:1 › ส่งตรงไป mock ได้ 422: {"productId":"unknown","quantity":1} (238ms)
  ✓  11 [chromium] › e2e/week8-order-flow.spec.ts:81:1 › ส่งตรงไป mock ได้ 422: {"productId":"notebook","quantity":100} (204ms)
  ✓  12 [chromium] › e2e/week8-order-flow.spec.ts:81:1 › ส่งตรงไป mock ได้ 422: {"productId":"notebook","quantity":1.5} (201ms)
  ✓  13 [chromium] › e2e/week8-order-flow.spec.ts:81:1 › ส่งตรงไป mock ได้ 422: {"productId":"notebook","quantity":"2"} (201ms)
  ✓  14 [chromium] › e2e/week8-order-flow.spec.ts:87:0 › ระหว่างรอ: แสดง pending ปิดปุ่ม และไม่ส่งซ้ำ (456ms)
  ✓  15 [chromium] › e2e/week8-order-flow.spec.ts:116:1 › HTTP 422: แจ้งข้อผิดพลาด เก็บค่าเดิม และส่งใหม่ได้ (444ms)
  ✓  16 [chromium] › e2e/week8-order-flow.spec.ts:116:1 › HTTP 500: แจ้งข้อผิดพลาด เก็บค่าเดิม และส่งใหม่ได้ (441ms)
  ✓  17 [chromium] › e2e/week8-order-flow.spec.ts:116:1 › network error: แจ้งข้อผิดพลาด เก็บค่าเดิม และส่งใหม่ได้ (399ms)
  17 passed (4.4s)
```


## ผลแต่ละกรณี
| กรณี | ผลที่คาด | ผลจริง | ผ่าน/ไม่ผ่าน |
|---|---|---|---|
| สำเร็จ (1, 2, 99) | สรุปและยอดรวมจาก response | ระบบแสดงสรุปคำสั่งซื้อและคำนวณยอดรวมถูกต้อง | ผ่าน |
| จำนวนผิด / ไม่เลือกสินค้า | แจ้งเตือน ไม่ส่ง request | ระบบแจ้งเตือนและไม่ส่ง request ไปยัง API | ผ่าน |
| ส่งตรงข้อมูลผิด | 422 | Mock API ปฏิเสธข้อมูลที่ไม่ถูกต้องและส่ง HTTP 422 | ผ่าน |
| pending | ข้อความรอ ปุ่มปิด ส่งครั้งเดียว | แสดงสถานะกำลังดำเนินการ ปิดปุ่ม และป้องกันการส่งซ้ำ | ผ่าน |
| HTTP 422 / 500 | แจ้งผิดพลาด คงค่าเดิม | ระบบแจ้งข้อผิดพลาดและเก็บค่าเดิมไว้ สามารถส่งใหม่ได้ | ผ่าน |
| network error | แจ้งเชื่อมต่อไม่ได้ ส่งใหม่ได้ | ระบบแจ้งข้อผิดพลาดจากการเชื่อมต่อและสามารถส่งใหม่ได้ | ผ่าน |

## คำอธิบายของฉัน
- test กรณีสำเร็จตรวจอะไร: ตรวจสอบว่าระบบสามารถสั่งซื้อสินค้าได้ถูกต้องตามจำนวนที่ระบุ และแสดงสรุปคำสั่งซื้อพร้อมยอดรวมที่ได้รับจาก response ได้อย่างถูกต้อง
- test กรณีผิดพลาดตรวจอะไร: ตรวจสอบว่าระบบสามารถตรวจจับข้อมูลที่ไม่ถูกต้อง เช่น ไม่กรอกจำนวน จำนวนเกินกำหนด จำนวนทศนิยม หรือไม่ได้เลือกสินค้า รวมถึงตรวจสอบว่าระบบไม่ส่ง request เมื่อข้อมูลไม่ถูกต้อง
- ทำไมต้องตรวจทั้ง browser และ mock: เพราะ Browser ใช้ตรวจสอบการทำงานของหน้าเว็บไซต์และการแสดงผลที่ผู้ใช้เห็น ส่วน Mock ใช้จำลอง API เพื่อตรวจสอบการรับส่งข้อมูลและการตอบกลับของระบบ ทำให้สามารถทดสอบได้ทั้งสองส่วน
- pending เริ่มและจบเมื่อใด: เริ่มเมื่อผู้ใช้กดปุ่มสั่งซื้อและระบบกำลังรอ response จาก API และสิ้นสุดเมื่อได้รับผลตอบกลับหรือเกิดข้อผิดพลาด
- HTTP 422 ต่างจาก network error อย่างไร: HTTP 422 คือเซิร์ฟเวอร์ได้รับ request แล้ว แต่ข้อมูลไม่ถูกต้องตามเงื่อนไข ส่วน Network Error คือไม่สามารถเชื่อมต่อหรือรับการตอบกลับจากเซิร์ฟเวอร์ได้

## Feedback และสิ่งที่ต้องตรวจซ้ำ
- ควรทดสอบเพิ่มเติมกับ API จริง เพื่อให้มั่นใจว่าการทำงานร่วมกับ Backend ถูกต้อง

## ข้อจำกัด
ทดสอบเฉพาะเว็บกับ Web mock ไม่ใช่ Microservice integration และไม่มีการบันทึกคำสั่งซื้อถาวร
