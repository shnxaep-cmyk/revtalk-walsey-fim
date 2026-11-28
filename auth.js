(() => {
  const root = document.querySelector('#authRoot');
  const app = document.querySelector('.app');
  const presets = [
    ['10 minutes', 10 * 60_000], ['30 minutes', 30 * 60_000], ['1 hour', 60 * 60_000],
    ['1 day', 24 * 60 * 60_000], ['7 days', 7 * 24 * 60 * 60_000],
    ['1 month', 30 * 24 * 60 * 60_000], ['3 months', 90 * 24 * 60 * 60_000]
  ];
  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  async function api(url, options = {}) {
    const response = await fetch(url, { ...options, credentials: 'same-origin', headers: { 'Content-Type': 'application/json', ...(options.headers || {}) } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Request failed.');
    return data;
  }
  function showLogin(message = '') {
    app.hidden = true; root.hidden = false;
    root.innerHTML = `<div class="auth-wrap"><section class="auth-card"><div class="auth-brand">Revtak Demo</div><h1>Sign in to continue</h1><p>Use the access details provided by your administrator.</p><p class="demo-note">Simulation only. This demo does not connect to a bank or process real payments.</p><form class="auth-form" id="loginForm"><label>Username<input name="username" autocomplete="username" required maxlength="40"></label><label>Password<span class="password-control"><input name="password" id="loginPassword" type="password" autocomplete="current-password" required><button type="button" id="togglePassword" class="password-toggle" aria-label="Show password" aria-pressed="false">Show</button></span></label><div class="auth-error" id="loginError">${esc(message)}</div><button class="auth-primary">Sign in securely</button></form><button type="button" class="contact-admin-toggle" id="contactAdminToggle" aria-expanded="false">Contact admin</button><div class="auth-links" id="adminContactLinks" hidden><a href="https://instagram.com/fimpong34" target="_blank" rel="noopener noreferrer">Instagram @fimpong34</a><a href="https://t.me/fimpong34" target="_blank" rel="noopener noreferrer">Telegram</a><a href="https://www.tiktok.com/@fimpong_34" target="_blank" rel="noopener noreferrer">TikTok</a></div></section></div>`;
    document.querySelector('#togglePassword').onclick = e => {
      const input = document.querySelector('#loginPassword'); const visible = input.type === 'password';
      input.type = visible ? 'text' : 'password'; e.currentTarget.textContent = visible ? 'Hide' : 'Show';
      e.currentTarget.setAttribute('aria-label', visible ? 'Hide password' : 'Show password'); e.currentTarget.setAttribute('aria-pressed', String(visible));
    };
    document.querySelector('#contactAdminToggle').onclick = e => {
      const links = document.querySelector('#adminContactLinks'); links.hidden = !links.hidden;
      e.currentTarget.setAttribute('aria-expanded', String(!links.hidden));
    };
    document.querySelector('#loginForm').addEventListener('submit', async e => {
      e.preventDefault(); const button = e.currentTarget.querySelector('button'); button.disabled = true; button.textContent = 'Signing in…';
      try { const form = new FormData(e.currentTarget); const result = await api('/api/login', { method: 'POST', body: JSON.stringify({ username: form.get('username'), password: form.get('password') }) }); await enter(result); }
      catch (err) { document.querySelector('#loginError').textContent = err.message; button.disabled = false; button.textContent = 'Sign in securely'; }
    });
  }
  async function enter(session) {
    if (session.role === 'admin') return renderAdmin();
    root.hidden = true; app.hidden = false;
    if (window.RevtakAuth?.resume) window.RevtakAuth.resume(session.username, session.expiresAt, Boolean(session.expiresAt));
  }
  function renderAdmin() {
    app.hidden = true; root.hidden = false;
    root.innerHTML = `<div class="admin-panel"><header class="admin-head"><div><div class="auth-brand">Revtak Demo · Admin</div><h1>Access dashboard</h1><p>Manage demo accounts and their expiry.</p></div><div class="admin-actions"><button id="viewDemo" class="secondary">Open demo</button><button id="logout">Sign out</button></div></header><main class="admin-content"><section class="admin-stats"><article class="stat-card"><span>Total users</span><strong id="statTotal">—</strong></article><article class="stat-card"><span>Active</span><strong id="statActive">—</strong></article><article class="stat-card"><span>Expired</span><strong id="statExpired">—</strong></article><article class="stat-card"><span>Expiring in 24h</span><strong id="statSoon">—</strong></article></section><div class="admin-grid"><section class="admin-box"><h2>Create customer account</h2><form class="admin-form" id="createUser"><label class="field-label">Username<input name="username" required minlength="3" maxlength="40" pattern="[a-zA-Z0-9_.-]+" autocomplete="off"></label><label class="field-label">Temporary password<span class="password-control"><input name="password" id="newCustomerPassword" type="password" required minlength="12" maxlength="128" autocomplete="new-password"><button type="button" id="toggleCustomerPassword" class="password-toggle" aria-label="Show password" aria-pressed="false">Show</button></span><small>Password must be at least 12 characters. It cannot be viewed again after creation.</small></label><label class="field-label">Access duration<select name="preset">${presets.map((p,i)=>`<option value="${i}">${p[0]}</option>`).join('')}<option value="custom">Custom duration</option></select></label><div class="row custom-fields" hidden><label class="field-label">Amount<input name="amount" type="number" min="1" value="1"></label><label class="field-label">Unit<select name="unit"><option value="m">Minutes</option><option value="h">Hours</option><option value="d">Days</option></select></label></div><div class="admin-toast" id="formMessage"></div><button>Create account</button></form></section><section class="admin-box"><h2>Customer access</h2><div class="admin-toolbar"><input type="search" id="userSearch" placeholder="Search username…" aria-label="Search username"><button id="refreshUsers" class="secondary">Refresh</button></div><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Username</th><th>Status</th><th>Time left</th><th>Expires</th><th>Actions</th></tr></thead><tbody id="userRows"><tr><td colspan="5">Loading users…</td></tr></tbody></table></div><div class="admin-toast" id="tableMessage"></div></section></div></main></div>`;
    document.querySelector('#logout').onclick = logout;
    document.querySelector('#viewDemo').onclick = () => { root.hidden = true; app.hidden = false; window.RevtakAuth?.resume('Admin'); };
    const select = document.querySelector('[name=preset]');
    select.onchange = () => { document.querySelector('.custom-fields').hidden = select.value !== 'custom'; };
    document.querySelector('#toggleCustomerPassword').onclick = e => {
      const input = document.querySelector('#newCustomerPassword'); const visible = input.type === 'password';
      input.type = visible ? 'text' : 'password'; e.currentTarget.textContent = visible ? 'Hide' : 'Show';
      e.currentTarget.setAttribute('aria-label', visible ? 'Hide password' : 'Show password'); e.currentTarget.setAttribute('aria-pressed', String(visible));
    };
    document.querySelector('#createUser').onsubmit = async e => {
      e.preventDefault(); const form = e.currentTarget; const data = new FormData(form); const createdPassword = String(data.get('password')); const durationMs = data.get('preset') === 'custom' ? Number(data.get('amount')) * ({ m: 60_000, h: 3_600_000, d: 86_400_000 }[data.get('unit')]) : presets[Number(data.get('preset'))][1];
      const msg = document.querySelector('#formMessage'); msg.textContent = '';
      try { await api('/api/admin/users', { method: 'POST', body: JSON.stringify({ username: data.get('username'), password: createdPassword, durationMs }) }); form.reset(); select.onchange(); const passwordInput = document.querySelector('#newCustomerPassword'); passwordInput.value = createdPassword; passwordInput.type = 'text'; document.querySelector('#toggleCustomerPassword').textContent = 'Hide'; document.querySelector('#toggleCustomerPassword').setAttribute('aria-pressed', 'true'); msg.textContent = 'Account created. Copy the visible password now; the database stores only a one-way hash.'; await loadUsers(); }
      catch (err) { msg.textContent = err.message; }
    };
    document.querySelector('#refreshUsers').onclick = () => loadUsers();
    let timer; document.querySelector('#userSearch').oninput = () => { clearTimeout(timer); timer = setTimeout(() => loadUsers(), 250); };
    loadUsers();
  }
  function remaining(date) {
    const ms = new Date(date).getTime() - Date.now(); if (ms <= 0) return 'Expired';
    const units = [['d', 86400000], ['h', 3600000], ['m', 60000]]; let left = ms; const parts = [];
    for (const [label, size] of units) { const n = Math.floor(left / size); left %= size; if (n || parts.length) parts.push(`${n}${label}`); }
    parts.push(`${Math.floor(left / 1000)}s`); return parts.slice(0, 2).join(' ');
  }
  async function loadUsers() {
    const rows = document.querySelector('#userRows'); if (!rows) return;
    try {
      const data = await api(`/api/admin/users?q=${encodeURIComponent(document.querySelector('#userSearch').value)}`);
      document.querySelector('#statTotal').textContent = data.stats.total; document.querySelector('#statActive').textContent = data.stats.active; document.querySelector('#statExpired').textContent = data.stats.expired; document.querySelector('#statSoon').textContent = data.stats.expiringSoon;
      rows.innerHTML = data.users.length ? data.users.map(u => `<tr><td data-label="Username"><strong>${esc(u.username)}</strong></td><td data-label="Status"><span class="user-status ${u.expired ? 'expired' : ''}">${u.expired ? 'Expired' : 'Active'}</span></td><td data-label="Time left" data-expiry="${esc(u.expiresAt)}">${remaining(u.expiresAt)}</td><td data-label="Expires">${new Date(u.expiresAt).toLocaleString()}</td><td data-label="Actions"><div class="table-actions"><button data-change="${esc(u.id)}" data-ms="3600000" class="secondary" title="Add 1 hour">+1h</button><button data-change="${esc(u.id)}" data-ms="-3600000" class="secondary" title="Remove 1 hour">−1h</button><button data-delete="${esc(u.id)}" class="danger">Delete</button></div></td></tr>`).join('') : '<tr><td colspan="5">No customer accounts found.</td></tr>';
      rows.querySelectorAll('[data-change]').forEach(button => button.onclick = async () => { try { await api(`/api/admin/users/${encodeURIComponent(button.dataset.change)}/time`, { method: 'PATCH', body: JSON.stringify({ changeMs: Number(button.dataset.ms) }) }); await loadUsers(); } catch (err) { document.querySelector('#tableMessage').textContent = err.message; } });
      rows.querySelectorAll('[data-delete]').forEach(button => button.onclick = async () => { if (!confirm('Delete this customer account and end its sessions?')) return; try { await api(`/api/admin/users/${encodeURIComponent(button.dataset.delete)}`, { method: 'DELETE' }); await loadUsers(); } catch (err) { document.querySelector('#tableMessage').textContent = err.message; } });
    } catch (err) { rows.innerHTML = `<tr><td colspan="5">${esc(err.message)}</td></tr>`; }
  }
  async function logout() { try { await api('/api/logout', { method: 'POST' }); } catch {} showLogin(); }
  window.RevtakAuth = { resume(username, expiresAt, announce = false) { document.body.dataset.accessUsername = username || ''; if (typeof window.render === 'function') window.render(); if (announce && expiresAt) showTimeNotice(expiresAt); } };
  function showTimeNotice(expiresAt) {
    document.querySelector('.access-time-notice')?.remove();
    const notice = document.createElement('div'); notice.className = 'access-time-notice'; notice.setAttribute('role', 'status');
    const update = () => {
      const left = new Date(expiresAt).getTime() - Date.now();
      if (left <= 0) { notice.textContent = 'Access expired'; return; }
      const days = Math.floor(left / 86400000); const hours = Math.floor((left % 86400000) / 3600000); const minutes = Math.floor((left % 3600000) / 60000); const seconds = Math.floor((left % 60000) / 1000);
      const parts = [];
      if (days) parts.push(`${days}d`);
      if (hours || days) parts.push(`${hours}h`);
      if (minutes || hours || days) parts.push(`${minutes}m`);
      parts.push(`${seconds}s`);
      notice.textContent = `Time left: ${parts.join(' ')}`;
    };
    update(); document.body.append(notice); const ticker = setInterval(update, 1000); setTimeout(() => { clearInterval(ticker); notice.remove(); }, 3000);
  }
  (async () => {
    try { const status = await api('/api/status'); await enter(status); }
    catch (err) { showLogin(err.message.includes('expired') ? 'Your session has expired. Sign in again.' : ''); }
  })();
})();
