<script lang="ts">
	import { onMount } from 'svelte';
	import { isValidQuantity, mockCatalog } from '../../lib/week8/mockCatalog';

	type Order = {
		orderId: string;
		orderStatus: string;
		item: { productId: string; name: string; unitPrice: number; quantity: number };
		total: number;
	};

	// cart state อยู่ในหน้านี้เท่านั้น reload แล้วหาย
	let productId = $state('');
	let quantity = $state('1');
	let status = $state<'idle' | 'submitting' | 'success' | 'error'>('idle');
	let errorMessage = $state('');
	let order = $state<Order | null>(null);
	let ready = $state(false);

	// กันการกดส่งก่อนที่หน้าเว็บจะพร้อมรับ event
	onMount(() => {
		ready = true;
	});

	function fail(message: string) {
		errorMessage = message;
		status = 'error';
	}

	async function submitOrder(event: SubmitEvent) {
		event.preventDefault();
		if (status === 'submitting') return;

		order = null;
		errorMessage = '';

		if (!productId) return fail('กรุณาเลือกสินค้า');

		const amount = Number(quantity.trim());
		if (!isValidQuantity(amount)) return fail('กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99');

		status = 'submitting';
		try {
			let response: Response;
			try {
				response = await fetch('/api/week8/orders', {
					method: 'POST',
					headers: { 'content-type': 'application/json' },
					body: JSON.stringify({ productId, quantity: amount })
				});
			} catch {
				return fail('เชื่อมต่อไม่ได้ (network error) กรุณาตรวจการเชื่อมต่อแล้วลองใหม่');
			}

			if (response.status === 422) {
				return fail('ข้อมูลไม่ถูกต้อง กรุณาตรวจสอบสินค้าและจำนวน');
			}
			if (response.status !== 201) {
				return fail(`เซิร์ฟเวอร์ขัดข้อง (HTTP ${response.status}) กรุณาลองใหม่ภายหลัง`);
			}

			try {
				order = (await response.json()) as Order;
				status = 'success';
			} catch {
				fail('อ่านผลจากเซิร์ฟเวอร์ไม่ได้ กรุณาลองใหม่');
			}
		} catch {
			fail('เกิดข้อผิดพลาด กรุณาลองใหม่');
		}
	}
</script>

<svelte:head><title>สั่งซื้อสินค้าจำลอง</title></svelte:head>

<main>
	<h1>สั่งซื้อสินค้าจำลอง</h1>

	<form onsubmit={submitOrder} novalidate>
		<label for="product">สินค้า</label>
		<select id="product" bind:value={productId}>
			<option value="">เลือกสินค้า</option>
			{#each mockCatalog as product (product.productId)}
				<option value={product.productId}>{product.name} ({product.unitPrice} บาท)</option>
			{/each}
		</select>

		<label for="quantity">จำนวน (1–99)</label>
		<input id="quantity" type="text" inputmode="numeric" bind:value={quantity} />

		<button type="submit" disabled={!ready || status === 'submitting'}>ส่งคำสั่งซื้อ</button>
	</form>

	<!-- live region ต้องอยู่ในหน้าตลอด เพื่อให้ screen reader ประกาศข้อความที่เปลี่ยน -->
	<div role="status" aria-live="polite">
		{#if status === 'submitting'}
			<p>กำลังส่งคำสั่งซื้อ…</p>
		{:else if status === 'success' && order}
			<h2>สั่งซื้อสำเร็จ</h2>
			<p>เลขคำสั่งซื้อ: {order.orderId} (สถานะ: {order.orderStatus})</p>
			<p>{order.item.name} จำนวน {order.item.quantity} ราคาชิ้นละ {order.item.unitPrice} บาท</p>
			<p>ยอดรวม {order.total} บาท</p>
		{/if}
	</div>

	<div role="alert">
		{#if status === 'error'}
			<p class="error">ผิดพลาด: {errorMessage}</p>
		{/if}
	</div>
</main>

<style>
	main {
		max-width: 28rem;
		margin: 2rem auto;
		padding: 0 1rem;
		font-family: system-ui, sans-serif;
	}
	form {
		display: grid;
		gap: 0.5rem;
	}
	select,
	input,
	button {
		font: inherit;
		padding: 0.5rem;
	}
	button {
		margin-top: 0.5rem;
	}
	.error {
		border-left: 4px solid currentColor;
		padding-left: 0.75rem;
		color: #b00020;
	}
</style>
