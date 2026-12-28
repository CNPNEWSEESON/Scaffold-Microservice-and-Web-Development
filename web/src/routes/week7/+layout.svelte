<script lang="ts">
  import type { Snippet } from 'svelte';
  import { page } from '$app/state';

  let { children }: { children: Snippet } = $props();

  // demo login: เป็นสถานะบนหน้าจอเท่านั้น ไม่มี session จริง
  // เปลี่ยนหน้าในเว็บแล้วค่ายังอยู่ แต่ reload แล้วกลับเป็นค่าเริ่มต้น
  let demoSignedIn = $state(false);

  const links = [
    { href: '/week7', label: 'หน้าทรัพยากร' },
    { href: '/week7/account', label: 'หน้าบัญชีตัวอย่าง' }
  ];
</script>

<svelte:head>
  <title>Week 7 — Routing and data loading</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
  <link
    rel="stylesheet"
    href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans+Thai:wght@400;500;600;700&display=swap"
  />
</svelte:head>

<div class="shell">
  <header class="topbar">
    <div class="topbar-inner">
      <a class="brand" href="/week7" aria-label="CNP">
        <span class="logo" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 3 7l9 5 9-5-9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/></svg>
        </span>
        CNP
      </a>

      <nav aria-label="เมนูตัวอย่าง Week 7">
        {#each links as link (link.href)}
          <a
            href={link.href}
            class:active={page.url.pathname === link.href}
            aria-current={page.url.pathname === link.href ? 'page' : undefined}
          >
            {link.label}
          </a>
        {/each}
      </nav>

      <div class="session">
        <p role="status" class="pill" class:ok={demoSignedIn}>
          <span class="dot" aria-hidden="true"></span>
          {#if demoSignedIn}
            สถานะ UI: เข้าระบบตัวอย่างในหน้านี้แล้ว
          {:else}
            สถานะ UI: ยังไม่ได้เข้าสู่ระบบตัวอย่าง
          {/if}
        </p>

        {#if demoSignedIn}
          <span class="avatar" aria-hidden="true">D</span>
          <button type="button" class="btn ghost" onclick={() => (demoSignedIn = false)}>
            ออกจากระบบตัวอย่าง
          </button>
        {:else}
          <button type="button" class="btn primary" onclick={() => (demoSignedIn = true)}>
            เข้าสู่ระบบตัวอย่าง
          </button>
        {/if}
      </div>
    </div>
  </header>

  {@render children()}
</div>

<style>
  :global(:root) {
    --bg: #f6f7fb;
    --surface: #ffffff;
    --ink: #0f172a;
    --muted: #64748b;
    --line: #e5e7ef;
    --accent: #4f46e5;
    --accent-ink: #ffffff;
    --accent-soft: #eef0ff;
    --ok: #047857;
    --ok-soft: #e7f8f0;
    --warn: #b45309;
    --warn-soft: #fff4e0;
    --danger: #b42318;
    --danger-soft: #fdecea;
    --radius: 12px;
    --font: 'Inter', 'Noto Sans Thai', system-ui, -apple-system, 'Segoe UI', sans-serif;
  }
  :global(body) {
    margin: 0;
    background: var(--bg);
    color: var(--ink);
    font-family: var(--font);
    line-height: 1.6;
    -webkit-font-smoothing: antialiased;
  }
  :global(*:focus-visible) {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  .topbar {
    position: sticky;
    top: 0;
    z-index: 10;
    background: rgb(255 255 255 / 0.85);
    backdrop-filter: saturate(180%) blur(10px);
    border-bottom: 1px solid var(--line);
  }
  .topbar-inner {
    max-width: 1080px;
    margin: 0 auto;
    padding: 10px 20px;
    min-height: 40px;
    display: flex;
    align-items: center;
    gap: 16px;
    flex-wrap: wrap;
  }
  .brand {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    font-weight: 700;
    letter-spacing: -0.01em;
    color: var(--ink);
    text-decoration: none;
    white-space: nowrap;
  }
  .logo {
    display: grid;
    place-items: center;
    width: 30px;
    height: 30px;
    border-radius: 9px;
    background: var(--accent);
    color: var(--accent-ink);
  }
  nav {
    display: flex;
    gap: 4px;
    flex: 1;
  }
  nav a {
    padding: 7px 12px;
    border-radius: 8px;
    color: var(--muted);
    font-size: 0.92rem;
    font-weight: 500;
    text-decoration: none;
    white-space: nowrap;
    transition: background-color 0.15s, color 0.15s;
  }
  nav a:hover {
    background: var(--bg);
    color: var(--ink);
  }
  nav a.active {
    background: var(--accent-soft);
    color: var(--accent);
  }

  .session {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .pill {
    margin: 0;
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 3px 10px;
    border-radius: 999px;
    background: var(--bg);
    color: var(--muted);
    font-size: 0.82rem;
    font-weight: 500;
  }
  .pill.ok {
    background: var(--ok-soft);
    color: var(--ok);
  }
  .dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: currentColor;
    flex: none;
  }
  .avatar {
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: var(--accent);
    color: var(--accent-ink);
    font-size: 0.85rem;
    font-weight: 700;
  }
  .btn {
    font: inherit;
    font-weight: 600;
    font-size: 0.88rem;
    padding: 7px 14px;
    border-radius: 9px;
    border: 1px solid transparent;
    cursor: pointer;
    white-space: nowrap;
    transition: background-color 0.15s, border-color 0.15s;
  }
  .btn.primary {
    background: var(--accent);
    color: var(--accent-ink);
  }
  .btn.primary:hover {
    background: #4338ca;
  }
  .btn.ghost {
    background: var(--surface);
    color: var(--ink);
    border-color: var(--line);
  }
  .btn.ghost:hover {
    background: var(--bg);
  }

  @media (max-width: 860px) {
    nav {
      order: 3;
      flex-basis: 100%;
      overflow-x: auto;
    }
    .session {
      margin-left: auto;
    }
  }
  @media (max-width: 520px) {
    .session {
      flex-wrap: wrap;
      justify-content: flex-end;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    nav a,
    .btn {
      transition: none;
    }
  }
</style>