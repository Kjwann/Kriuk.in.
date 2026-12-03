// skrip halaman akun

let uploadedAvatarDataUrl = null;

// ganti tab akun
function switchAccountTab(tabName, el) {
  document.querySelectorAll('.sidebar-item').forEach(i => i.classList.remove('active'));
  if (el) el.classList.add('active');

  document.querySelectorAll('.account-tab-content').forEach(c => c.classList.add('hidden'));
  if (tabName === 'profil') document.getElementById('tabProfil').classList.remove('hidden');
  if (tabName === 'alamat') document.getElementById('tabAlamat').classList.remove('hidden');
  if (tabName === 'pesanan') {
    document.getElementById('tabPesanan').classList.remove('hidden');
    loadOrders();
  }
}

// preview foto profil
function previewAvatarUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(evt) {
    uploadedAvatarDataUrl = evt.target.result;
    document.getElementById('previewAvatarImg').src = uploadedAvatarDataUrl;
    document.getElementById('sidebarAvatarImg').src = uploadedAvatarDataUrl;
  };
  reader.readAsDataURL(file);
}

// simpan perubahan profil
function handleProfileSave(e) {
  e.preventDefault();
  const currentUser = App.getUser() || {};
  const updatedUser = {
    name: document.getElementById('accName').value.trim(),
    email: document.getElementById('accEmail').value.trim(),
    phone: document.getElementById('accPhone').value.trim(),
    address: document.getElementById('accAddress').value.trim(),
    avatar: uploadedAvatarDataUrl || currentUser.avatar || null
  };
  localStorage.setItem('kriuk_user', JSON.stringify(updatedUser));
  if (typeof App !== 'undefined' && App.syncUserToRegistry) App.syncUserToRegistry(updatedUser);
  document.getElementById('sidebarUserName').textContent = updatedUser.name;
  document.getElementById('addrCardName').textContent = `${updatedUser.name} (${updatedUser.phone})`;
  document.getElementById('addrCardDetail').textContent = updatedUser.address;
  App.showToast('Profil Diperbarui', 'Data akun dan foto profil berhasil disimpan.', 'success');
}

// tampilkan/sembunyikan password
function toggleProfilePassword(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input || !btn) return;
  const eyeOpen = btn.querySelector('.eye-open');
  const eyeOff = btn.querySelector('.eye-off');
  const isHidden = input.type === 'password';
  input.type = isHidden ? 'text' : 'password';
  if (eyeOpen) eyeOpen.classList.toggle('hidden', isHidden);
  if (eyeOff) eyeOff.classList.toggle('hidden', !isHidden);
}

// ganti password akun
function handlePasswordChange(e) {
  e.preventDefault();
  const currentPass = document.getElementById('currentPassword').value;
  const newPass = document.getElementById('newPassword').value;
  const confirmPass = document.getElementById('confirmNewPassword').value;
  const feedback = document.getElementById('passwordMatchFeedback');

  if (!currentPass.trim()) {
    App.showToast('Gagal', 'Silakan masukkan password sekarang terlebih dahulu.', 'warning');
    return;
  }

  if (!newPass.trim()) {
    App.showToast('Gagal', 'Password baru tidak boleh kosong.', 'warning');
    return;
  }

  if (newPass !== confirmPass) {
    if (feedback) {
      feedback.style.display = 'block';
      feedback.style.color = '#97332D';
      feedback.style.fontWeight = '700';
      feedback.textContent = '✕ Verifikasi password baru tidak sama dengan password baru.';
    }
    App.showToast('Password Tidak Cocok', 'Verifikasi password baru harus sama dengan password baru.', 'error');
    return;
  }

  if (feedback) {
    feedback.style.display = 'none';
  }

  const currentUser = App.getUser() || {};
  currentUser.password = newPass;
  localStorage.setItem('kriuk_user', JSON.stringify(currentUser));

  document.getElementById('changePasswordForm').reset();
  ['currentPassword', 'newPassword', 'confirmNewPassword'].forEach(id => {
    const inp = document.getElementById(id);
    if (inp) inp.type = 'password';
  });
  document.querySelectorAll('#changePasswordForm .input-action-btn').forEach(btn => {
    const eyeOpen = btn.querySelector('.eye-open');
    const eyeOff = btn.querySelector('.eye-off');
    if (eyeOpen) eyeOpen.classList.remove('hidden');
    if (eyeOff) eyeOff.classList.add('hidden');
  });

  App.showToast('Password Diperbarui', 'Password baru Anda berhasil disimpan.', 'success');
}

// pagination riwayat pesanan
let currentUserOrdersPage = 1;
const userOrdersPageSize = 10;

// pindah halaman pesanan
function goToUserOrdersPage(page) {
  currentUserOrdersPage = page;
  loadOrders();
}

// filter & urutkan pesanan
function handleUserOrdersFilterChange() {
  currentUserOrdersPage = 1;
  loadOrders();
}

// render tombol pagination
function renderUserOrdersPagination(currentPage, totalPages) {
  const container = document.getElementById('userOrdersPaginationArea');
  if (!container) return;

  if (totalPages <= 1) {
    container.innerHTML = `
      <div class="pagination-container" style="margin-top:20px; margin-bottom:10px;">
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
      onclick="goToUserOrdersPage(${currentPage - 1})" 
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
        <button type="button" class="page-btn ${isActive ? 'active' : ''}" onclick="goToUserOrdersPage(${it})">
          ${it}
        </button>
      `;
    }
  });

  html += `
    <button type="button" class="page-btn page-nav-arrow ${currentPage === totalPages ? 'disabled' : ''}" 
      onclick="goToUserOrdersPage(${currentPage + 1})" 
      ${currentPage === totalPages ? 'disabled' : ''} 
      title="Halaman Berikutnya">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
        <path d="m9 18 6-6-6-6"/>
      </svg>
    </button>
  `;

  container.innerHTML = `
    <div class="pagination-container" style="margin-top:20px; margin-bottom:10px;">
      <div class="pagination-pill">
        ${html}
      </div>
    </div>
  `;
}

// muat daftar pesanan
function loadOrders() {
  const container = document.getElementById('userOrdersList');
  const paginationArea = document.getElementById('userOrdersPaginationArea');
  const countBadge = document.getElementById('userOrdersCountBadge');
  let orders = JSON.parse(localStorage.getItem('kriuk_orders') || '[]');

  const searchVal = (document.getElementById('userOrdersSearch')?.value || '').trim().toLowerCase();
  const statusFilter = document.getElementById('userOrdersFilterStatus')?.value || 'all';
  const sortVal = document.getElementById('userOrdersSort')?.value || 'newest';

  if (searchVal) {
    orders = orders.filter(o =>
      (o.orderId || '').toLowerCase().includes(searchVal) ||
      (o.items || []).some(it => (it.name || '').toLowerCase().includes(searchVal))
    );
  }

  if (statusFilter !== 'all') {
    if (statusFilter === 'Pesanan Tiba') {
      orders = orders.filter(o => o.status === 'Pesanan Tiba' || o.status === 'Selesai' || o.status === 'Tiba');
    } else {
      orders = orders.filter(o => o.status === statusFilter);
    }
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
    container.innerHTML = `
      <div class="card empty-orders-card" style="padding: 40px 20px; text-align: center;">
        <h4>Tidak Ada Pesanan Ditemukan</h4>
        <p style="color:#97332D; margin:6px 0 16px 0;">Tidak ada pesanan yang sesuai dengan kata kunci pencarian atau filter yang dipilih.</p>
        <a href="../katalog/katalog.html" class="btn btn-primary btn-sm">Mulai Belanja di Katalog</a>
      </div>
    `;
    if (paginationArea) paginationArea.innerHTML = '';
    return;
  }

  const totalPages = Math.max(1, Math.ceil(orders.length / userOrdersPageSize));
  if (currentUserOrdersPage > totalPages) currentUserOrdersPage = totalPages;
  if (currentUserOrdersPage < 1) currentUserOrdersPage = 1;

  const startIndex = (currentUserOrdersPage - 1) * userOrdersPageSize;
  const pagedOrders = orders.slice(startIndex, startIndex + userOrdersPageSize);

  const catalogProducts = JSON.parse(localStorage.getItem('kriuk_products') || '[]');

  container.innerHTML = pagedOrders.map(order => {
    let badgeClass = 'badge-amber';
    const st = (order.status || 'Pesanan Diproses');
    if (st === 'Menuju Lokasi') badgeClass = 'badge-primary';
    if (st === 'Pesanan Tiba' || st === 'Selesai' || st === 'Tiba') badgeClass = 'badge-success';

    const isCompleted = (st === 'Pesanan Tiba' || st === 'Selesai' || st === 'Tiba');

    return `
      <div class="card order-history-card mb-20" style="padding: 22px; border: 1px solid rgba(151, 51, 45, 0.24); border-radius: 14px;">
        <div class="order-card-top" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 16px; border-bottom: 1px solid #FFF5D6; padding-bottom: 12px;">
          <div>
            <span class="order-id-label" style="font-size:0.75rem; color:#97332D; text-transform:uppercase; font-weight:700;">No. Pesanan:</span>
            <strong class="order-id-code" style="color:#97332D; font-size:0.95rem; margin: 0 8px 0 4px;">${order.orderId}</strong>
            <span class="order-date-text" style="font-size:0.78rem; color:#97332D;">(${order.date})</span>
          </div>
          <span class="badge ${badgeClass}" style="font-size:0.8rem; font-weight:700;">
            ${st}
          </span>
        </div>

        <!-- daftar item pesanan -->
        <div class="order-items-list" style="display:flex; flex-direction:column; gap:10px; margin-bottom:16px;">
          ${(order.items || []).map(item => {
            const matchedProd = catalogProducts.find(p => parseInt(p.id) === parseInt(item.id) || (p.name || '').toLowerCase() === (item.name || '').toLowerCase());
            const hasValidItemImg = item.image && !item.image.startsWith('images/produk-') && !item.image.startsWith('../images/produk-') && !item.image.startsWith('../images/produk/produk-');
            const prodImg = hasValidItemImg
              ? App.resolveAssetPath(item.image)
              : (matchedProd ? App.getProductImage(matchedProd) : App.getProductImage({ id: item.id, name: item.name }));
            const fallbackSvg = App.getProductImage({ id: item.id, name: item.name });
            // tombol rating produk
            const ratingBtnHtml = isCompleted ? `
              <a href="../produk-detail/produk-detail.html?id=${item.id}&review=1" class="btn btn-outline btn-sm" style="color:#d97706; border-color:#fde68a; background:#fffbeb; font-size:0.75rem; padding:4px 10px;">
                Beri Rating Produk
              </a>
            ` : '';

            return `
              <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; background:#FFF5D6; padding:10px 14px; border-radius:10px;">
                <div style="display:flex; align-items:center; gap:10px;">
                  <img src="${prodImg}" style="width:44px; height:44px; border-radius:8px; object-fit:cover; border:1px solid #cbd5e1;" onerror="this.onerror=null; this.src='${fallbackSvg}';">
                  <div>
                    <strong style="font-size:0.88rem; color:#4A1815; display:block;">${item.name}</strong>
                    <span style="font-size:0.76rem; color:#97332D;">(x${item.qty}) • ${App.formatCurrency(item.price)}</span>
                  </div>
                </div>
                <div style="display:flex; align-items:center; gap:12px;">
                  <strong style="font-size:0.88rem; color:#4A1815;">${App.formatCurrency(item.price * item.qty)}</strong>
                  ${ratingBtnHtml}
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <!-- total & tombol lacak -->
        <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px; pt-10; border-top:1px solid #FFF5D6; padding-top:12px;">
          <div>
            <div style="font-size:0.78rem; color:#97332D;">Metode: ${order.method || 'QRIS / Midtrans'}</div>
            <div style="font-size:1rem; font-weight:800; color:#97332D;">Total: ${App.formatCurrency(order.total)}</div>
          </div>

          <div style="display:flex; gap:8px;">
            <a href="../tracking/tracking.html?orderId=${order.orderId}" class="btn btn-primary btn-sm" style="box-shadow:0 2px 8px rgba(37,99,235,0.25);">
              Lacak Pengiriman Produk
            </a>
          </div>
        </div>
      </div>
    `;
  }).join('');

  renderUserOrdersPagination(currentUserOrdersPage, totalPages);
}

// inisialisasi halaman akun
document.addEventListener('DOMContentLoaded', () => {
  if (!App.isLoggedIn()) { window.location.href = '../login/login.html'; return; }

  const user = App.getUser() || {};
  document.getElementById('sidebarUserName').textContent = user.name || 'Pelanggan';
  document.getElementById('accName').value = user.name || '';
  document.getElementById('accEmail').value = user.email || '';
  document.getElementById('accPhone').value = user.phone || '';
  document.getElementById('accAddress').value = user.address || '';
  document.getElementById('addrCardName').textContent = `${user.name} (${user.phone})`;
  document.getElementById('addrCardDetail').textContent = user.address || 'Jl. Tanimbar No. 22, Kota Malang';

  if (user.avatar) {
    document.getElementById('previewAvatarImg').src = user.avatar;
    document.getElementById('sidebarAvatarImg').src = user.avatar;
  }

  if (window.location.hash === '#pesanan') {
    switchAccountTab('pesanan', document.querySelectorAll('.sidebar-item')[2]);
  } else {
    switchAccountTab('profil', document.querySelectorAll('.sidebar-item')[0]);
  }
});
