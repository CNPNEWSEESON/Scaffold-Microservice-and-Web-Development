# Week 7 Authentication Plan

สถานะ: PROPOSED — local teaching fixture only

> ผลในตารางนี้เป็น "ผลที่คาด" จากการออกแบบ ไม่ใช่ผลรันจริง (ผลรันจริงบันทึกใน Act 3)

| Endpoint | Cookie / session | ผู้ใช้ / role | Status ที่คาด | Response body ที่คาด | ข้อมูลที่ห้ามคืน | เหตุผล |
| --- | --- | --- | --- | --- | --- | --- |
| GET /api/v1/week7/demo/resources | ไม่มี cookie | ไม่มี | 401 | {"error":{"code":"UNAUTHENTICATED"}} | รายการสินค้า | ยืนยันตัวตนไม่ได้ |
| GET /api/v1/week7/demo/resources | demo_session=unknown | ไม่มี | 401 | {"error":{"code":"UNAUTHENTICATED"}} | รายการสินค้า | ไม่พบ session |
| GET /api/v1/week7/demo/resources | demo_session=week7-test-buyer | buyer-01 / buyer | 200 | {"data":[{"id":"res-201","code":"ADP-USB-C-01","name":"USB-C Adapter"},{"id":"res-202","code":"KBD-WL-02","name":"Wireless Keyboard"}]} | ข้อมูล admin audit | buyer มีสิทธิ์ดูรายการสินค้า |
| GET /api/v1/week7/demo/resources | demo_session=week7-test-admin | admin-01 / admin | 200 | {"data":[{"id":"res-201","code":"ADP-USB-C-01","name":"USB-C Adapter"},{"id":"res-202","code":"KBD-WL-02","name":"Wireless Keyboard"}]} | ข้อมูล admin audit จาก endpoint นี้ | admin มีสิทธิ์ดูรายการสินค้า |
| GET /api/v1/week7/demo/admin/audit | ไม่มี cookie | ไม่มี | 401 | {"error":{"code":"UNAUTHENTICATED"}} | ข้อมูล admin audit | ยืนยันตัวตนไม่ได้ |
| GET /api/v1/week7/demo/admin/audit | demo_session=unknown | ไม่มี | 401 | {"error":{"code":"UNAUTHENTICATED"}} | ข้อมูล admin audit | ไม่พบ session |
| GET /api/v1/week7/demo/admin/audit | demo_session=week7-test-buyer | buyer-01 / buyer | 403 | {"error":{"code":"FORBIDDEN"}} | ข้อมูล admin audit | รู้ตัวตนแล้วแต่ไม่มีสิทธิ์ |
| GET /api/v1/week7/demo/admin/audit | demo_session=week7-test-admin | admin-01 / admin | 200 | {"data":{"allowed":true}} | ข้อมูลอื่นนอกขอบเขต | admin มีสิทธิ์ |

## หมายเหตุ

- Session ID ในตารางเป็นค่าสำหรับฝึกที่เดาได้ ห้ามใช้กับผู้ใช้จริง
- ไม่เชื่อ role ที่ client ส่งมาเอง (เช่น `?role=admin` หรือ request body) ใช้เฉพาะ role จาก session ฝั่ง server
- ลำดับการตรวจ: ตรวจตัวตน (`currentUser`) ก่อน แล้วจึงตรวจ role