// ข้อมูลสินค้าจำลองสำหรับ Week 8 (ไม่ได้มาจากฐานข้อมูลหรือ Microservice)
export type Product = { productId: string; name: string; unitPrice: number };

export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 99;

export const mockCatalog: Product[] = [
	{ productId: 'notebook', name: 'สมุด', unitPrice: 129 },
	{ productId: 'pen', name: 'ปากกา', unitPrice: 25 },
	{ productId: 'bag', name: 'กระเป๋าผ้า', unitPrice: 199 }
];

export function findProduct(productId: unknown): Product | undefined {
	return mockCatalog.find((p) => p.productId === productId);
}

export function isValidQuantity(quantity: unknown): quantity is number {
	return (
		typeof quantity === 'number' &&
		Number.isInteger(quantity) &&
		quantity >= MIN_QUANTITY &&
		quantity <= MAX_QUANTITY
	);
}
