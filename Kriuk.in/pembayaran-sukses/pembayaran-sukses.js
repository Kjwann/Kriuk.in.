// tampilkan data struk pembayaran
document.addEventListener('DOMContentLoaded', () => {
  const latest = JSON.parse(localStorage.getItem('sentra_latest_order') || '{}');
  if (latest.orderId) {
    document.getElementById('receiptOrderId').textContent = latest.orderId;
    document.getElementById('receiptMethod').textContent = latest.method;
    document.getElementById('receiptStatus').textContent = latest.status || 'Pesanan Diproses';
    document.getElementById('receiptTotal').textContent = App.formatCurrency(latest.total);
    document.getElementById('btnGoTracking').href = `../tracking/tracking.html?orderId=${latest.orderId}`;
  }
});
