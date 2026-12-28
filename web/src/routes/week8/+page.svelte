
<script lang="ts">
	import { onMount } from 'svelte';
	import { isValidQuantity, mockCatalog } from '../../lib/week8/mockCatalog';

	type Order = {
		orderId: string;
		orderStatus: string;
		item: { productId: string; name: string; unitPrice: number; quantity: number };
		total: number;
	};

	let productId = $state('');
	let quantity = $state('1');
	let status = $state<'idle' | 'submitting' | 'success' | 'error'>('idle');
	let errorMessage = $state('');
	let order = $state<Order | null>(null);
	let ready = $state(false);

	let selectedProduct = $derived(
		mockCatalog.find((p) => p.productId === productId)
	);

	let amount = $derived(Number(quantity.trim()));
	let estimatedTotal = $derived(
		selectedProduct && isValidQuantity(amount)
			? selectedProduct.unitPrice * amount
			: 0
	);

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
		if (!isValidQuantity(amount)) {
			return fail('กรุณาระบุจำนวนสินค้าตั้งแต่ 1 ถึง 99');
		}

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
				return fail('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่');
			}

			if (response.status === 422) {
				return fail('ข้อมูลไม่ถูกต้อง กรุณาตรวจสอบสินค้าและจำนวน');
			}

			if (response.status !== 201) {
				return fail(`เซิร์ฟเวอร์ขัดข้อง (HTTP ${response.status}) กรุณาลองใหม่`);
			}

			try {
				order = (await response.json()) as Order;
				status = 'success';
			} catch {
				fail('ไม่สามารถอ่านข้อมูลจากเซิร์ฟเวอร์ได้ กรุณาลองใหม่');
			}
		} catch {
			fail('เกิดข้อผิดพลาด กรุณาลองใหม่');
		}
	}
</script>

<svelte:head>
	<title>ร้านค้าออนไลน์ | สั่งซื้อสินค้า</title>
	<meta name="description" content="ระบบสั่งซื้อสินค้าจำลอง" />
</svelte:head>

<div class="page">
	<header class="header">
		<div class="header-inner">
			<a href="/" class="logo">
				<div class="logo-icon">
					<svg viewBox="0 0 24 24" fill="none">
						<path d="M4 8H20L18.5 21H5.5L4 8Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
						<path d="M9 9V6A3 3 0 0 1 15 6V9" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
					</svg>
				</div>
				<span>BOOKSTORE</span>
			</a>

			<div class="header-right">
				<span class="header-text">ร้านค้าออนไลน์</span>
				<div class="header-divider"></div>
				<span class="online"><span></span> พร้อมให้บริการ</span>
			</div>
		</div>
	</header>

	<main class="container">
		<div class="breadcrumb">
			<span>หน้าหลัก</span>
			<span class="slash">/</span>
			<strong>สั่งซื้อสินค้า</strong>
		</div>

		<section class="intro">
			<h1>สั่งซื้อสินค้า</h1>
			<p>เลือกสินค้าที่คุณต้องการและระบุจำนวนเพื่อดำเนินการสั่งซื้อ</p>
		</section>

		<div class="content">
			<section class="form-section">
				<div class="section-heading">
					<h2>รายละเอียดคำสั่งซื้อ</h2>
					<p>กรุณากรอกข้อมูลให้ครบถ้วน</p>
				</div>

				<form onsubmit={submitOrder} novalidate>
					<div class="field">
						<label for="product">เลือกสินค้า <span>*</span></label>
						<div class="select-wrap">
							<select id="product" bind:value={productId}>
								<option value="">กรุณาเลือกสินค้า</option>
								{#each mockCatalog as product (product.productId)}
									<option value={product.productId}>
										{product.name} — ฿{product.unitPrice.toLocaleString('th-TH')}
									</option>
								{/each}
							</select>
							<svg viewBox="0 0 24 24" fill="none">
								<path d="M6 9L12 15L18 9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
							</svg>
						</div>
					</div>

					<div class="field">
						<div class="label-row">
							<label for="quantity">จำนวนสินค้า <span>*</span></label>
							<small>1–99 ชิ้น</small>
						</div>
						<input
							id="quantity"
							type="text"
							inputmode="numeric"
							bind:value={quantity}
							placeholder="ระบุจำนวนสินค้า"
						/>
					</div>

					<div class="summary">
						<h3>สรุปรายการสินค้า</h3>

						<div class="summary-row">
							<span>สินค้า</span>
							<strong>{selectedProduct?.name ?? '-'}</strong>
						</div>

						<div class="summary-row">
							<span>ราคาต่อชิ้น</span>
							<strong>
								{#if selectedProduct}
									฿{selectedProduct.unitPrice.toLocaleString('th-TH')}
								{:else}
									-
								{/if}
							</strong>
						</div>

						<div class="summary-row">
							<span>จำนวน</span>
							<strong>{isValidQuantity(amount) ? amount + ' ชิ้น' : '-'}</strong>
						</div>

						<div class="summary-total">
							<span>ยอดรวมโดยประมาณ</span>
							<strong>฿{estimatedTotal.toLocaleString('th-TH')}</strong>
						</div>

						<p class="summary-note">* ยอดรวมจริงยืนยันตามข้อมูลที่ได้รับจากเซิร์ฟเวอร์</p>
					</div>

					{#if status === 'error'}
						<div class="error-box" role="alert">
							<svg viewBox="0 0 24 24" fill="none">
								<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.7"/>
								<path d="M12 8V12M12 16H12.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
							</svg>
							{errorMessage}
						</div>
					{/if}

					<button type="submit" disabled={!ready || status === 'submitting'}>
						{#if status === 'submitting'}
							<span class="spinner"></span>
							กำลังดำเนินการ...
						{:else}
							ยืนยันคำสั่งซื้อ
							<svg viewBox="0 0 24 24" fill="none">
								<path d="M5 12H19M12 5L19 12L12 19" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
							</svg>
						{/if}
					</button>
				</form>
			</section>

			<aside class="side-section">
				<div class="side-card">
					<h3>ข้อมูลการสั่งซื้อ</h3>
					<div class="side-item">
						<div class="side-icon">
							<svg viewBox="0 0 24 24" fill="none">
								<path d="M12 3L14.5 8.5L20 11L14.5 13.5L12 19L9.5 13.5L4 11L9.5 8.5L12 3Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
							</svg>
						</div>
						<div>
							<strong>สั่งซื้อได้ง่าย</strong>
							<p>เลือกสินค้าและระบุจำนวนที่ต้องการได้ทันที</p>
						</div>
					</div>

					<div class="side-item">
						<div class="side-icon">
							<svg viewBox="0 0 24 24" fill="none">
								<path d="M12 8V12L15 14M21 12A9 9 0 1 1 3 12A9 9 0 0 1 21 12Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
							</svg>
						</div>
						<div>
							<strong>ตรวจสอบรายการ</strong>
							<p>ตรวจสอบรายละเอียดและยอดรวมก่อนยืนยัน</p>
						</div>
					</div>

					<div class="side-item">
						<div class="side-icon">
							<svg viewBox="0 0 24 24" fill="none">
								<path d="M12 22S20 18 20 12V5L12 2L4 5V12C4 18 12 22 12 22Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
								<path d="M9 12L11 14L15 10" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
							</svg>
						</div>
						<div>
							<strong>ตรวจสอบข้อมูล</strong>
							<p>ระบบตรวจสอบข้อมูลก่อนส่งคำสั่งซื้อ</p>
						</div>
					</div>
				</div>

				<div class="notice">
					<strong>หมายเหตุ</strong>
					<p>นี่คือระบบสั่งซื้อสินค้าจำลองสำหรับการทดสอบการทำงานเท่านั้น ไม่มีการชำระเงินจริง</p>
				</div>
			</aside>
		</div>

		{#if status === 'success' && order}
			<section class="success">
				<div class="success-top">
					<div class="success-check">
						<svg viewBox="0 0 24 24" fill="none">
							<path d="M5 12L10 17L20 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
						</svg>
					</div>
					<div>
						<h2>สั่งซื้อสำเร็จ</h2>
						<p>ระบบได้รับคำสั่งซื้อของคุณเรียบร้อยแล้ว</p>
					</div>
				</div>

				<div class="order-number">
					<span>เลขคำสั่งซื้อ</span>
					<strong>{order.orderId}</strong>
				</div>

				<div class="success-row">
					<span>สินค้า</span>
					<strong>{order.item.name}</strong>
				</div>
				<div class="success-row">
					<span>จำนวน</span>
					<strong>{order.item.quantity} ชิ้น</strong>
				</div>
				<div class="success-row">
					<span>ราคาต่อชิ้น</span>
					<strong>฿{order.item.unitPrice.toLocaleString('th-TH')}</strong>
				</div>
				<div class="success-row">
					<span>สถานะ</span>
					<strong class="success-status">{order.orderStatus}</strong>
				</div>

				<div class="success-total">
					<span>ยอดรวมทั้งหมด</span>
					<strong>฿{order.total.toLocaleString('th-TH')}</strong>
				</div>
			</section>
		{/if}
	</main>

	<footer>
		<div class="footer-inner">
			<span>© 2026 BOOKSTORE</span>
			<span>ระบบสั่งซื้อสินค้าจำลอง</span>
		</div>
	</footer>
</div>

<style>
	:global(*) {
		box-sizing: border-box;
	}

	:global(body) {
		margin: 0;
		background: #fff;
		color: #202938;
		font-family: 'Noto Sans Thai', Tahoma, system-ui, sans-serif;
		font-size: 14px;
	}

	:global(button), :global(input), :global(select) {
		font: inherit;
	}

	.page {
		min-height: 100vh;
		background: #fff;
	}

	.header {
		height: 68px;
		border-bottom: 1px solid #eaecf0;
		background: #fff;
	}

	.header-inner, .footer-inner {
		max-width: 1080px;
		height: 100%;
		margin: auto;
		padding: 0 24px;
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.logo {
		display: flex;
		align-items: center;
		gap: 10px;
		color: #172d50;
		text-decoration: none;
		font-size: 16px;
		font-weight: 800;
		letter-spacing: .4px;
	}

	.logo-icon {
		width: 35px;
		height: 35px;
		display: grid;
		place-items: center;
		border-radius: 7px;
		background: #172d50;
		color: white;
	}

	.logo-icon svg {
		width: 21px;
		height: 21px;
	}

	.header-right {
		display: flex;
		align-items: center;
		gap: 15px;
		font-size: 12px;
	}

	.header-text {
		color: #667085;
	}

	.header-divider {
		width: 1px;
		height: 18px;
		background: #e4e7ec;
	}

	.online {
		display: flex;
		align-items: center;
		gap: 7px;
		color: #16834a;
	}

	.online span {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: #22a06b;
	}

	.container {
		max-width: 1000px;
		margin: auto;
		padding: 30px 24px 65px;
	}

	.breadcrumb {
		display: flex;
		gap: 10px;
		color: #98a2b3;
		font-size: 12px;
	}

	.breadcrumb .slash {
		color: #d0d5dd;
	}

	.breadcrumb strong {
		color: #344054;
		font-weight: 500;
	}

	.intro {
		margin: 34px 0 30px;
	}

	.intro h1 {
		margin: 0 0 8px;
		color: #172d50;
		font-size: 29px;
		font-weight: 750;
		letter-spacing: -.7px;
	}

	.intro p {
		margin: 0;
		color: #667085;
		font-size: 13px;
	}

	.content {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 300px;
		gap: 45px;
		align-items: start;
	}

	.section-heading {
		padding-bottom: 20px;
		border-bottom: 1px solid #eaecf0;
		margin-bottom: 23px;
	}

	.section-heading h2 {
		margin: 0 0 5px;
		font-size: 17px;
		font-weight: 700;
		color: #202939;
	}

	.section-heading p {
		margin: 0;
		font-size: 12px;
		color: #98a2b3;
	}

	form {
		display: grid;
		gap: 22px;
	}

	.field {
		display: grid;
		gap: 9px;
	}

	.field label {
		color: #344054;
		font-size: 13px;
		font-weight: 600;
	}

	.field label span {
		color: #e04444;
	}

	.label-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.label-row small {
		color: #98a2b3;
		font-size: 11px;
	}

	.select-wrap {
		position: relative;
	}

	select, input {
		width: 100%;
		height: 44px;
		padding: 0 13px;
		outline: none;
		border: 1px solid #d0d5dd;
		border-radius: 6px;
		background: white;
		color: #344054;
		font-size: 13px;
		transition: border-color .15s, box-shadow .15s;
	}

	select {
		padding-right: 38px;
		appearance: none;
		cursor: pointer;
	}

	select option {
		background: white;
		color: #344054;
	}

	.select-wrap svg {
		position: absolute;
		right: 13px;
		top: 50%;
		width: 17px;
		height: 17px;
		color: #667085;
		transform: translateY(-50%);
		pointer-events: none;
	}

	select:focus, input:focus {
		border-color: #315c96;
		box-shadow: 0 0 0 3px #315c9615;
	}

	input::placeholder {
		color: #b0b8c5;
	}

	.summary {
		padding: 18px;
		border: 1px solid #eaecf0;
		border-radius: 7px;
		background: #fafbfc;
	}

	.summary h3 {
		margin: 0 0 17px;
		font-size: 13px;
		font-weight: 700;
		color: #344054;
	}

	.summary-row {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 12px;
		margin-bottom: 13px;
		font-size: 12px;
	}

	.summary-row span {
		color: #667085;
	}

	.summary-row strong {
		color: #344054;
		font-weight: 550;
		text-align: right;
	}

	.summary-total {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		padding-top: 15px;
		margin-top: 4px;
		border-top: 1px solid #e4e7ec;
	}

	.summary-total span {
		font-size: 13px;
		font-weight: 600;
		color: #344054;
	}

	.summary-total strong {
		color: #172d50;
		font-size: 21px;
		font-weight: 750;
	}

	.summary-note {
		margin: 12px 0 0;
		color: #98a2b3;
		font-size: 10px;
	}

	button[type="submit"] {
		width: 100%;
		height: 46px;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 10px;
		border: none;
		border-radius: 6px;
		background: #172d50;
		color: white;
		font-size: 13px;
		font-weight: 650;
		cursor: pointer;
		transition: background .15s;
	}

	button[type="submit"]:hover:not(:disabled) {
		background: #244473;
	}

	button[type="submit"]:disabled {
		opacity: .6;
		cursor: not-allowed;
	}

	button[type="submit"] svg {
		width: 17px;
		height: 17px;
	}

	.spinner {
		width: 15px;
		height: 15px;
		border: 2px solid #ffffff60;
		border-top-color: white;
		border-radius: 50%;
		animation: spin .7s linear infinite;
	}

	@keyframes spin {
		to { transform: rotate(360deg); }
	}

	.error-box {
		display: flex;
		align-items: flex-start;
		gap: 9px;
		padding: 12px;
		border: 1px solid #fecdca;
		border-radius: 6px;
		background: #fef3f2;
		color: #b42318;
		font-size: 12px;
		line-height: 1.6;
	}

	.error-box svg {
		width: 17px;
		height: 17px;
		flex-shrink: 0;
	}

	.side-card {
		padding: 20px;
		border: 1px solid #eaecf0;
		border-radius: 7px;
	}

	.side-card > h3 {
		margin: 0 0 21px;
		padding-bottom: 15px;
		border-bottom: 1px solid #eaecf0;
		font-size: 14px;
		font-weight: 700;
	}

	.side-item {
		display: flex;
		align-items: flex-start;
		gap: 12px;
		margin-bottom: 22px;
	}

	.side-item:last-child {
		margin-bottom: 0;
	}

	.side-icon {
		width: 34px;
		height: 34px;
		flex-shrink: 0;
		display: grid;
		place-items: center;
		border-radius: 6px;
		background: #f0f4fa;
		color: #315c96;
	}

	.side-icon svg {
		width: 18px;
		height: 18px;
	}

	.side-item strong {
		display: block;
		margin: 1px 0 5px;
		color: #344054;
		font-size: 12px;
	}

	.side-item p {
		margin: 0;
		color: #98a2b3;
		font-size: 11px;
		line-height: 1.7;
	}

	.notice {
		margin-top: 15px;
		padding: 16px;
		border-left: 3px solid #315c96;
		background: #f6f8fb;
	}

	.notice strong {
		color: #344054;
		font-size: 12px;
	}

	.notice p {
		margin: 7px 0 0;
		color: #667085;
		font-size: 11px;
		line-height: 1.8;
	}

	.success {
		max-width: 620px;
		margin-top: 35px;
		padding: 23px;
		border: 1px solid #b7e4c7;
		border-radius: 7px;
		background: #f6fcf8;
	}

	.success-top {
		display: flex;
		align-items: center;
		gap: 13px;
		padding-bottom: 19px;
		border-bottom: 1px solid #d9eee0;
	}

	.success-check {
		width: 39px;
		height: 39px;
		display: grid;
		place-items: center;
		border-radius: 50%;
		background: #dcfce7;
		color: #15803d;
	}

	.success-check svg {
		width: 22px;
		height: 22px;
	}

	.success-top h2 {
		margin: 0 0 4px;
		color: #166534;
		font-size: 17px;
	}

	.success-top p {
		margin: 0;
		color: #667085;
		font-size: 11px;
	}

	.order-number {
		display: flex;
		justify-content: space-between;
		gap: 10px;
		padding: 16px 0;
		border-bottom: 1px solid #d9eee0;
		font-size: 12px;
	}

	.order-number span, .success-row span {
		color: #667085;
	}

	.order-number strong {
		color: #344054;
		overflow-wrap: anywhere;
		text-align: right;
	}

	.success-row {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		margin-top: 15px;
		font-size: 12px;
	}

	.success-row strong {
		color: #344054;
		text-align: right;
	}

	.success-status {
		color: #15803d !important;
	}

	.success-total {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		margin-top: 19px;
		padding-top: 17px;
		border-top: 1px solid #d9eee0;
	}

	.success-total span {
		color: #344054;
		font-size: 13px;
		font-weight: 650;
	}

	.success-total strong {
		color: #15803d;
		font-size: 21px;
	}

	footer {
		border-top: 1px solid #eaecf0;
		height: 62px;
	}

	.footer-inner {
		color: #98a2b3;
		font-size: 11px;
	}

	@media (max-width: 700px) {
		.header-inner, .footer-inner {
			padding: 0 17px;
		}

		.header-text, .header-divider {
			display: none;
		}

		.container {
			padding: 24px 18px 45px;
		}

		.intro {
			margin: 27px 0 25px;
		}

		.intro h1 {
			font-size: 25px;
		}

		.content {
			grid-template-columns: 1fr;
			gap: 25px;
		}

		.side-section {
			display: grid;
			grid-template-columns: 1fr;
		}

		.success {
			padding: 18px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		*, *::before, *::after {
			animation-duration: .01ms !important;
			transition-duration: .01ms !important;
		}
	}
</style>
