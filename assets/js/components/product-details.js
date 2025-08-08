/**
 * Product Details: builds rich modal content with nutrition, ingredients, and customization
 */
(function () {
  if (!document.getElementById('modal-container')) return;

  function buildNutrition(n) {
    if (!n) return '';
    const map = [
      ['Calories', n.calories],
      ['Caffeine', n.caffeine],
      ['Total Fat', n.totalFat],
      ['Sodium', n.sodium],
      ['Total Carbs', n.totalCarbs],
      ['Sugars', n.sugars],
      ['Protein', n.protein],
    ];
    return `\n      <div class="nutrition-panel">\n        <h4>Nutrition Facts</h4>\n        <div class="nutrition-grid">\n          ${map.map(([k,v]) => v ? `<div class="nutrition-item"><span>${k}</span><span>${v}</span></div>` : '').join('')}\n        </div>\n      </div>`;
  }

  function buildCustomizations(c) {
    if (!c) return '';
    const sections = Object.entries(c).map(([key, values]) => {
      const chips = values.map(v => `<button class="customization-tag" data-customize="${key}" data-value="${v}">${v}</button>`).join('');
      const title = key.replace(/_/g,' ').replace(/\b\w/g, s => s.toUpperCase());
      return `<div class="customization-options"><div class="customization-title">${title}</div><div class="customization-tags">${chips}</div></div>`;
    }).join('');
    return `<section aria-label="Customization options">${sections}</section>`;
  }

  function buildAllergens(list) {
    if (!list || !list.length) return '';
    return `<div class="allergen-info"><strong>Allergens:</strong> ${list.join(', ')}</div>`;
  }

  function buildDietary(list) {
    if (!list || !list.length) return '';
    return `<div class="dietary-badges">${list.map(d => `<span class="dietary-badge ${d}">${d.replace('-', ' ')}</span>`).join('')}</div>`;
  }

  function buildPreparation(p) {
    if (!p) return '';
    const entries = Object.entries(p).map(([k,v]) => `<div class="nutrition-item"><span>${k.replace(/_/g,' ')}</span><span>${v}</span></div>`).join('');
    return `<div class="item-nutrition-preview"><div class="nutrition-item"><strong>Preparation</strong></div>${entries}</div>`;
  }

  function productModalContent(item) {
    const rating = typeof item.rating === 'number' ? item.rating.toFixed(1) : 'N/A';
    const base = window.location.pathname.toLowerCase().includes('/pages/') ? '../' : '';
    return `
      <div class="product-modal">
        <div class="grid">
          <div>
            <img src="${base}${item.image}" alt="${item.name}" style="width:100%;border-radius:12px;object-fit:cover" />
          </div>
          <div>
            <h3 id="modal-title">${item.name}</h3>
            <p id="modal-description">${item.description}</p>
            <div class="item-footer" style="margin: 1rem 0;">
              <div class="item-rating">⭐ ${rating} · <span class="rating-count">${item.reviews || 0} reviews</span></div>
              <div class="item-price" style="margin-left:auto">$${item.price.toFixed(2)}</div>
            </div>
            ${buildDietary(item.dietary)}
            ${buildAllergens(item.allergens)}
            ${buildNutrition(item.nutrition)}
            ${buildPreparation(item.preparation)}
            ${buildCustomizations(item.customizations)}
            <div class="quick-view-actions" style="margin-top:1rem">
              <button class="btn btn-primary" data-add-favorite="${item.id}">Add to Favorites</button>
              <button class="btn btn-secondary" data-close-modal>Close</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // Enhance existing showQuickView to richer content
  const originalShowQuickView = window.CafeShowcase && window.CafeShowcase.showQuickView;
  if (originalShowQuickView) {
    window.CafeShowcase.showQuickView = function (itemId) {
      const item = this.getMenuItemById(itemId);
      if (!item) return originalShowQuickView.call(this, itemId);
      window.openModal(productModalContent(item), 'Product Details');
    };
  }

  // Modal action delegation
  document.addEventListener('click', function (e) {
    const closeBtn = e.target.closest('[data-close-modal]');
    if (closeBtn) {
      window.closeModal();
      return;
    }
    const favBtn = e.target.closest('[data-add-favorite]');
    if (favBtn) {
      const id = favBtn.getAttribute('data-add-favorite');
      const favs = JSON.parse(localStorage.getItem('cafeFavorites') || '[]');
      if (!favs.includes(id)) favs.push(id);
      localStorage.setItem('cafeFavorites', JSON.stringify(favs));
      favBtn.textContent = 'Added to Favorites';
    }
  });
})();

