/* ============================================
   LOJA DO DESBRAVADOR — MAIN APP
   Auth-gated cart, wishlist, favorites
============================================ */

document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initMobileMenu();
  loadCategories();
  loadDemoProducts();
  // Delay scroll animations so dynamically-inserted elements are observed
  requestAnimationFrame(() => initScrollAnimations());
  updateCartBadge();
  updateAuthUI();
  initNewsletter();
});

/* ---------- Auth Helpers ---------- */
function isLoggedIn() {
  const user = localStorage.getItem('ld_user');
  return user && user !== 'null';
}

function getCurrentUser() {
  try { return JSON.parse(localStorage.getItem('ld_user')); }
  catch { return null; }
}

function getLoginURL() {
  // Detect path depth: if inside pages/ or admin/ → ../pages/login.html, else → pages/login.html
  const path = window.location.pathname;
  if (path.includes('/pages/') || path.includes('/admin/')) {
    return '../pages/login.html';
  }
  return 'pages/login.html';
}

function requireAuth(action) {
  if (!isLoggedIn()) {
    // Save what user was trying to do
    localStorage.setItem('ld_redirect', window.location.href);
    localStorage.setItem('ld_action', action || '');
    window.location.href = getLoginURL();
    return false;
  }
  return true;
}

function updateAuthUI() {
  const loginBtn = document.getElementById('loginBtn');
  const user = getCurrentUser();

  if (loginBtn && user) {
    loginBtn.innerHTML = `<i class="fas fa-user"></i> ${user.email ? user.email.split('@')[0] : 'Mi Cuenta'}`;
    loginBtn.href = '#';
    loginBtn.removeEventListener('click', loginBtnClickHandler);
    loginBtn.addEventListener('click', loginBtnClickHandler);
  }

  // Cart icon: redirect to login if not logged in
  const cartBtn = document.getElementById('cartBtn');
  if (cartBtn) {
    cartBtn.removeEventListener('click', cartBtnClickHandler);
    cartBtn.addEventListener('click', cartBtnClickHandler);
  }
}

function loginBtnClickHandler(e) {
  e.preventDefault();
  const loginBtn = document.getElementById('loginBtn');
  if (loginBtn) showUserMenu(loginBtn);
}

function cartBtnClickHandler(e) {
  if (!isLoggedIn()) {
    e.preventDefault();
    requireAuth('cart');
  }
}

function showUserMenu(anchor) {
  // Remove existing menu
  const existing = document.getElementById('userDropdown');
  if (existing) { existing.remove(); return; }

  const user = getCurrentUser();
  const isAdmin = user && user.role === 'admin';
  const basePath = window.location.pathname.includes('/pages/') ? '' :
    window.location.pathname.includes('/admin/') ? '../' : 'pages/';
  const adminPath = window.location.pathname.includes('/admin/') ? '' :
    window.location.pathname.includes('/pages/') ? '../admin/' : 'admin/';

  const menu = document.createElement('div');
  menu.id = 'userDropdown';
  menu.style.cssText = 'position:absolute;top:100%;right:0;background:#fff;border:1px solid #E2E2EA;border-radius:12px;padding:8px;min-width:180px;box-shadow:0 8px 24px rgba(0,0,0,.12);z-index:200;animation:fadeIn .2s ease;';
  menu.innerHTML = `
    <div style="padding:10px 12px;border-bottom:1px solid #F0F0F5;margin-bottom:4px;">
      <strong style="display:block;font-size:.85rem;">${user?.email?.split('@')[0] || 'Usuario'}</strong>
      <small style="color:#8C8C8C;">${user?.email || ''}</small>
    </div>
    ${isAdmin ? `<a href="#" onclick="goToAdminPanel(event)" style="display:flex;align-items:center;gap:8px;padding:8px 12px;color:#1A1A2E;text-decoration:none;border-radius:6px;font-size:.85rem;transition:.2s;" onmouseover="this.style.background='#F0F2F5'" onmouseout="this.style.background=''"><i class="fas fa-gauge" style="width:16px;color:#0D6EBE;"></i> Panel Admin</a>` : ''}
    <a href="#" onclick="doLogout()" style="display:flex;align-items:center;gap:8px;padding:8px 12px;color:#EF4444;text-decoration:none;border-radius:6px;font-size:.85rem;transition:.2s;" onmouseover="this.style.background='#FEF2F2'" onmouseout="this.style.background=''"><i class="fas fa-sign-out-alt" style="width:16px;"></i> Cerrar sesión</a>
  `;

  anchor.style.position = 'relative';
  anchor.appendChild(menu);

  // Close on outside click
  setTimeout(() => {
    document.addEventListener('click', function closeMenu(e) {
      if (!menu.contains(e.target) && e.target !== anchor) {
        menu.remove();
        document.removeEventListener('click', closeMenu);
      }
    });
  }, 10);
}

function doLogout() {
  localStorage.removeItem('ld_user');
  localStorage.removeItem('ld_cart');
  localStorage.removeItem('ld_wishlist');
  window.location.reload();
}

function goToAdminPanel(e) {
  if (e) e.preventDefault();
  // Re-activate the admin session flag so the guard lets us through
  sessionStorage.setItem('ld_admin_unlocked', 'true');
  // Calculate correct path to dashboard depending on current page depth
  const path = window.location.pathname;
  let adminUrl;
  if (path.includes('/admin/')) {
    adminUrl = 'dashboard.html';
  } else if (path.includes('/pages/')) {
    adminUrl = '../admin/dashboard.html';
  } else {
    adminUrl = 'admin/dashboard.html';
  }
  window.location.href = adminUrl;
}

/* ---------- Header scroll effect ---------- */
function initHeader() {
  const header = document.getElementById('mainHeader');
  if (!header) return;
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 20);
  });
}

/* ---------- Mobile menu ---------- */
function initMobileMenu() {
  const toggle = document.getElementById('menuToggle');
  const nav = document.getElementById('navLinks');
  if (!toggle || !nav) return;
  toggle.addEventListener('click', () => {
    nav.classList.toggle('open');
    toggle.classList.toggle('active');
  });
  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.classList.remove('active');
    });
  });
}

/* ---------- Scroll animations (IntersectionObserver) ---------- */
const _fadeObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), i * 80);
      _fadeObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

function initScrollAnimations() {
  const elements = document.querySelectorAll('.fade-in:not(.visible)');
  elements.forEach(el => _fadeObserver.observe(el));
}

/* ---------- Data Source ---------- */
function getProducts() {
  if (typeof DataManager === 'undefined' || !DataManager) return [];
  return DataManager.get(DB_KEYS.PRODUCTS);
}

function getActiveProducts() {
  return getProducts().filter(p => p.status !== false);
}

/* ---------- Wishlist (localStorage) ---------- */
let wishlist = JSON.parse(localStorage.getItem('ld_wishlist') || '[]');

function isInWishlist(id) {
  return wishlist.includes(id);
}

/* ---------- Render products ---------- */
function renderProductCard(product) {
  const discount = product.oldPrice
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : 0;

  const badgeHTML = product.badge === 'sale'
    ? `<span class="product-badge sale">-${discount}%</span>`
    : product.badge === 'new'
      ? `<span class="product-badge new">Nuevo</span>`
      : '';

  const oldPriceHTML = product.oldPrice
    ? `<span class="price-old">$${product.oldPrice.toLocaleString('es-CO')}</span>`
    : '';

  const rating = product.rating || 5;
  const reviews = product.reviews || 0;
  const stars = '★'.repeat(Math.floor(rating)) +
    (rating % 1 >= 0.5 ? '½' : '');

  const heartClass = isInWishlist(product.id) ? 'fas' : 'far';
  const heartColor = isInWishlist(product.id) ? 'style="color:#EF4444;"' : '';

  return `
    <div class="product-card fade-in" data-id="${product.id}">
      <div class="product-img" onclick="quickView(${product.id})" style="cursor:pointer;">
        <img src="${product.image || 'assets/img/placeholder.png'}" alt="${product.name}" loading="lazy" 
          onerror="this.src='https://images.unsplash.com/photo-1560393464-5c69a73c5770?w=400&h=400&fit=crop';this.onerror=null;" />
        ${badgeHTML}
        <div class="product-actions">
          <button title="Wishlist" onclick="toggleWishlist(${product.id}, event)">
            <i class="${heartClass} fa-heart" ${heartColor}></i>
          </button>
          <button title="Vista rápida" onclick="quickView(${product.id})">
            <i class="far fa-eye"></i>
          </button>
        </div>
      </div>
      <div class="product-info">
        <div class="product-category">${product.category}</div>
        <h3>${product.name}</h3>
        <div class="rating">${stars} <span>(${reviews})</span></div>
        <div class="price-row">
          <span class="price">$${product.price.toLocaleString('es-CO')}</span>
          ${oldPriceHTML}
        </div>
        <button class="btn-add-cart" onclick="addToCartDemo(${product.id}, event)">
          <i class="fas fa-shopping-bag"></i> Agregar al carrito
        </button>
      </div>
    </div>`;
}

function loadDemoProducts() {
  const featured = document.getElementById('productsContainer');
  const newArrivals = document.getElementById('newArrivalsContainer');
  const products = getActiveProducts();

  if (featured) {
    featured.innerHTML = products.slice(0, 4).map(renderProductCard).join('');
  }
  if (newArrivals) {
    newArrivals.innerHTML = products.slice(4, 8).map(renderProductCard).join('');
  }
  // Re-init observer for newly inserted product cards
  requestAnimationFrame(() => initScrollAnimations());
}

function loadCategories() {
  const container = document.getElementById('categoriesContainer');
  if (!container) return;

  if (typeof getActiveCategories !== 'function') {
    container.innerHTML = '<p style="color:var(--text-muted);text-align:center;width:100%;">Cargando categorías...</p>';
    return;
  }

  const cats = getActiveCategories();
  if (cats.length === 0) {
    container.innerHTML = '<p style="color:var(--text-muted);text-align:center;width:100%;">Próximamente...</p>';
    return;
  }
  container.innerHTML = cats.map(c => `
    <a href="pages/products.html?cat=${encodeURIComponent(c.name)}" class="category-card fade-in" style="background-image: linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.5)), url('${c.image || 'assets/img/placeholder.png'}');">
      <i class="fas ${c.icon}"></i>
      <span>${c.name}</span>
    </a>
  `).join('');
  requestAnimationFrame(() => initScrollAnimations());
}

function handleDataSync(e) {
  if (typeof DB_KEYS === 'undefined') return;
  const key = e.key || e.detail?.key;
  if (key === DB_KEYS.PRODUCTS) {
    loadDemoProducts();
    initScrollAnimations();
  }
  if (key === DB_KEYS.CATEGORIES) {
    loadCategories();
    initScrollAnimations();
  }
}

// Global listeners for sync
window.addEventListener('storage', handleDataSync);
window.addEventListener('ld_data_changed', handleDataSync);

/* ---------- Cart (auth-gated, localStorage) ---------- */
let cart = JSON.parse(localStorage.getItem('ld_cart') || '[]');

function updateCartBadge() {
  const badge = document.getElementById('cartCount');
  if (badge) {
    const total = cart.reduce((s, i) => s + i.qty, 0);
    badge.textContent = total;
    badge.style.display = total > 0 ? 'flex' : 'none';
  }
}

function addToCartDemo(productId, e) {
  // ★ Auth gate: must be logged in to add to cart
  if (!requireAuth('addToCart')) return;

  const products = getProducts();
  const product = products.find(p => p.id === productId);
  if (!product) return;

  const existing = cart.find(i => i.id === productId);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ id: productId, qty: 1 });
  }
  localStorage.setItem('ld_cart', JSON.stringify(cart));
  updateCartBadge();

  // Animation feedback
  const btn = e?.currentTarget;
  if (btn) {
    btn.innerHTML = '<i class="fas fa-check"></i> ¡Agregado!';
    btn.style.background = '#22C55E';
    setTimeout(() => {
      btn.innerHTML = '<i class="fas fa-shopping-bag"></i> Agregar al carrito';
      btn.style.background = '';
    }, 1200);
  }
}

function toggleWishlist(id, e) {
  // ★ Auth gate: must be logged in to use wishlist
  if (!requireAuth('wishlist')) return;

  const btn = e?.currentTarget;
  const icon = btn?.querySelector('i');
  if (!icon) return;

  if (wishlist.includes(id)) {
    wishlist = wishlist.filter(x => x !== id);
    icon.classList.replace('fas', 'far');
    icon.style.color = '';
  } else {
    wishlist.push(id);
    icon.classList.replace('far', 'fas');
    icon.style.color = '#EF4444';
  }
  localStorage.setItem('ld_wishlist', JSON.stringify(wishlist));
}

function quickView(id) {
  const products = getProducts();
  const product = products.find(p => p.id === id);
  if (!product) return;

  // Remove any existing modal
  const existing = document.getElementById('productDetailModal');
  if (existing) existing.remove();

  const sizes = ['XS', 'S', 'M', 'L', 'XL'];
  const colors = [
    { name: product.category === 'Calzado' ? 'Negro' : 'Azul Oscuro', hex: product.category === 'Calzado' ? '#1A1A2E' : '#0D3B66' },
    { name: 'Gris', hex: '#8C8C8C' },
    { name: 'Blanco', hex: '#F0F2F5' }
  ];
  const hasDiscount = product.oldPrice && product.oldPrice > product.price;
  const discountPct = hasDiscount ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;
  const isWished = isInWishlist(product.id);

  const overlay = document.createElement('div');
  overlay.id = 'productDetailModal';
  overlay.className = 'product-modal-overlay';
  overlay.innerHTML = `
    <div class="product-modal" style="position:relative;">
      <button class="pm-close" onclick="closeProductModal()"><i class="fas fa-times"></i></button>

      <!-- Gallery -->
      <div class="pm-gallery">
        <div class="pm-thumbs">
          <img src="${product.image}" class="pm-thumb active" onclick="switchMainImg(this)" />
          <img src="${product.image}" class="pm-thumb" style="filter:brightness(.92) hue-rotate(15deg);" onclick="switchMainImg(this)" />
          <img src="${product.image}" class="pm-thumb" style="filter:brightness(1.05) saturate(1.2);" onclick="switchMainImg(this)" />
          <img src="${product.image}" class="pm-thumb" style="filter:grayscale(.3);" onclick="switchMainImg(this)" />
        </div>
        <div class="pm-main-img">
          <img id="pmMainImage" src="${product.image}" alt="${product.name}" />
          <button class="pm-share-btn" title="Compartir"><i class="fas fa-share-alt"></i></button>
        </div>
      </div>

      <!-- Info -->
      <div class="pm-info">
        <div class="pm-category">${product.category}</div>
        <h2 class="pm-title">${product.name}</h2>
        <div class="pm-ref">REF: ${100000 + product.id} &nbsp;|&nbsp; ${product.reviews} Artículos</div>

        <div class="pm-price-row">
          <span class="pm-price">$ ${product.price.toLocaleString('es-CO')}</span>
          ${hasDiscount ? `<span class="pm-old-price">$ ${product.oldPrice.toLocaleString('es-CO')}</span><span class="pm-discount-badge">-${discountPct}%</span>` : ''}
        </div>

        <div class="pm-rating-row">
          <span class="stars">${'★'.repeat(Math.floor(product.rating))}${'☆'.repeat(5 - Math.floor(product.rating))}</span>
          <span>(${product.reviews} reseñas)</span>
        </div>

        <div class="pm-section-label">Talla <a href="#">GUÍA DE TALLAS</a></div>
        <div class="pm-sizes" id="pmSizes">
          ${sizes.map((s, i) => `<button class="pm-size-btn${i === 1 ? ' selected' : ''}" onclick="selectSize(this)">${s}</button>`).join('')}
        </div>

        <div class="pm-section-label">Color: <span id="pmColorName">${colors[0].name}</span></div>
        <div class="pm-colors" id="pmColors">
          ${colors.map((c, i) => `<div class="pm-color-swatch${i === 0 ? ' selected' : ''}" style="background:${c.hex};" data-name="${c.name}" onclick="selectColor(this)"></div>`).join('')}
        </div>

        <div class="pm-actions">
          <div class="pm-qty">
            <button onclick="changeQty(-1)">−</button>
            <span id="pmQty">1</span>
            <button onclick="changeQty(1)">+</button>
          </div>
          <button class="pm-btn-cart" onclick="addToCartFromModal(${product.id})">
            <i class="fas fa-shopping-bag"></i> Añadir al carrito
          </button>
        </div>

        <div class="pm-secondary-actions">
          <button class="pm-btn-whatsapp" onclick="buyViaWhatsApp(${product.id})">
            <i class="fab fa-whatsapp"></i> Comprar por WhatsApp
          </button>
          <button class="pm-btn-wish${isWished ? ' active' : ''}" id="pmWishBtn" onclick="toggleWishlistModal(${product.id})">
            <i class="${isWished ? 'fas' : 'far'} fa-heart"></i>
          </button>
        </div>

        <details style="margin-top:4px;">
          <summary class="pm-details-link"><i class="fas fa-plus" style="font-size:.7rem;"></i> Ver más detalles</summary>
          <div style="padding:14px 0;font-size:.85rem;color:#5A5A72;line-height:1.7;">
            <p><strong>Descripción:</strong> ${product.name} de nuestra colección exclusiva. Material de alta calidad, diseñado para tu comodidad y estilo.</p>
            <p style="margin-top:8px;"><strong>Material:</strong> 100% Algodón premium</p>
            <p><strong>Cuidados:</strong> Lavar a máquina a 30°. No usar blanqueador.</p>
          </div>
        </details>

        <a href="#" style="font-size:.82rem;color:#0D6EBE;margin-top:10px;display:flex;align-items:center;gap:6px;"><i class="fas fa-map-marker-alt"></i> ¿Dónde puedo probarlo?</a>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';

  // Close on overlay click
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeProductModal();
  });

  // Close on Escape
  document.addEventListener('keydown', function escHandler(e) {
    if (e.key === 'Escape') { closeProductModal(); document.removeEventListener('keydown', escHandler); }
  });
}

function closeProductModal() {
  const m = document.getElementById('productDetailModal');
  if (m) { m.remove(); document.body.style.overflow = ''; }
}

function switchMainImg(thumb) {
  document.getElementById('pmMainImage').src = thumb.src;
  document.querySelectorAll('.pm-thumb').forEach(t => t.classList.remove('active'));
  thumb.classList.add('active');
}

function selectSize(btn) {
  document.querySelectorAll('.pm-size-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
}

function selectColor(swatch) {
  document.querySelectorAll('.pm-color-swatch').forEach(s => s.classList.remove('selected'));
  swatch.classList.add('selected');
  document.getElementById('pmColorName').textContent = swatch.dataset.name;
}

function changeQty(delta) {
  const el = document.getElementById('pmQty');
  let qty = parseInt(el.textContent) + delta;
  if (qty < 1) qty = 1;
  if (qty > 99) qty = 99;
  el.textContent = qty;
}

function addToCartFromModal(productId) {
  if (!requireAuth('addToCart')) return;
  const products = getProducts();
  const product = products.find(p => p.id === productId);
  if (!product) return;
  const qty = parseInt(document.getElementById('pmQty')?.textContent || '1');
  const existing = cart.find(i => i.id === productId);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ id: productId, name: product.name, price: product.price, image: product.image, qty });
  }
  localStorage.setItem('ld_cart', JSON.stringify(cart));
  updateCartBadge();

  // Visual feedback
  const btn = document.querySelector('.pm-btn-cart');
  if (btn) {
    btn.innerHTML = '<i class="fas fa-check"></i> ¡Agregado!';
    btn.style.background = '#22C55E';
    setTimeout(() => {
      btn.innerHTML = '<i class="fas fa-shopping-bag"></i> Añadir al carrito';
      btn.style.background = '';
    }, 1500);
  }
}

function toggleWishlistModal(id) {
  if (!requireAuth('wishlist')) return;
  const btn = document.getElementById('pmWishBtn');
  const icon = btn?.querySelector('i');
  if (!icon) return;

  if (wishlist.includes(id)) {
    wishlist = wishlist.filter(x => x !== id);
    icon.classList.replace('fas', 'far');
    btn.classList.remove('active');
  } else {
    wishlist.push(id);
    icon.classList.replace('far', 'fas');
    btn.classList.add('active');
  }
  localStorage.setItem('ld_wishlist', JSON.stringify(wishlist));
}

function buyViaWhatsApp(productId) {
  const products = getProducts();
  const product = products.find(p => p.id === productId);
  if (!product) return;
  const qty = parseInt(document.getElementById('pmQty')?.textContent || '1');
  const size = document.querySelector('.pm-size-btn.selected')?.textContent || '';
  const color = document.getElementById('pmColorName')?.textContent || '';
  const msg = encodeURIComponent(`¡Hola! Me interesa comprar:\n\n🛍 ${product.name}\n📏 Talla: ${size}\n🎨 Color: ${color}\n🔢 Cantidad: ${qty}\n💰 Precio: $${product.price.toLocaleString('es-CO')}\n\n¿Está disponible?`);
  window.open(`https://wa.me/573128776492?text=${msg}`, '_blank');
}

/* ---------- Newsletter ---------- */
function initNewsletter() {
  const newsletterForm = document.getElementById('newsletterForm');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = newsletterForm.querySelector('input');
      const btn = newsletterForm.querySelector('button');
      btn.textContent = '¡Suscrito!';
      btn.style.background = '#22C55E';
      input.value = '';
      setTimeout(() => {
        btn.textContent = 'Suscribirse';
        btn.style.background = '';
      }, 2500);
    });
  }
}
