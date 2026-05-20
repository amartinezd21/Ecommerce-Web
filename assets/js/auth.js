/* ============================================
   AUTH LOGIC — Login / Register
   Works in demo mode without Supabase
============================================ */

document.addEventListener('DOMContentLoaded', () => {

  // --- UI Helper: Alertas Elegantes ---
  function showFormAlert(form, msg, type = 'error') {
    let alertDiv = form.querySelector('.auth-inline-alert');
    if (!alertDiv) {
      alertDiv = document.createElement('div');
      alertDiv.className = 'auth-inline-alert';
      form.insertBefore(alertDiv, form.firstChild);
    }
    const bg = type === 'error' ? '#FEF2F2' : '#F0FDF4';
    const color = type === 'error' ? '#EF4444' : '#16A34A';
    const border = type === 'error' ? '#FECACA' : '#BBF7D0';
    const icon = type === 'error' ? 'fa-exclamation-circle' : 'fa-check-circle';

    alertDiv.style.cssText = `background:${bg}; color:${color}; padding:14px; border-radius:12px; margin-bottom:20px; font-size:0.95rem; font-weight:600; border:1px solid ${border}; display:flex; align-items:center; gap:10px; animation: fadeIn 0.3s ease;`;
    alertDiv.innerHTML = `<i class="fas ${icon}" style="font-size:1.1rem;"></i> <span>${msg}</span>`;
  }

  /* ----- LOGIN ----- */
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      const btn = loginForm.querySelector('button[type="submit"]');

      // --- VALIDACIÓN SECRETA DEL ADMINISTRADOR ---
      if (email === 'admin@lojadesbravador.com' && password === '2026') {
        sessionStorage.setItem('ld_admin_unlocked', 'true');
        localStorage.setItem('ld_user', JSON.stringify({ email, role: 'admin', name: 'Administrador' }));
        window.location.href = window.location.pathname.includes('/pages/') ? '../admin/dashboard.html' : 'admin/dashboard.html';
        return;
      } else if (email === 'admin@lojadesbravador.com') {
        showFormAlert(loginForm, 'Contraseña incorrecta para cuenta de administrador.');
        return;
      }

      btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Ingresando...';
      btn.disabled = true;

      try {
        if (typeof supabaseClient !== 'undefined' && supabaseClient) {
          // INGRESO REAL A TRAVÉS DE SUPABASE
          const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
          if (error) {
            showFormAlert(loginForm, 'Credenciales inválidas. Verifica tu correo y contraseña.');
            return;
          }

          localStorage.setItem('ld_user', JSON.stringify({
            email: data.user.email,
            name: data.user.user_metadata?.full_name || data.user.email.split('@')[0],
            role: 'client'
          }));
          window.location.href = window.location.pathname.includes('/pages/') ? '../index.html' : 'index.html';
        } else {
          // Respaldo de seguridad si se cae Supabase
          showFormAlert(loginForm, 'Error de conexión a la base de datos.');
        }
      } catch (err) {
        showFormAlert(loginForm, 'Error inesperado al iniciar sesión.');
      } finally {
        btn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Iniciar Sesión';
        btn.disabled = false;
      }
    });
  }

  /* ----- REGISTER ----- */
  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('name').value;
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      const confirmPassword = document.getElementById('confirmPassword').value;
      const btn = registerForm.querySelector('button[type="submit"]');

      if (password !== confirmPassword) {
        showFormAlert(registerForm, 'Las contraseñas no coinciden.');
        return;
      }

      btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creando cuenta...';
      btn.disabled = true;

      try {
        if (typeof supabaseClient !== 'undefined' && supabaseClient) {
          const { data, error } = await supabaseClient.auth.signUp({ email, password });
          if (error) { showFormAlert(registerForm, error.message); return; }

          await supabaseClient.from('users').insert([{ id: data.user.id, name, email, role: 'client' }]);

          if (!data.session) {
            // Confirm Email is ENABLED in Supabase
            showFormAlert(registerForm, '¡Casi listo! Revisa tu bandeja de entrada para verificar tu correo antes de iniciar sesión.', 'success');
          } else {
            // Confirm Email is DISABLED
            showFormAlert(registerForm, '¡Cuenta creada! Redirigiendo...', 'success');
            setTimeout(() => { window.location.href = 'login.html'; }, 1500);
          }
        } else {
          // Demo mode
          showFormAlert(registerForm, '¡Cuenta creada exitosamente! (modo demo)', 'success');
          setTimeout(() => { window.location.href = 'login.html'; }, 1500);
        }
      } catch (err) {
        showFormAlert(registerForm, 'Error al intentar crear la cuenta.');
      } finally {
        btn.innerHTML = '<i class="fas fa-user-plus"></i> Crear Cuenta';
        btn.disabled = false;
      }
    });
  }
});

/* ----- GOOGLE OAUTH ----- */
window.loginWithGoogle = async function () {
  if (typeof supabaseClient !== 'undefined' && supabaseClient) {
    const { data, error } = await supabaseClient.auth.signInWithOAuth({
      provider: 'google',
    });
    if (error) alert('Error de Google: ' + error.message);
  } else {
    alert('Supabase no está conectado todavía. (Modo Demo: Ingreso con Google)');
    setTimeout(() => {
      localStorage.setItem('ld_user', JSON.stringify({ email: 'usuario.google@gmail.com', name: 'Google User', role: 'client' }));
      window.location.href = '../index.html';
    }, 800);
  }
};
