import { expect, test, type Page } from '@playwright/test';

const API = '**/api/week8/orders';
const PENDING = 'กำลังส่งคำสั่งซื้อ…';

const submitButton = (page: Page) => page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' });

async function fillOrder(page: Page, quantity: string) {
	await expect(submitButton(page)).toBeEnabled();
	await page.getByLabel('สินค้า').selectOption('notebook');
	await page.getByLabel('จำนวน').fill(quantity);
}

// นับ POST ที่หน้าเว็บส่งออกไปจริง
function trackPosts(page: Page) {
	const posts: unknown[] = [];
	page.on('request', (r) => {
		if (r.method() === 'POST' && r.url().endsWith('/api/week8/orders')) posts.push(r.postDataJSON());
	});
	return posts;
}

test.beforeEach(async ({ page }) => {
	await page.goto('/week8');
});

// ตัวอย่างจาก template (เพิ่มการรอให้ปุ่มพร้อมก่อนกรอก)
test('rejects quantity zero before sending', async ({ page }) => {
	let requests = 0;
	page.on('request', (request) => {
		if (request.method() === 'POST' && new URL(request.url()).pathname === '/api/week8/orders') {
			requests += 1;
		}
	});
	await expect(submitButton(page)).toBeEnabled();
	await page.getByLabel('สินค้า').selectOption('notebook');
	await page.getByLabel('จำนวน').fill('0');
	await page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' }).click();
	await expect(page.getByText('กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99')).toBeVisible();
	expect(requests).toBe(0);
});

for (const [quantity, total] of [['1', 129], ['2', 258], ['99', 12771]] as const) {
	test(`สำเร็จ: สมุด ${quantity} เล่ม`, async ({ page }) => {
		const posts = trackPosts(page);
		await fillOrder(page, quantity);
		await submitButton(page).click();

		await expect(page.getByRole('status')).toContainText('สั่งซื้อสำเร็จ');
		await expect(page.getByRole('status')).toContainText(`ยอดรวม ${total} บาท`);
		expect(posts).toEqual([{ productId: 'notebook', quantity: Number(quantity) }]);
	});
}

for (const quantity of ['', '100', '1.5']) {
	test(`จำนวนไม่ถูกต้อง "${quantity}": ไม่ส่ง request`, async ({ page }) => {
		const posts = trackPosts(page);
		await fillOrder(page, quantity);
		await submitButton(page).click();

		await expect(page.getByRole('alert')).toContainText('กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99');
		expect(posts).toHaveLength(0);
	});
}

test('ไม่เลือกสินค้า: ไม่ส่ง request', async ({ page }) => {
	const posts = trackPosts(page);
	await submitButton(page).click();

	await expect(page.getByRole('alert')).toContainText('กรุณาเลือกสินค้า');
	expect(posts).toHaveLength(0);
});

for (const data of [
	{ productId: 'unknown', quantity: 1 },
	{ productId: 'notebook', quantity: 0 },
	{ productId: 'notebook', quantity: 100 },
	{ productId: 'notebook', quantity: 1.5 },
	{ productId: 'notebook', quantity: '2' }
]) {
	test(`ส่งตรงไป mock ได้ 422: ${JSON.stringify(data)}`, async ({ request }) => {
		const response = await request.post('/api/week8/orders', { data });
		expect(response.status()).toBe(422);
	});
}

test('ระหว่างรอ: แสดง pending ปิดปุ่ม และไม่ส่งซ้ำ', async ({ page }) => {
	let release!: () => void;
	const gate = new Promise<void>((resolve) => (release = resolve));
	await page.route(API, async (route) => {
		await gate;
		await route.continue();
	});
	const posts = trackPosts(page);
	await fillOrder(page, '2');
	await submitButton(page).click();

	await expect(page.getByRole('status')).toContainText(PENDING);
	await expect(submitButton(page)).toBeDisabled();
	await submitButton(page).click({ force: true });
	await page.getByLabel('จำนวน').press('Enter');
	expect(posts).toHaveLength(1);

	release();
	await expect(page.getByRole('status')).toContainText('ยอดรวม 258 บาท');
	await expect(submitButton(page)).toBeEnabled();
});

const failures = [
	{ name: 'HTTP 422', status: 422, message: 'กรุณาตรวจสอบสินค้าและจำนวน' },
	{ name: 'HTTP 500', status: 500, message: 'เซิร์ฟเวอร์ขัดข้อง' },
	{ name: 'network error', status: null, message: 'เชื่อมต่อไม่ได้' }
];

for (const { name, status, message } of failures) {
	test(`${name}: แจ้งข้อผิดพลาด เก็บค่าเดิม และส่งใหม่ได้`, async ({ page }) => {
		await page.route(API, (route) =>
			status === null
				? route.abort()
				: route.fulfill({ status, json: { error: { code: 'TEST', message: 'test' } } })
		);
		await fillOrder(page, '2');
		await submitButton(page).click();

		await expect(page.getByRole('alert')).toContainText(message);
		await expect(page.getByLabel('สินค้า')).toHaveValue('notebook');
		await expect(page.getByLabel('จำนวน')).toHaveValue('2');
		await expect(submitButton(page)).toBeEnabled();

		await page.unroute(API);
		await submitButton(page).click();
		await expect(page.getByRole('status')).toContainText('ยอดรวม 258 บาท');
	});
}