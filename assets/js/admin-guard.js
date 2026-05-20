// assets/js/admin-guard.js
(function() {
  // El guardián silencioso: Verifica si el usuario es realmente administrador
  const user = JSON.parse(localStorage.getItem('ld_user'));
  const isUnlocked = sessionStorage.getItem('ld_admin_unlocked') === 'true';

  if (!user || user.role !== 'admin' || !isUnlocked) {
    // Si alguien intenta entrar a /admin/ por URL directa y no es admin, lo rebota instantáneamente al inicio.
    window.location.replace('../index.html');
  }
})();
