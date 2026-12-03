// cek sesi login admin
function checkAdminSession() {
  const isVerified = sessionStorage.getItem('kriuk_admin_verified') === 'true';
  const gate = document.getElementById('adminSecurityGate');
  if (isVerified) {
    gate.style.display = 'none';
    loadDashboardStats();
  } else {
    gate.style.display = 'flex';
    setTimeout(() => document.getElementById('adminGateCode').focus(), 100);
  }
}

function handleAdminCodeVerify(e) {
  e.preventDefault();
  const code = document.getElementById('adminGateCode').value.trim();
  const err = document.getElementById('adminGateError');

  // cek kode login admin
  if (code === 'adminkeren123') {
    sessionStorage.setItem('kriuk_admin_verified', 'true');
    App.setRole('admin');
    document.getElementById('adminSecurityGate').style.display = 'none';
    App.showToast('Akses Diberikan', 'Selamat datang di panel admin Kriuk.in!', 'success');
    loadDashboardStats();
    loadAdminProducts();
  } else {
    err.classList.remove('hidden');
    document.getElementById('adminGateCode').value = '';
    document.getElementById('adminGateCode').focus();
  }
}

function handleAdminLogout() {
  sessionStorage.removeItem('kriuk_admin_verified');
  App.setRole('guest');
  document.getElementById('adminSecurityGate').style.display = 'flex';
  document.getElementById('adminGateCode').value = '';
  document.getElementById('adminGateError').classList.add('hidden');
  App.showToast('Sesi Ditutup', 'Anda telah keluar dari mode admin.', 'info');
}

function switchAdminTab(tabName, el) {
  document.querySelectorAll('.sidebar-item').forEach(i => i.classList.remove('active'));
  if (el) el.classList.add('active');

  document.querySelectorAll('.admin-tab-pane').forEach(p => p.classList.add('hidden'));
  if (tabName === 'dashboard') {
    document.getElementById('tabAdminDashboard').classList.remove('hidden');
    applyReportFilter();
    loadDashboardOrders();
  }
  if (tabName === 'pesanan') {
    document.getElementById('tabAdminPesanan').classList.remove('hidden');
    loadAdminOrders();
  }
  if (tabName === 'katalog') {
    document.getElementById('tabAdminKatalog').classList.remove('hidden');
    refreshAdminCategorySelects();
    loadAdminProducts();
  }
  if (tabName === 'profil') {
    document.getElementById('tabAdminProfil').classList.remove('hidden');
    loadAdminProfiles();
  }
  if (tabName === 'rating') {
    document.getElementById('tabAdminRating').classList.remove('hidden');
    loadAdminRatings();
  }
}

// grafik penjualan

let lineChartInstance = null;
let barChartInstance = null;
let currentReportSummary = null;

// isi data riwayat pesanan awal
function ensureInitialHistoricalOrders() {
  let orders = JSON.parse(localStorage.getItem('kriuk_orders') || '[]');
  
  if (orders.length < 8) {
    const sampleHistorical = [
      // Hari Ini: 23 Nov 2026
      {
        orderId: "SK-901234",
        invoiceNo: "INV-20261123-SK9012",
        date: "23 Nov 2026, 09:15 WIB",
        timestamp: new Date(2026, 10, 23, 9, 15).getTime(),
        status: "Pesanan Tiba",
        recipient: "Budi Santoso",
        phone: "0812-1111-2222",
        subtotal: 73500,
        modalTotal: 43000,
        shipping: 12000,
        total: 85500,
        method: "QRIS / Midtrans",
        items: [
          { id: 1, name: "Keripik Tempe Daun Jeruk", price: 24500, modalPrice: 14000, qty: 2 },
          { id: 2, name: "Keripik Nangka Vacuum Fried", price: 29000, modalPrice: 17000, qty: 1 }
        ]
      },
      // Kemarin: 22 Nov 2026
      {
        orderId: "SK-884210",
        invoiceNo: "INV-20261122-SK8842",
        date: "22 Nov 2026, 14:30 WIB",
        timestamp: new Date(2026, 10, 22, 14, 30).getTime(),
        status: "Pesanan Tiba",
        recipient: "Kenzie Juantanaya",
        phone: "0812-9876-5432",
        subtotal: 93000,
        modalTotal: 54000,
        shipping: 18000,
        total: 111000,
        method: "QRIS / Midtrans",
        items: [
          { id: 1, name: "Keripik Tempe Daun Jeruk", price: 24500, modalPrice: 14000, qty: 2 },
          { id: 3, name: "Keripik Tempe Sagu Pedas Daun Jeruk", price: 22000, modalPrice: 13000, qty: 2 }
        ]
      },
      // 21 Nov 2026
      {
        orderId: "SK-875102",
        invoiceNo: "INV-20261121-SK8751",
        date: "21 Nov 2026, 11:20 WIB",
        timestamp: new Date(2026, 10, 21, 11, 20).getTime(),
        status: "Pesanan Tiba",
        recipient: "Siti Rahma",
        phone: "0813-4455-6677",
        subtotal: 116000,
        modalTotal: 68000,
        shipping: 15000,
        total: 131000,
        method: "Bank Transfer BCA",
        items: [
          { id: 2, name: "Keripik Nangka Vacuum Fried", price: 29000, modalPrice: 17000, qty: 2 },
          { id: 4, name: "Keripik Pisang Cokelat Lumer", price: 23500, modalPrice: 14000, qty: 2 },
          { id: 11, name: "Keripik Sukun Gurih Asin", price: 21500, modalPrice: 12500, qty: 1 }
        ]
      },
      // 20 Nov 2026
      {
        orderId: "SK-862901",
        invoiceNo: "INV-20261120-SK8629",
        date: "20 Nov 2026, 16:45 WIB",
        timestamp: new Date(2026, 10, 20, 16, 45).getTime(),
        status: "Pesanan Tiba",
        recipient: "Ahmad Dani",
        phone: "0818-7788-9900",
        subtotal: 68500,
        modalTotal: 40000,
        shipping: 12000,
        total: 80500,
        method: "QRIS / GoPay",
        items: [
          { id: 1, name: "Keripik Tempe Daun Jeruk", price: 24500, modalPrice: 14000, qty: 1 },
          { id: 3, name: "Keripik Tempe Sagu Pedas Daun Jeruk", price: 22000, modalPrice: 13000, qty: 2 }
        ]
      },
      // 18 Nov 2026
      {
        orderId: "SK-841029",
        invoiceNo: "INV-20261118-SK8410",
        date: "18 Nov 2026, 13:10 WIB",
        timestamp: new Date(2026, 10, 18, 13, 10).getTime(),
        status: "Pesanan Tiba",
        recipient: "Jessica Amanda",
        phone: "0856-3322-1100",
        subtotal: 142500,
        modalTotal: 83000,
        shipping: 20000,
        total: 162500,
        method: "ShopeePay",
        items: [
          { id: 1, name: "Keripik Tempe Daun Jeruk", price: 24500, modalPrice: 14000, qty: 3 },
          { id: 5, name: "Keripik Singkong Balado Padang", price: 19500, modalPrice: 11000, qty: 2 },
          { id: 7, name: "Keripik Apel Malang Original", price: 26000, modalPrice: 15000, qty: 1 }
        ]
      },
      // 15 Nov 2026
      {
        orderId: "SK-829014",
        invoiceNo: "INV-20261115-SK8290",
        date: "15 Nov 2026, 10:05 WIB",
        timestamp: new Date(2026, 10, 15, 10, 5).getTime(),
        status: "Pesanan Tiba",
        recipient: "Rendy Pratama",
        phone: "0877-6655-4433",
        subtotal: 87500,
        modalTotal: 51000,
        shipping: 14000,
        total: 101500,
        method: "QRIS",
        items: [
          { id: 3, name: "Keripik Tempe Sagu Pedas Daun Jeruk", price: 22000, modalPrice: 13000, qty: 2 },
          { id: 4, name: "Keripik Pisang Cokelat Lumer", price: 23500, modalPrice: 14000, qty: 1 },
          { id: 11, name: "Keripik Sukun Gurih Asin", price: 21500, modalPrice: 12500, qty: 1 }
        ]
      },
      // 10 Nov 2026
      {
        orderId: "SK-804192",
        invoiceNo: "INV-20261110-SK8041",
        date: "10 Nov 2026, 15:40 WIB",
        timestamp: new Date(2026, 10, 10, 15, 40).getTime(),
        status: "Pesanan Tiba",
        recipient: "Farhan Maulana",
        phone: "0819-0011-2233",
        subtotal: 104000,
        modalTotal: 61000,
        shipping: 16000,
        total: 120000,
        method: "Midtrans QRIS",
        items: [
          { id: 1, name: "Keripik Tempe Daun Jeruk", price: 24500, modalPrice: 14000, qty: 2 },
          { id: 2, name: "Keripik Nangka Vacuum Fried", price: 29000, modalPrice: 17000, qty: 1 },
          { id: 7, name: "Keripik Apel Malang Original", price: 26000, modalPrice: 15000, qty: 1 }
        ]
      },
      // 05 Nov 2026
      {
        orderId: "SK-781920",
        invoiceNo: "INV-20261105-SK7819",
        date: "05 Nov 2026, 12:30 WIB",
        timestamp: new Date(2026, 10, 5, 12, 30).getTime(),
        status: "Pesanan Tiba",
        recipient: "Dewi Lestari",
        phone: "0821-3344-5566",
        subtotal: 73000,
        modalTotal: 42000,
        shipping: 12000,
        total: 85000,
        method: "Bank Transfer Mandiri",
        items: [
          { id: 1, name: "Keripik Tempe Daun Jeruk", price: 24500, modalPrice: 14000, qty: 2 },
          { id: 13, name: "Keripik Pisang Keju Manis", price: 24000, modalPrice: 14000, qty: 1 }
        ]
      },
      // Bulan Lalu: Oktober 2026
      {
        orderId: "SK-741092",
        invoiceNo: "INV-20261025-SK7410",
        date: "25 Okt 2026, 14:10 WIB",
        timestamp: new Date(2026, 9, 25, 14, 10).getTime(),
        status: "Pesanan Tiba",
        recipient: "Bambang Tri",
        phone: "0812-4433-2211",
        subtotal: 122500,
        modalTotal: 71000,
        shipping: 18000,
        total: 140500,
        method: "QRIS",
        items: [
          { id: 1, name: "Keripik Tempe Daun Jeruk", price: 24500, modalPrice: 14000, qty: 3 },
          { id: 3, name: "Keripik Tempe Sagu Pedas Daun Jeruk", price: 22000, modalPrice: 13000, qty: 2 }
        ]
      },
      {
        orderId: "SK-712890",
        invoiceNo: "INV-20261012-SK7128",
        date: "12 Okt 2026, 11:00 WIB",
        timestamp: new Date(2026, 9, 12, 11, 0).getTime(),
        status: "Pesanan Tiba",
        recipient: "Indah Permata",
        phone: "0813-8899-7766",
        subtotal: 87000,
        modalTotal: 51000,
        shipping: 14000,
        total: 101000,
        method: "BCA Virtual Account",
        items: [
          { id: 2, name: "Keripik Nangka Vacuum Fried", price: 29000, modalPrice: 17000, qty: 3 }
        ]
      },
      // September 2026
      {
        orderId: "SK-681920",
        invoiceNo: "INV-20260918-SK6819",
        date: "18 Sep 2026, 15:30 WIB",
        timestamp: new Date(2026, 8, 18, 15, 30).getTime(),
        status: "Pesanan Tiba",
        recipient: "Rizky Ramadhan",
        phone: "0857-1122-3344",
        subtotal: 98000,
        modalTotal: 57000,
        shipping: 15000,
        total: 113000,
        method: "QRIS",
        items: [
          { id: 1, name: "Keripik Tempe Daun Jeruk", price: 24500, modalPrice: 14000, qty: 4 }
        ]
      },
      // Tahun Lalu: 2025
      {
        orderId: "SK-512091",
        invoiceNo: "INV-20251120-SK5120",
        date: "20 Nov 2025, 13:00 WIB",
        timestamp: new Date(2025, 10, 20, 13, 0).getTime(),
        status: "Pesanan Tiba",
        recipient: "Gunawan Santoso",
        phone: "0812-7766-5544",
        subtotal: 110000,
        modalTotal: 65000,
        shipping: 16000,
        total: 126000,
        method: "QRIS",
        items: [
          { id: 3, name: "Keripik Tempe Sagu Pedas Daun Jeruk", price: 22000, modalPrice: 13000, qty: 5 }
        ]
      }
    ];

    // Gabungkan pesanan baru yang ada dengan data historis
    const combined = [...orders, ...sampleHistorical];
    localStorage.setItem('kriuk_orders', JSON.stringify(combined));
  }
}

// ubah mode filter laporan
function handleFilterModeChange() {
  const mode = document.getElementById('filterModeSelect').value;
  document.getElementById('filterInputsTanggal').style.display = (mode === 'tanggal') ? 'flex' : 'none';
  document.getElementById('filterInputsBulan').style.display = (mode === 'bulan') ? 'flex' : 'none';
  document.getElementById('filterInputsTahun').style.display = (mode === 'tahun') ? 'flex' : 'none';

  document.querySelectorAll('.btn-filter-pill').forEach(b => b.classList.remove('active'));

  applyReportFilter();
}

// filter cepat laporan
function setQuickFilter(preset, btn) {
  document.querySelectorAll('.btn-filter-pill').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const todayStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

  const modeSelect = document.getElementById('filterModeSelect');

  if (preset === 'today') {
    modeSelect.value = 'tanggal';
    document.getElementById('filterDateFrom').value = todayStr;
    document.getElementById('filterDateTo').value = todayStr;
  }
  else if (preset === '7days') {
    modeSelect.value = 'tanggal';
    const sevenDaysAgo = new Date(now.getTime() - (6 * 24 * 60 * 60 * 1000));
    const pastStr = `${sevenDaysAgo.getFullYear()}-${pad(sevenDaysAgo.getMonth() + 1)}-${pad(sevenDaysAgo.getDate())}`;
    document.getElementById('filterDateFrom').value = pastStr;
    document.getElementById('filterDateTo').value = todayStr;
  }
  else if (preset === 'thismonth') {
    modeSelect.value = 'bulan';
    document.getElementById('filterMonthSelect').value = String(now.getMonth());
    document.getElementById('filterMonthYearSelect').value = String(now.getFullYear());
  }
  else if (preset === 'thisyear') {
    modeSelect.value = 'tahun';
    document.getElementById('filterYearSelect').value = String(now.getFullYear());
  }
  else if (preset === 'all') {
    modeSelect.value = 'tanggal';
    document.getElementById('filterDateFrom').value = '';
    document.getElementById('filterDateTo').value = '';
  }

  handleFilterModeChange();
}

// terapkan filter dan perbarui laporan
function applyReportFilter() {
  ensureInitialHistoricalOrders();
  const allOrders = JSON.parse(localStorage.getItem('kriuk_orders') || '[]');

  const mode = document.getElementById('filterModeSelect').value;
  let filteredOrders = [];
  let periodLabelText = '';
  let chartBuckets = [];

  const now = new Date();
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Ags", "Sep", "Okt", "Nov", "Des"];
  const fullMonthNames = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

  // 1. Filter Berdasarkan Tanggal
  if (mode === 'tanggal') {
    const dFrom = document.getElementById('filterDateFrom').value;
    const dTo = document.getElementById('filterDateTo').value;

    if (dFrom && dTo) {
      const startTime = new Date(`${dFrom}T00:00:00`).getTime();
      const endTime = new Date(`${dTo}T23:59:59`).getTime();

      filteredOrders = allOrders.filter(o => {
        const t = o.timestamp || Date.parse(o.date) || 0;
        return t >= startTime && t <= endTime;
      });

      periodLabelText = (dFrom === dTo) ? `Tanggal: ${dFrom}` : `Periode: ${dFrom} s/d ${dTo}`;

      // Tentukan interval sumbu X Line Chart
      if (dFrom === dTo) {
        // Rentang 1 hari: pecah per 2 jam
        const hours = ["08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00", "22:00"];
        chartBuckets = hours.map((h, i) => {
          const hNum = parseInt(h.split(':')[0]);
          return {
            label: h,
            filterFn: (o) => {
              const oDate = new Date(o.timestamp || Date.parse(o.date) || 0);
              const oHour = oDate.getHours();
              return oHour >= hNum && oHour < hNum + 2;
            }
          };
        });
      } else {
        // Rentang beberapa hari: buat bucket per hari
        const sDate = new Date(dFrom);
        const eDate = new Date(dTo);
        const cur = new Date(sDate);
        while (cur <= eDate) {
          const y = cur.getFullYear();
          const m = cur.getMonth();
          const d = cur.getDate();
          const dLabel = `${d} ${monthNames[m]}`;
          chartBuckets.push({
            label: dLabel,
            filterFn: (o) => {
              const oDate = new Date(o.timestamp || Date.parse(o.date) || 0);
              return oDate.getFullYear() === y && oDate.getMonth() === m && oDate.getDate() === d;
            }
          });
          cur.setDate(cur.getDate() + 1);
        }
      }
    } else {
      // Semua tanggal
      filteredOrders = [...allOrders];
      periodLabelText = 'Semua Transaksi';
      // Bucket per bulan
      chartBuckets = monthNames.map((mName, mIdx) => ({
        label: mName,
        filterFn: (o) => {
          const oDate = new Date(o.timestamp || Date.parse(o.date) || 0);
          return oDate.getMonth() === mIdx;
        }
      }));
    }
  }
  // 2. Filter Berdasarkan Bulan
  else if (mode === 'bulan') {
    const selMonth = parseInt(document.getElementById('filterMonthSelect').value);
    const selYear = parseInt(document.getElementById('filterMonthYearSelect').value);

    filteredOrders = allOrders.filter(o => {
      const oDate = new Date(o.timestamp || Date.parse(o.date) || 0);
      return oDate.getMonth() === selMonth && oDate.getFullYear() === selYear;
    });

    periodLabelText = `Bulan ${fullMonthNames[selMonth]} ${selYear}`;

    // Bucket per rentang 5 hari dalam bulan
    const intervals = [
      { label: "1-5", start: 1, end: 5 },
      { label: "6-10", start: 6, end: 10 },
      { label: "11-15", start: 11, end: 15 },
      { label: "16-20", start: 16, end: 20 },
      { label: "21-25", start: 21, end: 25 },
      { label: "26-31", start: 26, end: 31 }
    ];
    chartBuckets = intervals.map(iv => ({
      label: `${iv.label} ${monthNames[selMonth]}`,
      filterFn: (o) => {
        const oDate = new Date(o.timestamp || Date.parse(o.date) || 0);
        return oDate.getMonth() === selMonth && oDate.getFullYear() === selYear && oDate.getDate() >= iv.start && oDate.getDate() <= iv.end;
      }
    }));
  }
  // 3. Filter Berdasarkan Tahun
  else if (mode === 'tahun') {
    const selYear = parseInt(document.getElementById('filterYearSelect').value);

    filteredOrders = allOrders.filter(o => {
      const oDate = new Date(o.timestamp || Date.parse(o.date) || 0);
      return oDate.getFullYear() === selYear;
    });

    periodLabelText = `Tahun ${selYear}`;

    // Bucket 12 bulan
    chartBuckets = monthNames.map((mName, mIdx) => ({
      label: mName,
      filterFn: (o) => {
        const oDate = new Date(o.timestamp || Date.parse(o.date) || 0);
        return oDate.getFullYear() === selYear && oDate.getMonth() === mIdx;
      }
    }));
  }

  // Update Label Periode
  document.getElementById('activeFilterBadgeInfo').textContent = `Menampilkan: ${periodLabelText}`;
  document.getElementById('printFilterPeriodText').textContent = `Periode: ${periodLabelText}`;
  document.getElementById('tableFilterPeriodBadge').textContent = periodLabelText;

  // Hitung Metrik Finansial
  let totalOmset = 0;
  let totalModal = 0;
  let totalQty = 0;
  const productStats = {};

  filteredOrders.forEach(o => {
    const items = o.items || [];
    let orderModal = 0;

    items.forEach(it => {
      const qty = it.qty || 1;
      const price = it.price || 0;
      const modalPrice = it.modalPrice || Math.round(price * 0.58); // Estimasi modal 58% jika belum terdata
      const itemRevenue = price * qty;
      const itemCost = modalPrice * qty;

      orderModal += itemCost;
      totalQty += qty;

      // Rekap produk
      const pName = it.name || `Produk #${it.id}`;
      if (!productStats[pName]) {
        productStats[pName] = {
          name: pName,
          qty: 0,
          price: price,
          modalPrice: modalPrice,
          totalRevenue: 0,
          totalCost: 0
        };
      }
      productStats[pName].qty += qty;
      productStats[pName].totalRevenue += itemRevenue;
      productStats[pName].totalCost += itemCost;
    });

    const orderSubtotal = o.subtotal || items.reduce((s, i) => s + (i.price * i.qty), 0);
    totalOmset += orderSubtotal;
    totalModal += (o.modalTotal || orderModal);
  });

  const totalProfit = totalOmset - totalModal;

  currentReportSummary = {
    period: periodLabelText,
    totalOmset,
    totalModal,
    totalProfit,
    totalQty,
    totalOrders: filteredOrders.length,
    productStats
  };

  // Perbarui Tampilan KPI Finansial
  document.getElementById('kpiOmsetVal').textContent = App.formatCurrency(totalOmset);
  document.getElementById('kpiModalVal').textContent = App.formatCurrency(totalModal);
  document.getElementById('kpiProfitVal').textContent = App.formatCurrency(totalProfit);
  document.getElementById('kpiVolumeVal').textContent = `${totalQty} Pcs`;
  document.getElementById('kpiTransactionsSub').textContent = `Dari ${filteredOrders.length} pesanan`;

  // Siapkan Data untuk Line Chart (Pemasukan vs Pengeluaran)
  const lineLabels = chartBuckets.map(b => b.label);
  const revenueData = [];
  const expenseData = [];

  chartBuckets.forEach(b => {
    let bOmset = 0;
    let bModal = 0;
    filteredOrders.forEach(o => {
      if (b.filterFn(o)) {
        const sub = o.subtotal || (o.items || []).reduce((s, i) => s + (i.price * i.qty), 0);
        const mod = o.modalTotal || Math.round(sub * 0.58);
        bOmset += sub;
        bModal += mod;
      }
    });
    revenueData.push(bOmset);
    expenseData.push(bModal);
  });

  // Siapkan Data untuk Bar Chart (Produk Paling Laris)
  const sortedProducts = Object.values(productStats).sort((a, b) => b.qty - a.qty);
  const topProducts = sortedProducts.slice(0, 6);
  const barLabels = topProducts.map(p => p.name.length > 18 ? p.name.slice(0, 16) + '...' : p.name);
  const barQtyData = topProducts.map(p => p.qty);
  const barRevenueData = topProducts.map(p => p.totalRevenue);

  // Render Kedua Grafik (dengan Chart.js atau Canvas Fallback)
  renderLineChart(lineLabels, revenueData, expenseData);
  renderBarChart(barLabels, barQtyData, barRevenueData);

  // Render Tabel Rekapitulasi Produk
  renderReportProductsTable(sortedProducts, totalOmset);
}

// tabel rekapitulasi produk
let cachedReportProducts = [];
let cachedReportTotalOmset = 0;
let currentReportPage = 1;
const reportPageSize = 10;

function goToReportPage(page) {
  currentReportPage = page;
  filterAndRenderReportTable();
}

function handleReportTableFilterChange() {
  currentReportPage = 1;
  filterAndRenderReportTable();
}

function renderReportProductsTable(productsList, totalOmsetAll) {
  cachedReportProducts = productsList || [];
  cachedReportTotalOmset = totalOmsetAll || 0;
  currentReportPage = 1;
  filterAndRenderReportTable();
}

function filterAndRenderReportTable() {
  const tbody = document.getElementById('reportProductsTableBody');
  const paginationArea = document.getElementById('reportProductsPaginationArea');
  const countBadge = document.getElementById('reportProductsCountBadge');
  if (!tbody) return;

  let list = [...cachedReportProducts];
  const searchVal = (document.getElementById('reportProductSearch')?.value || '').trim().toLowerCase();
  const marginFilter = document.getElementById('reportProductFilterMargin')?.value || 'all';
  const sortVal = document.getElementById('reportProductSort')?.value || 'qty-desc';

  // Search nama produk
  if (searchVal) {
    list = list.filter(p => (p.name || '').toLowerCase().includes(searchVal));
  }

  // Filter margin
  if (marginFilter === 'high') {
    list = list.filter(p => {
      const profit = p.totalRevenue - p.totalCost;
      const margin = p.totalRevenue > 0 ? (profit / p.totalRevenue) * 100 : 0;
      return margin >= 35;
    });
  } else if (marginFilter === 'standard') {
    list = list.filter(p => {
      const profit = p.totalRevenue - p.totalCost;
      const margin = p.totalRevenue > 0 ? (profit / p.totalRevenue) * 100 : 0;
      return margin < 35;
    });
  }

  // Sort
  if (sortVal === 'qty-desc') {
    list.sort((a, b) => b.qty - a.qty);
  } else if (sortVal === 'omset-desc') {
    list.sort((a, b) => b.totalRevenue - a.totalRevenue);
  } else if (sortVal === 'profit-desc') {
    list.sort((a, b) => (b.totalRevenue - b.totalCost) - (a.totalRevenue - a.totalCost));
  } else if (sortVal === 'name-asc') {
    list.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  }

  if (countBadge) countBadge.textContent = `${list.length} Produk`;

  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" style="text-align:center; padding:24px; color:#97332D;">Tidak ada produk yang sesuai kriteria pencarian / filter.</td></tr>`;
    if (paginationArea) paginationArea.innerHTML = '';
    return;
  }

  const totalPages = Math.max(1, Math.ceil(list.length / reportPageSize));
  if (currentReportPage > totalPages) currentReportPage = totalPages;
  if (currentReportPage < 1) currentReportPage = 1;

  const startIndex = (currentReportPage - 1) * reportPageSize;
  const pagedList = list.slice(startIndex, startIndex + reportPageSize);

  tbody.innerHTML = pagedList.map((p, idx) => {
    const profit = p.totalRevenue - p.totalCost;
    const marginPct = p.totalRevenue > 0 ? Math.round((profit / p.totalRevenue) * 100) : 0;
    const sharePct = cachedReportTotalOmset > 0 ? ((p.totalRevenue / cachedReportTotalOmset) * 100).toFixed(1) : 0;

    return `
      <tr style="border-bottom:1px solid #FFF5D6;">
        <td style="padding:10px 12px; font-weight:700; color:#97332D;">${startIndex + idx + 1}</td>
        <td style="padding:10px 12px;">
          <strong style="color:#4A1815; font-size:0.88rem;">${p.name}</strong>
          <div style="font-size:0.75rem; color:#97332D;">Kontribusi: ${sharePct}% dari omset</div>
        </td>
        <td style="padding:10px 12px; text-align:center;">
          <span class="badge badge-primary" style="font-size:0.8rem; padding:2px 8px;">${p.qty} Pcs</span>
        </td>
        <td style="padding:10px 12px; color:#97332D;">${App.formatCurrency(p.modalPrice)}</td>
        <td style="padding:10px 12px; color:#4A1815; font-weight:600;">${App.formatCurrency(p.price)}</td>
        <td style="padding:10px 12px; font-weight:700; color:#059669;">${App.formatCurrency(p.totalRevenue)}</td>
        <td style="padding:10px 12px; font-weight:700; color:#dc2626;">${App.formatCurrency(p.totalCost)}</td>
        <td style="padding:10px 12px; font-weight:700; color:#97332D;">${App.formatCurrency(profit)}</td>
        <td style="padding:10px 12px; text-align:center;">
          <span class="badge ${marginPct >= 35 ? 'badge-success' : 'badge-amber'}" style="font-size:0.75rem;">${marginPct}%</span>
        </td>
      </tr>
    `;
  }).join('');

  renderAdminPagination('reportProductsPaginationArea', currentReportPage, totalPages, 'goToReportPage');
}

// grafik pemasukan dan pengeluaran
function renderLineChart(labels, revenueData, expenseData) {
  const canvas = document.getElementById('revenueExpenseLineChart');
  if (!canvas) return;

  // Cek apakah Chart.js tersedia dari CDN
  if (typeof Chart !== 'undefined') {
    const ctx = canvas.getContext('2d');
    if (lineChartInstance) {
      lineChartInstance.destroy();
    }

    // Gradient untuk area bawah garis hijau (pemasukan)
    const gradGreen = ctx.createLinearGradient(0, 0, 0, 300);
    gradGreen.addColorStop(0, 'rgba(16, 185, 129, 0.25)');
    gradGreen.addColorStop(1, 'rgba(16, 185, 129, 0.0)');

    // Gradient untuk area bawah garis merah (pengeluaran)
    const gradRed = ctx.createLinearGradient(0, 0, 0, 300);
    gradRed.addColorStop(0, 'rgba(239, 68, 68, 0.18)');
    gradRed.addColorStop(1, 'rgba(239, 68, 68, 0.0)');

    lineChartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Pemasukan (Omset)',
            data: revenueData,
            borderColor: '#10b981', // Garis Warna Hijau
            backgroundColor: gradGreen,
            borderWidth: 3,
            tension: 0.35,
            fill: true,
            pointBackgroundColor: '#FFF5D6',
            pointBorderColor: '#10b981',
            pointBorderWidth: 2,
            pointRadius: 4,
            pointHoverRadius: 6
          },
          {
            label: 'Pengeluaran (Modal)',
            data: expenseData,
            borderColor: '#ef4444', // Garis Warna Merah
            backgroundColor: gradRed,
            borderWidth: 3,
            tension: 0.35,
            fill: true,
            pointBackgroundColor: '#FFF5D6',
            pointBorderColor: '#ef4444',
            pointBorderWidth: 2,
            pointRadius: 4,
            pointHoverRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false
        },
        plugins: {
          legend: {
            display: false // Sudah dibuatkan custom legend badge di atas chart
          },
          tooltip: {
            backgroundColor: 'rgba(74, 24, 21, 0.9)',
            padding: 10,
            cornerRadius: 8,
            callbacks: {
              label: function(context) {
                return ` ${context.dataset.label}: ${App.formatCurrency(context.raw)}`;
              }
            }
          }
        },
        scales: {
          x: {
            grid: { color: 'rgba(226, 232, 240, 0.6)' },
            ticks: { color: '#97332D', font: { size: 11, weight: '600' } }
          },
          y: {
            grid: { color: 'rgba(226, 232, 240, 0.6)' },
            ticks: {
              color: '#97332D',
              font: { size: 11 },
              callback: function(value) {
                if (value >= 1000000) return 'Rp ' + (value / 1000000).toFixed(1) + ' jt';
                if (value >= 1000) return 'Rp ' + (value / 1000) + ' rb';
                return 'Rp ' + value;
              }
            }
          }
        }
      }
    });
  } else {
    // Fallback Renderer HTML5 Canvas jika offline / CDN tidak terhubung
    drawFallbackLineChart(canvas, labels, revenueData, expenseData);
  }
}

// grafik produk terlaris
function renderBarChart(labels, qtyData, revenueData) {
  const canvas = document.getElementById('topProductsBarChart');
  if (!canvas) return;

  if (typeof Chart !== 'undefined') {
    const ctx = canvas.getContext('2d');
    if (barChartInstance) {
      barChartInstance.destroy();
    }

    // Gradient Warna Tema Website Kriuk.in (Mulberry -> Tangerine)
    const gradTheme = ctx.createLinearGradient(0, 0, 0, 300);
    gradTheme.addColorStop(0, '#97332D'); // Mulberry
    gradTheme.addColorStop(1, '#EBA239'); // Tangerine

    barChartInstance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Jumlah Terjual (Pcs)',
            data: qtyData,
            backgroundColor: gradTheme,
            borderColor: '#7A2621',
            borderWidth: 1.5,
            borderRadius: 8,
            borderSkipped: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: 'rgba(74, 24, 21, 0.9)',
            padding: 10,
            cornerRadius: 8,
            callbacks: {
              label: function(context) {
                const idx = context.dataIndex;
                const omset = revenueData[idx] || 0;
                return [
                  ` Terjual: ${context.raw} Pcs`,
                  ` Total Omset: ${App.formatCurrency(omset)}`
                ];
              }
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: '#4A1815', font: { size: 10.5, weight: '700' } }
          },
          y: {
            grid: { color: 'rgba(151, 51, 45, 0.14)' },
            ticks: {
              color: '#97332D',
              stepSize: 1,
              font: { size: 11 },
              callback: (val) => `${val} pcs`
            }
          }
        }
      }
    });
  } else {
    // Fallback Renderer HTML5 Canvas
    drawFallbackBarChart(canvas, labels, qtyData, revenueData);
  }
}

// gambar grafik cadangan di canvas
function drawFallbackLineChart(canvas, labels, revData, expData) {
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const w = rect.width || 420;
  const h = 320;

  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);

  ctx.clearRect(0, 0, w, h);

  const paddingLeft = 65;
  const paddingBottom = 40;
  const paddingTop = 20;
  const paddingRight = 20;
  const chartW = w - paddingLeft - paddingRight;
  const chartH = h - paddingTop - paddingBottom;

  const maxVal = Math.max(...revData, ...expData, 100000);
  const ceilMax = Math.ceil(maxVal * 1.15);

  // Grid horizontal
  ctx.strokeStyle = 'rgba(151, 51, 45, 0.18)';
  ctx.lineWidth = 1;
  ctx.fillStyle = '#97332D';
  ctx.font = '10px sans-serif';

  const steps = 4;
  for (let i = 0; i <= steps; i++) {
    const yVal = Math.round((ceilMax / steps) * i);
    const y = paddingTop + chartH - (chartH * (i / steps));
    ctx.beginPath();
    ctx.moveTo(paddingLeft, y);
    ctx.lineTo(paddingLeft + chartW, y);
    ctx.stroke();
    ctx.fillText('Rp ' + (yVal >= 1000000 ? (yVal / 1000000).toFixed(1) + ' jt' : (yVal / 1000) + ' rb'), 6, y + 3);
  }

  const count = labels.length;
  const stepX = count > 1 ? chartW / (count - 1) : chartW / 2;

  // Draw Line Helper
  function drawLine(data, strokeColor, fillColor) {
    ctx.beginPath();
    data.forEach((val, i) => {
      const x = count > 1 ? paddingLeft + (i * stepX) : paddingLeft + (chartW / 2);
      const y = paddingTop + chartH - ((val / ceilMax) * chartH);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Titik lingkaran
    data.forEach((val, i) => {
      const x = count > 1 ? paddingLeft + (i * stepX) : paddingLeft + (chartW / 2);
      const y = paddingTop + chartH - ((val / ceilMax) * chartH);
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#FFF5D6';
      ctx.fill();
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    });
  }

  // Gambar Garis Pemasukan (Hijau) & Pengeluaran (Merah)
  drawLine(revData, '#10b981', 'rgba(16, 185, 129, 0.15)');
  drawLine(expData, '#ef4444', 'rgba(239, 68, 68, 0.15)');

  // Label X
  ctx.fillStyle = '#97332D';
  ctx.textAlign = 'center';
  labels.forEach((l, i) => {
    const x = count > 1 ? paddingLeft + (i * stepX) : paddingLeft + (chartW / 2);
    ctx.fillText(l, x, h - 14);
  });
}

function drawFallbackBarChart(canvas, labels, qtyData, revData) {
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const w = rect.width || 420;
  const h = 320;

  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);

  ctx.clearRect(0, 0, w, h);

  const paddingLeft = 45;
  const paddingBottom = 40;
  const paddingTop = 25;
  const paddingRight = 20;
  const chartW = w - paddingLeft - paddingRight;
  const chartH = h - paddingTop - paddingBottom;

  const maxQty = Math.max(...qtyData, 5);
  const ceilMax = Math.ceil(maxQty * 1.2);

  // Grid
  ctx.strokeStyle = 'rgba(151, 51, 45, 0.18)';
  ctx.lineWidth = 1;
  ctx.fillStyle = '#97332D';
  ctx.font = '10px sans-serif';

  const steps = 4;
  for (let i = 0; i <= steps; i++) {
    const qVal = Math.round((ceilMax / steps) * i);
    const y = paddingTop + chartH - (chartH * (i / steps));
    ctx.beginPath();
    ctx.moveTo(paddingLeft, y);
    ctx.lineTo(paddingLeft + chartW, y);
    ctx.stroke();
    ctx.fillText(`${qVal} pcs`, 6, y + 3);
  }

  const count = labels.length;
  if (count === 0) return;
  const slotW = chartW / count;
  const barW = Math.min(slotW * 0.55, 46);

  labels.forEach((l, i) => {
    const qty = qtyData[i] || 0;
    const barH = (qty / ceilMax) * chartH;
    const x = paddingLeft + (i * slotW) + ((slotW - barW) / 2);
    const y = paddingTop + chartH - barH;

    // Warna Tema Website Kriuk.in (Mulberry -> Tangerine)
    const barGrad = ctx.createLinearGradient(0, y, 0, paddingTop + chartH);
    barGrad.addColorStop(0, '#97332D');
    barGrad.addColorStop(1, '#EBA239');
    ctx.fillStyle = barGrad;
    ctx.beginPath();
    ctx.roundRect(x, y, barW, barH, [6, 6, 0, 0]);
    ctx.fill();

    // Teks Nilai di Atas Bar
    ctx.fillStyle = '#7A2621';
    ctx.textAlign = 'center';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(`${qty}`, x + (barW / 2), y - 6);

    // Label Nama Produk
    ctx.fillStyle = '#4A1815';
    ctx.font = '10px sans-serif';
    ctx.fillText(l, x + (barW / 2), h - 14);
  });
}

// cetak laporan
function printReport() {
  // Pastikan tanggal cetak terisi
  const printDateEl = document.getElementById('printReportDate');
  if (printDateEl) {
    printDateEl.textContent = `Dicetak pada: ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })} WIB`;
  }
  window.print();
}

// ekspor laporan ke csv
function exportReportCSV() {
  if (!currentReportSummary) return;

  const pStats = currentReportSummary.productStats || {};
  const sorted = Object.values(pStats).sort((a, b) => b.qty - a.qty);

  let csv = "\uFEFF"; // Byte Order Mark untuk UTF-8 di Excel
  csv += "LAPORAN PENJUALAN TOKO KRIUK.IN\r\n";
  csv += `Periode;${currentReportSummary.period}\r\n`;
  csv += `Tanggal Ekspor;${new Date().toLocaleString('id-ID')}\r\n\r\n`;

  csv += "RINGKASAN FINANSIAL\r\n";
  csv += `Total Pemasukan (Omset);${currentReportSummary.totalOmset}\r\n`;
  csv += `Total Pengeluaran (Modal);${currentReportSummary.totalModal}\r\n`;
  csv += `Laba Bersih;${currentReportSummary.totalProfit}\r\n`;
  csv += `Total Produk Terjual;${currentReportSummary.totalQty} Pcs\r\n`;
  csv += `Total Transaksi Selesai;${currentReportSummary.totalOrders}\r\n\r\n`;

  csv += "RINCIAN PRODUK TERLARIS\r\n";
  csv += "No;Nama Produk;Terjual (Pcs);Modal Satuan (IDR);Harga Jual (IDR);Total Omset (IDR);Total Modal (IDR);Laba Bersih (IDR);Margin (%)\r\n";

  sorted.forEach((p, idx) => {
    const profit = p.totalRevenue - p.totalCost;
    const margin = p.totalRevenue > 0 ? Math.round((profit / p.totalRevenue) * 100) : 0;
    csv += `${idx + 1};"${p.name}";${p.qty};${p.modalPrice};${p.price};${p.totalRevenue};${p.totalCost};${profit};${margin}%\r\n`;
  });

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const cleanPeriod = currentReportSummary.period.replace(/[^a-zA-Z0-9]/g, '_');
  a.href = url;
  a.download = `Laporan_Kriuk_in_${cleanPeriod}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  App.showToast('Ekspor Berhasil', 'Data laporan penjualan telah diunduh.', 'success');
}

function loadDashboardStats() {
  ensureInitialHistoricalOrders();
  const orders = JSON.parse(localStorage.getItem('kriuk_orders') || '[]');
  const products = JSON.parse(localStorage.getItem('kriuk_products') || '[]');
  document.getElementById('adminTotalOrdersKpi').textContent = orders.length;
  document.getElementById('adminTotalProdsKpi').textContent = products.length;

  // Inisialisasi grafik laporan dengan filter awal
  applyReportFilter();

  // Muat daftar pesanan di dashboard
  loadDashboardOrders();
}

// paginasi dan filter tabel admin
let currentOrdersPage = 1;
const ordersPageSize = 10;
let currentAdminProductsPage = 1;
const adminProductsPageSize = 10;
let currentDashboardOrdersPage = 1;
const dashboardOrdersPageSize = 10;
let currentAdminProfilesPage = 1;
const adminProfilesPageSize = 10;
let currentAdminRatingsPage = 1;
const adminRatingsPageSize = 10;

function goToOrdersPage(page) {
  currentOrdersPage = page;
  loadAdminOrders();
}

function goToAdminProductsPage(page) {
  currentAdminProductsPage = page;
  loadAdminProducts();
}

function goToDashboardOrdersPage(page) {
  currentDashboardOrdersPage = page;
  loadDashboardOrders();
}

function goToAdminProfilesPage(page) {
  currentAdminProfilesPage = page;
  loadAdminProfiles();
}

function goToAdminRatingsPage(page) {
  currentAdminRatingsPage = page;
  loadAdminRatings();
}

function handleOrdersFilterChange() {
  currentOrdersPage = 1;
  loadAdminOrders();
}

function handleAdminProductsFilterChange() {
  currentAdminProductsPage = 1;
  loadAdminProducts();
}

function handleDashboardOrdersFilterChange() {
  currentDashboardOrdersPage = 1;
  loadDashboardOrders();
}

function handleAdminProfilesFilterChange() {
  currentAdminProfilesPage = 1;
  loadAdminProfiles();
}

function handleAdminRatingsFilterChange() {
  currentAdminRatingsPage = 1;
  loadAdminRatings();
}

function renderAdminPagination(containerId, currentPage, totalPages, goToPageFnName) {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (totalPages <= 1) {
    container.innerHTML = `
      <div class="pagination-container" style="margin-top:20px; margin-bottom:6px;">
        <div class="pagination-pill">
          <button type="button" class="page-btn active">1</button>
        </div>
      </div>
    `;
    return;
  }

  const getRange = (curr, total) => {
    if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
    const res = [];
    if (curr <= 3) {
      res.push(1, 2, 3, '...', total);
    } else if (curr >= total - 2) {
      res.push(1, '...', total - 2, total - 1, total);
    } else {
      res.push(1, '...', curr - 1, curr, curr + 1, '...', total);
    }
    return res;
  };

  const items = getRange(currentPage, totalPages);

  let html = `
    <button type="button" class="page-btn page-nav-arrow ${currentPage === 1 ? 'disabled' : ''}" 
      onclick="${goToPageFnName}(${currentPage - 1})" 
      ${currentPage === 1 ? 'disabled' : ''} 
      title="Halaman Sebelumnya">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
        <path d="m15 18-6-6 6-6"/>
      </svg>
    </button>
  `;

  items.forEach(it => {
    if (it === '...') {
      html += `<span class="page-dots">...</span>`;
    } else {
      const isActive = it === currentPage;
      html += `
        <button type="button" class="page-btn ${isActive ? 'active' : ''}" onclick="${goToPageFnName}(${it})">
          ${it}
        </button>
      `;
    }
  });

  html += `
    <button type="button" class="page-btn page-nav-arrow ${currentPage === totalPages ? 'disabled' : ''}" 
      onclick="${goToPageFnName}(${currentPage + 1})" 
      ${currentPage === totalPages ? 'disabled' : ''} 
      title="Halaman Berikutnya">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
        <path d="m9 18 6-6-6-6"/>
      </svg>
    </button>
  `;

  container.innerHTML = `
    <div class="pagination-container" style="margin-top:20px; margin-bottom:6px;">
      <div class="pagination-pill">
        ${html}
      </div>
    </div>
  `;
}

// tabel pesanan dashboard
function loadDashboardOrders() {
  const container = document.getElementById('dashboardOrdersTableContainer');
  const paginationArea = document.getElementById('dashboardOrdersPaginationArea');
  const countBadge = document.getElementById('dashboardOrdersCountBadge');
  if (!container) return;

  let orders = JSON.parse(localStorage.getItem('kriuk_orders') || '[]');

  const searchVal = (document.getElementById('dashboardOrdersSearch')?.value || '').trim().toLowerCase();
  const statusFilter = document.getElementById('dashboardOrdersFilterStatus')?.value || 'all';
  const sortVal = document.getElementById('dashboardOrdersSort')?.value || 'newest';

  if (searchVal) {
    orders = orders.filter(o =>
      (o.orderId || '').toLowerCase().includes(searchVal) ||
      (o.recipient || '').toLowerCase().includes(searchVal) ||
      (o.phone || '').toLowerCase().includes(searchVal) ||
      (o.items || []).some(it => (it.name || '').toLowerCase().includes(searchVal))
    );
  }

  if (statusFilter !== 'all') {
    orders = orders.filter(o => o.status === statusFilter);
  }

  if (sortVal === 'newest') {
    orders.sort((a, b) => new Date(b.timestamp || b.date || 0) - new Date(a.timestamp || a.date || 0));
  } else if (sortVal === 'oldest') {
    orders.sort((a, b) => new Date(a.timestamp || a.date || 0) - new Date(b.timestamp || b.date || 0));
  } else if (sortVal === 'total-desc') {
    orders.sort((a, b) => (b.total || 0) - (a.total || 0));
  } else if (sortVal === 'total-asc') {
    orders.sort((a, b) => (a.total || 0) - (b.total || 0));
  }

  if (countBadge) countBadge.textContent = `${orders.length} Pesanan`;

  if (orders.length === 0) {
    container.innerHTML = `<p style="color:#97332D; text-align:center; padding:30px;">Tidak ada pesanan yang sesuai pencarian / filter.</p>`;
    if (paginationArea) paginationArea.innerHTML = '';
    return;
  }

  const totalPages = Math.max(1, Math.ceil(orders.length / dashboardOrdersPageSize));
  if (currentDashboardOrdersPage > totalPages) currentDashboardOrdersPage = totalPages;
  if (currentDashboardOrdersPage < 1) currentDashboardOrdersPage = 1;

  const startIndex = (currentDashboardOrdersPage - 1) * dashboardOrdersPageSize;
  const pagedOrders = orders.slice(startIndex, startIndex + dashboardOrdersPageSize);

  container.innerHTML = `
    <table class="table-modern" style="width:100%; border-collapse:collapse; font-size:0.86rem;">
      <thead>
        <tr style="border-bottom:2px solid rgba(151, 51, 45, 0.18); color:#97332D; text-align:left;">
          <th style="padding:10px; width:45px;">NO.</th>
          <th style="padding:10px;">NO. PESANAN</th>
          <th style="padding:10px;">PEMBELI</th>
          <th style="padding:10px;">PRODUK &amp; JUMLAH</th>
          <th style="padding:10px;">TOTAL</th>
          <th style="padding:10px;">STATUS SAAT INI</th>
          <th style="padding:10px;">UBAH STATUS</th>
        </tr>
      </thead>
      <tbody>
        ${pagedOrders.map((o, idx) => {
          const orderItems = Array.isArray(o.items) ? o.items : [];
          const totalQty = orderItems.reduce((sum, it) => sum + (parseInt(it.qty, 10) || 0), 0);
          const itemsSummaryHtml = orderItems.length > 0
            ? orderItems.map(it => `<div style="margin-bottom:3px; line-height:1.35;"><span style="font-weight:600; color:#4A1815;">${escapeAdminHtml(it.name || 'Produk')}</span> <span style="color:#97332D; font-weight:700;">×${it.qty || 1}</span></div>`).join('')
            : '<span style="color:#97332D;">-</span>';
          return `
          <tr style="border-bottom:1px solid #FFF5D6; vertical-align:top;">
            <td style="padding:12px 10px; font-weight:700; color:#97332D;">${startIndex + idx + 1}</td>
            <td style="padding:12px 10px;"><strong>${o.orderId}</strong><div style="font-size:0.75rem; color:#97332D;">${o.date}</div></td>
            <td style="padding:12px 10px;">${o.recipient || 'Pelanggan'}<div style="font-size:0.75rem; color:#97332D;">${o.phone || ''}</div></td>
            <td style="padding:12px 10px; font-size:0.82rem; max-width:260px;">
              ${itemsSummaryHtml}
              <div style="font-size:0.74rem; color:#97332D; margin-top:4px;">Total item: ${totalQty} pcs</div>
            </td>
            <td style="padding:12px 10px;"><strong>${App.formatCurrency(o.total)}</strong></td>
            <td style="padding:12px 10px;"><span class="badge ${o.status === 'Pesanan Tiba' ? 'badge-success' : (o.status === 'Menuju Lokasi' ? 'badge-primary' : 'badge-amber')}">${o.status}</span></td>
            <td style="padding:12px 10px;">
              <select onchange="updateAdminOrderStatus('${o.orderId}', this.value)" style="padding:4px 8px; border-radius:6px; border:1px solid rgba(151, 51, 45, 0.25); font-size:0.8rem; font-weight:600; cursor:pointer;">
                <option value="Pesanan Diproses" ${o.status === 'Pesanan Diproses' ? 'selected' : ''}>Pesanan Diproses</option>
                <option value="Menuju Lokasi" ${o.status === 'Menuju Lokasi' ? 'selected' : ''}>Menuju Lokasi</option>
                <option value="Pesanan Tiba" ${o.status === 'Pesanan Tiba' ? 'selected' : ''}>Pesanan Tiba</option>
              </select>
            </td>
          </tr>
        `;
        }).join('')}
      </tbody>
    </table>
  `;

  renderAdminPagination('dashboardOrdersPaginationArea', currentDashboardOrdersPage, totalPages, 'goToDashboardOrdersPage');
}

// tabel kelola pesanan
function loadAdminOrders() {
  const container = document.getElementById('adminOrdersTableContainer');
  const paginationArea = document.getElementById('adminOrdersPaginationArea');
  const countBadge = document.getElementById('adminOrdersCountBadge');
  let orders = JSON.parse(localStorage.getItem('kriuk_orders') || '[]');

  const searchVal = (document.getElementById('adminOrdersSearch')?.value || '').trim().toLowerCase();
  const statusFilter = document.getElementById('adminOrdersFilterStatus')?.value || 'all';
  const sortVal = document.getElementById('adminOrdersSort')?.value || 'newest';

  if (searchVal) {
    orders = orders.filter(o =>
      (o.orderId || '').toLowerCase().includes(searchVal) ||
      (o.recipient || '').toLowerCase().includes(searchVal) ||
      (o.phone || '').toLowerCase().includes(searchVal) ||
      (o.items || []).some(it => (it.name || '').toLowerCase().includes(searchVal))
    );
  }

  if (statusFilter !== 'all') {
    orders = orders.filter(o => o.status === statusFilter);
  }

  if (sortVal === 'newest') {
    orders.sort((a, b) => new Date(b.timestamp || b.date || 0) - new Date(a.timestamp || a.date || 0));
  } else if (sortVal === 'oldest') {
    orders.sort((a, b) => new Date(a.timestamp || a.date || 0) - new Date(b.timestamp || b.date || 0));
  } else if (sortVal === 'total-desc') {
    orders.sort((a, b) => (b.total || 0) - (a.total || 0));
  } else if (sortVal === 'total-asc') {
    orders.sort((a, b) => (a.total || 0) - (b.total || 0));
  }

  if (countBadge) countBadge.textContent = `${orders.length} Pesanan`;

  if (orders.length === 0) {
    container.innerHTML = `<p style="color:#97332D; text-align:center; padding:30px;">Tidak ada pesanan yang sesuai pencarian / filter.</p>`;
    if (paginationArea) paginationArea.innerHTML = '';
    return;
  }

  const totalPages = Math.max(1, Math.ceil(orders.length / ordersPageSize));
  if (currentOrdersPage > totalPages) currentOrdersPage = totalPages;
  if (currentOrdersPage < 1) currentOrdersPage = 1;

  const startIndex = (currentOrdersPage - 1) * ordersPageSize;
  const pagedOrders = orders.slice(startIndex, startIndex + ordersPageSize);

  container.innerHTML = `
    <table class="table-modern" style="width:100%; border-collapse:collapse; font-size:0.86rem;">
      <thead>
        <tr style="border-bottom:2px solid rgba(151, 51, 45, 0.18); color:#97332D; text-align:left;">
          <th style="padding:10px; width:45px;">NO.</th>
          <th style="padding:10px;">NO. PESANAN</th>
          <th style="padding:10px;">PEMBELI</th>
          <th style="padding:10px;">PRODUK &amp; JUMLAH</th>
          <th style="padding:10px;">TOTAL</th>
          <th style="padding:10px;">STATUS SAAT INI</th>
          <th style="padding:10px;">UBAH STATUS</th>
        </tr>
      </thead>
      <tbody>
        ${pagedOrders.map((o, idx) => {
          const orderItems = Array.isArray(o.items) ? o.items : [];
          const totalQty = orderItems.reduce((sum, it) => sum + (parseInt(it.qty, 10) || 0), 0);
          const itemsSummaryHtml = orderItems.length > 0
            ? orderItems.map(it => `<div style="margin-bottom:3px; line-height:1.35;"><span style="font-weight:600; color:#4A1815;">${escapeAdminHtml(it.name || 'Produk')}</span> <span style="color:#97332D; font-weight:700;">×${it.qty || 1}</span></div>`).join('')
            : '<span style="color:#97332D;">-</span>';
          return `
          <tr style="border-bottom:1px solid #FFF5D6; vertical-align:top;">
            <td style="padding:12px 10px; font-weight:700; color:#97332D;">${startIndex + idx + 1}</td>
            <td style="padding:12px 10px;"><strong>${o.orderId}</strong><div style="font-size:0.75rem; color:#97332D;">${o.date}</div></td>
            <td style="padding:12px 10px;">${o.recipient || 'Pelanggan'}<div style="font-size:0.75rem; color:#97332D;">${o.phone || ''}</div></td>
            <td style="padding:12px 10px; font-size:0.82rem; max-width:260px;">
              ${itemsSummaryHtml}
              <div style="font-size:0.74rem; color:#97332D; margin-top:4px;">Total item: ${totalQty} pcs</div>
            </td>
            <td style="padding:12px 10px;"><strong>${App.formatCurrency(o.total)}</strong></td>
            <td style="padding:12px 10px;"><span class="badge ${o.status === 'Pesanan Tiba' ? 'badge-success' : (o.status === 'Menuju Lokasi' ? 'badge-primary' : 'badge-amber')}">${o.status}</span></td>
            <td style="padding:12px 10px;">
              <select onchange="updateAdminOrderStatus('${o.orderId}', this.value)" style="padding:4px 8px; border-radius:6px; border:1px solid rgba(151, 51, 45, 0.25); font-size:0.8rem; font-weight:600; cursor:pointer;">
                <option value="Pesanan Diproses" ${o.status === 'Pesanan Diproses' ? 'selected' : ''}>Pesanan Diproses</option>
                <option value="Menuju Lokasi" ${o.status === 'Menuju Lokasi' ? 'selected' : ''}>Menuju Lokasi</option>
                <option value="Pesanan Tiba" ${o.status === 'Pesanan Tiba' ? 'selected' : ''}>Pesanan Tiba</option>
              </select>
            </td>
          </tr>
        `;
        }).join('')}
      </tbody>
    </table>
  `;

  renderAdminPagination('adminOrdersPaginationArea', currentOrdersPage, totalPages, 'goToOrdersPage');
}

function updateAdminOrderStatus(orderId, newStatus) {
  App.updateOrderStatus(orderId, newStatus);
  App.showToast('Status Diperbarui', `Pesanan ${orderId} diubah menjadi ${newStatus}.`, 'success');
  loadAdminOrders();
  loadDashboardOrders();
}

// tabel katalog produk
function loadAdminProducts() {
  const tbody = document.getElementById('adminProductsTableBody');
  const paginationArea = document.getElementById('adminProductsPaginationArea');
  const countBadge = document.getElementById('adminProductsCountBadge');
  let products = JSON.parse(localStorage.getItem('kriuk_products') || '[]');

  const searchVal = (document.getElementById('adminProductsSearch')?.value || '').trim().toLowerCase();
  const filterCat = document.getElementById('adminProductsFilterCat')?.value || 'all';
  const sortVal = document.getElementById('adminProductsSort')?.value || 'name-asc';

  if (searchVal) {
    products = products.filter(p =>
      (p.name || '').toLowerCase().includes(searchVal) ||
      (p.category || '').toLowerCase().includes(searchVal) ||
      (p.description || '').toLowerCase().includes(searchVal) ||
      (p.badge || '').toLowerCase().includes(searchVal)
    );
  }

  if (filterCat !== 'all') {
    products = products.filter(p => p.category === filterCat || p.categorySlug === filterCat);
  }

  if (sortVal === 'name-asc') {
    products.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  } else if (sortVal === 'name-desc') {
    products.sort((a, b) => (b.name || '').localeCompare(a.name || ''));
  } else if (sortVal === 'price-asc') {
    products.sort((a, b) => (a.price || 0) - (b.price || 0));
  } else if (sortVal === 'price-desc') {
    products.sort((a, b) => (b.price || 0) - (a.price || 0));
  } else if (sortVal === 'rating-desc') {
    products.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  }

  if (countBadge) countBadge.textContent = `${products.length} Produk`;

  if (products.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:30px; color:#97332D;">Tidak ada produk yang sesuai kriteria pencarian / filter.</td></tr>`;
    if (paginationArea) paginationArea.innerHTML = '';
    return;
  }

  const totalPages = Math.max(1, Math.ceil(products.length / adminProductsPageSize));
  if (currentAdminProductsPage > totalPages) currentAdminProductsPage = totalPages;
  if (currentAdminProductsPage < 1) currentAdminProductsPage = 1;

  const startIndex = (currentAdminProductsPage - 1) * adminProductsPageSize;
  const pagedProducts = products.slice(startIndex, startIndex + adminProductsPageSize);

  tbody.innerHTML = pagedProducts.map((product, idx) => {
    const rawImgSrc = (product.image && !product.image.startsWith('images/produk-')) 
      ? product.image 
      : ((product.images && product.images[0] && !product.images[0].startsWith('images/produk-')) 
          ? product.images[0] 
          : (window.App ? App.getProductImage(product) : (product.image || '../images/produk-1.png')));
    const imgSrc = window.App ? App.resolveAssetPath(rawImgSrc) : rawImgSrc;
    const photoCount = Array.isArray(product.images) && product.images.length > 0 ? product.images.length : (product.image ? 1 : 0);
    const photoBadge = photoCount > 1 ? `<span style="font-size:0.7rem; background:#e0e7ff; color:#3730a3; padding:1px 6px; border-radius:4px; margin-left:6px; font-weight:600;">${photoCount} Foto</span>` : '';
    const labelBadge = product.badge ? `<span style="font-size:0.68rem; background:#fef3c7; color:#92400e; border:1px solid #fde68a; padding:1px 6px; border-radius:4px; margin-left:6px; font-weight:700;">${product.badge}</span>` : '';

    return `
      <tr style="border-bottom:1px solid #FFF5D6;">
        <td style="padding:10px; font-weight:700; color:#97332D;">${startIndex + idx + 1}</td>
        <td style="padding:10px;">
          <div style="display:flex; align-items:center; gap:10px;">
            <img src="${imgSrc}" style="width:40px; height:40px; border-radius:8px; object-fit:cover; border:1px solid rgba(151, 51, 45, 0.25);" onerror="this.onerror=null; this.src='../images/produk-1.png';">
            <div>
              <div style="display:flex; align-items:center; flex-wrap:wrap; gap:4px;">
                <strong style="color:#4A1815; font-size:0.88rem;">${product.name}</strong>
                ${labelBadge}
                ${photoBadge}
              </div>
              <div style="font-size:0.75rem; color:#97332D;">${product.weight || '200 gram'}</div>
            </div>
          </div>
        </td>
        <td style="padding:10px; font-size:0.84rem;">${product.category || '-'}</td>
        <td style="padding:10px;"><strong>${App.formatCurrency(product.price)}</strong></td>
        <td style="padding:10px; font-size:0.84rem;">★ ${product.rating || 4.9}</td>
        <td style="padding:10px; white-space:nowrap;">
          <button onclick="openEditProductModal(${product.id})" class="btn btn-sm btn-outline" style="font-size:0.75rem; padding:4px 10px; margin-right:6px; color:#97332D; border-color:#97332D;">Edit</button>
          <button onclick="deleteAdminProduct(${product.id})" class="btn btn-sm btn-danger-soft" style="font-size:0.75rem; padding:4px 8px;">Hapus</button>
        </td>
      </tr>
    `;
  }).join('');

  renderAdminPagination('adminProductsPaginationArea', currentAdminProductsPage, totalPages, 'goToAdminProductsPage');
}

// hapus produk
function deleteAdminProduct(id) {
  if (confirm('Hapus produk ini dari katalog?')) {
    let products = JSON.parse(localStorage.getItem('kriuk_products') || '[]');
    products = products.filter(p => p.id !== id);
    localStorage.setItem('kriuk_products', JSON.stringify(products));
    loadAdminProducts();
    loadDashboardStats();
    App.showToast('Dihapus', 'Produk berhasil dihapus dari katalog.', 'info');
  }
}

// upload foto produk

let isProcessingPhoto = false;

function processImageFileToDataUrl(file, callback) {
  if (!file.type || !file.type.startsWith('image/')) {
    App.showToast('Format Tidak Didukung', 'Silakan pilih file gambar (JPG, PNG, atau WEBP).', 'warning');
    return;
  }

  if (file.size > 10 * 1024 * 1024) {
    App.showToast('Ukuran Terlalu Besar', 'Ukuran foto maksimal 10 MB.', 'warning');
    return;
  }

  isProcessingPhoto = true;

  const reader = new FileReader();
  reader.onerror = function() {
    isProcessingPhoto = false;
    App.showToast('Gagal Membaca Foto', 'Terjadi kesalahan saat membaca file gambar.', 'error');
  };

  reader.onload = function(evt) {
    const img = new Image();
    img.onerror = function() {
      isProcessingPhoto = false;
      App.showToast('Foto Tidak Valid', 'File gambar rusak atau tidak dapat diproses.', 'error');
    };

    img.onload = function() {
      try {
        const maxDim = 800;
        let targetW = img.naturalWidth || img.width;
        let targetH = img.naturalHeight || img.height;

        if (targetW > maxDim || targetH > maxDim) {
          if (targetW >= targetH) {
            targetH = Math.round((targetH * maxDim) / targetW);
            targetW = maxDim;
          } else {
            targetW = Math.round((targetW * maxDim) / targetH);
            targetH = maxDim;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, targetW, targetH);

        let dataUrl = canvas.toDataURL('image/webp', 0.85);
        if (!dataUrl.startsWith('data:image/webp')) {
          ctx.fillStyle = '#FFF5D6';
          ctx.fillRect(0, 0, targetW, targetH);
          ctx.drawImage(img, 0, 0, targetW, targetH);
          dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        }

        callback(dataUrl);
      } catch (err) {
        App.showToast('Gagal Mengoptimalkan Foto', 'Tidak dapat mengonversi foto produk.', 'error');
      } finally {
        isProcessingPhoto = false;
      }
    };

    img.src = evt.target.result;
  };

  reader.readAsDataURL(file);
}

// tambah produk
let newProductPhotos = [null, null, null];

function renderNewProductSlots() {
  const slotLabels = ['Foto 1 (Utama)', 'Foto 2', 'Foto 3'];
  const slotSubs = ['Foto Utama', 'Detail/Kemasan', 'Tekstur/Penyajian'];

  for (let i = 0; i < 3; i++) {
    const slotEl = document.getElementById(`newProdSlot_${i}`);
    if (!slotEl) continue;
    const photo = newProductPhotos[i];

    if (photo) {
      slotEl.className = 'photo-slot-card has-photo';
      slotEl.innerHTML = `
        <span class="photo-slot-badge">${slotLabels[i]}</span>
        <img src="${window.App ? App.resolveAssetPath(photo) : photo}" class="slot-img" alt="${slotLabels[i]}">
        <div class="photo-slot-overlay">
          <button type="button" class="photo-slot-btn" onclick="event.stopPropagation(); triggerNewProdSlotInput(${i})">Ganti</button>
          <button type="button" class="photo-slot-btn btn-slot-del" onclick="event.stopPropagation(); removeNewProdSlotPhoto(${i})">Hapus</button>
        </div>
      `;
    } else {
      slotEl.className = 'photo-slot-card';
      slotEl.innerHTML = `
        <span class="photo-slot-badge">${slotLabels[i]}</span>
        <div class="photo-slot-empty-content">
          <div class="photo-slot-empty-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>
            </svg>
          </div>
          <div class="photo-slot-empty-title">+ Upload</div>
          <div class="photo-slot-empty-sub">${slotSubs[i]}</div>
        </div>
      `;
    }
  }
}

function triggerNewProdSlotInput(index) {
  const input = document.getElementById(`newProdPhotoInput_${index}`);
  if (input) input.click();
}

function handleNewProductSlotPhotoChange(e, index) {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  processImageFileToDataUrl(file, function(dataUrl) {
    newProductPhotos[index] = dataUrl;
    renderNewProductSlots();
  });
  e.target.value = '';
}

function removeNewProdSlotPhoto(index) {
  newProductPhotos[index] = null;
  const input = document.getElementById(`newProdPhotoInput_${index}`);
  if (input) input.value = '';
  renderNewProductSlots();
}

function clearNewProductPhotos() {
  newProductPhotos = [null, null, null];
  for (let i = 0; i < 3; i++) {
    const input = document.getElementById(`newProdPhotoInput_${i}`);
    if (input) input.value = '';
  }
  renderNewProductSlots();
}

function openAddProductModal() {
  refreshAdminCategorySelects();
  document.getElementById('newProdName').value = '';
  document.getElementById('newProdCategory').selectedIndex = 0;
  document.getElementById('newProdPrice').value = '';
  document.getElementById('newProdWeight').value = '200 gram';
  document.getElementById('newProdBadge').value = 'PRODUK BARU';
  document.getElementById('newProdDesc').value = '';
  clearNewProductPhotos();
  document.getElementById('addProductModal').classList.add('active');
}

function closeAddProductModal() {
  document.getElementById('addProductModal').classList.remove('active');
}

function handleCreateProductSubmit(e) {
  e.preventDefault();
  if (isProcessingPhoto) {
    App.showToast('Sedang Memproses Foto', 'Mohon tunggu sebentar hingga foto selesai dioptimalkan.', 'warning');
    return;
  }

  const name = document.getElementById('newProdName').value.trim();
  const catVal = document.getElementById('newProdCategory').value.split('|');
  const parsedPrice = parseInt(document.getElementById('newProdPrice').value, 10);
  const price = Number.isNaN(parsedPrice) ? 25000 : parsedPrice;
  const weight = document.getElementById('newProdWeight').value.trim() || '200 gram';
  const badge = document.getElementById('newProdBadge').value.trim() || 'PRODUK BARU';
  const desc = document.getElementById('newProdDesc').value.trim() || 'Keripik renyah gurih pilihan.';

  const validPhotos = newProductPhotos.filter(Boolean);
  const primaryImage = validPhotos.length > 0 ? validPhotos[0] : null;

  const products = JSON.parse(localStorage.getItem('kriuk_products') || '[]');
  products.push({
    id: Date.now(),
    name: name,
    category: catVal[0],
    categorySlug: catVal[1],
    price: price,
    rating: 5.0,
    reviewsCount: 1,
    weight: weight,
    sold: "Baru",
    badge: badge,
    image: primaryImage,
    images: validPhotos.length > 0 ? validPhotos : (primaryImage ? [primaryImage] : []),
    description: desc,
    taste: "Gurih Renyah Autentik"
  });

  try {
    localStorage.setItem('kriuk_products', JSON.stringify(products));
  } catch (err) {
    App.showToast('Penyimpanan Penuh', 'Gagal menyimpan karena kapasitas penyimpanan browser penuh. Hapus foto atau gunakan file lebih kecil.', 'error');
    return;
  }

  clearNewProductPhotos();
  closeAddProductModal();
  loadAdminProducts();
  loadDashboardStats();
  App.showToast('Produk Ditambahkan', `${name} berhasil ditambahkan ke katalog!`, 'success');
}

// edit produk
let editProductPhotos = [null, null, null];

function renderEditProductSlots() {
  const slotLabels = ['Foto 1 (Utama)', 'Foto 2', 'Foto 3'];
  const slotSubs = ['Foto Utama', 'Detail/Kemasan', 'Tekstur/Penyajian'];

  for (let i = 0; i < 3; i++) {
    const slotEl = document.getElementById(`editProdSlot_${i}`);
    if (!slotEl) continue;
    const photo = editProductPhotos[i];

    if (photo) {
      slotEl.className = 'photo-slot-card has-photo';
      slotEl.innerHTML = `
        <span class="photo-slot-badge">${slotLabels[i]}</span>
        <img src="${window.App ? App.resolveAssetPath(photo) : photo}" class="slot-img" alt="${slotLabels[i]}" onerror="this.onerror=null; this.src='../images/produk-1.png';">
        <div class="photo-slot-overlay">
          <button type="button" class="photo-slot-btn" onclick="event.stopPropagation(); triggerEditProdSlotInput(${i})">Ganti</button>
          <button type="button" class="photo-slot-btn btn-slot-del" onclick="event.stopPropagation(); removeEditProdSlotPhoto(${i})">Hapus</button>
        </div>
      `;
    } else {
      slotEl.className = 'photo-slot-card';
      slotEl.innerHTML = `
        <span class="photo-slot-badge">${slotLabels[i]}</span>
        <div class="photo-slot-empty-content">
          <div class="photo-slot-empty-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>
            </svg>
          </div>
          <div class="photo-slot-empty-title">+ Upload</div>
          <div class="photo-slot-empty-sub">${slotSubs[i]}</div>
        </div>
      `;
    }
  }
}

function triggerEditProdSlotInput(index) {
  const input = document.getElementById(`editProdPhotoInput_${index}`);
  if (input) input.click();
}

function handleEditProductSlotPhotoChange(e, index) {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  processImageFileToDataUrl(file, function(dataUrl) {
    editProductPhotos[index] = dataUrl;
    renderEditProductSlots();
  });
  e.target.value = '';
}

function removeEditProdSlotPhoto(index) {
  editProductPhotos[index] = null;
  const input = document.getElementById(`editProdPhotoInput_${index}`);
  if (input) input.value = '';
  renderEditProductSlots();
}

function openEditProductModal(productId) {
  const products = JSON.parse(localStorage.getItem('kriuk_products') || '[]');
  const product = products.find(p => p.id === parseInt(productId, 10));
  if (!product) {
    App.showToast('Produk Tidak Ditemukan', 'Data produk tidak ditemukan.', 'error');
    return;
  }

  document.getElementById('editProdId').value = product.id;
  document.getElementById('editProdName').value = product.name || '';
  document.getElementById('editProdPrice').value = product.price || 0;
  document.getElementById('editProdBadge').value = product.badge || '';
  document.getElementById('editProdDesc').value = product.description || '';

  // Set category dropdown
  refreshAdminCategorySelects();
  const editCatSel = document.getElementById('editProdCategory');
  if (editCatSel && product.category) {
    const catSlug = product.categorySlug || product.category.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const matchVal = product.category + '|' + catSlug;
    for (let i = 0; i < editCatSel.options.length; i++) {
      if (editCatSel.options[i].value === matchVal) {
        editCatSel.selectedIndex = i;
        break;
      }
    }
  }

  editProductPhotos = [null, null, null];
  if (Array.isArray(product.images) && product.images.length > 0) {
    for (let i = 0; i < 3; i++) {
      const img = product.images[i];
      editProductPhotos[i] = (img && img.startsWith('images/produk-') && window.App) ? App.getProductImage(product) : (img || null);
    }
  } else if (product.image) {
    const img = product.image;
    editProductPhotos[0] = (img && img.startsWith('images/produk-') && window.App) ? App.getProductImage(product) : img;
  } else {
    editProductPhotos[0] = window.App ? App.getProductImage(product) : null;
  }

  renderEditProductSlots();
  document.getElementById('editProductModal').classList.add('active');
}

function closeEditProductModal() {
  document.getElementById('editProductModal').classList.remove('active');
}

function handleEditProductSubmit(e) {
  e.preventDefault();
  if (isProcessingPhoto) {
    App.showToast('Sedang Memproses Foto', 'Mohon tunggu sebentar hingga foto selesai dioptimalkan.', 'warning');
    return;
  }

  const id = parseInt(document.getElementById('editProdId').value, 10);
  const name = document.getElementById('editProdName').value.trim();
  const parsedPrice = parseInt(document.getElementById('editProdPrice').value, 10);
  const price = Number.isNaN(parsedPrice) ? 0 : parsedPrice;
  const badge = document.getElementById('editProdBadge').value.trim();
  const desc = document.getElementById('editProdDesc').value.trim();

  let products = JSON.parse(localStorage.getItem('kriuk_products') || '[]');
  const productIndex = products.findIndex(p => p.id === id);

  if (productIndex === -1) {
    App.showToast('Gagal Memperbarui', 'Produk tidak ditemukan.', 'error');
    return;
  }

  const validPhotos = editProductPhotos.filter(Boolean);
  const primaryImage = validPhotos.length > 0 ? validPhotos[0] : null;

  // Update nama, deskripsi, harga, label/badge, foto, dan kategori produk
  products[productIndex].name = name;
  products[productIndex].description = desc;
  products[productIndex].price = price;
  products[productIndex].badge = badge;
  products[productIndex].image = primaryImage;
  products[productIndex].images = validPhotos.length > 0 ? validPhotos : (primaryImage ? [primaryImage] : []);

  // Update kategori dari dropdown edit
  const editCatVal = document.getElementById('editProdCategory').value;
  if (editCatVal) {
    const parts = editCatVal.split('|');
    products[productIndex].category = parts[0];
    products[productIndex].categorySlug = parts[1] || parts[0].toLowerCase().replace(/[^a-z0-9]+/g, '-');
  }

  try {
    localStorage.setItem('kriuk_products', JSON.stringify(products));
  } catch (err) {
    App.showToast('Penyimpanan Penuh', 'Gagal menyimpan karena kapasitas penyimpanan browser penuh.', 'error');
    return;
  }

  closeEditProductModal();
  loadAdminProducts();
  loadDashboardStats();
  App.showToast('Produk Diperbarui', `Perubahan untuk "${name}" berhasil disimpan!`, 'success');
}

document.addEventListener('DOMContentLoaded', () => {
  checkAdminSession();
  refreshAdminCategorySelects();
});

// kelola kategori

function refreshAdminCategorySelects() {
  const cats = App.getCategories();
  // Refresh filter dropdown
  const filterSel = document.getElementById('adminProductsFilterCat');
  if (filterSel) {
    const curVal = filterSel.value;
    filterSel.innerHTML = '<option value="all">Semua Kategori</option>';
    cats.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c.name;
      opt.textContent = c.name;
      filterSel.appendChild(opt);
    });
    filterSel.value = curVal || 'all';
  }
  // Refresh add product dropdown
  const addSel = document.getElementById('newProdCategory');
  if (addSel) {
    const curVal = addSel.value;
    addSel.innerHTML = '';
    cats.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c.name + '|' + c.slug;
      opt.textContent = c.name;
      addSel.appendChild(opt);
    });
    if (curVal) addSel.value = curVal;
  }
  // Refresh edit product dropdown
  const editSel = document.getElementById('editProdCategory');
  if (editSel) {
    const curVal = editSel.value;
    editSel.innerHTML = '';
    cats.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c.name + '|' + c.slug;
      opt.textContent = c.name;
      editSel.appendChild(opt);
    });
    if (curVal) editSel.value = curVal;
  }
}

function openCategoryManageModal() {
  refreshAdminCategorySelects();
  renderCategoryList();
  document.getElementById('newCategoryNameInput').value = '';
  document.getElementById('categoryManageModal').classList.add('active');
}

function closeCategoryManageModal() {
  document.getElementById('categoryManageModal').classList.remove('active');
}

function renderCategoryList() {
  const cats = App.getCategories();
  const container = document.getElementById('categoryListContainer');
  if (!cats.length) {
    container.innerHTML = '<p style="color:#97332D; font-size:0.85rem; text-align:center; padding:12px 0;">Belum ada kategori.</p>';
    return;
  }
  container.innerHTML = cats.map(c => `
    <div style="display:flex; align-items:center; justify-content:space-between; padding:10px 12px; border:1px solid rgba(151, 51, 45, 0.18); border-radius:8px; margin-bottom:6px; background:#FFF5D6;">
      <span id="catName_${c.slug}" style="font-weight:600; font-size:0.9rem; color:#7A2621;">${c.name}</span>
      <div style="display:flex; gap:6px;">
        <button onclick="startEditCategory('${c.slug}', '${c.name.replace(/'/g, "\\'")}')" class="btn btn-outline btn-sm" style="padding:4px 10px; font-size:0.75rem;">Edit</button>
        <button onclick="handleDeleteCategory('${c.slug}')" class="btn btn-sm" style="padding:4px 10px; font-size:0.75rem; background:#ef4444; color:#FFF5D6; border:none; border-radius:6px; cursor:pointer;">Hapus</button>
      </div>
    </div>
  `).join('');
}

function handleAddCategory() {
  const input = document.getElementById('newCategoryNameInput');
  const name = input.value.trim();
  if (!name) {
    App.showToast('Gagal', 'Nama kategori tidak boleh kosong.', 'error');
    return;
  }
  const result = App.addCategory(name);
  if (!result.success) {
    App.showToast('Gagal', result.message, 'error');
    return;
  }
  input.value = '';
  App.showToast('Kategori Ditambahkan', `Kategori "${name}" berhasil ditambahkan.`, 'success');
  renderCategoryList();
  refreshAdminCategorySelects();
}

function handleDeleteCategory(slug) {
  const cats = App.getCategories();
  const cat = cats.find(c => c.slug === slug);
  if (!cat) return;
  if (!confirm(`Yakin ingin menghapus kategori "${cat.name}"?`)) return;
  const result = App.deleteCategory(slug);
  if (!result.success) {
    App.showToast('Gagal', result.message, 'error');
    return;
  }
  App.showToast('Kategori Dihapus', `Kategori "${cat.name}" berhasil dihapus.`, 'success');
  renderCategoryList();
  refreshAdminCategorySelects();
}

function startEditCategory(slug, currentName) {
  const container = document.getElementById('categoryListContainer');
  const nameEl = document.getElementById('catName_' + slug);
  if (!nameEl) return;
  const parentDiv = nameEl.closest('div[style]');
  if (!parentDiv) return;
  parentDiv.innerHTML = `
    <input type="text" id="editCatInput_${slug}" class="form-input" value="${currentName}" style="flex:1; font-size:0.85rem; padding:6px 10px; margin-right:8px;">
    <div style="display:flex; gap:6px;">
      <button onclick="saveEditCategory('${slug}')" class="btn btn-primary btn-sm" style="padding:4px 10px; font-size:0.75rem;">Simpan</button>
      <button onclick="renderCategoryList()" class="btn btn-outline btn-sm" style="padding:4px 10px; font-size:0.75rem;">Batal</button>
    </div>
  `;
  document.getElementById('editCatInput_' + slug).focus();
}

function saveEditCategory(slug) {
  const input = document.getElementById('editCatInput_' + slug);
  if (!input) return;
  const newName = input.value.trim();
  if (!newName) {
    App.showToast('Gagal', 'Nama kategori tidak boleh kosong.', 'error');
    return;
  }
  const result = App.updateCategory(slug, newName);
  if (!result.success) {
    App.showToast('Gagal', result.message, 'error');
    return;
  }
  App.showToast('Kategori Diperbarui', `Kategori berhasil diubah menjadi "${newName}".`, 'success');
  renderCategoryList();
  refreshAdminCategorySelects();
  loadAdminProducts();
}

// kelola user

function escapeAdminHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getUserOrdersForAdmin(user) {
  const orders = JSON.parse(localStorage.getItem('kriuk_orders') || '[]');
  const uEmail = (user.email || '').trim().toLowerCase();
  const uName = (user.name || '').trim().toLowerCase();
  const uPhone = (user.phone || '').trim();
  return orders.filter(o => {
    const oEmail = (o.email || '').trim().toLowerCase();
    const oRecip = (o.recipient || '').trim().toLowerCase();
    const oPhone = (o.phone || '').trim();
    if (uEmail && oEmail && oEmail === uEmail) return true;
    if (uName && oRecip && oRecip === uName) return true;
    if (uPhone && uPhone !== '-' && oPhone && oPhone === uPhone) return true;
    return false;
  }).sort((a, b) => new Date(b.timestamp || b.date || 0) - new Date(a.timestamp || a.date || 0));
}

function loadAdminProfiles() {
  const tbody = document.getElementById('adminProfilTableBody');
  const paginationArea = document.getElementById('adminProfilPaginationArea');
  const countBadge = document.getElementById('adminProfilCountBadge');
  if (!tbody) return;

  let users = (typeof App !== 'undefined' && App.getAllUsers) ? App.getAllUsers() : [];
  const searchVal = (document.getElementById('adminProfilSearch')?.value || '').trim().toLowerCase();
  const statusFilter = document.getElementById('adminProfilFilterStatus')?.value || 'all';

  if (statusFilter === 'online') {
    users = users.filter(u => u.isLoggedIn);
  } else if (statusFilter === 'offline') {
    users = users.filter(u => !u.isLoggedIn);
  }

  if (searchVal) {
    users = users.filter(u =>
      (u.name || '').toLowerCase().includes(searchVal) ||
      (u.email || '').toLowerCase().includes(searchVal) ||
      (u.phone || '').toLowerCase().includes(searchVal) ||
      (u.address || '').toLowerCase().includes(searchVal)
    );
  }

  if (countBadge) countBadge.textContent = `${users.length} Pengguna`;

  if (users.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:30px; color:#97332D;">Belum ada data pengguna yang sesuai.</td></tr>`;
    if (paginationArea) paginationArea.innerHTML = '';
    return;
  }

  const totalPages = Math.max(1, Math.ceil(users.length / adminProfilesPageSize));
  if (currentAdminProfilesPage > totalPages) currentAdminProfilesPage = totalPages;
  if (currentAdminProfilesPage < 1) currentAdminProfilesPage = 1;

  const startIndex = (currentAdminProfilesPage - 1) * adminProfilesPageSize;
  const pagedUsers = users.slice(startIndex, startIndex + adminProfilesPageSize);

  tbody.innerHTML = pagedUsers.map((u, idx) => {
    const userOrders = getUserOrdersForAdmin(u);
    const totalBelanja = userOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
    const latestOrder = userOrders[0];
    const initial = (u.name || 'U').charAt(0).toUpperCase();
    const avatarHtml = u.avatar
      ? `<img src="${escapeAdminHtml(u.avatar)}" style="width:38px; height:38px; border-radius:50%; object-fit:cover; border:1px solid rgba(151, 51, 45, 0.18);">`
      : `<div style="width:38px; height:38px; border-radius:50%; background:#97332D; color:#FFF5D6; display:flex; align-items:center; justify-content:center; font-weight:700; font-size:0.95rem; flex-shrink:0;">${escapeAdminHtml(initial)}</div>`;
    const loginBadge = u.isLoggedIn
      ? `<span style="display:inline-block; margin-top:4px; font-size:0.7rem; font-weight:700; color:#059669; background:#d1fae5; padding:2px 8px; border-radius:9999px;">● Online</span>`
      : `<span style="display:inline-block; margin-top:4px; font-size:0.7rem; font-weight:600; color:#97332D; background:#FFF5D6; padding:2px 8px; border-radius:9999px;">● Offline</span>`;
    const safeEmailArg = escapeAdminHtml(u.email).replace(/'/g, "\\'");

    return `
      <tr style="border-bottom:1px solid #FFF5D6; vertical-align:top;">
        <td style="padding:12px 10px; font-weight:700; color:#97332D;">${startIndex + idx + 1}</td>
        <td style="padding:12px 10px;">
          <div style="display:flex; align-items:center; gap:10px;">
            ${avatarHtml}
            <div>
              <div style="font-weight:700; color:#4A1815; font-size:0.9rem;">${escapeAdminHtml(u.name)}</div>
              ${loginBadge}
            </div>
          </div>
        </td>
        <td style="padding:12px 10px; font-size:0.84rem; color:#334155;">
          <div style="font-weight:600; color:#7A2621;">${escapeAdminHtml(u.email)}</div>
          <div style="color:#97332D; margin-top:2px;">${escapeAdminHtml(u.phone || '-')}</div>
        </td>
        <td style="padding:12px 10px; font-size:0.83rem; color:#475569; max-width:240px;">
          ${escapeAdminHtml(u.address || '-')}
        </td>
        <td style="padding:12px 10px; font-size:0.83rem;">
          <div style="font-weight:700; color:#4A1815;">${userOrders.length} Pesanan</div>
          ${latestOrder
            ? `<div style="color:#97332D; font-size:0.76rem; margin-top:2px;">Terakhir: ${escapeAdminHtml(latestOrder.orderId || '')} (${escapeAdminHtml(latestOrder.status || '')})</div>
               <div style="color:#97332D; font-weight:600; font-size:0.78rem; margin-top:2px;">Total: ${App.formatCurrency(totalBelanja)}</div>`
            : `<div style="color:#97332D; font-size:0.76rem; margin-top:2px;">Belum ada pesanan</div>`
          }
        </td>
        <td style="padding:12px 10px;">
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button onclick="openUserProfileDetailModal('${safeEmailArg}')" class="btn btn-outline btn-sm" style="padding:5px 10px; font-size:0.76rem;">Detail</button>
            <button onclick="handleDeleteUserAccount('${safeEmailArg}')" class="btn btn-sm" style="padding:5px 10px; font-size:0.76rem; background:#ef4444; color:#FFF5D6; border:none; border-radius:6px; cursor:pointer;">Hapus Akun</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  renderAdminPagination('adminProfilPaginationArea', currentAdminProfilesPage, totalPages, 'goToAdminProfilesPage');
}

function openUserProfileDetailModal(email) {
  const users = (typeof App !== 'undefined' && App.getAllUsers) ? App.getAllUsers() : [];
  const user = users.find(u => (u.email || '').toLowerCase() === (email || '').toLowerCase());
  if (!user) {
    App.showToast('Tidak Ditemukan', 'Data pengguna tidak ditemukan.', 'error');
    return;
  }

  const orders = getUserOrdersForAdmin(user);
  const container = document.getElementById('userProfileDetailContent');

  const ordersHtml = orders.length === 0
    ? `<p style="color:#97332D; font-size:0.85rem; padding:12px 0; text-align:center;">Belum ada riwayat pemesanan untuk pengguna ini.</p>`
    : orders.map(o => {
        const itemsSummary = (o.items || []).map(it => `${escapeAdminHtml(it.name)} x${it.qty}`).join(', ');
        return `
          <div style="border:1px solid rgba(151, 51, 45, 0.18); border-radius:8px; padding:10px 12px; margin-bottom:8px; background:#FFF5D6;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <strong style="font-size:0.84rem; color:#4A1815;">${escapeAdminHtml(o.orderId || '-')}</strong>
              <span class="badge badge-primary" style="font-size:0.72rem; padding:2px 8px;">${escapeAdminHtml(o.status || '-')}</span>
            </div>
            <div style="font-size:0.8rem; color:#475569; margin-top:4px;">${itemsSummary || '-'}</div>
            <div style="display:flex; justify-content:space-between; font-size:0.78rem; color:#97332D; margin-top:6px;">
              <span>${escapeAdminHtml(o.date || '')}</span>
              <strong style="color:#97332D;">${App.formatCurrency(o.total || 0)}</strong>
            </div>
          </div>
        `;
      }).join('');

  container.innerHTML = `
    <div style="background:#FFF5D6; border:1px solid rgba(151, 51, 45, 0.18); border-radius:10px; padding:14px; margin-bottom:16px; text-align:left;">
      <div style="display:grid; grid-template-columns:120px 1fr; gap:8px; font-size:0.86rem;">
        <span style="color:#97332D; font-weight:600;">Nama</span>
        <span style="color:#4A1815; font-weight:700;">${escapeAdminHtml(user.name)}</span>
        <span style="color:#97332D; font-weight:600;">Email</span>
        <span style="color:#4A1815;">${escapeAdminHtml(user.email)}</span>
        <span style="color:#97332D; font-weight:600;">No. Telepon</span>
        <span style="color:#4A1815;">${escapeAdminHtml(user.phone || '-')}</span>
        <span style="color:#97332D; font-weight:600;">Alamat</span>
        <span style="color:#4A1815;">${escapeAdminHtml(user.address || '-')}</span>
        <span style="color:#97332D; font-weight:600;">Status</span>
        <span>${user.isLoggedIn ? '<strong style="color:#059669;">● Online</strong>' : '<span style="color:#97332D;">● Offline</span>'}</span>
      </div>
    </div>
    <div style="text-align:left;">
      <h4 style="font-size:0.9rem; font-weight:700; color:#4A1815; margin:0 0 10px 0;">Riwayat Pemesanan (${orders.length})</h4>
      <div style="max-height:240px; overflow-y:auto;">${ordersHtml}</div>
    </div>
  `;

  document.getElementById('userProfileDetailModal').classList.add('active');
}

function closeUserProfileDetailModal() {
  document.getElementById('userProfileDetailModal').classList.remove('active');
}

function handleDeleteUserAccount(email) {
  if (!confirm(`Yakin ingin menghapus akun "${email}" karena melanggar/tidak sesuai kebijakan website?`)) return;
  if (typeof App !== 'undefined' && App.deleteUserAccount) {
    App.deleteUserAccount(email);
  }
  App.showToast('Akun Dihapus', `Akun "${email}" telah dihapus dari sistem.`, 'success');
  loadAdminProfiles();
}

// kelola ulasan

function loadAdminRatings() {
  const tbody = document.getElementById('adminRatingTableBody');
  const paginationArea = document.getElementById('adminRatingPaginationArea');
  const countBadge = document.getElementById('adminRatingCountBadge');
  if (!tbody) return;

  let reviews = (typeof App !== 'undefined' && App.getReviews) ? App.getReviews() : JSON.parse(localStorage.getItem('kriuk_reviews') || '[]');
  const products = JSON.parse(localStorage.getItem('kriuk_products') || '[]');

  const searchVal = (document.getElementById('adminRatingSearch')?.value || '').trim().toLowerCase();
  const starFilter = document.getElementById('adminRatingFilterStar')?.value || 'all';

  reviews = reviews.map(r => {
    const prod = products.find(p => p.id === parseInt(r.productId, 10));
    return {
      ...r,
      resolvedProductName: prod ? prod.name : (r.productName || `Produk #${r.productId || '-'}`)
    };
  });

  if (starFilter !== 'all') {
    const targetStar = parseInt(starFilter, 10);
    reviews = reviews.filter(r => parseInt(r.rating, 10) === targetStar);
  }

  if (searchVal) {
    reviews = reviews.filter(r =>
      (r.resolvedProductName || '').toLowerCase().includes(searchVal) ||
      (r.userName || '').toLowerCase().includes(searchVal) ||
      (r.userEmail || '').toLowerCase().includes(searchVal) ||
      (r.comment || '').toLowerCase().includes(searchVal)
    );
  }

  if (countBadge) countBadge.textContent = `${reviews.length} Ulasan`;

  if (reviews.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:30px; color:#97332D;">Belum ada ulasan atau rating yang sesuai filter.</td></tr>`;
    if (paginationArea) paginationArea.innerHTML = '';
    return;
  }

  const totalPages = Math.max(1, Math.ceil(reviews.length / adminRatingsPageSize));
  if (currentAdminRatingsPage > totalPages) currentAdminRatingsPage = totalPages;
  if (currentAdminRatingsPage < 1) currentAdminRatingsPage = 1;

  const startIndex = (currentAdminRatingsPage - 1) * adminRatingsPageSize;
  const pagedReviews = reviews.slice(startIndex, startIndex + adminRatingsPageSize);

  tbody.innerHTML = pagedReviews.map((r, idx) => {
    const ratingNum = Math.min(5, Math.max(1, parseInt(r.rating, 10) || 5));
    const starsHtml = '★'.repeat(ratingNum) + '☆'.repeat(5 - ratingNum);
    const tagsHtml = (Array.isArray(r.tags) && r.tags.length > 0)
      ? `<div style="display:flex; flex-wrap:wrap; gap:4px; margin-top:4px;">${r.tags.map(t => `<span style="font-size:0.7rem; background:#FFF5D6; color:#475569; padding:2px 7px; border-radius:9999px;">${escapeAdminHtml(t)}</span>`).join('')}</div>`
      : '';
    const photoHtml = r.photo
      ? `<div style="margin-top:6px;"><img src="${escapeAdminHtml(r.photo)}" style="width:48px; height:48px; object-fit:cover; border-radius:6px; border:1px solid rgba(151, 51, 45, 0.18);"></div>`
      : '';
    const safeIdArg = escapeAdminHtml(r.id).replace(/'/g, "\\'");

    return `
      <tr style="border-bottom:1px solid #FFF5D6; vertical-align:top;">
        <td style="padding:12px 10px; font-weight:700; color:#97332D;">${startIndex + idx + 1}</td>
        <td style="padding:12px 10px; font-size:0.85rem;">
          <div style="font-weight:700; color:#4A1815;">${escapeAdminHtml(r.resolvedProductName)}</div>
          <div style="font-size:0.75rem; color:#97332D;">ID Produk: #${escapeAdminHtml(r.productId || '-')}</div>
        </td>
        <td style="padding:12px 10px; font-size:0.84rem;">
          <div style="font-weight:700; color:#7A2621;">${escapeAdminHtml(r.userName || 'Pembeli')}</div>
          <div style="font-size:0.76rem; color:#97332D;">${escapeAdminHtml(r.userEmail || '-')}</div>
        </td>
        <td style="padding:12px 10px; white-space:nowrap;">
          <div style="color:#f59e0b; font-size:0.95rem; letter-spacing:1px;">${starsHtml}</div>
          <div style="font-size:0.76rem; font-weight:700; color:#334155;">${ratingNum}.0 / 5</div>
        </td>
        <td style="padding:12px 10px; font-size:0.84rem; color:#334155; max-width:300px;">
          <div>"${escapeAdminHtml(r.comment || '-')}"</div>
          ${tagsHtml}
          ${photoHtml}
          <div style="font-size:0.74rem; color:#97332D; margin-top:4px;">${escapeAdminHtml(r.date || '')}</div>
        </td>
        <td style="padding:12px 10px;">
          <button onclick="handleAdminDeleteReview('${safeIdArg}')" class="btn btn-sm" style="padding:5px 10px; font-size:0.76rem; background:#ef4444; color:#FFF5D6; border:none; border-radius:6px; cursor:pointer; white-space:nowrap;">Hapus Rating</button>
        </td>
      </tr>
    `;
  }).join('');

  renderAdminPagination('adminRatingPaginationArea', currentAdminRatingsPage, totalPages, 'goToAdminRatingsPage');
}

function handleAdminDeleteReview(reviewId) {
  if (!confirm('Yakin ingin menghapus rating/ulasan ini karena melanggar kebijakan website?')) return;
  if (typeof App !== 'undefined' && App.deleteReview) {
    App.deleteReview(reviewId);
  }
  loadAdminRatings();
}
