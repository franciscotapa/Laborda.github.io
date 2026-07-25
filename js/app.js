/**
 * app.js
 * ------------------------------------------------------------------
 * Lógica de la aplicación: renderizado del menú, carrito de pedido,
 * generación del mensaje de WhatsApp, filtros, buscador,
 * animaciones de scroll, indicador de abierto/cerrado y utilidades
 * de UI (header sticky, menú móvil, modal, botón "volver arriba").
 *
 * Depende de CONFIG y PRODUCTS definidos en js/config.js, que debe
 * cargarse antes que este archivo.
 * ------------------------------------------------------------------
 */

(function () {
  'use strict';

  /* ======================================================================
     ESTADO GLOBAL
     ====================================================================== */
  const state = {
    cart: [], // { cartItemId, productId, name, unitPrice, qty, proteina, salsa, extras: [], image }
    activeFilter: 'todos',
    searchQuery: '',
  };

  const DAY_LABELS = {
    monday: 'Lunes',
    tuesday: 'Martes',
    wednesday: 'Miércoles',
    thursday: 'Jueves',
    friday: 'Viernes',
    saturday: 'Sábado',
    sunday: 'Domingo',
  };
  const DAY_KEYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

  /* ======================================================================
     HELPERS
     ====================================================================== */
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));
  const formatPrice = (n) => `${CONFIG.currency}${n.toLocaleString('es-MX')}`;
  const waLink = (number, message) => `https://wa.me/${number}?text=${encodeURIComponent(message)}`;

  function createEl(tag, className, html) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (html !== undefined) el.innerHTML = html;
    return el;
  }

  // Placeholder que se muestra si una fotografía no logra cargar (enlace roto, sin conexión, etc.)
  const IMG_FALLBACK_SRC =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='%230e3e52'/%3E%3Cg fill='none' stroke='%23ffffff' stroke-width='3' opacity='0.45'%3E%3Cpath d='M20 190 Q70 160 120 190 T220 190 T320 190 T420 190'/%3E%3Cpath d='M20 230 Q70 200 120 230 T220 230 T320 230 T420 230'/%3E%3C/g%3E%3Cpath d='M175 150 q22 -20 44 0 q-6 16 -22 18 q-16 -2 -22 -18 Z' fill='%23ffffff' opacity='0.5'/%3E%3C/svg%3E";

  // Handler global (referenciado desde atributos onerror="" en el HTML generado dinámicamente)
  window.__imgFallback = function (img) {
    img.onerror = null;
    img.src = IMG_FALLBACK_SRC;
    img.classList.add('img-fallback');
  };

  /* ======================================================================
     POBLAR INFORMACIÓN DESDE CONFIG (fuente única de verdad)
     ====================================================================== */
  function populateConfigInfo() {
    // Hero
    const heroImg = $('#hero-image');
    heroImg.onerror = () => window.__imgFallback(heroImg);
    heroImg.src = CONFIG.hero.image;
    heroImg.alt = CONFIG.hero.imageAlt;

    const waMessage = CONFIG.whatsappDefaultMessage;
    const waHref = waLink(CONFIG.whatsappNumber, waMessage);
    $('#hero-whatsapp-btn').href = waHref;
    $('#whatsapp-float').href = waHref;
    $('#footer-whatsapp').href = waHref;

    $('#hero-maps-btn').href = CONFIG.mapsLink;
    $('#location-maps-btn').href = CONFIG.mapsLink;
    $('#map-link').href = CONFIG.mapsLink;
    $('#map-iframe').src = CONFIG.mapsEmbedSrc;

    $('#hero-instagram-btn').href = CONFIG.instagram;
    $('#footer-instagram').href = CONFIG.instagram;

    // Ubicación
    $('#info-address').textContent = CONFIG.address;
    $('#info-phone').textContent = CONFIG.phone;
    $('#info-phone').href = `tel:${CONFIG.phone}`;
    $('#footer-address span').textContent = CONFIG.address;
    $('#footer-phone').textContent = CONFIG.phone;
    $('#footer-phone').href = `tel:${CONFIG.phone}`;

    const hoursList = $('#info-hours');
    hoursList.innerHTML = '';
    Object.keys(CONFIG.openingHours).forEach((day) => {
      const li = createEl(
        'li',
        'flex justify-between gap-6',
        `<span>${DAY_LABELS[day]}</span><span class="font-semibold">${
          CONFIG.openingHours[day] === 'closed' ? 'Cerrado' : CONFIG.openingHours[day]
        }</span>`
      );
      hoursList.appendChild(li);
    });

    $('#current-year').textContent = new Date().getFullYear();
  }

  /* ======================================================================
     INDICADOR ABIERTO / CERRADO
     ====================================================================== */
  function updateOpenStatus() {
    const now = new Date();
    const dayKey = DAY_KEYS[now.getDay()];
    const schedule = CONFIG.openingHours[dayKey];

    let isOpen = false;
    if (schedule && schedule !== 'closed') {
      const [start, end] = schedule.split('-');
      const [startH, startM] = start.split(':').map(Number);
      const [endH, endM] = end.split(':').map(Number);
      const minutesNow = now.getHours() * 60 + now.getMinutes();
      const minutesStart = startH * 60 + startM;
      const minutesEnd = endH * 60 + endM;
      isOpen = minutesNow >= minutesStart && minutesNow < minutesEnd;
    }

    const label = isOpen ? 'Abierto ahora' : 'Cerrado';
    const dotColor = isOpen ? '#25D366' : '#ef4444';
    const textColor = isOpen ? 'text-green-700 border-green-200 bg-green-50' : 'text-red-600 border-red-200 bg-red-50';

    [
      { badge: '#open-status', dot: '#open-status-dot', text: '#open-status-text' },
      { badge: '#open-status-mobile', dot: '#open-status-dot-mobile', text: '#open-status-text-mobile' },
    ].forEach(({ badge, dot, text }) => {
      const badgeEl = $(badge);
      badgeEl.className = badgeEl.className.replace(/text-\S+|border-\S+|bg-\S+/g, '').trim();
      badgeEl.classList.add(...textColor.split(' '));
      $(dot).style.background = dotColor;
      $(text).textContent = label;
    });
  }

  /* ======================================================================
     RENDER: FOTOS DEL LOCAL (sección Ubicación)
     ====================================================================== */
  function renderLocalPhotos() {
    const strip = $('#local-photos-strip');
    if (!CONFIG.localPhotos || !CONFIG.localPhotos.length) return;
    strip.innerHTML = CONFIG.localPhotos
      .map(
        (photo, i) => `
      <div class="local-photos-strip__item" data-animate="fade-up" data-animate-delay="${i * 100}">
        <img src="${photo.image}" alt="${photo.alt}" loading="lazy" width="480" height="640" onerror="window.__imgFallback(this)" />
      </div>`
      )
      .join('');
  }

  /* ======================================================================
     RENDER: POR QUÉ ELEGIRNOS
     ====================================================================== */
  function renderWhyChooseUs() {
    const grid = $('#why-choose-us-grid');
    grid.innerHTML = CONFIG.whyChooseUs
      .map(
        (item, i) => `
      <div class="why-card" data-animate="fade-up" data-animate-delay="${i * 100}">
        <div class="why-card__icon"><i class="${item.icon}"></i></div>
        <h3 class="why-card__title">${item.title}</h3>
        <p class="why-card__text">${item.text}</p>
      </div>`
      )
      .join('');
  }

  /* ======================================================================
     RENDER: TESTIMONIOS
     ====================================================================== */
  function renderTestimonials() {
    const grid = $('#testimonials-grid');
    grid.innerHTML = CONFIG.testimonials
      .map((t, i) => {
        const stars = Array.from({ length: 5 }, (_, s) =>
          s < t.rating ? '<i class="fa-solid fa-star"></i>' : '<i class="fa-regular fa-star"></i>'
        ).join('');
        return `
        <div class="testimonial-card" data-animate="fade-up" data-animate-delay="${i * 100}">
          <div class="testimonial-card__stars">${stars}</div>
          <p class="testimonial-card__text">&ldquo;${t.text}&rdquo;</p>
          <p class="testimonial-card__name">${t.name}</p>
        </div>`;
      })
      .join('');
  }

  /* ======================================================================
     RENDER: MENÚ (ALIMENTOS Y BEBIDAS)
     ====================================================================== */
  function productMatchesSearch(product) {
    if (!state.searchQuery) return true;
    const q = state.searchQuery.toLowerCase();

    const optionValues = product.options
      ? Object.values(product.options)
          .flat()
          .map((opt) => (typeof opt === 'string' ? opt : opt.name))
      : [];

    const sizeValues = product.sizes ? product.sizes.flatMap((s) => [s.name, s.weight]) : [];

    const haystack = [product.name, product.description, product.weight, ...optionValues, ...sizeValues]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    return haystack.includes(q);
  }

  function productMatchesFilter(product) {
    if (state.activeFilter === 'todos') return true;
    return product.category === state.activeFilter;
  }

  function cardDisplayPrice(product) {
    if (product.sizes) {
      const minPrice = Math.min(...product.sizes.map((s) => s.price));
      return `Desde ${formatPrice(minPrice)}`;
    }
    return formatPrice(product.price);
  }

  function buildFoodCard(product) {
    const card = createEl('article', 'product-card', '');
    card.innerHTML = `
      <div class="product-card__image-wrap">
        <img src="${product.image}" alt="${product.name}" loading="lazy" width="400" height="300" onerror="window.__imgFallback(this)" />
      </div>
      <div class="product-card__body">
        <h4 class="product-card__name">${product.name}</h4>
        ${product.weight ? `<span class="product-card__weight">${product.weight}</span>` : ''}
        ${product.sizes ? `<span class="product-card__weight">Chico y Grande disponibles</span>` : ''}
        <p class="product-card__desc">${product.description}</p>
        <div class="product-card__footer">
          <span class="product-card__price">${cardDisplayPrice(product)}</span>
          <button type="button" class="add-btn" data-product-id="${product.id}">
            <i class="fa-solid fa-plus"></i> Agregar
          </button>
        </div>
      </div>
    `;
    card.querySelector('.add-btn').addEventListener('click', () => handleAddClick(product));
    return card;
  }

  function buildDrinkCard(product) {
    const card = createEl('div', 'drink-card', '');
    card.innerHTML = `
      <div class="drink-card__icon"><i class="${product.icon || 'fa-solid fa-bottle-water'}"></i></div>
      <span class="drink-card__name">${product.name}</span>
      <span class="drink-card__desc">${product.description || ''}</span>
      <span class="drink-card__price">${formatPrice(product.price)}</span>
      <button type="button" class="add-btn" data-product-id="${product.id}">
        <i class="fa-solid fa-plus"></i> Agregar
      </button>
    `;
    card.querySelector('.add-btn').addEventListener('click', () => handleAddClick(product));
    return card;
  }

  function renderMenu() {
    const alimentosGrid = $('#alimentos-grid');
    const bebidasGrid = $('#bebidas-grid');
    alimentosGrid.innerHTML = '';
    bebidasGrid.innerHTML = '';

    const visibleProducts = PRODUCTS.filter((p) => productMatchesFilter(p) && productMatchesSearch(p));
    const alimentos = visibleProducts.filter((p) => p.category === 'alimentos');
    const bebidas = visibleProducts.filter((p) => p.category === 'bebidas');

    alimentos.forEach((p) => alimentosGrid.appendChild(buildFoodCard(p)));
    bebidas.forEach((p) => bebidasGrid.appendChild(buildDrinkCard(p)));

    $('#alimentos-heading').classList.toggle('hidden', alimentos.length === 0);
    $('#bebidas-heading').classList.toggle('hidden', bebidas.length === 0);
    $('#no-results').classList.toggle('hidden', visibleProducts.length !== 0);

    observeAnimatedElements();
  }

  function handleAddClick(product) {
    if (product.options || product.sizes) {
      openProductModal(product);
    } else {
      addToCart(product, { size: null, proteina: null, salsa: null, extras: [], qty: 1 });
      showToast(`${product.name} agregado al pedido`);
    }
  }

  /* ======================================================================
     MODAL DE PRODUCTO (tamaño + opciones + cantidad)
     ====================================================================== */
  let modalProduct = null;
  let modalQty = 1;
  let modalSelection = { size: null, proteina: null, salsa: null, extras: [] };

  function updateModalHeader() {
    const size = modalSelection.size;
    const modalImg = $('#modal-product-image');
    modalImg.onerror = () => window.__imgFallback(modalImg);
    modalImg.src = (size && size.image) || modalProduct.image;
    modalImg.alt = modalProduct.name;
    const weight = size ? size.weight : modalProduct.weight;
    $('#modal-product-name').textContent = modalProduct.name + (weight ? ` (${weight})` : '');
  }

  function openProductModal(product) {
    modalProduct = product;
    modalQty = 1;
    modalSelection = { size: null, proteina: null, salsa: null, extras: [] };

    $('#modal-product-desc').textContent = product.description || '';
    $('#modal-qty-value').textContent = modalQty;

    const optionsWrap = $('#modal-options');
    optionsWrap.innerHTML = '';

    if (product.sizes) {
      modalSelection.size = product.sizes[0];
      optionsWrap.appendChild(buildSizeGroup(product.sizes));
    }
    if (product.options && product.options.proteina) {
      modalSelection.proteina = product.options.proteina[0];
      optionsWrap.appendChild(buildOptionGroup('Proteína', product.options.proteina, 'proteina', true));
    }
    if (product.options && product.options.salsa) {
      modalSelection.salsa = product.options.salsa[0];
      optionsWrap.appendChild(buildOptionGroup('Salsa a escoger', product.options.salsa, 'salsa', true));
    }
    if (product.options && product.options.extras) {
      optionsWrap.appendChild(buildExtrasGroup(product.options.extras));
    }

    updateModalHeader();
    renderModalPrice();

    $('#product-modal').classList.add('open');
    $('#product-modal').setAttribute('aria-hidden', 'false');
    $('#product-modal-overlay').classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function buildSizeGroup(sizes) {
    const wrap = createEl('div', 'option-group');
    wrap.innerHTML = `<span class="option-group__label">Tamaño *</span><div class="option-pills"></div>`;
    const pillsWrap = wrap.querySelector('.option-pills');

    sizes.forEach((size, i) => {
      const label = size.weight ? `${size.name} (${size.weight})` : size.name;
      const pill = createEl('button', 'option-pill' + (i === 0 ? ' is-selected' : ''), label);
      pill.type = 'button';
      pill.addEventListener('click', () => {
        modalSelection.size = size;
        pillsWrap.querySelectorAll('.option-pill').forEach((p) => p.classList.remove('is-selected'));
        pill.classList.add('is-selected');
        updateModalHeader();
        renderModalPrice();
      });
      pillsWrap.appendChild(pill);
    });
    return wrap;
  }

  function buildOptionGroup(label, options, key, required) {
    const wrap = createEl('div', 'option-group');
    wrap.innerHTML = `<span class="option-group__label">${label}${required ? ' *' : ''}</span>
      <div class="option-pills"></div>`;
    const pillsWrap = wrap.querySelector('.option-pills');

    options.forEach((opt, i) => {
      const pill = createEl('button', 'option-pill' + (i === 0 ? ' is-selected' : ''), opt);
      pill.type = 'button';
      pill.addEventListener('click', () => {
        modalSelection[key] = opt;
        pillsWrap.querySelectorAll('.option-pill').forEach((p) => p.classList.remove('is-selected'));
        pill.classList.add('is-selected');
      });
      pillsWrap.appendChild(pill);
    });
    return wrap;
  }

  function buildExtrasGroup(extras) {
    const wrap = createEl('div', 'option-group');
    wrap.innerHTML = `<span class="option-group__label">Extras (opcional)</span><div class="option-pills"></div>`;
    const pillsWrap = wrap.querySelector('.option-pills');

    extras.forEach((extra) => {
      const pill = createEl('button', 'option-pill option-pill--extra', `${extra.name} (+${formatPrice(extra.price)})`);
      pill.type = 'button';
      pill.addEventListener('click', () => {
        const idx = modalSelection.extras.findIndex((e) => e.name === extra.name);
        if (idx > -1) {
          modalSelection.extras.splice(idx, 1);
          pill.classList.remove('is-selected');
        } else {
          modalSelection.extras.push(extra);
          pill.classList.add('is-selected');
        }
        renderModalPrice();
      });
      pillsWrap.appendChild(pill);
    });
    return wrap;
  }

  function computeUnitPrice() {
    const basePrice = modalSelection.size ? modalSelection.size.price : modalProduct.price;
    const extrasTotal = modalSelection.extras.reduce((sum, e) => sum + e.price, 0);
    return basePrice + extrasTotal;
  }

  function renderModalPrice() {
    $('#modal-product-price').textContent = formatPrice(computeUnitPrice());
  }

  function closeProductModal() {
    $('#product-modal').classList.remove('open');
    $('#product-modal').setAttribute('aria-hidden', 'true');
    $('#product-modal-overlay').classList.remove('open');
    document.body.style.overflow = '';
  }

  function bindModalEvents() {
    $('#modal-close').addEventListener('click', closeProductModal);
    $('#product-modal-overlay').addEventListener('click', closeProductModal);

    $('#modal-qty-minus').addEventListener('click', () => {
      modalQty = Math.max(1, modalQty - 1);
      $('#modal-qty-value').textContent = modalQty;
    });
    $('#modal-qty-plus').addEventListener('click', () => {
      modalQty += 1;
      $('#modal-qty-value').textContent = modalQty;
    });

    $('#modal-add-btn').addEventListener('click', () => {
      addToCart(modalProduct, {
        size: modalSelection.size,
        proteina: modalSelection.proteina,
        salsa: modalSelection.salsa,
        extras: [...modalSelection.extras],
        qty: modalQty,
      });
      const toastName = modalSelection.size ? `${modalProduct.name} ${modalSelection.size.name}` : modalProduct.name;
      showToast(`${toastName} agregado al pedido`);
      closeProductModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeProductModal();
        closeCart();
      }
    });
  }

  /* ======================================================================
     CARRITO
     ====================================================================== */
  function addToCart(product, selection) {
    const basePrice = selection.size ? selection.size.price : product.price;
    const unitPrice = basePrice + selection.extras.reduce((s, e) => s + e.price, 0);
    const name = selection.size ? `${product.name} ${selection.size.name}` : product.name;
    const image = (selection.size && selection.size.image) || product.image || null;
    const icon = product.icon || null;

    // Agrupa el ítem si ya existe uno idéntico (mismo producto + misma selección)
    const signature = `${product.id}|${selection.size ? selection.size.name : ''}|${selection.proteina}|${
      selection.salsa
    }|${selection.extras
      .map((e) => e.name)
      .sort()
      .join(',')}`;
    const existing = state.cart.find((item) => item.signature === signature);

    if (existing) {
      existing.qty += selection.qty;
    } else {
      state.cart.push({
        cartItemId: `${product.id}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        signature,
        productId: product.id,
        name,
        image,
        icon,
        unitPrice,
        qty: selection.qty,
        proteina: selection.proteina,
        salsa: selection.salsa,
        extras: selection.extras,
      });
    }

    renderCart();
    openCart();
  }

  function removeFromCart(cartItemId) {
    state.cart = state.cart.filter((item) => item.cartItemId !== cartItemId);
    renderCart();
  }

  function changeCartQty(cartItemId, delta) {
    const item = state.cart.find((i) => i.cartItemId === cartItemId);
    if (!item) return;
    item.qty = Math.max(1, item.qty + delta);
    renderCart();
  }

  function clearCart() {
    state.cart = [];
    renderCart();
  }

  function cartTotal() {
    return state.cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  }

  function cartCount() {
    return state.cart.reduce((sum, item) => sum + item.qty, 0);
  }

  function renderCart() {
    const itemsWrap = $('#cart-items');
    itemsWrap.innerHTML = '';

    state.cart.forEach((item) => {
      const metaParts = [];
      if (item.proteina) metaParts.push(`Proteína: ${item.proteina}`);
      if (item.salsa) metaParts.push(`Salsa: ${item.salsa}`);
      if (item.extras.length) metaParts.push(`Extras: ${item.extras.map((e) => e.name).join(', ')}`);

      const thumb = item.image
        ? `<img src="${item.image}" alt="${item.name}" class="w-16 h-16 rounded-xl object-cover shrink-0" loading="lazy" width="64" height="64" onerror="window.__imgFallback(this)" />`
        : `<div class="cart-item__icon shrink-0"><i class="${item.icon || 'fa-solid fa-bottle-water'}"></i></div>`;

      const el = createEl('div', 'cart-item');
      el.innerHTML = `
        ${thumb}
        <div class="flex-1 min-w-0">
          <div class="flex items-start justify-between gap-2">
            <span class="cart-item__name">${item.name}</span>
            <button class="cart-item__remove" aria-label="Quitar ${item.name}"><i class="fa-solid fa-trash-can"></i></button>
          </div>
          ${metaParts.length ? `<p class="cart-item__meta">${metaParts.join(' · ')}</p>` : ''}
          <div class="cart-item__footer">
            <div class="qty-stepper qty-stepper--sm">
              <button data-action="minus" aria-label="Reducir cantidad">−</button>
              <span>${item.qty}</span>
              <button data-action="plus" aria-label="Aumentar cantidad">+</button>
            </div>
            <span class="cart-item__price">${formatPrice(item.unitPrice * item.qty)}</span>
          </div>
        </div>
      `;
      el.querySelector('.cart-item__remove').addEventListener('click', () => removeFromCart(item.cartItemId));
      el.querySelector('[data-action="minus"]').addEventListener('click', () => changeCartQty(item.cartItemId, -1));
      el.querySelector('[data-action="plus"]').addEventListener('click', () => changeCartQty(item.cartItemId, 1));
      itemsWrap.appendChild(el);
    });

    const count = cartCount();
    const total = cartTotal();
    const countBadge = $('#cart-count');
    countBadge.textContent = count;
    countBadge.classList.toggle('hidden', count === 0);
    $('#cart-total').textContent = formatPrice(total);
    $('#cart-whatsapp-btn').disabled = count === 0;
    $('#cart-panel').classList.toggle('is-empty', count === 0);
  }

  /* ======================================================================
     MENSAJE DE WHATSAPP
     ====================================================================== */
  function buildWhatsAppMessage() {
    const lines = ['Hola.', '', 'Quisiera hacer el siguiente pedido:', ''];

    state.cart.forEach((item) => {
      lines.push(`${item.qty} ${item.name}`);
      if (item.proteina) {
        lines.push('Proteína:');
        lines.push(item.proteina);
      }
      if (item.salsa) {
        lines.push('Salsa:');
        lines.push(item.salsa);
      }
      if (item.extras.length) {
        lines.push('Extra:');
        lines.push(item.extras.map((e) => e.name).join(', '));
      }
      lines.push('');
    });

    lines.push('Total:');
    lines.push(formatPrice(cartTotal()));
    lines.push('');
    lines.push('¿Me pueden confirmar mi pedido?');

    return lines.join('\n');
  }

  function sendCartToWhatsApp() {
    if (state.cart.length === 0) return;
    const message = buildWhatsAppMessage();
    window.open(waLink(CONFIG.whatsappNumber, message), '_blank', 'noopener');
  }

  /* ======================================================================
     UI: CARRITO ABRIR / CERRAR
     ====================================================================== */
  function openCart() {
    $('#cart-panel').classList.add('open');
    $('#cart-panel').setAttribute('aria-hidden', 'false');
    $('#cart-overlay').classList.add('open');
  }
  function closeCart() {
    $('#cart-panel').classList.remove('open');
    $('#cart-panel').setAttribute('aria-hidden', 'true');
    $('#cart-overlay').classList.remove('open');
  }

  /* ======================================================================
     UI: HEADER, MENÚ MÓVIL, BUSCADOR, FILTROS
     ====================================================================== */
  function bindHeaderEvents() {
    window.addEventListener('scroll', () => {
      $('#site-header').classList.toggle('scrolled', window.scrollY > 20);
      toggleBackToTop();
    });

    $('#mobile-menu-toggle').addEventListener('click', () => {
      const menu = $('#mobile-menu');
      const isOpen = menu.classList.toggle('open');
      $('#mobile-menu-toggle').setAttribute('aria-expanded', String(isOpen));
    });

    $$('#mobile-menu a').forEach((a) =>
      a.addEventListener('click', () => $('#mobile-menu').classList.remove('open'))
    );

    $('#search-toggle').addEventListener('click', () => {
      const bar = $('#search-bar');
      const isOpen = bar.classList.toggle('open');
      $('#search-toggle').setAttribute('aria-expanded', String(isOpen));
      if (isOpen) $('#search-input').focus();
    });

    $('#search-input').addEventListener('input', (e) => {
      state.searchQuery = e.target.value.trim();
      renderMenu();
    });

    $$('.filter-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        state.activeFilter = chip.dataset.filter;
        $$('.filter-chip').forEach((c) => {
          c.classList.remove('is-active');
          c.setAttribute('aria-selected', 'false');
        });
        chip.classList.add('is-active');
        chip.setAttribute('aria-selected', 'true');
        renderMenu();
      });
    });

    $('#cart-toggle').addEventListener('click', openCart);
    $('#cart-close').addEventListener('click', closeCart);
    $('#cart-overlay').addEventListener('click', closeCart);
    $('#cart-whatsapp-btn').addEventListener('click', sendCartToWhatsApp);
    $('#cart-clear-btn').addEventListener('click', clearCart);
  }

  /* ======================================================================
     BOTÓN VOLVER ARRIBA
     ====================================================================== */
  function toggleBackToTop() {
    $('#back-to-top').classList.toggle('visible', window.scrollY > 500);
  }

  function bindBackToTop() {
    $('#back-to-top').addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ======================================================================
     COMPARTIR (Web Share API con fallback a portapapeles)
     ====================================================================== */
  function bindShareButton() {
    $('#share-btn').addEventListener('click', async () => {
      const shareData = {
        title: CONFIG.restaurantName,
        text: `Mira el menú de ${CONFIG.restaurantName}: mariscos frescos preparados al momento.`,
        url: window.location.href,
      };
      try {
        if (navigator.share) {
          await navigator.share(shareData);
        } else {
          await navigator.clipboard.writeText(shareData.url);
          showToast('Enlace copiado al portapapeles');
        }
      } catch (err) {
        // El usuario canceló el diálogo de compartir; no requiere acción.
      }
    });
  }

  /* ======================================================================
     TOASTS
     ====================================================================== */
  function showToast(message) {
    const toast = createEl('div', 'toast', `<i class="fa-solid fa-circle-check"></i> ${message}`);
    $('#toast-container').appendChild(toast);
    setTimeout(() => toast.remove(), 2500);
  }

  /* ======================================================================
     ANIMACIONES AL HACER SCROLL
     ====================================================================== */
  let scrollObserver = null;
  function observeAnimatedElements() {
    if (!scrollObserver) {
      scrollObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const delay = entry.target.dataset.animateDelay;
              if (delay) entry.target.style.transitionDelay = `${delay}ms`;
              entry.target.classList.add('in-view');
              scrollObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.15 }
      );
    }
    $$('[data-animate]:not(.in-view)').forEach((el) => scrollObserver.observe(el));
  }

  /* ======================================================================
     PWA: REGISTRO DE SERVICE WORKER
     ====================================================================== */
  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js').catch(() => {
          /* Falla silenciosa: la app sigue funcionando sin cache offline */
        });
      });
    }
  }

  /* ======================================================================
     INICIALIZACIÓN
     ====================================================================== */
  function init() {
    populateConfigInfo();
    updateOpenStatus();
    setInterval(updateOpenStatus, 60 * 1000);

    renderLocalPhotos();
    renderWhyChooseUs();
    renderTestimonials();
    renderMenu();
    renderCart();

    bindHeaderEvents();
    bindModalEvents();
    bindBackToTop();
    bindShareButton();
    observeAnimatedElements();
    registerServiceWorker();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
