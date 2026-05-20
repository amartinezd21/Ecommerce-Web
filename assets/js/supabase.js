

const SUPABASE_URL = 'https://eseuxncpthfkgyjkytto.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVzZXV4bmNwdGhma2d5amt5dHRvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg1MjYzMjAsImV4cCI6MjA5NDEwMjMyMH0.Gpxl94BOsvUWAqy4cEbyASeTrvd4__R-KrI5xK_fidk';

let supabaseClient;

try {
  if (typeof supabase !== 'undefined') {
    supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

    // Radar de Sesión: Escucha cuando Google/Supabase inician o cierran sesión
    supabaseClient.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session) {
        const u = session.user;
        const localUser = JSON.parse(localStorage.getItem('ld_user'));
        
        // Si el usuario acaba de iniciar sesión con Google, lo guardamos en localStorage
        if (!localUser || localUser.email !== u.email) {
          localStorage.setItem('ld_user', JSON.stringify({ 
            email: u.email, 
            name: u.user_metadata?.full_name || u.email.split('@')[0], 
            role: 'client' 
          }));
          
          // Si estaba en la página de login, mandarlo al inicio
          if (window.location.pathname.includes('login.html') || window.location.pathname.includes('register.html')) {
            window.location.href = '../index.html';
          } else {
            window.location.reload(); // Refrescar para que cambie el botón del menú
          }
        }
      } else if (event === 'SIGNED_OUT') {
        localStorage.removeItem('ld_user');
      }
    });
  }
} catch (e) {
  console.warn('Supabase SDK no disponible. Ejecutando en modo demo.');
}
