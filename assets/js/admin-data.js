/* ============================================
   LOJA DO DESBRAVADOR — DATA MANAGER
   Centralized localStorage management for the entire app.
============================================ */

// Keys
const DB_KEYS = {
  PRODUCTS: 'ld_products',
  CATEGORIES: 'ld_categories',
  ORDERS: 'ld_orders',
  USERS: 'ld_users',
  SETTINGS: 'ld_settings'
};

// Settings defaults
const DEFAULT_SETTINGS = {
  storeName: 'Loja do Desbravador',
  contactEmail: 'contacto@desbravador.com',
  phone: '+57 300 000 0000',
  currency: 'COP',
  storeDesc: 'Tu destino para encontrar los mejores productos con la mejor calidad.',
  address: 'Bogotá, Colombia',
  shippingCost: 15000,
  freeShippingMin: 150000,
  freeShippingEnabled: true,
  expressShipping: false,
  shippingZones: 'Colombia',
  payCard: true,
  payPSE: true,
  payNequi: false,
  payCash: false,
  notifNewOrder: true,
  notifLowStock: true,
  notifNewUser: false,
  notifPush: false
};

function getSettings() {
  const saved = localStorage.getItem('ld_settings');
  if (saved) {
    try { return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) }; }
    catch (e) { return { ...DEFAULT_SETTINGS }; }
  }
  return { ...DEFAULT_SETTINGS };
}

function saveSettings(updates) {
  const current = getSettings();
  const merged = { ...current, ...updates };
  localStorage.setItem('ld_settings', JSON.stringify(merged));
  window.dispatchEvent(new CustomEvent('ld_data_changed', { detail: { key: 'ld_settings' } }));
}

// Initial Demo Data
const DEFAULT_PRODUCTS = [
  { id: 1, name: 'Camiseta Urban Classic', category: 'Camisetas', price: 89900, oldPrice: 119900, stock: 45, status: true, rating: 4.5, reviews: 128, badge: 'sale', image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop', desc: 'Camiseta 100% algodón de alta calidad.' },
  { id: 2, name: 'Chaqueta Bomber Premium', category: 'Chaquetas', price: 259900, oldPrice: 329900, stock: 12, status: true, rating: 4.8, reviews: 64, badge: 'sale', image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=400&fit=crop', desc: 'Chaqueta resistente al viento y agua.' },
  { id: 3, name: 'Sneakers Sport Edition', category: 'Calzado', price: 199900, stock: 3, status: true, rating: 5, reviews: 212, badge: 'new', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop', desc: 'Zapatillas deportivas ultra ligeras.' },
  { id: 4, name: 'Gorra Snapback Elite', category: 'Gorras', price: 59900, stock: 10, status: true, rating: 4, reviews: 35, badge: 'new', image: 'https://images.unsplash.com/photo-1588850561407-ed78c334e67a?w=400&h=400&fit=crop', desc: 'Gorra ajustable con bordado premium.' },
  { id: 5, name: 'Reloj Digital Pro', category: 'Relojes', price: 349900, oldPrice: 449900, stock: 8, status: true, rating: 4.7, reviews: 89, badge: 'sale', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop', desc: 'Reloj inteligente con múltiples funciones.' },
  { id: 6, name: 'Bolso Crossbody Slim', category: 'Bolsos', price: 129900, stock: 22, status: true, rating: 4.3, reviews: 47, badge: '', image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&h=400&fit=crop', desc: 'Bolso compacto y elegante.' },
  { id: 7, name: 'Hoodie Street Vibes', category: 'Camisetas', price: 149900, oldPrice: 189900, stock: 30, status: true, rating: 4.6, reviews: 73, badge: 'sale', image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&h=400&fit=crop', desc: 'Hoodie urbano de algodón premium.' },
  { id: 8, name: 'Zapatillas Running Max', category: 'Calzado', price: 289900, stock: 15, status: true, rating: 4.9, reviews: 156, badge: 'new', image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=400&h=400&fit=crop', desc: 'Zapatillas de running con tecnología de amortiguación.' }
];

const DEFAULT_CATEGORIES = [
  { id: 1, name: 'Camisetas', icon: 'fa-tshirt', count: 0, status: true, desc: 'Ropa casual y cómoda', image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop' },
  { id: 2, name: 'Chaquetas', icon: 'fa-vest', count: 0, status: true, desc: 'Abrigos y chaquetas', image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=400&fit=crop' },
  { id: 3, name: 'Calzado', icon: 'fa-shoe-prints', count: 0, status: true, desc: 'Zapatos y zapatillas', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop' },
  { id: 4, name: 'Accesorios', icon: 'fa-glasses', count: 0, status: true, desc: 'Complementos variados', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop' },
  { id: 5, name: 'Gorras', icon: 'fa-hat-cowboy', count: 0, status: true, desc: 'Gorras y sombreros', image: 'https://images.unsplash.com/photo-1588850561407-ed78c334e67a?w=400&h=400&fit=crop' },
  { id: 6, name: 'Bolsos', icon: 'fa-bag-shopping', count: 0, status: true, desc: 'Maletas y morrales', image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&h=400&fit=crop' }
];

const DEFAULT_USERS = [
  { id: 1, name: 'Admin User', email: 'admin@desbravador.com', role: 'admin', orders: 0, joined: '2026-01-01', status: true },
  { id: 2, name: 'Cliente Demo', email: 'cliente@mail.com', role: 'client', orders: 2, joined: '2026-02-15', status: true }
];

// --- Database Manager ---
const DATA_VERSION = 3; // Bump when DEFAULT data schema changes

const DataManager = {
  memory: {},

  init() {
    // CARGA INSTANTÁNEA: Leer caché local para mostrar datos al instante (< 50ms)
    // Supabase actualizará estos datos en segundo plano después
    const CACHE_KEYS = [DB_KEYS.PRODUCTS, DB_KEYS.CATEGORIES, DB_KEYS.ORDERS, DB_KEYS.USERS];
    for (const key of CACHE_KEYS) {
      try {
        const cached = localStorage.getItem('cache_' + key);
        this.memory[key] = cached ? JSON.parse(cached) : [];
      } catch {
        this.memory[key] = [];
      }
    }
    
    try {
      const s = localStorage.getItem(DB_KEYS.SETTINGS);
      this.memory[DB_KEYS.SETTINGS] = s ? JSON.parse(s) : { currency: "BRL", tax: 0, shipping: 0 };
    } catch {
      this.memory[DB_KEYS.SETTINGS] = { currency: "BRL", tax: 0, shipping: 0 };
    }

    this.syncCategoryCounts();
  },

  get(key) {
    return this.memory[key] || [];
  },

  save(key, data) {
    this.memory[key] = data; // Guarda en RAM

    // Actualizar caché local para carga instantánea en próxima visita
    if (key !== DB_KEYS.SETTINGS) {
      try { localStorage.setItem('cache_' + key, JSON.stringify(data)); } catch {}
    }

    // Lanza evento para actualizar UI
    window.dispatchEvent(new CustomEvent('ld_data_changed', { detail: { key } }));
    this.syncCategoryCounts();

    // Sincroniza en la nube (Excepto settings)
    if (key !== DB_KEYS.SETTINGS && typeof CloudSync !== 'undefined') {
      CloudSync.push(key, data);
    } else if (key === DB_KEYS.SETTINGS) {
      localStorage.setItem(key, JSON.stringify(data)); // Settings sí va a local
    }

    return true;
  },

  add(key, item) {
    const list = this.get(key);
    list.push(item);
    this.save(key, list);
    return item;
  },

  update(key, item) {
    const list = this.get(key);
    const index = list.findIndex(x => x.id === item.id);
    if (index !== -1) {
      list[index] = { ...list[index], ...item };
      this.save(key, list);
      return true;
    }
    return false;
  },

  delete(key, id) {
    const list = this.get(key);
    const filtered = list.filter(x => x.id !== id);
    if (list.length !== filtered.length) {
      this.save(key, filtered);
      return true;
    }
    return false;
  },

  // Auto-update product counts in categories
  syncCategoryCounts() {
    if (window._syncing) return;
    window._syncing = true;

    const products = this.get(DB_KEYS.PRODUCTS);
    const categories = this.get(DB_KEYS.CATEGORIES);
    
    categories.forEach(cat => {
      cat.count = products.filter(p => p.category === cat.name).length;
    });
    
    // Guardar en memoria RAM (NO en localStorage para evitar errores de quota)
    this.memory[DB_KEYS.CATEGORIES] = categories;
    window._syncing = false;
  }
};

// --- Cloud Sync (Sincronización Híbrida Local/Nube) ---
const CloudSync = {
  // Columnas válidas por tabla en Supabase (evita enviar campos fantasma)
  VALID_COLUMNS: {
    products: ['id', 'name', 'category', 'price', 'oldprice', 'stock', 'status', 'rating', 'reviews', 'badge', 'image', 'desc'],
    categories: ['id', 'name', 'icon', 'desc', 'count', 'status', 'image'],
    orders: ['id', 'name', 'email', 'phone', 'address', 'total', 'status', 'date', 'items', 'user'],
    users: ['id', 'name', 'email', 'role', 'orders', 'joined', 'status']
  },

  // Limpia un objeto eliminando campos que no existen en la tabla de Supabase
  sanitize(table, obj) {
    const valid = this.VALID_COLUMNS[table];
    if (!valid) return obj;
    const clean = {};
    for (const key of valid) {
      if (obj[key] !== undefined) clean[key] = obj[key];
    }
    return clean;
  },

  async push(key, data) {
    if (typeof supabaseClient === 'undefined' || !supabaseClient) {
      console.warn('[CloudSync] ⚠️ supabaseClient no disponible. Push cancelado.');
      return;
    }
    try {
      let table = '';
      if (key === DB_KEYS.PRODUCTS) table = 'products';
      else if (key === DB_KEYS.CATEGORIES) table = 'categories';
      else if (key === DB_KEYS.ORDERS) table = 'orders';
      else if (key === DB_KEYS.USERS) table = 'users';
      
      if (table) {
        // Limpiar campos fantasma antes de enviar a Supabase
        const cleanData = Array.isArray(data) ? data.map(item => this.sanitize(table, item)) : [this.sanitize(table, data)];
        
        console.log(`[CloudSync] 📤 Enviando ${cleanData.length} registros a ${table}...`);
        const { data: result, error } = await supabaseClient.from(table).upsert(cleanData).select();
        if (error) {
          console.error(`[CloudSync] ❌ Error guardando tabla ${table} en Supabase:`, error);
        } else {
          console.log(`[CloudSync] ✅ Sincronizado ${table} exitosamente. Registros confirmados:`, result?.length || 0);
        }
      }
    } catch (e) {
      console.error(`[CloudSync] 💥 Error sincronizando ${key} a Supabase:`, e);
    }
  },
  
  async pull() {
    if (typeof supabaseClient === 'undefined' || !supabaseClient) {
      console.warn('[CloudSync] ⚠️ supabaseClient no disponible. Pull cancelado (modo offline).');
      return;
    }
    try {
      const fetchTable = async (table, key) => {
        console.log(`[CloudSync] 📥 Descargando tabla ${table}...`);
        let { data, error } = await supabaseClient.from(table).select('*');
        
        if (error) {
          console.error(`[CloudSync] ❌ Error descargando ${table}:`, error);
          return;
        }
        
        if (!data) {
          DataManager.memory[key] = [];
          return;
        }

        // Si la tabla está vacía, seedear con defaults
        if (data.length === 0) {
          let defaults = null;
          if (table === 'categories') defaults = DEFAULT_CATEGORIES;
          if (table === 'users') defaults = DEFAULT_USERS;
          
          if (defaults) {
            console.log(`[CloudSync] 🌱 Tabla ${table} vacía. Sembrando datos por defecto...`);
            const { error: seedError } = await supabaseClient.from(table).upsert(defaults);
            if (seedError) {
              console.error(`[CloudSync] ❌ Error sembrando ${table}:`, seedError);
            } else {
              data = defaults; // AHORA SÍ funciona porque usamos let
              console.log(`[CloudSync] ✅ ${table} sembrado con ${defaults.length} registros.`);
            }
          }
        }

        // VACUNA ANTI-COLAPSO: Elimina imágenes Base64 gigantes
        if (table === 'products' || table === 'categories') {
          let needsCloudFix = false;
          data.forEach(item => {
            if (item.image && item.image.startsWith('data:image') && item.image.length > 1000) {
              item.image = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop';
              needsCloudFix = true;
            }
          });
          if (needsCloudFix) {
            const cleanData = data.map(item => CloudSync.sanitize(table, item));
            supabaseClient.from(table).upsert(cleanData).then();
          }
        }

        DataManager.memory[key] = data;
        console.log(`[CloudSync] ✅ ${table}: ${data.length} registros cargados en memoria.`);
      };
      
      // Pull all fundamental tables
      await Promise.all([
        fetchTable('products', DB_KEYS.PRODUCTS),
        fetchTable('categories', DB_KEYS.CATEGORIES),
        fetchTable('orders', DB_KEYS.ORDERS),
        fetchTable('users', DB_KEYS.USERS)
      ]);
      console.log('[CloudSync] ☁️ Datos descargados de Supabase (Sincronización completada).');
      
      // GUARDAR CACHÉ LOCAL para carga instantánea en la próxima visita
      const CACHE_KEYS = [DB_KEYS.PRODUCTS, DB_KEYS.CATEGORIES, DB_KEYS.ORDERS, DB_KEYS.USERS];
      for (const key of CACHE_KEYS) {
        try {
          localStorage.setItem('cache_' + key, JSON.stringify(DataManager.memory[key] || []));
        } catch (e) {
          // Si localStorage está lleno, no es crítico — los datos ya están en memoria
          console.warn('[CloudSync] Caché local lleno, omitiendo caché de', key);
        }
      }
      
      // Notificar cambio general
      window.dispatchEvent(new CustomEvent('ld_data_changed', { detail: { key: 'all' } }));
      
      // Notificar individualmente para despertar las páginas del admin
      window.dispatchEvent(new CustomEvent('ld_data_changed', { detail: { key: DB_KEYS.PRODUCTS } }));
      window.dispatchEvent(new CustomEvent('ld_data_changed', { detail: { key: DB_KEYS.CATEGORIES } }));
      window.dispatchEvent(new CustomEvent('ld_data_changed', { detail: { key: DB_KEYS.ORDERS } }));
      window.dispatchEvent(new CustomEvent('ld_data_changed', { detail: { key: DB_KEYS.USERS } }));
    } catch (e) {
      console.error('[CloudSync] Error al descargar de Supabase:', e);
    }
  },

  async uploadImage(file, folder = 'products') {
    if (typeof supabaseClient === 'undefined' || !supabaseClient) return null;
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `${folder}/${fileName}`;
      
      // Sube la imagen a la cubeta 'ecommerce-storage'
      const { data, error } = await supabaseClient.storage
        .from('ecommerce-storage')
        .upload(filePath, file);
        
      if (error) throw error;
      
      // Obtiene la URL pública del archivo recién subido
      const { data: { publicUrl } } = supabaseClient.storage
        .from('ecommerce-storage')
        .getPublicUrl(filePath);
        
      return publicUrl;
    } catch (e) {
      console.error('[CloudSync] Error subiendo imagen al Storage:', e);
      return null;
    }
  }
};

// Initiate pull on load if connected
document.addEventListener('DOMContentLoaded', () => {
  CloudSync.pull();
});

// Global exports for legacy scripts
const ADMIN_DEMO_PRODUCTS = DataManager.get(DB_KEYS.PRODUCTS);
const ADMIN_DEMO_CATEGORIES = DataManager.get(DB_KEYS.CATEGORIES);
const ADMIN_DEMO_USERS = DataManager.get(DB_KEYS.USERS);
const ADMIN_DEMO_ORDERS = DataManager.get(DB_KEYS.ORDERS);

const STATUS_LABELS = { paid: 'Pagado', pending: 'Pendiente', shipped: 'Enviado', cancelled: 'Cancelado' };
const STATUS_CSS = { paid: 'paid', pending: 'pending', shipped: 'shipped', cancelled: 'cancelled' };

// Helper for storefront
function getActiveProducts() {
  return DataManager.get(DB_KEYS.PRODUCTS).filter(p => p.status !== false);
}

function getActiveCategories() {
  return DataManager.get(DB_KEYS.CATEGORIES).filter(c => c.status !== false);
}

function adminLogout() {
  document.getElementById('logoutBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    localStorage.removeItem('ld_user');
    window.location.href = '../pages/login.html';
  });
}

function initSidebarToggle() {
  document.getElementById('sidebarToggle')?.addEventListener('click', () => {
    document.getElementById('adminSidebar')?.classList.toggle('open');
  });
}

/* ---------- Unread Orders Badge ---------- */
function getUnreadCount() {
  const orders = DataManager.get(DB_KEYS.ORDERS);
  const seen = parseInt(localStorage.getItem('ld_seen_orders') || '0');
  return Math.max(0, orders.length - seen);
}

function injectBadgeElements() {
  // Campana: reemplazar el .dot por un contador numérico si existe
  const bell = document.querySelector('.topbar-badge');
  if (bell) {
    let countEl = bell.querySelector('.bell-count');
    if (!countEl) {
      const dot = bell.querySelector('.dot');
      if (dot) dot.remove();
      countEl = document.createElement('span');
      countEl.className = 'bell-count';
      bell.appendChild(countEl);
    }
  }

  // Sidebar "Pedidos": agregar badge si no existe
  const ordersLink = document.querySelector('#nav-orders, a[href="orders.html"]');
  if (ordersLink) {
    let badge = ordersLink.querySelector('.nav-badge');
    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'nav-badge';
      ordersLink.appendChild(badge);
    }
  }
}

function updateBadges() {
  injectBadgeElements();
  const count = getUnreadCount();

  const bellCount = document.querySelector('.bell-count');
  if (bellCount) {
    bellCount.textContent = count;
    bellCount.style.display = count > 0 ? 'flex' : 'none';
  }

  const navBadge = document.querySelector('.nav-badge');
  if (navBadge) {
    navBadge.textContent = count;
    navBadge.style.display = count > 0 ? 'inline-flex' : 'none';
  }
}

function markOrdersSeen() {
  const orders = DataManager.get(DB_KEYS.ORDERS);
  localStorage.setItem('ld_seen_orders', orders.length.toString());
  updateBadges();
}

/* ---------- New Order Notification ---------- */
function requestNotificationPermission() {
  if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
    Notification.requestPermission();
  }
}

function notifyNewOrder(orderId) {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
  try {
    new Notification('🛍 Nuevo Pedido Recibido', {
      body: `Pedido #${orderId} — Revisa el panel de administración.`,
      icon: '../assets/img/logo-icon.png',
      tag: 'new-order'
    });
  } catch (e) { /* ignore */ }
}

function checkPendingNotification() {
  const raw = localStorage.getItem('ld_notification');
  if (!raw) return;
  try {
    const { id } = JSON.parse(raw);
    notifyNewOrder(id);
  } catch (e) { /* ignore */ }
  localStorage.removeItem('ld_notification');
}

function initOrderNotifications() {
  const requestOnInteraction = () => {
    requestNotificationPermission();
    document.removeEventListener('click', requestOnInteraction);
  };
  document.addEventListener('click', requestOnInteraction, { once: true });

  checkPendingNotification();

  window.addEventListener('storage', (e) => {
    if (e.key === 'ld_notification' && e.newValue) {
      try {
        const { id } = JSON.parse(e.newValue);
        notifyNewOrder(id);
      } catch (e) { /* ignore */ }
      localStorage.removeItem('ld_notification');
    }
  });
}

// Auto-init
DataManager.init();
initOrderNotifications();
updateBadges();

// Sync listener for cross-tab updates
const _notifHandler = (e) => {
  if (Object.values(DB_KEYS).includes(e.key)) {
    window.dispatchEvent(new CustomEvent('ld_data_changed', { detail: { key: e.key } }));
  }
  if (e.key === DB_KEYS.ORDERS) {
    updateBadges();
  }
};
window.addEventListener('storage', _notifHandler);

// Also update badges when same-window data changes
window.addEventListener('ld_data_changed', (e) => {
  if (e.detail?.key === DB_KEYS.ORDERS) updateBadges();
});



