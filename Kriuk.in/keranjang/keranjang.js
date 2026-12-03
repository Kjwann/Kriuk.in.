// render halaman keranjang
function renderCartPage() {
  const cart = App.getCart();
  const container = document.getElementById('cartItemsContainer');
  const selectAllBar = document.getElementById('selectAllBar');

  if (cart.length === 0) {
    selectAllBar.style.display = 'none';
    container.innerHTML = `
      <div class="empty-cart-box">
        <div class="empty-state-icon lg">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
        </div>
        <h3>Keranjang Belanja Masih Kosong</h3>
        <p>Yuk isi dengan aneka pilihan keripik gurih dan renyah favorit Anda!</p>
        <a href="../katalog/katalog.html" class="btn btn-primary btn-lg mt-12">Jelajahi Katalog Produk Sekarang</a>
      </div>
    `;
    updateSummary(0, 0, 0);
    return;
  }

  selectAllBar.style.display = 'flex';

  const allSelected = cart.every(i => i.selected);
  const someSelected = cart.some(i => i.selected);
  document.getElementById('selectAllCheck').checked = allSelected && cart.length > 0;

  container.innerHTML = `
    ${cart.map(item => {
      const imgSrc = App.resolveAssetPath(item.image || `../images/produk-${item.id}.png`);
      return `
        <div class="cart-item-row ${!item.selected ? 'unchecked' : ''}">
          <div class="cart-item-check">
            <input type="checkbox" class="cart-checkbox" ${item.selected ? 'checked' : ''} onchange="toggleItemSelection(${item.id}, this.checked)">
          </div>

          <div class="cart-item-info">
            <img src="${imgSrc}" alt="${item.name}" class="cart-item-img" onerror="this.onerror=null; this.src='../images/produk-1.png';">
            <div>
              <h5 class="cart-item-title">${item.name}</h5>
              <div class="cart-item-weight">Berat: ${item.weight || '200 gram'}</div>
              <div class="cart-item-unit">${App.formatCurrency(item.price)}</div>
            </div>
          </div>

          <div class="cart-item-controls">
            <div class="qty-control">
              <button class="qty-btn" onclick="App.updateCartQty(${item.id}, -1)">-</button>
              <input type="text" class="qty-input" value="${item.qty}" readonly>
              <button class="qty-btn" onclick="App.updateCartQty(${item.id}, 1)">+</button>
            </div>

            <div class="cart-item-subtotal-col">
              <div class="cart-item-subtotal">${App.formatCurrency(item.price * item.qty)}</div>
              <button onclick="App.removeFromCart(${item.id})" class="btn-remove-item">Hapus</button>
            </div>
          </div>
        </div>
      `;
    }).join('')}
  `;

  // hitung total item terpilih
  const checkedItems = cart.filter(i => i.selected);
  const checkedCount = checkedItems.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = checkedItems.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const shipping = (checkedItems.length > 0) ? (subtotal >= 60000 ? 0 : 12000) : 0;

  updateSummary(checkedCount, subtotal, shipping);
}

// pilih satu item
function toggleItemSelection(productId, isChecked) {
  App.toggleCartItemSelection(productId, isChecked);
  renderCartPage();
}

// pilih semua item
function toggleSelectAll(isChecked) {
  App.toggleSelectAllCart(isChecked);
  renderCartPage();
}

// perbarui ringkasan harga
function updateSummary(checkedCount, subtotal, shipping) {
  document.getElementById('selectedCountText').textContent = checkedCount;
  document.getElementById('checkedCountDisplay').textContent = checkedCount;
  document.getElementById('checkoutBtnQty').textContent = checkedCount;

  const total = Math.max(0, subtotal + shipping);

  document.getElementById('subtotalDisplay').textContent = App.formatCurrency(subtotal);
  document.getElementById('shippingDisplay').textContent = (checkedCount === 0) ? "Rp 0" : (shipping === 0 ? "GRATIS ONGKIR" : App.formatCurrency(shipping));
  document.getElementById('totalDisplay').textContent = App.formatCurrency(total);

  const checkoutBtn = document.getElementById('checkoutBtn');
  if (checkedCount === 0) {
    checkoutBtn.disabled = true;
    checkoutBtn.style.opacity = '0.5';
    checkoutBtn.style.cursor = 'not-allowed';
  } else {
    checkoutBtn.disabled = false;
    checkoutBtn.style.opacity = '1';
    checkoutBtn.style.cursor = 'pointer';
  }
}

// lanjut ke checkout
function proceedToCheckout() {
  if (!App.requireAuth("melanjutkan proses checkout", null)) return;

  const cart = App.getCart();
  const checkedItems = cart.filter(i => i.selected);

  if (checkedItems.length === 0) {
    App.showToast('Pilih Produk', 'Centang minimal 1 produk yang ingin Anda checkout.', 'warning');
    return;
  }

  // simpan item terpilih
  localStorage.setItem('kriuk_checkout_items', JSON.stringify(checkedItems));
  window.location.href = '../checkout/checkout.html';
}

// inisialisasi halaman
document.addEventListener('DOMContentLoaded', () => {
  renderCartPage();
});
