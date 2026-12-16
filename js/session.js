(() => {
  'use strict';

  async function request(path, options) {
    const response = await fetch(path, { credentials: 'same-origin', ...options });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.ok) throw Object.assign(new Error(result.error || 'Error de sesión.'), { status: response.status });
    return result;
  }

  async function loadSession() {
    try {
      const { user } = await request('/api/auth/me');
      window.GAGR_USER = user;
      document.dispatchEvent(new CustomEvent('gagr:session', { detail: user }));
      const host = document.querySelector('.report-actions, .header-actions, .schedule-report-actions');
      if (!host || document.querySelector('#session-control')) return user;
      const control = document.createElement('div');
      control.id = 'session-control';
      control.style.cssText = 'display:flex;align-items:center;gap:8px;margin-left:6px';
      control.innerHTML = `<span title="${escapeHtml(user.email)}" style="max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#718096;font-size:12px;font-weight:700">${escapeHtml(user.name)}</span><button type="button" title="Cerrar sesión" aria-label="Cerrar sesión" style="border:1px solid #dce4eb;border-radius:6px;padding:7px 10px;color:#44566c;background:#fff;font-family:inherit;font-size:11px;font-weight:700;cursor:pointer">Salir</button>`;
      control.querySelector('button').addEventListener('click', async () => {
        await request('/api/auth/logout', { method: 'POST' }).catch(() => null);
        window.location.replace('/login.html');
      });
      host.append(control);
      return user;
    } catch (error) {
      if (error.status === 401) window.location.replace(`/login.html?next=${encodeURIComponent(location.pathname + location.search)}`);
      throw error;
    }
  }

  function escapeHtml(value) {
    const element = document.createElement('span');
    element.textContent = value || '';
    return element.innerHTML;
  }

  window.GAGR_SESSION_READY = loadSession();
  window.GAGR_SESSION_READY.catch(() => null);
})();
