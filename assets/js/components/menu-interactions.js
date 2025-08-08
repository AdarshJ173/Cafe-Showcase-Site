/**
 * Menu interactions: renders menu items from JSON, filtering, search, sort, pagination, favorites
 */
(function () {
  const state = {
    all: [],
    filtered: [],
    page: 1,
    perPage: 8,
    category: 'all',
    dietary: new Set(),
    search: '',
    sort: 'default',
    favorites: JSON.parse(localStorage.getItem('cafeFavorites') || '[]')
  };

  const els = {
    grid: document.getElementById('menu-grid'),
    results: document.getElementById('results-count'),
    noResults: document.getElementById('no-results'),
    clearFiltersBtn: document.getElementById('clear-filters'),
    searchInput: document.getElementById('menu-search'),
    clearSearch: document.getElementById('clear-search'),
    sortSelect: document.getElementById('sort-select'),
    pagination: document.getElementById('menu-pagination'),
    prevPage: document.getElementById('prev-page'),
    nextPage: document.getElementById('next-page'),
    paginationInfo: document.getElementById('pagination-info'),
  };

  if (!els.grid) return; // Only run on menu page

  // Load data (reuse already-loaded data if present)
  async function loadData() {
    if (window.CafeShowcase && window.CafeShowcase.menuData) {
      state.all = window.CafeShowcase.menuData.menuItems || [];
    } else {
      const res = await fetch('../assets/data/menu-items.json');
      const json = await res.json();
      state.all = json.menuItems || [];
    }
  }

  function applyFilters() {
    let items = [...state.all];

    // Category
    if (state.category !== 'all') {
      items = items.filter(i => i.category === state.category);
    }

    // Dietary
    if (state.dietary.size) {
      items = items.filter(i => (i.dietary || []).some(d => state.dietary.has(d)));
    }

    // Search
    if (state.search.trim()) {
      const q = state.search.trim().toLowerCase();
      items = items.filter(i =>
        i.name.toLowerCase().includes(q) ||
        i.description.toLowerCase().includes(q)
      );
    }

    // Sort
    switch (state.sort) {
      case 'price-asc':
        items.sort((a, b) => a.price - b.price); break;
      case 'price-desc':
        items.sort((a, b) => b.price - a.price); break;
      case 'rating-desc':
        items.sort((a, b) => (b.rating || 0) - (a.rating || 0)); break;
      case 'name-asc':
        items.sort((a, b) => a.name.localeCompare(b.name)); break;
      default:
        // optional: keep original order
        break;
    }

    state.filtered = items;
    state.page = 1;
    render();
  }

  function render() {
    const total = state.filtered.length;
    els.results.textContent = `${total} item${total === 1 ? '' : 's'} found`;

    if (!total) {
      els.noResults.hidden = false;
      els.grid.innerHTML = '';
      els.pagination.hidden = true;
      return;
    }

    els.noResults.hidden = true;

    // Pagination slice
    const start = (state.page - 1) * state.perPage;
    const end = start + state.perPage;
    const pageItems = state.filtered.slice(start, end);

    els.grid.setAttribute('aria-busy', 'true');
    els.grid.innerHTML = pageItems.map(renderCard).join('');
    els.grid.removeAttribute('aria-busy');

    // Pagination controls
    const totalPages = Math.ceil(total / state.perPage);
    if (totalPages > 1) {
      els.pagination.hidden = false;
      els.prevPage.disabled = state.page === 1;
      els.nextPage.disabled = state.page === totalPages;
      els.paginationInfo.textContent = `Page ${state.page} of ${totalPages}`;
    } else {
      els.pagination.hidden = true;
    }
  }

  function renderCard(item) {
    const isFav = state.favorites.includes(item.id);
    const dietary = (item.dietary || []).map(d =>
      `<span class="dietary-badge ${d}">${d.replace('-', ' ')}</span>`
    ).join('');

    const badge = item.badge ? `<span class="item-badge ${item.badge}">${item.badge}</span>` : '';

    const ratingStars = (() => {
      const r = Math.round((item.rating || 0));
      return `<span class="rating-stars">${Array.from({length:5}).map((_,i)=>`<span class="rating-star ${i<r?'filled':''}">★</span>`).join('')}</span>`;
    })();

    return `
      <article class="menu-item-card card-3d menu-item-hover" data-id="${item.id}">
        <button class="favorite-btn ${isFav ? 'active' : ''}" data-fav-id="${item.id}" aria-label="${isFav ? 'Remove from' : 'Add to'} favorites">
          <span class="favorite-icon" aria-hidden="true">❤</span>
        </button>
        ${badge}
        <div class="menu-item-image">
          <img src="../${item.image}" alt="${item.name}" loading="lazy" />
          <div class="item-quick-actions">
            <button class="quick-action-btn" data-quick-view="${item.id}">Quick View</button>
          </div>
        </div>
        <div class="menu-item-content">
          <div class="item-category">${item.category}</div>
          <h3 class="item-title">${item.name}</h3>
          <p class="item-description">${item.description}</p>
          <div class="item-details">
            ${(item.nutrition?.caffeine ? `<span class="detail-chip caffeine">${item.nutrition.caffeine} caffeine</span>` : '')}
            <span class="detail-chip prep-time">Customizable</span>
          </div>
          <div class="dietary-badges">${dietary}</div>
          <div class="item-footer">
            <div class="item-rating">${ratingStars}<span class="rating-count">(${item.reviews || 0})</span></div>
            <div class="item-price">$${item.price.toFixed(2)}</div>
          </div>
        </div>
      </article>
    `;
  }

  function bindControls() {
    // Category tabs
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.category = btn.dataset.filter;
        applyFilters();
      });
    });

    // Dietary checkboxes
    document.querySelectorAll('.dietary-checkbox').forEach(cb => {
      cb.addEventListener('change', () => {
        if (cb.checked) state.dietary.add(cb.value); else state.dietary.delete(cb.value);
        applyFilters();
      });
    });

    // Search
    els.searchInput?.addEventListener('input', CafeShowcase.debounce(() => {
      state.search = els.searchInput.value;
      applyFilters();
    }, 250));

    els.clearSearch?.addEventListener('click', () => {
      els.searchInput.value = '';
      state.search = '';
      applyFilters();
      els.searchInput.focus();
    });

    // Sort
    els.sortSelect?.addEventListener('change', () => {
      state.sort = els.sortSelect.value;
      applyFilters();
    });

    // Pagination
    els.prevPage?.addEventListener('click', () => { state.page = Math.max(1, state.page - 1); render(); });
    els.nextPage?.addEventListener('click', () => { state.page = state.page + 1; render(); });

    // Grid delegation: favorites + quick view
    els.grid.addEventListener('click', (e) => {
      const favBtn = e.target.closest('[data-fav-id]');
      if (favBtn) {
        const id = favBtn.getAttribute('data-fav-id');
        toggleFavorite(id);
        favBtn.classList.toggle('active');
        return;
      }
      const qv = e.target.closest('[data-quick-view]');
      if (qv) {
        const id = qv.getAttribute('data-quick-view');
        window.CafeShowcase.showQuickView(id);
      }
    });

    // Clear filters button
    els.clearFiltersBtn?.addEventListener('click', () => {
      state.category = 'all';
      state.dietary.clear();
      state.search = '';
      state.sort = 'default';
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      document.querySelector('.filter-btn[data-filter="all"]').classList.add('active');
      document.querySelectorAll('.dietary-checkbox').forEach(cb => cb.checked = false);
      els.searchInput.value = '';
      els.sortSelect.value = 'default';
      applyFilters();
    });
  }

  function toggleFavorite(id) {
    const idx = state.favorites.indexOf(id);
    if (idx > -1) {
      state.favorites.splice(idx, 1);
    } else {
      state.favorites.push(id);
    }
    localStorage.setItem('cafeFavorites', JSON.stringify(state.favorites));
  }

  // Initialize
  (async function init() {
    await loadData();
    bindControls();
    applyFilters();
  })();
})();

