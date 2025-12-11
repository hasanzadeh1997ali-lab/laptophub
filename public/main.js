// Mobile menu
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');

if (menuToggle && nav) {
  menuToggle.addEventListener('click', () => {
    menuToggle.classList.toggle('open');
    nav.classList.toggle('nav--open');
  });

  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      menuToggle.classList.remove('open');
      nav.classList.remove('nav--open');
    });
  });
}

// FAQ accordion
const faqItems = document.querySelectorAll('.faq__item');

faqItems.forEach(item => {
  const btn = item.querySelector('.faq__question');
  btn.addEventListener('click', () => {
    const isOpen = item.classList.contains('faq__item--open');
    faqItems.forEach(i => i.classList.remove('faq__item--open'));
    if (!isOpen) item.classList.add('faq__item--open');
  });
});

// Contact form submit – آماده برای بک‌اند واقعی
const form = document.querySelector('.contact-form');
const formMessage = document.querySelector('.form-message');

if (form && formMessage) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(form);
    const name = (formData.get('name') || '').toString().trim();
    const email = (formData.get('email') || '').toString().trim();
    const message = (formData.get('message') || '').toString().trim();

    if (!name || !email || !message) {
      formMessage.textContent = 'Please fill in all required fields.';
      formMessage.classList.add('form-message--visible');
      formMessage.style.color = '#f97316';
      return;
    }

    formMessage.textContent = 'Sending your request...';
    formMessage.classList.add('form-message--visible');
    formMessage.style.color = '#e5e7eb';

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      formMessage.textContent = 'Thanks! Your request has been sent and we will email you recommendations soon.';
      formMessage.style.color = '#4ade80';
      form.reset();
    } catch (err) {
      console.error(err);
      formMessage.textContent = 'There was a problem sending your request. Please try again in a moment.';
      formMessage.style.color = '#f97316';
    }

    setTimeout(() => {
      formMessage.classList.remove('form-message--visible');
      formMessage.textContent = '';
      formMessage.style.color = '#4ade80';
    }, 5000);
  });
}

// --------------------------------------
// Featured products – data + dynamic render
// --------------------------------------
const PRODUCTS = [
  {
    id: 'devstation-14',
    role: 'dev',
    badge: 'Best for developers',
    badgeAccent: false,
    imageSrc: 'img/۲.jpg',
    imageAlt: 'DevStation 14-inch laptop',
    name: 'DevStation 14”',
    specsLine: 'AMD Ryzen 7 · 32GB RAM · 1TB NVMe · 2K display',
    meta: [
      'Perfect for coding & Docker',
      'Great keyboard & battery',
    ],
    priceText: '$1299',
    tagline: 'Best for developers',
    notes: 'Optimized for coding, Docker containers and long work sessions.',
  },
  {
    id: 'everyday-15',
    role: 'office',
    badge: 'Best value',
    badgeAccent: true,
    imageSrc: 'img/۳.jpg',
    imageAlt: 'Everyday 15-inch laptop',
    name: 'Everyday 15”',
    specsLine: 'Intel® i5 · 16GB RAM · 512GB SSD · Intel Iris Xe',
    meta: [
      'Great for office & study',
      'Quiet and cool',
    ],
    priceText: '$799',
    tagline: 'Best value for everyday use',
    notes: 'Great for office apps, browsing, online meetings and study.',
  },
  {
    id: 'studiobook-16',
    role: 'creator',
    badge: 'For creators',
    badgeAccent: false,
    imageSrc: 'img/۱.jpg',
    imageAlt: 'StudioBook 16-inch creator laptop',
    name: 'StudioBook 16”',
    specsLine: 'Intel® i9 · 32GB RAM · 2TB SSD · RTX 4070',
    meta: [
      'Perfect for 4K editing',
      'Factory color-calibrated',
    ],
    priceText: '$1899',
    tagline: 'Built for creators',
    notes: 'Designed for 4K video editing, 3D renders and color-critical work.',
  },
];

function renderFeaturedProducts() {
  const container = document.querySelector('#featuredProducts');
  if (!container) return;

  container.innerHTML = '';

  PRODUCTS.forEach((product) => {
    const article = document.createElement('article');
    article.className = 'card product-card';
    article.dataset.role = product.role;
    article.dataset.productId = product.id;

    const metaListHtml = product.meta.map((m) => `<li>${m}</li>`).join('');

    const badgeClasses = product.badgeAccent
      ? 'product-card__badge product-card__badge--accent'
      : 'product-card__badge';

    article.innerHTML = `
      <div class="${badgeClasses}">${product.badge}</div>
      <div class="product-card__image">
        <img src="${product.imageSrc}" alt="${product.imageAlt}" loading="lazy" />
      </div>
      <h3>${product.name}</h3>
      <p>${product.specsLine}</p>
      <ul class="product-card__meta">
        ${metaListHtml}
      </ul>
      <div class="product-card__footer">
        <span class="product-card__price">${product.priceText}</span>
        <div class="product-card__actions">
          <button
            class="wishlist-toggle"
            data-id="${product.id}"
            aria-pressed="false"
          >
            ♡ Save
          </button>
          <button class="btn btn--small btn--outline add-to-cart">
            Add to cart
          </button>
          <button
            class="btn btn--small js-product-details"
            data-name="${product.name}"
            data-tagline="${product.tagline}"
            data-specs="${product.specsLine}"
            data-notes="${product.notes}"
            data-price="${product.priceText}"
          >
            Details
          </button>
        </div>
      </div>
    `;

    container.appendChild(article);
  });
}

// run immediately (script is at end of body, DOM is ready)
renderFeaturedProducts();

// Product search + filter
const searchInput = document.querySelector('#productSearch');
const roleSelect = document.querySelector('#productRoleFilter');
const productCards = document.querySelectorAll('.product-card');

function applyProductFilters() {
  if (!productCards.length) return;

  const query = (searchInput?.value || '').trim().toLowerCase();
  const role = roleSelect?.value || '';

  productCards.forEach(card => {
    const cardRole = card.dataset.role || '';
    const matchesRole = !role || cardRole === role;

    const text = card.innerText.toLowerCase();
    const matchesQuery = !query || text.includes(query);

    const shouldShow = matchesRole && matchesQuery;
    card.style.display = shouldShow ? '' : 'none';
  });
}

if (searchInput) {
  searchInput.addEventListener('input', applyProductFilters);
}

if (roleSelect) {
  roleSelect.addEventListener('change', applyProductFilters);
}

// Product quick view modal
const modal = document.querySelector('#productModal');
const modalTitle = modal?.querySelector('.modal__title');
const modalTagline = modal?.querySelector('.modal__tagline');
const modalSpecs = modal?.querySelector('.modal__specs');
const modalNotes = modal?.querySelector('.modal__notes');
const modalPrice = modal?.querySelector('.modal__price');
const modalCloseBtn = modal?.querySelector('.modal__close');
const modalOverlay = modal?.querySelector('.modal__overlay');
const modalContactBtn = modal?.querySelector('.modal__contact-btn');
const detailButtons = document.querySelectorAll('.js-product-details');

let modalProductForContact = null;

function openModalFromButton(btn) {
  if (!modal) return;

  const name = btn.dataset.name || '';
  const tagline = btn.dataset.tagline || '';
  const specs = btn.dataset.specs || '';
  const notes = btn.dataset.notes || '';
  const price = btn.dataset.price || '';

  if (modalTitle) modalTitle.textContent = name;
  if (modalTagline) modalTagline.textContent = tagline;
  if (modalSpecs) modalSpecs.textContent = specs;
  if (modalNotes) modalNotes.textContent = notes;
  if (modalPrice) modalPrice.textContent = price;

  modalProductForContact = { name, tagline, specs, notes, price };

  modal.classList.add('modal--open');
  modal.setAttribute('aria-hidden', 'false');
}

function closeModal() {
  if (!modal) return;
  modal.classList.remove('modal--open');
  modal.setAttribute('aria-hidden', 'true');
}

detailButtons.forEach(btn => {
  btn.addEventListener('click', () => openModalFromButton(btn));
});

modalCloseBtn?.addEventListener('click', closeModal);
modalOverlay?.addEventListener('click', closeModal);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeModal();
  }
});

// اتصال مودال به فرم تماس
modalContactBtn?.addEventListener('click', () => {
  if (!modalProductForContact) return;

  const contactSection = document.querySelector('#contact');
  const contactMessage = document.querySelector('#contactMessage');

  if (contactSection) {
    contactSection.scrollIntoView({ behavior: 'smooth' });
  }

  if (contactMessage) {
    const baseText = `I’m interested in the laptop "${modalProductForContact.name}" (${modalProductForContact.price}).\n\nPlease send me more details and suitable configurations.`;
    contactMessage.value = baseText;
    contactMessage.focus();
  }

  closeModal();
});

// Wishlist (localStorage)
const WISHLIST_KEY = 'laptophub_wishlist';
const wishlistButtons = document.querySelectorAll('.wishlist-toggle');

function loadWishlist() {
  try {
    const raw = localStorage.getItem(WISHLIST_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.warn('Could not read wishlist from storage', e);
    return [];
  }
}

function saveWishlist(list) {
  try {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(list));
  } catch (e) {
    console.warn('Could not save wishlist to storage', e);
  }
}

let wishlist = loadWishlist();

function updateWishlistUI() {
  wishlistButtons.forEach(btn => {
    const id = btn.dataset.id;
    if (!id) return;

    const isActive = wishlist.includes(id);
    btn.classList.toggle('wishlist-toggle--active', isActive);
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    btn.textContent = isActive ? '♥ Saved' : '♡ Save';
  });
}

wishlistButtons.forEach(btn => {
  const id = btn.dataset.id;
  if (!id) return;

  btn.addEventListener('click', () => {
    const index = wishlist.indexOf(id);
    if (index >= 0) {
      wishlist.splice(index, 1);
    } else {
      wishlist.push(id);
    }
    saveWishlist(wishlist);
    updateWishlistUI();
  });
});

// initial sync
updateWishlistUI();

// Theme toggle (Dark/Light Mode)
const themeToggle = document.querySelector('.theme-toggle');
const body = document.body;
const THEME_KEY = 'laptophub_theme';

function loadTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'light') {
    body.classList.add('light');
    if (themeToggle) themeToggle.textContent = '🌙';
  } else {
    body.classList.remove('light');
    if (themeToggle) themeToggle.textContent = '☀️';
  }
}

function toggleTheme() {
  const isLight = body.classList.toggle('light');
  localStorage.setItem(THEME_KEY, isLight ? 'light' : 'dark');
  if (themeToggle) {
    themeToggle.textContent = isLight ? '🌙' : '☀️';
  }
}

themeToggle?.addEventListener('click', toggleTheme);

loadTheme();

// Mini cart
const CART_KEY = 'laptophub_cart';

const cartToggleBtn = document.querySelector('.cart-toggle');
const cartDrawer = document.querySelector('#cartDrawer');
const cartCloseBtn = cartDrawer?.querySelector('.cart-drawer__close');
const cartItemsContainer = cartDrawer?.querySelector('.cart-drawer__items');
const cartEmptyMsg = cartDrawer?.querySelector('.cart-drawer__empty');
const cartTotalEl = cartDrawer?.querySelector('.cart-drawer__total');
const cartCountEl = document.querySelector('.cart-toggle__count');
const addToCartButtons = document.querySelectorAll('.add-to-cart');
const checkoutBtn = cartDrawer?.querySelector('.cart-drawer__checkout');

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch {
    // ignore
  }
}

let cart = loadCart();

function getProductInfoFromButton(btn) {
  const card = btn.closest('.product-card');
  if (!card) return null;

  const id = card.dataset.productId || '';
  const name = card.querySelector('h3')?.textContent.trim() || 'Laptop';
  const priceText = card.querySelector('.product-card__price')?.textContent.trim() || '$0';
  const price = parseFloat(priceText.replace(/[^0-9.]/g, '')) || 0;

  return { id, name, price };
}

function renderCart() {
  if (!cartItemsContainer || !cartEmptyMsg || !cartTotalEl || !cartCountEl) return;

  cartItemsContainer.innerHTML = '';

  if (cart.length === 0) {
    cartEmptyMsg.style.display = 'block';
    cartTotalEl.textContent = '$0';
    cartCountEl.textContent = '0';
    cartToggleBtn?.classList.remove('cart-toggle--has-items');
    return;
  }

  cartEmptyMsg.style.display = 'none';

  let total = 0;
  let count = 0;

  cart.forEach(item => {
    total += item.price * item.qty;
    count += item.qty;

    const li = document.createElement('li');
    li.className = 'cart-drawer__item';

    li.innerHTML = `
      <div>
        <div class="cart-drawer__item-title">${item.name}</div>
        <div class="cart-drawer__item-meta">$${item.price} × ${item.qty}</div>
      </div>
      <div class="cart-drawer__item-controls">
        <button class="cart-drawer__qty-btn" aria-label="Decrease quantity">−</button>
        <span class="cart-drawer__qty">${item.qty}</span>
        <button class="cart-drawer__qty-btn" aria-label="Increase quantity">+</button>
        <button class="cart-drawer__item-remove" aria-label="Remove item">×</button>
      </div>
    `;

    const qtyButtons = li.querySelectorAll('.cart-drawer__qty-btn');
    const decBtn = qtyButtons[0];
    const incBtn = qtyButtons[1];
    const removeBtn = li.querySelector('.cart-drawer__item-remove');

    decBtn.addEventListener('click', () => {
      const target = cart.find(c => c.id === item.id);
      if (!target) return;
      if (target.qty > 1) {
        target.qty -= 1;
      } else {
        cart = cart.filter(c => c.id !== item.id);
      }
      saveCart();
      renderCart();
    });

    incBtn.addEventListener('click', () => {
      const target = cart.find(c => c.id === item.id);
      if (!target) return;
      target.qty += 1;
      saveCart();
      renderCart();
    });

    removeBtn.addEventListener('click', () => {
      cart = cart.filter(c => c.id !== item.id);
      saveCart();
      renderCart();
    });

    cartItemsContainer.appendChild(li);
  });

  cartTotalEl.textContent = '$' + total.toFixed(2);
  cartCountEl.textContent = String(count);

  if (count > 0) {
    cartToggleBtn?.classList.add('cart-toggle--has-items');
  } else {
    cartToggleBtn?.classList.remove('cart-toggle--has-items');
  }
}

if (checkoutBtn) {
  checkoutBtn.addEventListener('click', async () => {
    if (!cart.length) {
      alert('Your cart is empty.');
      return;
    }

    checkoutBtn.disabled = true;
    const originalText = checkoutBtn.textContent;
    checkoutBtn.textContent = 'Processing...';

    try {
      const response = await fetch('/api/order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ items: cart })
      });

      if (!response.ok) {
        throw new Error('Network error while creating order');
      }

      const data = await response.json();

      alert(`Order placed! Your order ID is: ${data.orderId}`);

      cart = [];
      saveCart();
      renderCart();
      closeCart();
    } catch (err) {
      console.error(err);
      alert('There was a problem placing your order. Please try again.');
    } finally {
      checkoutBtn.disabled = false;
      checkoutBtn.textContent = originalText;
    }
  });
}

function addToCartFromButton(btn) {
  const info = getProductInfoFromButton(btn);
  if (!info || !info.id) return;

  const existing = cart.find(item => item.id === info.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...info, qty: 1 });
  }

  saveCart();
  renderCart();
}

addToCartButtons.forEach(btn => {
  btn.addEventListener('click', () => addToCartFromButton(btn));
});

function openCart() {
  if (!cartDrawer) return;
  cartDrawer.classList.add('cart-drawer--open');
  cartDrawer.setAttribute('aria-hidden', 'false');
}

function closeCart() {
  if (!cartDrawer) return;
  cartDrawer.classList.remove('cart-drawer--open');
  cartDrawer.setAttribute('aria-hidden', 'true');
}

cartToggleBtn?.addEventListener('click', openCart);
cartCloseBtn?.addEventListener('click', closeCart);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeCart();
  }
});

// initial render
renderCart();
