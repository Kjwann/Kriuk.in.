// inisialisasi halaman beranda

  document.addEventListener('DOMContentLoaded', () => {
    const navBeranda = document.getElementById('navBeranda');

    function setActiveNav(activeEl) {
      document.querySelectorAll('#mainNavLinks .nav-link').forEach(link => {
        link.classList.remove('active');
      });
      if (activeEl) {
        activeEl.classList.add('active');
      }
    }

    if (navBeranda) {
      navBeranda.addEventListener('click', (e) => {
        const path = window.location.pathname;
        if (path.endsWith('/index.html') || path.endsWith('/') || path.endsWith('Kriuk.in')) {
          e.preventDefault();
          setActiveNav(navBeranda);
          window.scrollTo({ top: 0, behavior: 'smooth' });
          history.replaceState(null, null, 'index.html');
        }
      });
    }

    // jalankan slider ulasan
    initReviewsSlider();
  });

// slider ulasan pelanggan
  function initReviewsSlider() {
    const track = document.getElementById('reviewsSliderTrack');
    const dotsContainer = document.getElementById('reviewsSliderDots');
    const prevBtn = document.getElementById('prevReviewBtn');
    const nextBtn = document.getElementById('nextReviewBtn');
    const sliderWrap = document.getElementById('reviewsSliderWrap');
    if (!track) return;

    // ambil produk aktif
    let activeProducts = [];
    try {
      activeProducts = JSON.parse(localStorage.getItem('kriuk_products') || '[]');
    } catch (e) {}
    const activeProductIds = new Set(activeProducts.map(p => p.id));

    // ambil ulasan rating tinggi
    let realStored = [];
    try {
      const stored = (typeof App !== 'undefined' && App.getReviews) ? App.getReviews() : JSON.parse(localStorage.getItem('kriuk_reviews') || '[]');
      realStored = (stored || [])
        .filter(r => {
          const rid = r.productId || 0;
          return (parseInt(r.rating, 10) || 5) >= 4 && activeProductIds.has(rid);
        })
        .map(r => {
          const prod = activeProducts.find(p => p.id === r.productId);
          return {
            productId: r.productId || 1,
            productName: prod ? prod.name : (r.productName || 'Produk Kriuk.in'),
            userName: r.userName || 'Pembeli Terverifikasi',
            userCity: r.userCity || 'Pembeli Terverifikasi',
            rating: parseInt(r.rating, 10) || 5,
            tag: (r.tags && r.tags[0]) || 'Ulasan Terverifikasi',
            comment: r.comment || 'Snacknya sangat renyah dan gurih, recommended banget!'
          };
        });
    } catch (err) {}

    // data ulasan
    const reviewsData = realStored;

    const avatarColors = [
      'background:#97332D;',
      'background:#d97706;',
      'background:#059669;',
      'background:#7c3aed;',
      'background:#dc2626;',
      'background:#0891b2;'
    ];

    // tampilkan card ulasan
    track.innerHTML = reviewsData.map((rev, idx) => {
      const initial = (rev.userName || 'P').charAt(0).toUpperCase();
      const colorStyle = avatarColors[idx % avatarColors.length];
      const stars = '★'.repeat(rev.rating) + (rev.rating < 5 ? '☆'.repeat(5 - rev.rating) : '');
      return `
        <div class="reviews-slider-card">
          <div>
            <a href="produk-detail/produk-detail.html?id=${rev.productId}" class="review-product-pill" title="Lihat detail produk ${rev.productName}">
              <span>${rev.productName}</span>
              <span style="font-size:0.7rem; opacity:0.7;">&rarr;</span>
            </a>
            <div class="rating-row">
              <span class="rating-stars">${stars}</span>
              <span class="rating-score">${rev.rating}.0</span>
              <span class="badge badge-amber" style="font-size:0.68rem; padding:2px 7px;"># ${rev.tag}</span>
            </div>
            <p class="review-quote">"${rev.comment}"</p>
          </div>
          <div class="reviewer-info">
            <div class="user-avatar-sm" style="${colorStyle} color:#FFF5D6; font-weight:bold; display:flex; align-items:center; justify-content:center;">${initial}</div>
            <div>
              <h5 class="reviewer-name">${rev.userName}</h5>
              <span class="reviewer-meta"><span style="color:#059669; font-weight:700;">✓</span> Pembeli Terverifikasi • ${rev.userCity}</span>
            </div>
          </div>
        </div>
      `;
    }).join('');

    let currentIndex = 0;
    let autoSlideTimer = null;
    const SLIDE_INTERVAL = 5000; // 5 Detik

    function getVisibleCount() {
      if (window.innerWidth <= 640) return 1;
      if (window.innerWidth <= 992) return 2;
      return 3;
    }

    function getMaxIndex() {
      return Math.max(0, reviewsData.length - getVisibleCount());
    }

    function updateSlider(animate = true) {
      const card = track.children[0];
      if (!card) return;
      const cardWidth = card.getBoundingClientRect().width;
      const gap = 20;
      const offset = currentIndex * (cardWidth + gap);
      track.style.transition = animate ? 'transform 0.6s cubic-bezier(0.25, 1, 0.5, 1)' : 'none';
      track.style.transform = `translateX(-${offset}px)`;

      // perbarui titik aktif
      if (dotsContainer) {
        const dots = dotsContainer.querySelectorAll('.review-dot');
        dots.forEach((dot, i) => {
          dot.classList.toggle('active', i === currentIndex);
        });
      }
    }

    function renderDots() {
      if (!dotsContainer) return;
      const maxIndex = getMaxIndex();
      let dotsHtml = '';
      for (let i = 0; i <= maxIndex; i++) {
        dotsHtml += `<button class="review-dot ${i === currentIndex ? 'active' : ''}" data-index="${i}" aria-label="Lihat ulasan ${i + 1}"></button>`;
      }
      dotsContainer.innerHTML = dotsHtml;
      dotsContainer.querySelectorAll('.review-dot').forEach(btn => {
        btn.addEventListener('click', () => {
          currentIndex = parseInt(btn.dataset.index, 10);
          updateSlider(true);
          restartAutoSlide();
        });
      });
    }

    function nextSlide(isManual = false) {
      const maxIndex = getMaxIndex();
      if (currentIndex >= maxIndex) {
        currentIndex = 0;
      } else {
        currentIndex++;
      }
      updateSlider(true);
      if (isManual) restartAutoSlide();
    }

    function prevSlide(isManual = false) {
      const maxIndex = getMaxIndex();
      if (currentIndex <= 0) {
        currentIndex = maxIndex;
      } else {
        currentIndex--;
      }
      updateSlider(true);
      if (isManual) restartAutoSlide();
    }

    function restartAutoSlide() {
      if (autoSlideTimer) clearInterval(autoSlideTimer);
      autoSlideTimer = setInterval(() => {
        nextSlide(false);
      }, SLIDE_INTERVAL);
    }

    // tombol navigasi slider
    if (prevBtn) {
      prevBtn.addEventListener('click', () => prevSlide(true));
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => nextSlide(true));
    }

    // jeda otomatis saat hover
    if (sliderWrap) {
      sliderWrap.addEventListener('mouseenter', () => {
        if (autoSlideTimer) clearInterval(autoSlideTimer);
      });
      sliderWrap.addEventListener('mouseleave', () => {
        restartAutoSlide();
      });
    }

    window.addEventListener('resize', () => {
      const maxIndex = getMaxIndex();
      if (currentIndex > maxIndex) currentIndex = maxIndex;
      renderDots();
      updateSlider(false);
    });

    renderDots();
    updateSlider(false);
    restartAutoSlide();
  }
