<main class="page">
  <div class="head">
    <h1>หน้า account preview</h1>
    <p class="lead">เปิด URL นี้ได้โดยตรงแม้ยังไม่ได้กด demo sign-in</p>
  </div>

  <section class="card profile" aria-label="ตัวอย่างโปรไฟล์">
    <span class="avatar" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>
    </span>
    <div class="lines" aria-hidden="true">
      <span class="line w1"></span>
      <span class="line w2"></span>
    </div>
  </section>

  <p class="note">
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
    <span>หน้านี้ไม่มีข้อมูลส่วนบุคคลและไม่มี authorization check</span>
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
  .profile {
    padding: 24px;
    display: flex;
    align-items: center;
    gap: 18px;
  }
  .avatar {
    display: grid;
    place-items: center;
    width: 60px;
    height: 60px;
    border-radius: 50%;
    background: var(--accent-soft);
    color: var(--accent);
    flex: none;
  }
  .lines {
    flex: 1;
    display: grid;
    gap: 10px;
  }
  .line {
    display: block;
    height: 10px;
    border-radius: 999px;
    background: var(--line);
  }
  .w1 {
    width: 40%;
  }
  .w2 {
    width: 65%;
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