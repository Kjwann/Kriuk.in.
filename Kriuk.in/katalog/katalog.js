// state filter dan halaman
let activeCategory = 'all';
let currentPage = 1;
const pageSize = 8;
let currentFilteredList = [];

// pilih kategori
function setCategory(cat, btn) {
  activeCategory = cat;
  document.querySelectorAll('#categoryFilter .cat-pill').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  currentPage = 1;
  applyFilters();
}

// pencarian katalog
function handleCatalogSearch() {
  currentPage = 1;
  applyFilters();
}

// filter dan urutkan produk
function applyFilters() {
  let products = JSON.parse(localStorage.getItem('kriuk_products') || '[]');
  const searchQuery = (document.getElementById('catalogSearchInput').value || '').toLowerCase();
  const sortVal = document.getElementById('sortSelect').value;

  if (activeCategory !== 'all') {
    products = products.filter(p => p.categorySlug === activeCategory || (p.category && p.category.toLowerCase() === activeCategory.toLowerCase()));
  }

  if (searchQuery.trim() !== '') {
    products = products.filter(p =>
      (p.name || '').toLowerCase().includes(searchQuery) ||
      (p.category || '').toLowerCase().includes(searchQuery) ||
      (p.description || '').toLowerCase().includes(searchQuery)
    );
  }

  if (sortVal === 'price-asc') products.sort((a, b) => a.price - b.price);
  else if (sortVal === 'price-desc') products.sort((a, b) => b.price - a.price);
  else if (sortVal === 'rating') products.sort((a, b) => (b.rating || 0) - (a.rating || 0));

  currentFilteredList = products;
  document.getElementById('productCountInfo').textContent = products.length;

  renderCurrentPage();
}

// render daftar produk halaman aktif
function renderCurrentPage() {
  const grid = document.getElementById('catalogGrid');
  const totalItems = currentFilteredList.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  if (currentPage > totalPages) currentPage = totalPages;
  if (currentPage < 1) currentPage = 1;

  document.getElementById('currentPageInfo').textContent = `${currentPage} dari ${totalPages}`;

  if (totalItems === 0) {
    grid.innerHTML = `
      <div class="empty-state-box" style="grid-column: 1/-1;">
        <div class="empty-state-icon">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        </div>
        <h3>Snack Tidak Ditemukan</h3>
        <p>Coba cari kata kunci lain atau pilih kategori berbeda.</p>
      </div>
    `;
    document.getElementById('paginationArea').innerHTML = '';
    return;
  }

  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const pagedProducts = currentFilteredList.slice(startIndex, endIndex);

  grid.innerHTML = pagedProducts.map(product => {
    const imgSrc = App.resolveAssetPath(product.image || `../images/produk-${product.id}.png`);
    return `
      <div class="product-card">
        <div class="product-thumb-wrap">
          <img src="${imgSrc}" alt="${product.name}" class="product-thumb" onerror="this.onerror=null; this.src='../images/produk-1.png';">
          <span class="badge badge-amber product-badge-top">${product.badge || 'KRIUK'}</span>
        </div>
        <div class="product-body">
          <span class="product-category">${product.category}</span>
          <h4 class="product-title">${product.name}</h4>
          <div class="product-meta">
            <span class="rating-stars">★ ${product.rating || 4.9}</span>
            <span>•</span>
            <span>Terjual ${product.sold || '500+'}</span>
            <span>•</span>
            <span>${product.weight}</span>
          </div>
          <p class="product-desc-short">${product.description || ''}</p>
          <div class="product-footer">
            <div>
              <span class="product-price">${App.formatCurrency(product.price)}</span>
            </div>
            <div class="product-actions">
              <a href="../produk-detail/produk-detail.html?id=${product.id}" class="btn btn-outline btn-sm">Detail</a>
              <button onclick="handleAddToCartClick(${product.id})" class="btn btn-primary btn-sm btn-icon-sq btn-scale" title="Tambah ke Keranjang">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');

  renderPagination(totalPages);
}

// render pagination
function renderPagination(totalPages) {
  const container = document.getElementById('paginationArea');

  // tampilkan 1 halaman jika total halaman <= 1
  if (totalPages <= 1) {
    container.innerHTML = `
      <div class="pagination-container">
        <div class="pagination-pill">
          <button class="page-btn active">1</button>
        </div>
      </div>
    `;
    return;
  }

  // hitung urutan nomor halaman
  const paginationItems = getPaginationRange(currentPage, totalPages);

  let buttonsHtml = `
    <button class="page-btn page-nav-arrow ${currentPage === 1 ? 'disabled' : ''}" 
      onclick="goToPage(${currentPage - 1})" 
      ${currentPage === 1 ? 'disabled' : ''} 
      title="Halaman Sebelumnya"
      aria-label="Previous Page">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
        <path d="m15 18-6-6 6-6"/>
      </svg>
    </button>
  `;

  paginationItems.forEach(item => {
    if (item === '...') {
      buttonsHtml += `<span class="page-dots">...</span>`;
    } else {
      const isActive = item === currentPage;
      buttonsHtml += `
        <button class="page-btn ${isActive ? 'active' : ''}" onclick="goToPage(${item})">
          ${item}
        </button>
      `;
    }
  });

  buttonsHtml += `
    <button class="page-btn page-nav-arrow ${currentPage === totalPages ? 'disabled' : ''}" 
      onclick="goToPage(${currentPage + 1})" 
      ${currentPage === totalPages ? 'disabled' : ''} 
      title="Halaman Berikutnya"
      aria-label="Next Page">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
        <path d="m9 18 6-6-6-6"/>
      </svg>
    </button>
  `;

  container.innerHTML = `
    <div class="pagination-container">
      <div class="pagination-pill">
        ${buttonsHtml}
      </div>
    </div>
  `;
}

// buat rentang nomor halaman
function getPaginationRange(current, total) {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const items = [];
  if (current <= 3) {
    items.push(1, 2, 3, '...', total);
  } else if (current >= total - 2) {
    items.push(1, '...', total - 2, total - 1, total);
  } else {
    items.push(1, '...', current - 1, current, current + 1, '...', total);
  }
  return items;
}

// pindah halaman
function goToPage(page) {
  const totalPages = Math.ceil(currentFilteredList.length / pageSize);
  if (page < 1 || page > totalPages) return;
  currentPage = page;
  renderCurrentPage();
  window.scrollTo({ top: 200, behavior: 'smooth' });
}

// tambah ke keranjang
function handleAddToCartClick(productId) {
  if (!App.isLoggedIn()) {
    App.showToast('Perlu Login', 'Silakan masuk ke akun terlebih dahulu untuk menambah produk ke keranjang.', 'warning');
    setTimeout(() => {
      window.location.href = `../login/login.html?redirect=..%2Fkatalog%2Fkatalog.html`;
    }, 600);
    return;
  }
  App.addToCart(productId, 1);
}

// render tombol kategori
function renderCategoryPills() {
  const container = document.getElementById('categoryFilter');
  if (!container || typeof App === 'undefined' || !App.getCategories) return;
  const categories = App.getCategories();
  let html = `<button class="cat-pill ${activeCategory === 'all' ? 'active' : ''}" onclick="setCategory('all', this)">Semua Snack</button>`;
  categories.forEach(cat => {
    const isActive = activeCategory === cat.slug;
    html += `<button class="cat-pill ${isActive ? 'active' : ''}" onclick="setCategory('${cat.slug}', this)">${cat.name}</button>`;
  });
  container.innerHTML = html;
}

// inisialisasi halaman
document.addEventListener('DOMContentLoaded', () => {
  renderCategoryPills();
  const params = new URLSearchParams(window.location.search);
  const catParam = params.get('cat');
  const qParam = params.get('q');

  if (qParam) {
    document.getElementById('catalogSearchInput').value = qParam;
  }

  if (catParam) {
    activeCategory = catParam;
    const matchingBtn = Array.from(document.querySelectorAll('#categoryFilter .cat-pill')).find(
      b => b.textContent.toLowerCase().includes(catParam)
    );
    if (matchingBtn) {
      document.querySelectorAll('#categoryFilter .cat-pill').forEach(b => b.classList.remove('active'));
      matchingBtn.classList.add('active');
    }
  }

  applyFilters();
});
