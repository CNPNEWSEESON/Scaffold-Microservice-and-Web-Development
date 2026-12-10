import { Elysia } from 'elysia';

type Role = 'buyer' | 'admin';

type CurrentUser = {
  id: string;
  role: Role;
};

// session จำลองสำหรับฝึกเท่านั้น: เดาได้ ห้ามใช้กับผู้ใช้จริง
const sessions = new Map<string, CurrentUser>([
  ['week7-test-buyer', { id: 'buyer-01', role: 'buyer' }],
  ['week7-test-admin', { id: 'admin-01', role: 'admin' }],
]);

const demoResources = [
  { id: 'res-201', code: 'ADP-USB-C-01', name: 'USB-C Adapter' },
  { id: 'res-202', code: 'KBD-WL-02', name: 'Wireless Keyboard' },
];

const unauthenticated = { error: { code: 'UNAUTHENTICATED' } };
const forbidden = { error: { code: 'FORBIDDEN' } };

export const authDemoRoutes = new Elysia({ prefix: '/api/v1/week7/demo' })
  .derive(({ cookie }) => {
    const sessionId = cookie.demo_session?.value;
    const currentUser =
      typeof sessionId === 'string' ? (sessions.get(sessionId) ?? null) : null;
    return { currentUser };
  })
  .get('/resources', ({ currentUser, set }) => {
    if (!currentUser) {
      set.status = 401;
      return unauthenticated;
    }
    return { data: demoResources };
  })
  .get('/admin/audit', ({ currentUser, set }) => {
    if (!currentUser) {
      set.status = 401;
      return unauthenticated;
    }
    if (currentUser.role !== 'admin') {
      set.status = 403;
      return forbidden;
    }
    return { data: { allowed: true } };
  });