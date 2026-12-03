let currentOrder = null;
let currentStage = 1;
let stageTimer = null;
let finalCountdownTimer = null;

const STAGE_DURATION_MS = 5000;
const FINAL_DELAY_MS = 7000;

// data timeline tiap tahap
const timelinePages = {
  1: {
    title: 'Pesanan Dikemas',
    orderStatus: 'Pesanan Diproses',
    items: [
      {
        title: 'Penjual sedang mengemas pesanan',
        desc: 'Pesanan keripik Anda sedang dikemas rapi dengan proteksi bubble wrap di gudang Sentra Kriuk.in.',
        time: 'Baru saja'
      },
      {
        title: 'Pembayaran berhasil diverifikasi',
        desc: 'Pembayaran via Midtrans / QRIS telah diterima dan divalidasi sistem.',
        time: '5 menit lalu'
      },
      {
        title: 'Pesanan dibuat oleh pembeli',
        desc: 'Pesanan masuk ke sistem antrean dapur.',
        time: '6 menit lalu'
      }
    ]
  },
  2: {
    title: 'Paket Disiapkan',
    orderStatus: 'Menuju Lokasi',
    items: [
      {
        title: 'Kurir sedang menuju alamat tujuan',
        desc: 'Budi Santoso (Instant Express) sedang membawa paket melintasi rute Jl. Kawi Selatan menuju lokasi Anda.',
        time: 'Baru saja'
      },
      {
        title: 'Paket telah di-pickup oleh kurir',
        desc: 'Paket snack diserah-terimakan dari penjual kepada mitra kurir pengantar.',
        time: '3 menit lalu'
      },
      {
        title: 'Penjual selesai mengemas pesanan',
        desc: 'Paket siap dijemput oleh armada pengantaran.',
        time: '7 menit lalu'
      },
      {
        title: 'Pembayaran berhasil diverifikasi',
        desc: 'Pembayaran terkonfirmasi lunas.',
        time: '12 menit lalu'
      }
    ]
  },
  3: {
    title: 'Pesanan Tiba',
    orderStatus: 'Pesanan Tiba',
    items: [
      {
        title: 'Paket telah tiba',
        desc: 'Paket snack telah sampai dengan selamat di alamat penerima.',
        time: 'Baru saja'
      },
      {
        title: 'Kurir menuju alamat tujuan',
        desc: 'Kurir bergerak menuju titik pengantaran.',
        time: '7 menit lalu'
      }
    ]
  }
};

// tampilkan timeline
function renderTimelineForPage(stage, activeIndex, isAllCompleted = false) {
  const container = document.getElementById('timelineContainer');
  if (!container) return;

  const pageData = timelinePages[stage];
  if (!pageData) return;

  const items = pageData.items;

  container.innerHTML = items.map((item, idx) => {
    const isLast = idx === items.length - 1;
    let dotClass = '';
    let dotContent = '';
    let timeLabel = item.time || 'Menunggu';
    let titleColor = '#97332D';
    let descColor = '#97332D';
    let isLineCompleted = false;

    if (isAllCompleted) {
      dotClass = 'completed';
      dotContent = '✓';
      titleColor = '#4A1815';
      descColor = '#475569';
      isLineCompleted = true;
    } else if (idx > activeIndex) {
      dotClass = 'completed';
      dotContent = '✓';
      titleColor = '#4A1815';
      descColor = '#475569';
      isLineCompleted = true;
    } else if (idx === activeIndex) {
      dotClass = 'active';
      dotContent = '';
      timeLabel = 'Sedang Berlangsung';
      titleColor = '#97332D';
      descColor = '#7A2621';
      isLineCompleted = true;
    } else {
      dotClass = '';
      dotContent = '';
      timeLabel = 'Menunggu';
      titleColor = '#97332D';
      descColor = '#97332D';
      isLineCompleted = false;
    }

    return `
      <div class="timeline-row">
        ${!isLast ? `<div class="timeline-line ${isLineCompleted ? 'completed' : ''}"></div>` : ''}
        <div class="timeline-dot ${dotClass}">${dotContent}</div>
        <div style="flex:1;">
          <div style="display:flex; justify-content:space-between; align-items:baseline; gap:8px;">
            <strong style="font-size:0.88rem; color:${titleColor}; transition:color 0.3s ease;">
              ${item.title}
            </strong>
            <span style="font-size:0.75rem; color:${dotClass === 'active' ? '#97332D' : (dotClass === 'completed' ? '#059669' : '#97332D')}; font-weight:${dotClass === 'active' ? '700' : '500'}; white-space:nowrap;">
              ${timeLabel}
            </span>
          </div>
          <p style="margin:2px 0 0 0; font-size:0.82rem; color:${descColor}; line-height:1.4;">
            ${item.desc}
          </p>
        </div>
      </div>
    `;
  }).join('');
}

// inisialisasi halaman tracking
function initTrackingPage() {
  const params = new URLSearchParams(window.location.search);
  const orderIdParam = params.get('orderId');

  const orders = JSON.parse(localStorage.getItem('kriuk_orders') || '[]');
  const latestOrder = JSON.parse(localStorage.getItem('sentra_latest_order') || '{}');

  if (orderIdParam) {
    currentOrder = orders.find(o => o.orderId === orderIdParam) || latestOrder;
  } else if (latestOrder && latestOrder.orderId) {
    currentOrder = latestOrder;
  } else if (orders.length > 0) {
    currentOrder = orders[0];
  } else {
    // Sample fallback jika user membuka langsung tanpa checkout
    currentOrder = {
      orderId: "SK-884210",
      invoiceNo: "INV-20261122-SK8842",
      date: "22 Nov 2026, 14:30 WIB",
      status: "Pesanan Diproses",
      courierName: "Instant Express - Same Day",
      resiNo: "KRK202699182734",
      recipient: "Kenzie Juantanaya",
      phone: "0812-9876-5432",
      address: "Jl. Tanimbar No. 22, Kasin, Kec. Klojen, Kota Malang 65117",
      method: "QRIS / Midtrans",
      subtotal: 75500,
      shipping: 18000,
      total: 93500,
      items: [
        { id: 1, name: "Keripik Tempe Daun Jeruk", price: 24500, qty: 2, weight: "200 gram" },
        { id: 2, name: "Keripik Nangka Vacuum Fried", price: 29000, qty: 1, weight: "150 gram" }
      ]
    };
  }

  // tampilkan detail pesanan
  renderOrderDetails();

  // hentikan animasi jika pesanan sudah selesai
  const isAlreadyFinished = (currentOrder.status === 'Pesanan Tiba' || currentOrder.status === 'Selesai');
  if (isAlreadyFinished) {
    setOrderStatus(3);
    renderTimelineForPage(3, 0, true);
    const circle3 = document.getElementById('circleStep3');
    if (circle3) circle3.className = 'step-circle completed';
    const subStatus = document.getElementById('stepperSubStatus');
    if (subStatus) subStatus.textContent = 'Pesanan Telah Tiba & Selesai';
    return;
  }

  let startStageIdx = 0;
  if (currentOrder.status === 'Menuju Lokasi') {
    startStageIdx = 1;
  }

  // jalankan simulasi status tracking
  runTrackingSequence(startStageIdx);
}

// jalankan urutan tahapan tracking
function runTrackingSequence(startStageIdx = 0) {
  if (stageTimer) clearTimeout(stageTimer);
  if (finalCountdownTimer) clearInterval(finalCountdownTimer);

  const stages = [1, 2, 3];

  function runStage(sIdx) {
    if (sIdx >= stages.length) {
      renderTimelineForPage(3, 0, true);
      const circle3 = document.getElementById('circleStep3');
      if (circle3) circle3.className = 'step-circle completed';
      const subStatus = document.getElementById('stepperSubStatus');
      if (subStatus) subStatus.textContent = 'Semua Tahapan Selesai';

      startFinalCountdown();
      return;
    }

    const stage = stages[sIdx];
    setOrderStatus(stage);

    // update status pesanan
    if (currentOrder && currentOrder.orderId) {
      const statusText = timelinePages[stage].orderStatus;
      App.updateOrderStatus(currentOrder.orderId, statusText);
    }

    const items = timelinePages[stage].items;
    const totalPoints = items.length;

    function stepPoint(pointStep) {
      const activeIndex = (totalPoints - 1) - pointStep;
      renderTimelineForPage(stage, activeIndex, false);

      stageTimer = setTimeout(() => {
        if (pointStep + 1 < totalPoints) {
          stepPoint(pointStep + 1);
        } else {
          runStage(sIdx + 1);
        }
      }, STAGE_DURATION_MS);
    }

    stepPoint(0);
  }

  runStage(startStageIdx);
}

// tampilkan detail pesanan
function renderOrderDetails() {
  document.getElementById('invoiceNumberDisplay').textContent = currentOrder.invoiceNo || `INV-${currentOrder.orderId}`;
  document.getElementById('orderDateDisplay').textContent = currentOrder.date || 'Hari ini';

  document.getElementById('trackCourierName').textContent = currentOrder.courierName || 'Instant Express - Same Day';
  document.getElementById('trackResiNum').textContent = currentOrder.resiNo || 'KRK' + Date.now().toString().slice(-8);
  document.getElementById('trackRecipientName').textContent = currentOrder.recipient || 'Pelanggan Kriuk';
  document.getElementById('trackAddressText').textContent = currentOrder.address || 'Jl. Tanimbar No. 22, Kota Malang';

  document.getElementById('trackPaymentMethod').textContent = currentOrder.method || 'QRIS / Midtrans';
  document.getElementById('trackSubtotalDisplay').textContent = App.formatCurrency(currentOrder.subtotal);
  document.getElementById('trackShippingDisplay').textContent = App.formatCurrency(currentOrder.shipping || 12000);
  document.getElementById('trackTotalDisplay').textContent = App.formatCurrency(currentOrder.total);

  // Render Daftar Belanjaan
  const items = currentOrder.items || [];
  const catalogProducts = JSON.parse(localStorage.getItem('kriuk_products') || '[]');
  document.getElementById('orderItemsCountBadge').textContent = `${items.length} Produk`;

  document.getElementById('trackingItemsList').innerHTML = items.map(item => {
    const matchedProd = catalogProducts.find(p => parseInt(p.id) === parseInt(item.id) || (p.name || '').toLowerCase() === (item.name || '').toLowerCase());
    const hasValidItemImg = item.image && !item.image.startsWith('images/produk-') && !item.image.startsWith('../images/produk-') && !item.image.startsWith('../images/produk/produk-');
    const prodImg = hasValidItemImg
      ? App.resolveAssetPath(item.image)
      : (matchedProd ? App.getProductImage(matchedProd) : App.getProductImage({ id: item.id, name: item.name }));
    const fallbackSvg = App.getProductImage({ id: item.id, name: item.name });
    return `
      <div style="display:flex; align-items:center; justify-content:space-between; gap:14px; padding:12px; background:#FFF5D6; border-radius:12px; border:1px solid #e2e8f0;">
        <div style="display:flex; align-items:center; gap:12px;">
          <img src="${prodImg}" style="width:54px; height:54px; border-radius:8px; object-fit:cover; border:1px solid #cbd5e1;" onerror="this.onerror=null; this.src='${fallbackSvg}';">
          <div>
            <strong style="font-size:0.9rem; color:#4A1815; display:block;">${item.name}</strong>
            <span style="font-size:0.78rem; color:#97332D;">${item.weight || '200 gram'} • ${App.formatCurrency(item.price)} x ${item.qty}</span>
          </div>
        </div>
        <strong style="font-size:0.95rem; color:#97332D;">${App.formatCurrency(item.price * item.qty)}</strong>
      </div>
    `;
  }).join('');
}

// ubah tampilan status stepper
function setOrderStatus(stage) {
  currentStage = stage;

  const pDiproses = document.getElementById('panelDiproses');
  const pMenuju = document.getElementById('panelMenujuLokasi');
  const pTiba = document.getElementById('panelTiba');

  const c1 = document.getElementById('circleStep1');
  const c2 = document.getElementById('circleStep2');
  const c3 = document.getElementById('circleStep3');

  const l1 = document.getElementById('labelStep1');
  const l2 = document.getElementById('labelStep2');
  const l3 = document.getElementById('labelStep3');

  const progressLine = document.getElementById('stepperProgressLine');
  const headerBadge = document.getElementById('headerStatusBadge');

  // Hide all panels first
  pDiproses.classList.add('hidden');
  pMenuju.classList.add('hidden');
  pTiba.classList.add('hidden');

  if (stage === 1 || stage === 'diproses') {
    pDiproses.classList.remove('hidden');

    headerBadge.className = 'badge badge-amber';
    headerBadge.textContent = '1. Pesanan Dikemas';

    progressLine.style.width = '0%';

    c1.className = 'step-circle active';
    c2.className = 'step-circle';
    c3.className = 'step-circle';

    l1.className = 'step-label active';
    l2.className = 'step-label';
    l3.className = 'step-label';
  }
  else if (stage === 2 || stage === 'menuju_lokasi') {
    pMenuju.classList.remove('hidden');

    headerBadge.className = 'badge badge-primary';
    headerBadge.innerHTML = `<span class="status-dot-online" style="background:#FFF5D6; margin-right:4px;"></span> 2. Paket Disiapkan & Menuju Lokasi`;

    progressLine.style.width = '50%';

    c1.className = 'step-circle completed';
    c2.className = 'step-circle active';
    c3.className = 'step-circle';

    l1.className = 'step-label active';
    l2.className = 'step-label active';
    l3.className = 'step-label';
  }
  else if (stage === 3 || stage === 'tiba') {
    pTiba.classList.remove('hidden');

    headerBadge.className = 'badge badge-success';
    headerBadge.textContent = '3. Pesanan Tiba';

    progressLine.style.width = '100%';

    c1.className = 'step-circle completed';
    c2.className = 'step-circle completed';
    c3.className = 'step-circle active';

    l1.className = 'step-label active';
    l2.className = 'step-label active';
    l3.className = 'step-label active';
  }
}

// pindah ke halaman riwayat pesanan
function goToNextPage() {
  if (stageTimer) clearTimeout(stageTimer);
  if (finalCountdownTimer) {
    clearInterval(finalCountdownTimer);
    finalCountdownTimer = null;
  }
  window.location.href = '../akun/akun.html#pesanan';
}

// hitung mundur pindah halaman
function startFinalCountdown() {
  showArrivalRatingPopup();
  let secondsLeft = 7;
  const timerDisplay = document.getElementById('arrivalRedirectTimer');
  if (timerDisplay) {
    timerDisplay.textContent = `Semua tahapan selesai! Pindah ke Riwayat Pesanan dalam ${secondsLeft} detik...`;
  }

  finalCountdownTimer = setInterval(() => {
    secondsLeft--;
    if (secondsLeft > 0) {
      if (timerDisplay) {
        timerDisplay.textContent = `Semua tahapan selesai! Pindah ke Riwayat Pesanan dalam ${secondsLeft} detik...`;
      }
    } else {
      clearInterval(finalCountdownTimer);
      finalCountdownTimer = null;
      goToNextPage();
    }
  }, 1000);
}

// tampilkan popup rating
function showArrivalRatingPopup() {
  const popup = document.getElementById('arrivalRatingPopup');
  popup.classList.add('show');
}

// tutup popup rating
function dismissArrivalPopup() {
  if (finalCountdownTimer) {
    clearInterval(finalCountdownTimer);
    finalCountdownTimer = null;
  }
  const popup = document.getElementById('arrivalRatingPopup');
  if (popup) popup.classList.remove('show');
}

// arahkan ke form ulasan
function acceptArrivalRating() {
  if (stageTimer) clearTimeout(stageTimer);
  if (finalCountdownTimer) {
    clearInterval(finalCountdownTimer);
    finalCountdownTimer = null;
  }
  const popup = document.getElementById('arrivalRatingPopup');
  if (popup) popup.classList.remove('show');
  const firstItem = (currentOrder.items && currentOrder.items[0]) ? currentOrder.items[0] : { id: 1 };
  window.location.href = `../produk-detail/produk-detail.html?id=${firstItem.id}&review=1`;
}

// salin nomor invoice
function copyInvoiceNo() {
  const no = document.getElementById('invoiceNumberDisplay').textContent;
  navigator.clipboard.writeText(no);
  App.showToast('Disalin', 'Nomor Invoice berhasil disalin ke clipboard.', 'success');
}

// salin nomor resi
function copyResiNo() {
  const no = document.getElementById('trackResiNum').textContent;
  navigator.clipboard.writeText(no);
  App.showToast('Disalin', 'Nomor Resi berhasil disalin ke clipboard.', 'success');
}

// buka modal chat
function openChatModal() {
  document.getElementById('modalChat').classList.add('active');
}

// buka modal bukti foto
function openProofModal() {
  document.getElementById('modalProof').classList.add('active');
}

// tutup semua modal
function closeModals() {
  document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('active'));
}

// kirim pesan chat
function sendChat(e) {
  e.preventDefault();
  const input = document.getElementById('chatInput');
  const val = input.value.trim();
  if (!val) return;

  const container = document.getElementById('chatMessages');
  const msg = document.createElement('div');
  msg.style.cssText = "align-self:flex-end; background:#97332D; color:#FFF5D6; padding:10px 14px; border-radius:12px; border-top-right-radius:2px; max-width:85%;";
  msg.textContent = val;
  container.appendChild(msg);
  container.scrollTop = container.scrollHeight;
  input.value = '';
}

document.addEventListener('DOMContentLoaded', () => {
  initTrackingPage();
});
