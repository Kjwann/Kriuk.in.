let currentBank = 'bca';

// ganti tab metode pembayaran
function switchPayment(type, btn) {
  document.querySelectorAll('.payment-tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  document.querySelectorAll('.payment-panel').forEach(p => p.classList.remove('active'));
  if (type === 'qris') document.getElementById('panelQris').classList.add('active');
  if (type === 'va') document.getElementById('panelVa').classList.add('active');
  if (type === 'ewallet') document.getElementById('panelEwallet').classList.add('active');
}

// pilih bank virtual account
function selectBank(bank, number, el) {
  currentBank = bank;
  document.querySelectorAll('.va-bank-card').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  document.getElementById('vaDisplayNum').textContent = number;
}

// salin nomor virtual account
function copyVaNumber() {
  const num = document.getElementById('vaDisplayNum').textContent.replace(/\s+/g, '');
  navigator.clipboard.writeText(num);
  App.showToast('Tersalin', 'Nomor Virtual Account berhasil disalin!', 'success');
}

// konfirmasi pembayaran
function confirmDirectPayment(methodName) {
  const latest = JSON.parse(localStorage.getItem('sentra_latest_order') || '{}');
  if (latest && latest.orderId) {
    latest.method = methodName;
    localStorage.setItem('sentra_latest_order', JSON.stringify(latest));
    App.showToast('Pembayaran Diterima', 'Pembayaran terverifikasi! Membuka tracking pengiriman...', 'success');
    setTimeout(() => {
      window.location.href = `../tracking/tracking.html?orderId=${latest.orderId}`;
    }, 600);
  } else {
    window.location.href = '../katalog/katalog.html';
  }
}

// tampilkan total tagihan
document.addEventListener('DOMContentLoaded', () => {
  const latest = JSON.parse(localStorage.getItem('sentra_latest_order') || '{}');
  if (latest && latest.total) {
    document.getElementById('payTotalAmount').textContent = App.formatCurrency(latest.total);
  }
});
