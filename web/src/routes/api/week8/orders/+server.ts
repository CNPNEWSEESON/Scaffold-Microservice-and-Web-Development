// Web mock: ตรวจข้อมูลซ้ำแล้วส่งผลจำลองกลับ ไม่บันทึกคำสั่งซื้อ
import { json } from '@sveltejs/kit';
import { findProduct, isValidQuantity } from '../../../../lib/week8/mockCatalog';
import type { RequestHandler } from './$types';

function invalid(message: string) {
	return json({ error: { code: 'VALIDATION_ERROR', message } }, { status: 422 });
}

export const POST: RequestHandler = async ({ request }) => {
	let body: unknown;
	try {
		body = await request.json();
	} catch {
		return invalid('request body ต้องเป็น JSON');
	}

	if (typeof body !== 'object' || body === null) {
		return invalid('request body ต้องเป็น JSON object');
	}

	const { productId, quantity } = body as Record<string, unknown>;
	const product = findProduct(productId);

	if (!product) return invalid('ไม่รู้จักสินค้านี้');
	if (!isValidQuantity(quantity)) return invalid('จำนวนต้องเป็นจำนวนเต็ม 1–99');

	// ชื่อและราคามาจาก catalog ฝั่ง server เท่านั้น
	return json(
		{
			orderId: `MOCK-${crypto.randomUUID().slice(0, 8)}`,
			orderStatus: 'created',
			item: { ...product, quantity },
			total: product.unitPrice * quantity
		},
		{ status: 201 }
	);
};
