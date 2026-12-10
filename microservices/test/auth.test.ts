import { describe, expect, test } from 'bun:test';
import { authDemoRoutes } from '../src/auth';

const base = 'http://localhost/api/v1/week7/demo';

function call(path: string, sessionId?: string) {
  const headers: Record<string, string> = {};
  if (sessionId) headers.Cookie = `demo_session=${sessionId}`;
  return authDemoRoutes.handle(new Request(`${base}${path}`, { headers }));
}

describe('week7 auth demo', () => {
  test('ไม่มี cookie และ session ไม่รู้จัก -> 401 UNAUTHENTICATED', async () => {
    for (const sessionId of [undefined, 'unknown']) {
      const res = await call('/resources', sessionId);
      expect(res.status).toBe(401);
      expect(await res.json()).toEqual({ error: { code: 'UNAUTHENTICATED' } });
    }
  });

  test('buyer ดูรายการสินค้าได้ -> 200', async () => {
    const res = await call('/resources', 'week7-test-buyer');
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      data: [
        { id: 'res-201', code: 'ADP-USB-C-01', name: 'USB-C Adapter' },
        { id: 'res-202', code: 'KBD-WL-02', name: 'Wireless Keyboard' },
      ],
    });
  });

  test('buyer ดู admin audit -> 403 FORBIDDEN และไม่มีข้อมูล audit', async () => {
    const res = await call('/admin/audit', 'week7-test-buyer');
    const text = await res.text();
    expect(res.status).toBe(403);
    expect(JSON.parse(text)).toEqual({ error: { code: 'FORBIDDEN' } });
    expect(text).not.toContain('allowed');
  });

  test('admin ดู admin audit -> 200 allowed: true', async () => {
    const res = await call('/admin/audit', 'week7-test-admin');
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ data: { allowed: true } });
  });
});