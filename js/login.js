(() => {
  'use strict';
  const form = document.querySelector('#login-form');
  const button = document.querySelector('#login-button');
  const errorBox = document.querySelector('#login-error');
  const password = document.querySelector('#password');
  const passwordToggle = document.querySelector('#password-toggle');
  const forgotPassword = document.querySelector('#forgot-password');

  passwordToggle.addEventListener('click', () => {
    const showing = password.type === 'text';
    password.type = showing ? 'password' : 'text';
    passwordToggle.setAttribute('aria-pressed', String(!showing));
    passwordToggle.setAttribute('aria-label', showing ? 'Mostrar contraseña' : 'Ocultar contraseña');
    password.focus();
  });

  forgotPassword.addEventListener('click', () => {
    window.alert('Para restablecer tu contraseña, comunícate con el administrador del portal.');
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    errorBox.textContent = '';
    if (!form.reportValidity()) return;
    button.disabled = true;
    button.textContent = 'Verificando…';
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.email.value.trim(),
          password: form.password.value,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) throw new Error(result.error || 'No fue posible iniciar sesión.');
      const next = new URLSearchParams(window.location.search).get('next');
      window.location.replace(next && next.startsWith('/') && !next.startsWith('//') ? next : '/');
    } catch (error) {
      errorBox.textContent = error.message;
      password.select();
    } finally {
      button.disabled = false;
      button.textContent = 'Ingresar';
    }
  });
})();
