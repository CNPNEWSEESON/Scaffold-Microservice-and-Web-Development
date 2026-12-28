<script lang="ts">
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();
</script>

<main class="page">
  <div class="head">
    <h1>ทรัพยากรตัวอย่าง</h1>
    <p class="lead">รายการมาจาก Web-owned mock; ไม่ได้เรียก Microservice API</p>
  </div>

  <section class="card list" aria-labelledby="list-title">
    <div class="list-head">
      <h2 id="list-title">รายการ</h2>
      {#if data.state === 'ready'}
        <span class="count">{data.resources.length} รายการ</span>
      {/if}
    </div>

    {#if data.state === 'ready'}
      <ul>
        {#each data.resources as resource (resource.id)}
          <li>
            <span class="icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8 12 3 3 8v8l9 5 9-5V8Z"/><path d="m3 8 9 5 9-5"/><path d="M12 13v8"/></svg>
            </span>
            <div class="item">
              <strong>{resource.name}</strong>
              <span class="code">{resource.code}</span>
            </div>
            <span class="tag" class:off={!resource.isActive}>
              {resource.isActive ? 'พร้อมใช้งาน' : 'ปิดใช้งาน'}
            </span>
          </li>
        {/each}
      </ul>
    {:else if data.state === 'empty'}
      <div class="state">
        <span class="state-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11Z"/></svg>
        </span>
        <p data-testid="load-message">ไม่พบ resources ใน mock</p>
      </div>
    {:else}
      <div class="state error">
        <span class="state-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>
        </span>
        <p role="alert" data-testid="load-message">{data.message}</p>
      </div>
    {/if}
  </section>

  <p class="note">
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
    <span>สถานะ demo login เปลี่ยน UI เท่านั้น ไม่ได้ป้องกันข้อมูลใน API</span>
  </p>
</main>

<style>
  .page {
    max-width: 1080px;
    margin: 0 auto;
    padding: 32px 20px 56px;
    display: grid;
    gap: 20px;
  }
  .head h1 {
    margin: 0;
    font-size: clamp(1.5rem, 3vw, 1.9rem);
    letter-spacing: -0.02em;
    line-height: 1.25;
  }
  .lead {
    margin: 6px 0 0;
    color: var(--muted);
  }
  .card {
    background: var(--surface);
    border: 1px solid var(--line);
    border-radius: var(--radius);
    box-shadow: 0 1px 2px rgb(15 23 42 / 0.04);
  }
  .list-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px;
    border-bottom: 1px solid var(--line);
  }
  .list-head h2 {
    margin: 0;
    font-size: 1rem;
    font-weight: 600;
  }
  .count {
    font-size: 0.82rem;
    color: var(--muted);
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  li {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 14px 20px;
  }
  li + li {
    border-top: 1px solid var(--line);
  }
  .icon {
    display: grid;
    place-items: center;
    width: 38px;
    height: 38px;
    border-radius: 10px;
    background: var(--accent-soft);
    color: var(--accent);
    flex: none;
  }
  .item {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .item strong {
    font-weight: 600;
  }
  .code {
    color: var(--muted);
    font-size: 0.85rem;
  }
  .tag {
    padding: 3px 10px;
    border-radius: 999px;
    background: var(--ok-soft);
    color: var(--ok);
    font-size: 0.8rem;
    font-weight: 600;
    white-space: nowrap;
  }
  .tag.off {
    background: var(--bg);
    color: var(--muted);
  }
  .state {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    padding: 40px 20px;
    color: var(--muted);
  }
  .state p {
    margin: 0;
  }
  .state-icon {
    display: grid;
    place-items: center;
    width: 46px;
    height: 46px;
    border-radius: 50%;
    background: var(--bg);
  }
  .state.error {
    color: var(--danger);
  }
  .state.error .state-icon {
    background: var(--danger-soft);
  }
  .note {
    margin: 0;
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 12px 16px;
    border-radius: 10px;
    background: var(--warn-soft);
    color: var(--warn);
    font-size: 0.9rem;
  }
  .note svg {
    flex: none;
    margin-top: 3px;
  }
</style>