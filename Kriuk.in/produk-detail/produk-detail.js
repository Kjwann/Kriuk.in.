// state halaman detail produk
let currentProduct = null;
let selectedQuantity = 1;
let selectedWeightMultiplier = 1;
let selectedStar = 5;
let uploadedPhotoBase64 = null;

// label bintang
const starDescriptions = {
  1: "Sangat Buruk ★☆☆☆☆",
  2: "Buruk ★★☆☆☆",
  3: "Cukup ★★★☆☆",
  4: "Baik & Puas ★★★★☆",
  5: "Sangat Puas ★★★★★"
};

// muat data produk
function loadProduct() {
  const params = new URLSearchParams(window.location.search);
  const productId = parseInt(params.get('id')) || 1;
  const products = JSON.parse(localStorage.getItem('kriuk_products') || '[]');
  currentProduct = products.find(p => p.id === productId) || products[0];

  document.getElementById('breadcrumbTitle').textContent = currentProduct.name;
  document.title = `${currentProduct.name} - Kriuk.in`;
  document.getElementById('avgRatingScore').textContent = currentProduct.rating || 4.9;
  document.getElementById('totalReviewsCount').textContent = `${currentProduct.reviewsCount || 328} Ulasan`;

  let productImages = [];
  if (Array.isArray(currentProduct.images) && currentProduct.images.length > 0) {
    productImages = currentProduct.images.filter(img => typeof img === 'string' && img.trim() !== '' && !img.startsWith('images/produk-') && !img.startsWith('../images/produk-'));
  }
  if (productImages.length === 0 && currentProduct.image && !currentProduct.image.startsWith('images/produk-') && !currentProduct.image.startsWith('../images/produk-')) {
    productImages = [currentProduct.image];
  }
  if (productImages.length === 0) {
    productImages = [window.App ? App.getProductImage(currentProduct) : ''];
  }
  productImages = productImages.map(img => window.App ? App.resolveAssetPath(img) : img);

  const fallbackImg = window.App ? App.getProductImage(currentProduct) : '';
  const mainImgSrc = productImages[0];
  const thumbLabels = ['Foto Utama', 'Foto Detail Kemasan', 'Foto Tekstur Snack'];
  const thumbsHtml = productImages.map((img, idx) => `
        <img src="${img}" class="thumb-item ${idx === 0 ? 'active' : ''}" onclick="switchGalleryImg(this.src, this)" onerror="this.onerror=null; this.src='${fallbackImg}';" title="${thumbLabels[idx] || `Foto ${idx + 1}`}">
  `).join('');

  document.getElementById('detailGrid').innerHTML = `
    <div class="detail-gallery-sticky">
      <div class="detail-main-img-box">
        <img src="${mainImgSrc}" alt="${currentProduct.name}" id="mainDetailImg" onerror="this.onerror=null; this.src='${fallbackImg}';">
      </div>
      <div class="detail-thumbs">
        ${thumbsHtml}
      </div>
    </div>

    <div>
      <span class="badge badge-amber mb-10">${currentProduct.badge || 'KRIUK PILIHAN'}</span>
      <h1 class="detail-title">${currentProduct.name}</h1>
      <div class="product-meta detail-meta">
        <span class="rating-stars">★ ${currentProduct.rating || 4.9}</span>
        <span>(${currentProduct.reviewsCount || 328} Ulasan)</span>
        <span>•</span>
        <span>Terjual ${currentProduct.sold || '500+'}</span>
      </div>

      <div class="detail-price-box">
        <div>
          <div class="detail-price-label">Harga:</div>
          <div class="detail-price-main" id="detailPriceDisplay">${App.formatCurrency(currentProduct.price)}</div>
        </div>
        <div class="text-right">
        </div>
      </div>

      <p class="detail-description">${currentProduct.description || ''}</p>

      <div class="detail-taste-box">
        <strong class="detail-taste-label">Karakter Rasa:</strong>
        <p class="detail-taste-text">${currentProduct.taste || 'Gurih Renyah Alami'}</p>
      </div>

      <div class="mb-20">
        <label class="detail-option-label">Pilih Ukuran Kemasan:</label>
        <div class="variant-pills">
          <button class="cat-pill" onclick="selectVariant(0.7, '100g', this)">100g (Pouch)</button>
          <button class="cat-pill active" onclick="selectVariant(1.0, currentProduct.weight, this)">${currentProduct.weight} (Standar)</button>
          <button class="cat-pill" onclick="selectVariant(2.2, '500g', this)">500g (Puas)</button>
        </div>
      </div>

      <div class="mb-28">
        <label class="detail-option-label">Jumlah Pembelian:</label>
        <div class="qty-row">
          <div class="qty-control">
            <button class="qty-btn" onclick="changeQuantity(-1)">-</button>
            <input type="text" id="qtyDisplay" value="1" readonly class="qty-input">
            <button class="qty-btn" onclick="changeQuantity(1)">+</button>
          </div>
          <span class="stock-note">Stok tersedia: 85 pouch</span>
        </div>
      </div>

      <!-- tombol aksi -->
      <div class="detail-cta-grid">
        <button onclick="handleAddToCartClick()" class="btn btn-outline btn-lg btn-scale">+ Tambah ke Keranjang</button>
        <button onclick="handleBuyNowClick()" class="btn btn-primary btn-lg btn-scale">Beli Sekarang &rarr;</button>
      </div>
    </div>
  `;

  checkReviewEligibility();
  renderReviewsList();

  if (params.get('review') === '1') {
    setTimeout(() => {
      if (App.hasUserPurchasedProduct(currentProduct.id)) {
        openReviewModal();
      }
    }, 500);
  }
}

// ganti gambar utama
function switchGalleryImg(src, thumb) {
  document.getElementById('mainDetailImg').src = src;
  document.querySelectorAll('.thumb-item').forEach(t => t.classList.remove('active'));
  thumb.classList.add('active');
}

// pilih ukuran kemasan
function selectVariant(multiplier, weightText, el) {
  selectedWeightMultiplier = multiplier;
  document.querySelectorAll('.variant-pills .cat-pill').forEach(p => p.classList.remove('active'));
  el.classList.add('active');
  document.getElementById('detailPriceDisplay').textContent = App.formatCurrency(Math.round(currentProduct.price * multiplier));
}

// ubah jumlah beli
function changeQuantity(delta) {
  selectedQuantity = Math.max(1, selectedQuantity + delta);
  document.getElementById('qtyDisplay').value = selectedQuantity;
}

// tambah ke keranjang
function handleAddToCartClick() {
  if (!App.isLoggedIn()) {
    App.showToast('Perlu Login', 'Silakan masuk ke akun terlebih dahulu untuk menambah ke keranjang.', 'warning');
    setTimeout(() => {
      window.location.href = `../login/login.html?redirect=..%2Fproduk-detail%2Fproduk-detail.html%3Fid%3D${currentProduct.id}`;
    }, 600);
    return;
  }
  App.addToCart(currentProduct.id, selectedQuantity);
}

// beli sekarang
function handleBuyNowClick() {
  if (!App.isLoggedIn()) {
    App.showToast('Perlu Login', 'Silakan masuk ke akun terlebih dahulu untuk membeli produk.', 'warning');
    setTimeout(() => {
      window.location.href = `../login/login.html?redirect=..%2Fproduk-detail%2Fproduk-detail.html%3Fid%3D${currentProduct.id}`;
    }, 600);
    return;
  }
  App.buyNow(currentProduct.id, selectedQuantity);
}

// cek hak tulis ulasan
function checkReviewEligibility() {
  const slot = document.getElementById('addReviewActionSlot');
  const hasPurchased = App.hasUserPurchasedProduct(currentProduct.id);

  if (hasPurchased) {
    slot.innerHTML = `
      <button onclick="openReviewModal()" class="btn btn-primary btn-sm btn-scale" style="box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2);">
        + Tulis Penilaian Produk
      </button>
    `;
  } else {
    slot.innerHTML = `
      <span style="display: inline-flex; align-items: center; gap: 6px; font-size: 0.8rem; font-weight: 600; color: #97332D; background: #FFF5D6; padding: 6px 14px; border-radius: 9999px;">
        Penilaian hanya untuk pembeli yang telah menerima produk
      </span>
    `;
  }
}

// buka modal ulasan
function openReviewModal() {
  document.getElementById('reviewModalProdName').textContent = `Penilaian: ${currentProduct.name}`;
  document.getElementById('reviewTextInput').value = '';
  uploadedPhotoBase64 = null;
  document.getElementById('uploadedPhotosContainer').innerHTML = '';
  setRatingVal(5);
  document.getElementById('reviewModal').classList.add('active');
}

// tutup modal ulasan
function closeReviewModal() {
  document.getElementById('reviewModal').classList.remove('active');
}

// atur rating bintang
function setRatingVal(stars) {
  selectedStar = stars;
  document.querySelectorAll('#starPicker span').forEach((s, idx) => {
    s.style.color = (idx < stars) ? '#fbbf24' : '#cbd5e1';
  });
  document.getElementById('ratingFeelText').textContent = starDescriptions[stars] || `${stars} Bintang`;
}

// toggle tag ulasan
function toggleTag(el) {
  el.classList.toggle('selected');
}

// upload foto ulasan
function handlePhotoUpload(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(evt) {
    uploadedPhotoBase64 = evt.target.result;
    const container = document.getElementById('uploadedPhotosContainer');
    container.innerHTML = `
      <div class="uploaded-photo-item">
        <img src="${uploadedPhotoBase64}">
        <button class="btn-remove-photo" onclick="removeUploadedPhoto(event)">✕</button>
      </div>
    `;
  };
  reader.readAsDataURL(file);
}

// hapus foto upload
function removeUploadedPhoto(e) {
  e.stopPropagation();
  uploadedPhotoBase64 = null;
  document.getElementById('uploadedPhotosContainer').innerHTML = '';
  document.getElementById('reviewPhotoInput').value = '';
}

// kirim ulasan
function submitShopeeReview() {
  const text = document.getElementById('reviewTextInput').value.trim();
  if (!text) {
    App.showToast('Ulasan Kosong', 'Silakan ceritakan sedikit pengalaman Anda mengenai snack ini.', 'warning');
    return;
  }

  const selectedTags = Array.from(document.querySelectorAll('#tagCloud .review-tag-chip.selected'))
    .map(t => t.textContent.trim());

  const user = App.getUser() || { name: 'Pelanggan Kriuk', email: 'user@kriuk.in' };

  App.saveReview({
    productId: currentProduct.id,
    productName: currentProduct.name,
    userName: user.name,
    userEmail: user.email,
    rating: selectedStar,
    tags: selectedTags,
    comment: text,
    photo: uploadedPhotoBase64
  });

  closeReviewModal();
  App.showToast('Penilaian Terkirim', 'Terima kasih atas penilaian dan foto ulasan Anda!', 'success');

  renderReviewsList();
  checkReviewEligibility();
}

// hapus ulasan
function handleDeleteReview(reviewId) {
  if (confirm('Apakah Anda yakin ingin menghapus penilaian ini?')) {
    App.deleteReview(reviewId);
    renderReviewsList();
  }
}

// tampilkan daftar ulasan
function renderReviewsList() {
  const container = document.getElementById('reviewsList');
  const currentUser = App.getUser();
  const reviews = App.getReviews(currentProduct.id);

  // ulasan bawaan
  const defaultSampleReviews = currentProduct.id === 1 ? [
    {
      id: 'def-1',
      userName: 'Anisa Rahmawati',
      date: '2 hari lalu',
      rating: 5,
      tags: ['Renyah Maksimal', 'Rasa Gurih Pas', 'Kemasan Rapi & Aman'],
      comment: 'Kerenyahannya luar biasa! Keripik tempenya tidak berminyak berlebihan, daun jeruknya harum dan pas gurihnya. Sangat cocok buat lauk atau camilan santai keluarga.',
      photo: null
    },
    {
      id: 'def-2',
      userName: 'Hendra Gunawan',
      date: '5 hari lalu',
      rating: 5,
      tags: ['Aroma Rempah Alami', 'Pengiriman Cepat'],
      comment: 'Packing super aman pakai bubble wrap tebal. Pas dibuka keripik masih utuh gak ada yang remuk. Rasanya renyah gurih bikin gak mau berhenti ngunyah!',
      photo: null
    }
  ] : [
    {
      id: 'def-gen-1',
      userName: 'Siti Nurhaliza',
      date: '3 hari lalu',
      rating: 5,
      tags: ['Renyah Maksimal', 'Bikin Nagih'],
      comment: 'Rasa autentik banget, bumbunya merata dan pas di lidah. Selalu jadi snack wajib di meja kerja!',
      photo: null
    }
  ];

  const allToDisplay = [...reviews, ...defaultSampleReviews];

  container.innerHTML = allToDisplay.map(rev => {
    const isOwner = currentUser && (rev.userEmail === currentUser.email || rev.userName === currentUser.name);
    const initial = (rev.userName || 'U').charAt(0).toUpperCase();
    const starsHtml = '★'.repeat(rev.rating) + '☆'.repeat(5 - rev.rating);
    const tagsHtml = (rev.tags && rev.tags.length > 0)
      ? `<div style="display:flex; flex-wrap:wrap; gap:6px; margin: 8px 0 6px 0;">${rev.tags.map(t => `<span style="font-size:0.75rem; background:#FFF5D6; color:#97332D; padding:2px 8px; border-radius:99px; font-weight:600;"># ${t}</span>`).join('')}</div>`
      : '';

    const photoHtml = rev.photo 
      ? `<div style="margin-top:10px;"><img src="${rev.photo}" class="review-photo-attached" onclick="window.open(this.src)" title="Klik untuk perbesar foto"></div>`
      : '';

    const deleteBtnHtml = isOwner 
      ? `<button onclick="handleDeleteReview('${rev.id}')" class="btn-delete-review" title="Hapus Ulasan Anda">Hapus Penilaian</button>`
      : '';

    return `
      <div class="review-item" style="padding: 18px 0; border-bottom: 1px solid #FFF5D6;">
        <div class="review-item-head" style="display:flex; align-items:center; justify-content:space-between; margin-bottom:8px;">
          <div class="reviewer-info" style="display:flex; align-items:center; gap:10px;">
            <div class="user-avatar-sm" style="background:#97332D; color:#FFF5D6; font-weight:bold;">${initial}</div>
            <div>
              <strong class="reviewer-name" style="font-size:0.92rem; color:#4A1815;">${rev.userName}</strong>
              <span class="verified-tag" style="font-size:0.75rem; color:#059669; font-weight:600; margin-left:6px;">✓ Terverifikasi</span>
            </div>
          </div>
          <div style="display:flex; align-items:center; gap:12px;">
            <span class="review-date" style="font-size:0.78rem; color:#97332D;">${rev.date || 'Baru saja'}</span>
            ${deleteBtnHtml}
          </div>
        </div>

        <div class="rating-stars rating-stars-sm" style="color:#fbbf24; font-size:0.95rem;">${starsHtml}</div>
        ${tagsHtml}
        <p class="review-body" style="font-size:0.88rem; color:#334155; line-height:1.5; margin:6px 0 0 0;">${rev.comment}</p>
        ${photoHtml}
      </div>
    `;
  }).join('');
}

// inisialisasi halaman
document.addEventListener('DOMContentLoaded', () => {
  loadProduct();
});
