// state checkout
let shippingCost = 12000;
let courierName = 'JNE Reguler';
let finalTotal = 0;
let selectedVaBank = 'BCA';
let timerInterval = null;
let checkoutItems = [];

// inisialisasi halaman checkout
function initCheckout() {
  if (!App.isLoggedIn()) { window.location.href = '../login/login.html'; return; }

  const user = App.getUser() || {};
  document.getElementById('shipName').value = user.name || 'Pelanggan Kriuk';
  document.getElementById('shipPhone').value = user.phone || '0812-3456-7890';
  document.getElementById('shipAddress').value = user.address || 'Jl. Melati No. 45, Kebayoran Baru, Jakarta Selatan';

  // ambil item terpilih
  const savedCheckout = JSON.parse(localStorage.getItem('kriuk_checkout_items') || '[]');
  if (savedCheckout.length > 0) {
    checkoutItems = savedCheckout;
  } else {
    const cart = App.getCart();
    checkoutItems = cart.filter(i => i.selected);
    if (checkoutItems.length === 0) {
      checkoutItems = cart;
    }
  }

  if (checkoutItems.length === 0) {
    App.showToast('Keranjang Kosong', 'Silakan pilih produk terlebih dahulu.', 'warning');
    setTimeout(() => { window.location.href = '../keranjang/keranjang.html'; }, 500);
    return;
  }

  document.getElementById('checkoutItemsList').innerHTML = checkoutItems.map(item => `
    <div class="checkout-item-row" style="display:flex; justify-content:space-between; padding:8px 0; border-bottom:1px solid #FFF5D6; font-size:0.88rem;">
      <span>${item.name} <strong style="color:#97332D;">(x${item.qty})</strong></span>
      <strong>${App.formatCurrency(item.price * item.qty)}</strong>
    </div>
  `).join('');

  calculateCheckoutTotal();
}

// pilih kotak kurir
function selectCourierBox(label) {
  document.querySelectorAll('.courier-option').forEach(el => el.classList.remove('selected'));
  label.classList.add('selected');
}

// perbarui ongkos kirim
function updateShippingCost(cost, name) {
  shippingCost = cost;
  courierName = name;
  calculateCheckoutTotal();
}

// hitung total bayar
function calculateCheckoutTotal() {
  const subtotal = checkoutItems.reduce((sum, item) => sum + (item.price * item.qty), 0);
  finalTotal = subtotal + shippingCost;

  document.getElementById('chkSubtotal').textContent = App.formatCurrency(subtotal);
  document.getElementById('chkCourierName').textContent = courierName;
  document.getElementById('chkShipping').textContent = App.formatCurrency(shippingCost);
  document.getElementById('chkTotal').textContent = App.formatCurrency(finalTotal);
}

// buka popup pembayaran
function openMidtransPopup() {
  calculateCheckoutTotal();
  document.getElementById('popupTotalAmount').textContent = App.formatCurrency(finalTotal);
  document.getElementById('midtransPopupModal').classList.add('active');

  if (timerInterval) clearInterval(timerInterval);
  let duration = 15 * 60;
  const timerEl = document.getElementById('popupTimer');
  timerInterval = setInterval(() => {
    const m = Math.floor(duration / 60);
    const s = duration % 60;
    timerEl.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    if (--duration < 0) clearInterval(timerInterval);
  }, 1000);
}

// tutup popup pembayaran
function closeMidtransPopup() {
  document.getElementById('midtransPopupModal').classList.remove('active');
}

// ganti tab pembayaran
function switchMidtransTab(tab, btn) {
  document.querySelectorAll('.midtrans-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('.midtrans-pane').forEach(p => p.classList.remove('active'));
  if (tab === 'qris') document.getElementById('mtPaneQris').classList.add('active');
  if (tab === 'va') document.getElementById('mtPaneVa').classList.add('active');
  if (tab === 'ewallet') document.getElementById('mtPaneEwallet').classList.add('active');
}

// pilih bank virtual account
function setVaBank(bank, num) {
  selectedVaBank = bank;
  document.getElementById('mtVaBank').textContent = bank;
  document.getElementById('mtVaNum').textContent = num;
}

// salin nomor virtual account
function copyMtVa() {
  const num = document.getElementById('mtVaNum').textContent.replace(/\s+/g, '');
  navigator.clipboard.writeText(num);
  App.showToast('Disalin', 'Nomor Virtual Account berhasil disalin.', 'success');
}

// selesaikan pesanan
function completeMidtransOrder(method) {
  const subtotal = checkoutItems.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const randomCode = Math.floor(100000 + Math.random() * 900000);
  const invoiceNum = "INV-" + new Date().toISOString().slice(0, 10).replace(/-/g, '') + "-" + randomCode;

  const newOrder = {
    orderId: "SK-" + randomCode,
    invoiceNo: invoiceNum,
    date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' WIB',
    items: checkoutItems,
    subtotal: subtotal,
    shipping: shippingCost,
    courierName: courierName,
    total: finalTotal,
    method: method,
    status: "Pesanan Diproses",
    step: 1,
    timestamp: Date.now(),
    recipient: document.getElementById('shipName').value.trim() || 'Pelanggan Kriuk',
    phone: document.getElementById('shipPhone').value.trim() || '0812-3456-7890',
    city: document.getElementById('shipCity').value.trim() || 'Kota Malang',
    address: document.getElementById('shipAddress').value.trim() || 'Jl. Tanimbar No. 22, Kasin, Klojen, Kota Malang',
    resiNo: "KRK" + Date.now().toString().slice(-9)
  };

  const orders = JSON.parse(localStorage.getItem('kriuk_orders') || '[]');
  orders.unshift(newOrder);
  localStorage.setItem('kriuk_orders', JSON.stringify(orders));
  localStorage.setItem('sentra_latest_order', JSON.stringify(newOrder));

  // hapus item yang sudah di-checkout dari keranjang
  let cart = App.getCart();
  const checkedIds = checkoutItems.map(i => i.id);
  cart = cart.filter(i => !checkedIds.includes(i.id));
  App.saveCart(cart);
  localStorage.removeItem('kriuk_checkout_items');

  closeMidtransPopup();
  App.showToast('Pembayaran Sukses', 'Pesanan berhasil dibuat! Membuka tracking...', 'success');

  // arahkan ke halaman tracking
  setTimeout(() => {
    window.location.href = `../tracking/tracking.html?orderId=${newOrder.orderId}`;
  }, 700);
}

// inisialisasi halaman
document.addEventListener('DOMContentLoaded', () => {
  initCheckout();
});
