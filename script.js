/* ---------- Data ---------- */
const DESC = 'Lightweight, anti-tarnish finish crafted for effortless everyday elegance, party wear, and burka styling. Affordable luxury with Cash on Delivery across Bangladesh.';

const COLOR_OPTIONS = [
  {
    label: 'Golden',
    value: 'linear-gradient(135deg, #fff1a8 0%, #e5b84b 42%, #b5831d 75%, #f5d67b 100%)',
  },
  {
    label: 'Silver',
    value: 'linear-gradient(135deg, #ffffff 0%, #e2e5e9 42%, #a6acb3 78%, #eef1f5 100%)',
  },
  {
    label: 'Metallic',
    value: 'linear-gradient(135deg, #d7dde3 0%, #8f969e 42%, #4a5058 78%, #b9c0c7 100%)',
  },
];

const products = [
  {
    id: 1,
    name: 'Paperclip Chain Leaf Tassel Y-Necklace',
    price: 599,
    rating: 4.5,
    description: DESC,
    colors: COLOR_OPTIONS,
    imageUrl: 'https://i.postimg.cc/prkZNd3H/Messenger-creation-A58C3829-834A-4CAF-B554-20BD7C66EB36.jpg'
  },
  {
    id: 2,
    name: 'Tri colour floral blossom',
    price: 990,
    rating: 4.7,
    description: DESC,
    colors: COLOR_OPTIONS,
    imageUrl: 'https://i.postimg.cc/NFb4h0Zw/Messenger-creation-EDBF14F2-B2AD-4E28-8435-553977B8BFD8.jpg'
  },
  {
    id: 3,
    name: 'Clover Link floral chain',
    price: 820,
    rating: 4.6,
    description: DESC,
    colors: COLOR_OPTIONS,
    imageUrl: 'https://i.postimg.cc/3N9BMwzQ/Messenger-creation-27928EF5-B118-4DFE-A21E-3FAE7CDD36E7.jpg'
  },
  {
    id: 4,
    name: 'Pearl necklace',
    price: 880,
    rating: 4.5,
    description: DESC,
    colors: COLOR_OPTIONS,
    imageUrl: 'https://i.postimg.cc/fy5K4b1s/Messenger-creation-42E5D6A6-672A-464D-AC10-79D68A7AFE05.jpg'
  },
  {
    id: 5,
    name: 'Cute floral Y tassel',
    price: 650,
    rating: 4.5,
    description: DESC,
    colors: COLOR_OPTIONS,
    imageUrl: 'https://i.postimg.cc/Qd6dBrZF/Messenger-creation-A2E96567-9B0B-42D2-8F5A-61387E6910A4.jpg'
  },
  {
    id: 6,
    name: 'Gold copy necklace',
    price: 599,
    rating: 4.3,
    description: DESC,
    colors: COLOR_OPTIONS,
    imageUrl: 'https://i.postimg.cc/bvWYTHJn/Gold-necklace-on-silk-backdrop-718c2f69-2K.jpg'
  },
];

const ABOUT_IMAGES = [
  'https://i.postimg.cc/mDVZ28kn/774c9113-1533-43b5-9e4d-d5fe318f9bd3.jpg',
  'https://i.postimg.cc/xC6v7r26/139f95fe-f0a4-4a0c-9773-e3dc9b7c1453.jpg',
  'https://i.postimg.cc/bJy03yK2/1796913168223.jpg',
  'https://i.postimg.cc/HkMtLPwT/1796912954360(1).jpg',
];

/* ---------- Helpers & Image Retry ---------- */
const formatPrice = (amount, decimals = false) =>
  `<span class="tk">৳</span>${decimals ? amount.toFixed(2) : amount}`;

function handleImgError(img) {
  const maxRetries = 3;
  const attempts = Number(img.dataset.retries || 0);
  const baseSrc = img.dataset.src || img.src.split('?')[0];
  img.dataset.src = baseSrc;

  if (attempts < maxRetries) {
    img.dataset.retries = String(attempts + 1);
    const delay = 900 * (attempts + 1);
    setTimeout(() => {
      const sep = baseSrc.includes('?') ? '&' : '?';
      img.src = `${baseSrc}${sep}retry=${attempts + 1}&t=${Date.now()}`;
    }, delay);
  }
}

window.handleImgError = handleImgError;

function preloadAllImages() {
  const urls = [...new Set([...products.map((p) => p.imageUrl), ...ABOUT_IMAGES])];
  urls.forEach((url, idx) => {
    setTimeout(() => {
      const pre = new Image();
      pre.src = url;
    }, idx * 140);
  });
}

/* ---------- State ---------- */
const $ = (s, r = document) => r.querySelector(s);
const wrap = $('#app-wrapper');
const deck = $('#deck');
let view = 'hero';
let prevView = 'hero';
let current = null;
let selection = { color: null };
let cart = [];
let uid = 0;
let section = 'home';
let locked = false;

/* ---------- Render cards ---------- */
deck.innerHTML = products.map((p) => `
  <div class="card" tabindex="0" role="button" aria-label="${p.name}, ৳${p.price}" data-id="${p.id}">
    <div class="photo"><img src="${p.imageUrl}" data-src="${p.imageUrl}" alt="${p.name}" draggable="false" onerror="handleImgError(this)"></div>
    <div class="meta">
      <div class="row"><span>${p.name}</span><b>${formatPrice(p.price)}</b></div>
      <div class="rate"><i>&#9733;</i> (${p.rating})</div>
    </div>
  </div>`).join('');

document.querySelectorAll('.about-photo img').forEach((img) => {
  img.removeAttribute('loading');
  img.dataset.src = img.src;
  img.setAttribute('onerror', 'handleImgError(this)');
});

preloadAllImages();

/* ---------- View switching ---------- */
function setView(next, product) {
  if (next === 'detail') {
    if (view !== 'detail') prevView = view;
    current = product;
    fillDetail(product);
  } else {
    current = null;
  }
  deck.querySelectorAll('.card').forEach((c) =>
    c.classList.toggle('is-selected', next === 'detail' && +c.dataset.id === product?.id));
  wrap.className = `view-${next}`;
  view = next;
  updateActive();
}

function go(next) {
  if (locked || next === view) return;
  locked = true;
  setView(next);
  setTimeout(() => (locked = false), 700);
}

/* ---------- Detail panel ---------- */
function pop(el) {
  el.classList.remove('pop');
  void el.offsetWidth;
  el.classList.add('pop');
}

function fillDetail(p) {
  $('#d-name').textContent = p.name;
  $('#d-price').innerHTML = formatPrice(p.price, true);
  $('#d-desc').textContent = p.description;
  selection = { color: p.colors[0] };
  $('#d-color-name').textContent = selection.color.label;

  const colors = $('#d-colors');
  colors.innerHTML = p.colors.map((c) =>
    `<button class="swatch${c.label === selection.color.label ? ' active' : ''}" style="--c:${c.value}" data-color="${c.value}" data-label="${c.label}" aria-label="Finish ${c.label}" title="${c.label}" aria-pressed="${c.label === selection.color.label}"></button>`).join('');
}

$('#d-colors').addEventListener('click', (e) => {
  const b = e.target.closest('.swatch');
  if (!b) return;
  selection.color = { label: b.dataset.label, value: b.dataset.color };
  $('#d-color-name').textContent = selection.color.label;
  $('#d-colors').querySelectorAll('.swatch').forEach((x) => {
    x.classList.toggle('active', x === b);
    x.setAttribute('aria-pressed', x === b);
  });
  pop(b);
});

/* ---------- Toast, cart, order ---------- */
let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ---------- Cart drawer ---------- */
const drawer = $('#cart-drawer');
const overlay = $('#cart-overlay');
const cartBtn = $('#cart-btn');
const cartList = $('#cart-items');
const cartEmpty = $('#cart-empty');
const cartTotal = $('#cart-total');
const checkoutBtn = $('#cart-checkout');
const badge = $('#cart-count');

function openCart() {
  drawer.classList.add('active');
  overlay.classList.add('active');
  drawer.setAttribute('aria-hidden', 'false');
  cartBtn.setAttribute('aria-expanded', 'true');
  document.body.classList.add('cart-open');
  $('#cart-close').focus({ preventScroll: true });
}

function closeCart() {
  drawer.classList.remove('active');
  overlay.classList.remove('active');
  drawer.setAttribute('aria-hidden', 'true');
  cartBtn.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('cart-open');
  cartBtn.focus({ preventScroll: true });
}

function updateCart() {
  badge.textContent = cart.length;
  badge.classList.toggle('empty', cart.length === 0);
  cartEmpty.hidden = cart.length > 0;
  checkoutBtn.disabled = cart.length === 0;
  const total = cart.reduce((sum, i) => sum + i.price, 0);
  cartTotal.innerHTML = formatPrice(total, true);
}

function addToCart(p, sel) {
  const item = { uid: ++uid, name: p.name, price: p.price, image: p.imageUrl, color: sel.color };
  cart.push(item);

  const row = document.createElement('li');
  row.className = 'cart-item';
  row.dataset.uid = item.uid;
  row.innerHTML = `
    <img src="${item.image}" data-src="${item.image}" alt="" onerror="handleImgError(this)">
    <div>
      <p class="ci-name">${item.name}</p>
      <p class="ci-meta">${item.color.label} <span class="ci-dot" style="--c:${item.color.value}"></span></p>
      <p class="ci-price">${formatPrice(item.price, true)}</p>
    </div>
    <button class="ci-remove" aria-label="Remove ${item.name}">&times;</button>`;
  cartList.appendChild(row);

  updateCart();
  badge.classList.remove('bump');
  void badge.offsetWidth;
  badge.classList.add('bump');
  toast(`Added ${item.name} (${item.color.label}) to cart`);
}

cartBtn.addEventListener('click', openCart);
$('#cart-close').addEventListener('click', closeCart);
overlay.addEventListener('click', closeCart);

cartList.addEventListener('click', (e) => {
  const btn = e.target.closest('.ci-remove');
  if (!btn) return;
  const row = btn.closest('.cart-item');
  cart = cart.filter((i) => i.uid !== +row.dataset.uid);
  row.classList.add('leaving');
  setTimeout(() => row.remove(), 300);
  updateCart();
});

checkoutBtn.addEventListener('click', () => {
  const n = cart.length;
  const total = cart.reduce((sum, i) => sum + i.price, 0).toFixed(2);
  toast(`Order placed: ${n} item${n > 1 ? 's' : ''}, ৳${total}`);
  cart = [];
  cartList.innerHTML = '';
  updateCart();
  closeCart();
});

$('#btn-cart').addEventListener('click', () => {
  if (current) addToCart(current, selection);
});
updateCart();

$('#btn-order').addEventListener('click', () => {
  if (!current) return;

  const phone = '8801611437458';

  const message = `Hi ELORA! I want to order:

*Product:* ${current.name}
*Price:* ৳${current.price}
*Finish:* ${selection.color.label}

Please confirm availability. Thank you!`;

  const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank');
});

/* ---------- Events ---------- */
deck.addEventListener('click', (e) => {
  const card = e.target.closest('.card');
  if (!card || view === 'detail') return;
  setView('detail', products.find((p) => p.id === +card.dataset.id));
});
deck.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('card')) {
    e.preventDefault();
    e.target.click();
  }
});

$('#back').addEventListener('click', () => setView(prevView));
$('#see-all').addEventListener('click', () => go('grid'));
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (drawer.classList.contains('active')) closeCart();
  else if (view === 'detail') setView(prevView);
});

/* ---------- Navbar & page sections ---------- */
document.querySelectorAll('[data-nav]').forEach((a) =>
  a.addEventListener('click', () => {
    if (a.dataset.nav === 'home') setView('hero');
    if (a.dataset.nav === 'product') setView('grid');
  }));

function updateActive() {
  const key = section === 'home' ? (view === 'grid' ? 'product' : 'home') : section;
  document.querySelectorAll('.links a').forEach((a) => a.classList.toggle('active', a.dataset.nav === key));
}

const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (en.isIntersecting) { section = en.target.id; updateActive(); }
  });
}, { rootMargin: '-45% 0px -45% 0px' });
document.querySelectorAll('#home, #about, #contact').forEach((s) => io.observe(s));

const nav = $('#nav');
const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 24);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

window.addEventListener('wheel', (e) => {
  if (view === 'detail' || window.scrollY > 8 || drawer.classList.contains('active')) return;
  if (locked) { e.preventDefault(); return; }
  if (Math.abs(e.deltaY) < 20) return;
  if (view === 'hero' && e.deltaY > 0) { e.preventDefault(); go('grid'); }
  else if (view === 'grid' && e.deltaY < 0) { e.preventDefault(); go('hero'); }
}, { passive: false });

/* ---------- Contact form ---------- */
$('#contact-form').addEventListener('submit', (e) => {
  e.preventDefault();
  e.target.reset();
  toast('Message sent. We reply within two working days.');
});
