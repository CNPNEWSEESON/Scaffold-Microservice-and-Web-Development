<script lang="ts">
  type CatalogItem = {
    id: string;
    name: string;
    unitPriceSatang: number;
  };

  const catalogUrl = "/week5/catalog.json";

  async function loadCatalog(): Promise<void> {
    const result = document.querySelector("#catalog-result");
    if (result === null) return;
    result.textContent = "กำลังโหลดข้อมูลจำลอง...";
    try {
      const response = await fetch(catalogUrl);
      if (!response.ok) {
        result.textContent = "HTTP error: " + response.status;
        return;
      }
      const items = (await response.json()) as CatalogItem[];
      if (items.length === 0) {
        result.textContent = "ไม่มีรายการใน mock";
        return;
      }
      result.textContent = items
        .map((item) => item.name + ": " + item.unitPriceSatang + " สตางค์")
        .join("\n");
    } catch {
      result.textContent = "ไม่มี HTTP response หรืออ่าน JSON ไม่ได้; ตรวจ Network panel";
    }
  }
</script>

<main class="page">
  <section class="intro">
    <h1>โหลด catalog mock</h1>
    <p class="note">ข้อมูลนี้เป็น fixture ของ Web สำหรับฝึก ไม่ใช่ Microservice API</p>
    <button class="load" type="button" onclick={loadCatalog}>โหลดข้อมูลจำลอง</button>
  </section>

  <div class="slip">
    <div class="slip-body">
      <span class="stamp" aria-hidden="true">ข้อมูลจำลอง</span>
      <div class="slip-head">
        <strong>รายการสินค้า</strong>
        <span>{catalogUrl}</span>
      </div>
      <pre id="catalog-result" aria-live="polite">กดปุ่มเพื่อโหลดข้อมูล</pre>
    </div>
  </div>
</main>

<style>
  @import url("https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Thai:wght@400;500;600&family=Noto+Serif+Thai:wght@600;700&display=swap");

  :global(:root) {
    --desk: #e4e8ec;
    --grid: rgba(37, 64, 217, 0.07);
    --paper: #fcfcf9;
    --ink: #17202b;
    --ink-soft: #566170;
    --cobalt: #2540d9;
    --stamp: #cf2a37;
  }

  :global(body) {
    margin: 0;
    min-height: 100vh;
    font-family: "IBM Plex Sans Thai", system-ui, sans-serif;
    color: var(--ink);
    background-color: var(--desk);
    background-image:
      linear-gradient(var(--grid) 1px, transparent 1px),
      linear-gradient(90deg, var(--grid) 1px, transparent 1px);
    background-size: 28px 28px;
  }

  .page {
    box-sizing: border-box;
    min-height: 100vh;
    max-width: 62rem;
    margin: 0 auto;
    padding: clamp(1.5rem, 6vw, 5rem) clamp(1.25rem, 5vw, 3rem);
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 25rem);
    gap: clamp(2rem, 6vw, 5rem);
    align-items: center;
  }

  /* ฝั่งซ้าย */
  h1 {
    margin: 0 0 1rem;
    font-family: "Noto Serif Thai", serif;
    font-weight: 700;
    font-size: clamp(2.3rem, 5.5vw, 3.6rem);
    line-height: 1.35;
    letter-spacing: -0.01em;
  }

  .note {
    margin: 0 0 2.25rem;
    max-width: 26rem;
    line-height: 1.8;
    color: var(--ink-soft);
  }

  .load {
    padding: 0.8rem 1.6rem;
    font: 600 1.05rem "IBM Plex Sans Thai", sans-serif;
    color: #fff;
    background: var(--cobalt);
    border: 2px solid var(--ink);
    border-radius: 6px;
    box-shadow: 4px 4px 0 var(--ink);
    cursor: pointer;
    transition:
      transform 0.12s ease,
      box-shadow 0.12s ease;
  }

  .load:hover {
    transform: translate(-2px, -2px);
    box-shadow: 6px 6px 0 var(--ink);
  }

  .load:active {
    transform: translate(4px, 4px);
    box-shadow: 0 0 0 var(--ink);
  }

  .load:focus-visible {
    outline: 3px solid var(--cobalt);
    outline-offset: 4px;
  }

  /* ใบเสร็จ: จุดเด่นเดียวของหน้านี้ */
  .slip {
    filter: drop-shadow(0 1px 1px rgba(23, 32, 43, 0.25))
      drop-shadow(0 14px 18px rgba(23, 32, 43, 0.14));
    transform: rotate(1.2deg);
  }

  .slip-body {
    position: relative;
    padding: 1.5rem 1.6rem 2.6rem;
    background: var(--paper);
    /* ขอบล่างฉีกเป็นฟันปลา */
    -webkit-mask: conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / 16px 100%;
    mask: conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / 16px 100%;
  }

  .slip-head {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
    padding-right: 7rem;
    padding-bottom: 1rem;
    border-bottom: 2px dashed var(--ink);
  }

  .slip-head strong {
    font-size: 1.15rem;
    font-weight: 600;
  }

  .slip-head span {
    font-size: 0.85rem;
    color: var(--ink-soft);
    overflow-wrap: anywhere;
  }

  pre {
    margin: 0;
    padding: 1rem 0 0.25rem;
    min-height: 6rem;
    overflow-x: auto;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    font: 400 1rem/2 "IBM Plex Sans Thai", sans-serif;
    font-variant-numeric: tabular-nums;
  }

  .stamp {
    position: absolute;
    top: 1.1rem;
    right: 1.2rem;
    padding: 0.15rem 0.6rem;
    font-weight: 600;
    font-size: 0.95rem;
    color: var(--stamp);
    border: 2px solid var(--stamp);
    border-radius: 4px;
    transform: rotate(-9deg);
    mix-blend-mode: multiply;
    opacity: 0.85;
    pointer-events: none;
  }

  @media (max-width: 48rem) {
    .page {
      grid-template-columns: minmax(0, 1fr);
      align-items: start;
    }
    .slip {
      transform: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .load {
      transition: none;
    }
  }
</style>