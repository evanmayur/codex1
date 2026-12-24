(() => {
  'use strict';

  const CATALOG = {
    'ag-hoodie': {
      id: 'ag-hoodie',
      name: 'Sculpted Terry Hoodie',
      price: 310,
      spec: '620gsm Alabaster Terry',
      image: './assets/product-hoodie.jpg'
    },
    'ag-jacket': {
      id: 'ag-jacket',
      name: 'Cropped Twill Jacket',
      price: 460,
      spec: '480gsm Japanese Twill',
      image: './assets/product-jacket.jpg'
    },
    'ag-trench': {
      id: 'ag-trench',
      name: 'Monolith Wool Trench',
      price: 780,
      spec: '540gsm Double Virgin Wool',
      image: './assets/hero-editorial.jpg'
    },
    'ag-trousers': {
      id: 'ag-trousers',
      name: 'Pleated Melton Trouser',
      price: 390,
      spec: '360gsm Brushed Melton',
      image: './assets/product-trousers.jpg'
    },
    'ag-knit': {
      id: 'ag-knit',
      name: 'Ribbed Mohair Crewneck',
      price: 420,
      spec: '5-Gauge Kid Mohair',
      image: './assets/product-knit.jpg'
    },
    'ag-uniform': {
      id: 'ag-uniform',
      name: 'Monolith Uniform Set',
      price: 995,
      spec: 'Trench + Trouser Pairing',
      image: './assets/hero-editorial.jpg'
    }
  };

  const CHAPTERS = [
    '01 / Almost Gods',
    '02 / Silhouette',
    '03 / Categories',
    '04 / Monolith',
    '05 / Atelier',
    '06 / Textile Weight',
    '07 / Concierge',
    '08 / Sizing'
  ];

  const STORAGE_KEY = 'almost_gods_premotio_bag_v1';

  const state = {
    tierMode: 'single',
    selectedSizes: Object.fromEntries(Object.keys(CATALOG).map((k) => [k, 'M'])),
    bag: loadBag(),
    activeChapter: 0
  };

  // Elements
  const storyRoot = document.getElementById('storyRoot');
  const storyStage = document.getElementById('storyStage');
  const storySections = Array.from(storyStage.querySelectorAll(':scope > section[data-chapter]'));
  const storyDots = document.getElementById('storyDots');
  const storyChapterLabel = document.getElementById('storyChapterLabel');

  const navBagTrigger = document.getElementById('navBagTrigger');
  const navBagText = document.getElementById('navBagText');
  const mobileBagTrigger = document.getElementById('mobileBagTrigger');
  const mobileBagCount = document.getElementById('mobileBagCount');
  const startBagBtn = document.getElementById('startBagBtn');

  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');

  const agBackdrop = document.getElementById('agBackdrop');
  const agBagDrawer = document.getElementById('agBagDrawer');
  const agCloseBagBtn = document.getElementById('agCloseBagBtn');
  const agBagBody = document.getElementById('agBagBody');
  const agDrawerCount = document.getElementById('agDrawerCount');
  const agBagSubtotal = document.getElementById('agBagSubtotal');
  const agCheckoutBtn = document.getElementById('agCheckoutBtn');
  const agToast = document.getElementById('agToast');

  let toastTimer = null;

  function loadBag() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveBag() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.bag));
    } catch {
      // Ignore storage errors
    }
  }

  function showToast(msg) {
    agToast.textContent = msg;
    agToast.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => agToast.classList.remove('is-visible'), 2400);
  }

  function unitPrice(basePrice) {
    return state.tierMode === 'uniform' ? Math.round(basePrice * 0.85) : basePrice;
  }

  function formatMoney(n) {
    return `$${n.toLocaleString('en-US')}`;
  }

  // =========================================================================
  // 1. Story Stage Scroll Choreography
  // =========================================================================

  function buildStoryDots() {
    storyDots.innerHTML = CHAPTERS.map(
      (label, i) =>
        `<button type="button" class="story-pager__dot ${i === 0 ? 'is-active' : ''}" data-dot-index="${i}" aria-label="Jump to ${label}"></button>`
    ).join('');

    storyDots.addEventListener('click', (e) => {
      const dot = e.target.closest('[data-dot-index]');
      if (!dot) return;
      jumpToChapter(Number(dot.dataset.dotIndex));
    });
  }

  function setChapter(index) {
    const clamped = Math.max(0, Math.min(storySections.length - 1, index));
    if (clamped === state.activeChapter && storySections[clamped].classList.contains('is-on')) {
      return;
    }
    state.activeChapter = clamped;
    storySections.forEach((sec, i) => {
      sec.classList.toggle('is-on', i === clamped);
    });
    storyChapterLabel.textContent = CHAPTERS[clamped] || '';
    storyDots.querySelectorAll('.story-pager__dot').forEach((d, i) => {
      d.classList.toggle('is-active', i === clamped);
    });
  }

  function jumpToChapter(index) {
    const room = storyRoot.querySelector('.story__room');
    const storyTop = storyRoot.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, room.offsetHeight - window.innerHeight);
    const ratio = storySections.length > 1 ? index / (storySections.length - 1) : 0;
    const targetY = storyTop + ratio * scrollable;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  }

  function onScroll() {
    const room = storyRoot.querySelector('.story__room');
    const rect = storyRoot.getBoundingClientRect();
    const scrollable = Math.max(1, room.offsetHeight - window.innerHeight);
    const scrolled = Math.max(0, -rect.top);
    const progress = Math.min(1, Math.max(0, scrolled / scrollable));
    const idx = Math.min(
      storySections.length - 1,
      Math.floor(progress * storySections.length * 0.999)
    );
    setChapter(idx);
  }

  document.querySelectorAll('[data-story-index]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      closeMobileMenu();
      jumpToChapter(Number(link.dataset.storyIndex));
    });
  });

  window.addEventListener('scroll', onScroll, { passive: true });
  buildStoryDots();
  setChapter(0);

  // =========================================================================
  // 2. Categories Interactive Highlight (Section 03)
  // =========================================================================

  const categoryList = document.getElementById('categoryList');
  const categoryArrow = document.getElementById('categoryArrow');
  const categoryCards = Array.from(document.querySelectorAll('.categories__card'));

  function selectCategory(catName, buttonEl) {
    const items = Array.from(categoryList.querySelectorAll('.categories__item'));
    const activeIdx = items.indexOf(buttonEl.closest('.categories__item'));

    items.forEach((li, i) => {
      const dist = Math.abs(i - activeIdx);
      li.style.opacity = dist === 0 ? '1' : String(Math.max(0.18, 0.65 - dist * 0.14));
      const nameEl = li.querySelector('.categories__name');
      if (nameEl) {
        nameEl.style.transform = dist === 0 ? 'translateX(0.95em)' : 'none';
      }
    });

    if (categoryArrow && buttonEl) {
      const li = buttonEl.closest('.categories__item');
      categoryArrow.style.transform = `translateY(${li.offsetTop}px)`;
    }

    categoryCards.forEach((card) => {
      const match = card.dataset.cat === catName;
      card.classList.toggle('is-highlighted', match);
      card.classList.toggle('is-dimmed', !match);
    });
  }

  if (categoryList) {
    categoryList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-pick-cat]');
      if (!btn) return;
      selectCategory(btn.dataset.pickCat, btn);
    });
  }

  // =========================================================================
  // 3. Atelier Steps & Monochrome Swatches (Section 04)
  // =========================================================================

  const atelierStepList = document.getElementById('atelierStepList');
  const atelierPicture = document.getElementById('atelierPicture');
  const atelierSwatches = document.getElementById('atelierSwatches');
  const swatchRing = document.getElementById('swatchRing');

  const STEP_IMAGES = [
    './assets/product-jacket.jpg',
    './assets/product-hoodie.jpg',
    './assets/hero-editorial.jpg',
    './assets/product-trousers.jpg'
  ];

  if (atelierStepList) {
    atelierStepList.addEventListener('click', (e) => {
      if (e.target.closest('[data-swatch]')) return;
      const stepEl = e.target.closest('[data-step]');
      if (!stepEl) return;
      const idx = Number(stepEl.dataset.step);
      atelierStepList.querySelectorAll('[data-step]').forEach((el, i) => {
        el.style.opacity = i === idx ? '1' : '0.65';
      });
      if (atelierPicture && STEP_IMAGES[idx]) {
        atelierPicture.src = STEP_IMAGES[idx];
      }
    });
  }

  if (atelierSwatches) {
    atelierSwatches.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-swatch]');
      if (!btn) return;
      const idx = Number(btn.dataset.swatch);
      const step = btn.offsetWidth + 10;
      if (swatchRing) {
        swatchRing.style.transform = `translateX(${idx * step}px)`;
      }
      if (atelierPicture && btn.dataset.tone) {
        atelierPicture.style.filter = btn.dataset.tone;
      }
    });
  }

  // =========================================================================
  // 4. App-Switch Sliding Pill Helper (Sections 05, 07, 08)
  // =========================================================================

  function positionSwitch(switchEl, activeIndex) {
    const darkBtns = Array.from(switchEl.querySelectorAll('.app-switch__dark .app-switch__option'));
    const pill = switchEl.querySelector('.app-switch__pill');
    const lightOverlay = switchEl.querySelector('.app-switch__light');
    const target = darkBtns[activeIndex];
    if (!target || !pill || !lightOverlay) return;

    const left = target.offsetLeft;
    const width = target.offsetWidth;
    const totalW = switchEl.offsetWidth;
    const rightInset = Math.max(0, totalW - left - width);
    const padY = switchEl.classList.contains('app-switch--l') ? 6 : 4;

    pill.style.left = `${left}px`;
    pill.style.width = `${width}px`;
    lightOverlay.style.clipPath = `inset(${padY}px ${rightInset}px ${padY}px ${left}px round 999px)`;
  }

  // Fabric Density Switch (Section 05)
  const fabricSwitch = document.getElementById('fabricSwitch');
  const gsmFill = document.getElementById('gsmFill');
  const gsmValue = document.getElementById('gsmValue');
  const distortionBackdrop = document.getElementById('distortionBackdrop');
  const FABRIC_FILTERS = [
    'contrast(0.95) brightness(1.04)',
    'contrast(1.04) brightness(0.98)',
    'contrast(1.1) brightness(0.94)',
    'contrast(1.16) brightness(0.9)'
  ];

  if (fabricSwitch) {
    fabricSwitch.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-fabric-index]');
      if (!btn) return;
      const idx = Number(btn.dataset.fabricIndex);
      positionSwitch(fabricSwitch, idx);
      if (gsmValue) gsmValue.textContent = `${btn.dataset.gsm}gsm`;
      if (gsmFill) gsmFill.style.setProperty('--full', btn.dataset.fill);
      if (distortionBackdrop) distortionBackdrop.style.filter = FABRIC_FILTERS[idx] || '';
    });
  }

  // Fit Sizing Switch (Section 07)
  const fitSwitch = document.getElementById('fitSwitch');
  const fitSummary = document.getElementById('fitSummary');
  const exportShapes = document.getElementById('exportShapes');
  const FIT_SPECS = [
    { text: 'Chest 120 cm · Shoulder 54 cm', hole: '240px' },
    { text: 'Chest 126 cm · Shoulder 56 cm', hole: '280px' },
    { text: 'Chest 132 cm · Shoulder 58 cm', hole: '320px' },
    { text: 'Chest 138 cm · Shoulder 60 cm', hole: '360px' }
  ];

  if (fitSwitch) {
    fitSwitch.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-fit]');
      if (!btn) return;
      const idx = Number(btn.dataset.fit);
      positionSwitch(fitSwitch, idx);
      const spec = FIT_SPECS[idx];
      if (fitSummary && spec) fitSummary.textContent = spec.text;
      if (exportShapes && spec) {
        exportShapes.style.setProperty('--hole-width', spec.hole);
        exportShapes.style.setProperty('--hole-height', spec.hole);
      }
    });
  }

  // Tier / Uniform Set Switch (Section 08)
  const tierSwitch = document.getElementById('tierSwitch');

  function updateCardPrices() {
    Object.values(CATALOG).forEach((item) => {
      const priceEl = document.querySelector(`[data-price-target="${item.id}"]`);
      const noteEl = document.querySelector(`[data-note-target="${item.id}"]`);
      if (priceEl) {
        priceEl.textContent = formatMoney(unitPrice(item.price));
      }
      if (noteEl) {
        noteEl.textContent =
          state.tierMode === 'uniform' ? `${item.spec} · Uniform −15%` : item.spec;
      }
    });
  }

  if (tierSwitch) {
    tierSwitch.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-mode]');
      if (!btn) return;
      state.tierMode = btn.dataset.mode;
      const idx = state.tierMode === 'uniform' ? 1 : 0;
      positionSwitch(tierSwitch, idx);
      tierSwitch.querySelectorAll('[role="radio"]').forEach((r, i) => {
        r.setAttribute('aria-checked', i === idx ? 'true' : 'false');
      });
      updateCardPrices();
    });
  }

  // Initial pill positions after fonts/layout settle
  function initAllSwitches() {
    if (fabricSwitch) positionSwitch(fabricSwitch, 3);
    if (fitSwitch) positionSwitch(fitSwitch, 1);
    if (tierSwitch) positionSwitch(tierSwitch, 0);
  }

  window.addEventListener('resize', initAllSwitches);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(initAllSwitches);
  } else {
    initAllSwitches();
  }
  setTimeout(initAllSwitches, 120);

  // =========================================================================
  // 5. Shopping Bag & Size Selectors
  // =========================================================================

  document.querySelectorAll('[data-size-group]').forEach((group) => {
    group.addEventListener('click', (e) => {
      const pill = e.target.closest('[data-size]');
      if (!pill) return;
      const id = group.dataset.sizeGroup;
      state.selectedSizes[id] = pill.dataset.size;
      group.querySelectorAll('[data-size]').forEach((p) => {
        p.classList.toggle('is-selected', p === pill);
      });
    });
  });

  document.querySelectorAll('[data-add-piece]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.addPiece;
      const item = CATALOG[id];
      if (!item) return;
      const size = state.selectedSizes[id] || 'M';
      const price = unitPrice(item.price);
      const existing = state.bag.find(
        (entry) => entry.id === id && entry.size === size && entry.price === price
      );
      if (existing) {
        existing.qty += 1;
      } else {
        state.bag.push({ id, size, price, qty: 1 });
      }
      saveBag();
      renderBag();
      openBag();
      showToast(`${item.name} (${size}) added to bag`);
    });
  });

  function renderBag() {
    const count = state.bag.reduce((sum, entry) => sum + entry.qty, 0);
    const total = state.bag.reduce((sum, entry) => sum + entry.price * entry.qty, 0);

    navBagText.textContent = `Bag (${count})`;
    mobileBagCount.textContent = `(${count})`;
    agDrawerCount.textContent = `${count} ${count === 1 ? 'item' : 'items'}`;
    agBagSubtotal.textContent = formatMoney(total);

    if (state.bag.length === 0) {
      agBagBody.innerHTML = `
        <div style="margin:auto 0;padding:2rem;text-align:center;background:var(--bg);border:1px solid var(--hairline);border-radius:var(--radius-xl);">
          <div style="font-size:1.125rem;font-weight:700;margin-bottom:0.5rem;">Your bag is empty.</div>
          <div style="font-size:0.9375rem;color:var(--fg-muted);">Select any Collection 09 silhouette to add it here.</div>
        </div>
      `;
      return;
    }

    agBagBody.innerHTML = state.bag
      .map((entry, idx) => {
        const item = CATALOG[entry.id];
        if (!item) return '';
        return `
          <div class="ag-bag-item">
            <img src="${item.image}" alt="${item.name}" />
            <div style="display:flex;flex-direction:column;justify-content:space-between;gap:0.5rem;">
              <div style="display:flex;justify-content:space-between;gap:0.5rem;">
                <div>
                  <div style="font-weight:600;">${item.name}</div>
                  <div style="font-size:0.875rem;color:var(--fg-muted);">Size ${entry.size}</div>
                </div>
                <div style="font-weight:600;">${formatMoney(entry.price * entry.qty)}</div>
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <div style="display:inline-flex;align-items:center;gap:0.5rem;background:var(--on-fg);border:1px solid var(--hairline);border-radius:999px;padding:0.15rem 0.5rem;">
                  <button type="button" data-bag-dec="${idx}" aria-label="Decrease quantity" style="background:transparent;width:1.5rem;height:1.5rem;font-weight:600;">−</button>
                  <span style="font-size:0.9375rem;">${entry.qty}</span>
                  <button type="button" data-bag-inc="${idx}" aria-label="Increase quantity" style="background:transparent;width:1.5rem;height:1.5rem;font-weight:600;">+</button>
                </div>
                <button type="button" data-bag-del="${idx}" style="background:transparent;color:var(--fg-muted);font-size:0.875rem;">Remove</button>
              </div>
            </div>
          </div>
        `;
      })
      .join('');
  }

  agBagBody.addEventListener('click', (e) => {
    const inc = e.target.closest('[data-bag-inc]');
    const dec = e.target.closest('[data-bag-dec]');
    const del = e.target.closest('[data-bag-del]');
    if (inc) {
      state.bag[Number(inc.dataset.bagInc)].qty += 1;
    } else if (dec) {
      const idx = Number(dec.dataset.bagDec);
      state.bag[idx].qty -= 1;
      if (state.bag[idx].qty <= 0) state.bag.splice(idx, 1);
    } else if (del) {
      state.bag.splice(Number(del.dataset.bagDel), 1);
    } else {
      return;
    }
    saveBag();
    renderBag();
  });

  function openBag() {
    closeMobileMenu();
    agBackdrop.classList.add('is-open');
    agBagDrawer.classList.add('is-open');
    agBagDrawer.setAttribute('aria-hidden', 'false');
  }

  function closeBag() {
    agBackdrop.classList.remove('is-open');
    agBagDrawer.classList.remove('is-open');
    agBagDrawer.setAttribute('aria-hidden', 'true');
  }

  navBagTrigger.addEventListener('click', openBag);
  mobileBagTrigger.addEventListener('click', openBag);
  startBagBtn.addEventListener('click', openBag);
  agCloseBagBtn.addEventListener('click', closeBag);
  agBackdrop.addEventListener('click', closeBag);

  agCheckoutBtn.addEventListener('click', () => {
    if (state.bag.length === 0) {
      showToast('Add a garment before checking out');
      return;
    }
    const ref = `AG-${Math.floor(100000 + Math.random() * 900000)}`;
    state.bag = [];
    saveBag();
    renderBag();
    closeBag();
    showToast(`Order ${ref} reserved · Express dispatch confirmed`);
  });

  document.getElementById('openSizeGuideToast').addEventListener('click', () => {
    showToast('Complimentary 14-day returns included on all numbered pieces');
  });

  // =========================================================================
  // 6. Mobile Drawer Toggle
  // =========================================================================

  function closeMobileMenu() {
    mobileDrawer.classList.remove('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
  }

  mobileMenuBtn.addEventListener('click', () => {
    const open = mobileDrawer.classList.toggle('is-open');
    mobileDrawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    mobileMenuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  mobileDrawer.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', closeMobileMenu);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeBag();
      closeMobileMenu();
    }
  });

  renderBag();
})();
