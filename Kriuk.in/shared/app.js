// fungsi utama aplikasi

const App = {
  // inisialisasi data awal
  initDefaultProducts() {
    const isInitialized = localStorage.getItem('kriuk_products_initialized');
    const dataVersion = localStorage.getItem('kriuk_data_version');
    let existing = JSON.parse(localStorage.getItem('kriuk_products') || 'null');

    // inisialisasi data produk default
    if (!isInitialized || existing === null || dataVersion !== 'v7') {
      const defaultProducts = [
        {
          id: 1,
          name: "Keripik Tempe Daun Jeruk",
          category: "Varian Asin",
          categorySlug: "asin",
          price: 24500,
          rating: 4.9,
          reviewsCount: 328,
          weight: "200 gram",
          sold: "1.4rb+",
          badge: "BEST SELLER",
          image: "../images/produk/tempe1.png",
          images: ["../images/produk/tempe1.png", "../images/produk/tempe2.png", "../images/produk/tempe3.png"],
          description: "Keripik tempe iris tipis dengan taburan bumbu rempah daun jeruk segar pilihan. Renyah, gurih, dan harum menggugah selera.",
          taste: "Gurih Rempah Daun Jeruk"
        },
        {
          id: 2,
          name: "Keripik Nangka Vacuum Fried",
          category: "Varian Manis",
          categorySlug: "manis",
          price: 29000,
          rating: 4.8,
          reviewsCount: 194,
          weight: "150 gram",
          sold: "950+",
          badge: "MANIS ALAMI",
          image: "../images/produk/nangka1.png",
          images: ["../images/produk/nangka1.png", "../images/produk/nangka2.png", "../images/produk/nangka3.png"],
          description: "Dibuat dari buah nangka matang pilihan dengan teknologi vacuum frying modern. Manis alami tanpa pemanis buatan.",
          taste: "Manis Renyah Buah Asli"
        },
        {
          id: 3,
          name: "Keripik Tempe Sagu Pedas Daun Jeruk",
          category: "Varian Pedas",
          categorySlug: "pedas",
          price: 22000,
          rating: 4.9,
          reviewsCount: 245,
          weight: "200 gram",
          sold: "2.1rb+",
          badge: "PEDAS NIKMAT",
          image: "../images/produk/tempepedas1.png",
          images: ["../images/produk/tempepedas1.png", "../images/produk/tempepedas2.png", "../images/produk/tempepedas3.png"],
          description: "Perpaduan tempe renyah dan bumbu cabai pilihan tingkat kepedasan pas yang bikin ketagihan di setiap gigitan.",
          taste: "Pedas Gurih Mantap"
        },
        {
          id: 4,
          name: "Keripik Pisang Cokelat Lumer",
          category: "Varian Manis",
          categorySlug: "manis",
          price: 23500,
          rating: 4.7,
          reviewsCount: 162,
          weight: "200 gram",
          sold: "820+",
          badge: "FAVORIT ANAK",
          image: "../images/produk/pisangcokelat1.png",
          images: ["../images/produk/pisangcokelat1.png", "../images/produk/pisangcokelat2.png", "../images/produk/pisangcokelat3.png"],
          description: "Keripik pisang kepok super renyah diselimuti selimut cokelat lumer berkualitas tinggi yang manisnya pas.",
          taste: "Manis Cokelat Lumer"
        },
        {
          id: 5,
          name: "Keripik Singkong Balado Padang",
          category: "Varian Pedas",
          categorySlug: "pedas",
          price: 19500,
          rating: 4.8,
          reviewsCount: 310,
          weight: "225 gram",
          sold: "1.9rb+",
          badge: "KHAS PADANG",
          image: "../images/produk/singkong1.png",
          images: ["../images/produk/singkong1.png", "../images/produk/singkong2.png", "../images/produk/singkong3.png"],
          description: "Keripik singkong iris tipis berbalut bumbu balado cabai merah asli khas Padang dengan aroma daun jeruk.",
          taste: "Pedas Manis Gurih"
        },
        {
          id: 7,
          name: "Keripik Apel Malang Original",
          category: "Varian Manis",
          categorySlug: "manis",
          price: 26000,
          rating: 4.9,
          reviewsCount: 280,
          weight: "120 gram",
          sold: "1.1rb+",
          badge: "KHAS MALANG",
          image: "../images/produk/apel1.png",
          images: ["../images/produk/apel1.png", "../images/produk/apel2.png", "../images/produk/apel3.png"],
          description: "Keripik apel manalagi asli Malang hasil penggorengan suhu rendah. Rasa manis asam segar alami khas buah segar.",
          taste: "Manis Asam Segar"
        },
        {
          id: 9,
          name: "Keripik Bayam Gurih Rempah",
          category: "Varian Asin",
          categorySlug: "asin",
          price: 18000,
          rating: 4.7,
          reviewsCount: 140,
          weight: "150 gram",
          sold: "640+",
          badge: "SEHAT & KRIUK",
          image: "../images/produk/bayam1.png",
          images: ["../images/produk/bayam1.png", "../images/produk/bayam2.png", "../images/produk/bayam3.png"],
          description: "Daun bayam hijau segar dengan balutan tepung beras beraroma daun kunyit dan kemiri. Renyah dan lezat.",
          taste: "Gurih Daun Hijau"
        },
        {
          id: 11,
          name: "Keripik Sukun Gurih Asin",
          category: "Varian Asin",
          categorySlug: "asin",
          price: 21500,
          rating: 4.8,
          reviewsCount: 112,
          weight: "200 gram",
          sold: "530+",
          badge: "TRADISIONAL",
          image: "../images/produk/sukun1.png",
          images: ["../images/produk/sukun1.png", "../images/produk/sukun2.png", "../images/produk/sukun3.png"],
          description: "Buah sukun tua pilihan yang diiris presisi tipis, menghasilkan tekstur renyah empuk dengan rasa gurih mentega alami.",
          taste: "Gurih Empuk"
        },
        {
          id: 12,
          name: "Keripik Tempe Original Malang",
          category: "Varian Asin",
          categorySlug: "asin",
          price: 23000,
          rating: 4.9,
          reviewsCount: 390,
          weight: "200 gram",
          sold: "2.8rb+",
          badge: "LEGENDARIS",
          image: "../images/produk/tempeori1.png",
          images: ["../images/produk/tempeori1.png", "../images/produk/tempeori2.png", "../images/produk/tempeori3.png"],
          description: "Resep tempe khas Sanan Malang yang legendaris, gurih alami tanpa daun jeruk untuk pencinta rasa orisinil.",
          taste: "Gurih Kedelai Asli"
        },
        {
          id: 13,
          name: "Keripik Pisang Keju Manis",
          category: "Varian Manis",
          categorySlug: "manis",
          price: 24000,
          rating: 4.8,
          reviewsCount: 180,
          weight: "200 gram",
          sold: "910+",
          badge: "MANIS GURIH",
          image: "../images/produk/pisangkeju1.png",
          images: ["../images/produk/pisangkeju1.png", "../images/produk/pisangkeju2.png", "../images/produk/pisangkeju3.png"],
          description: "Keripik pisang dengan taburan keju cheddar premium gurih berpadu manis susu yang menggoda.",
          taste: "Manis Gurih Keju"
        },
        {
          id: 14,
          name: "Keripik Kentang Balado Pedas",
          category: "Varian Pedas",
          categorySlug: "pedas",
          price: 27500,
          rating: 4.9,
          reviewsCount: 260,
          weight: "180 gram",
          sold: "1.3rb+",
          badge: "PEDAS CRUNCHY",
          image: "../images/produk/kentang1.png",
          images: ["../images/produk/kentang1.png", "../images/produk/kentang2.png", "../images/produk/kentang3.png"],
          description: "Kentang Dieng pilihan diiris tipis bergelombang dengan balado cabai rawit pedas mantap.",
          taste: "Pedas Gurih Renyah"
        }
      ];
      localStorage.setItem('kriuk_products', JSON.stringify(defaultProducts));
      localStorage.setItem('kriuk_categories', JSON.stringify([
        { name: "Varian Pedas", slug: "pedas" },
        { name: "Varian Manis", slug: "manis" },
        { name: "Varian Asin", slug: "asin" }
      ]));
      localStorage.setItem('kriuk_products_initialized', 'true');
      localStorage.setItem('kriuk_data_version', 'v7');

      // data awal ulasan dan pengguna
      const seedReviews = [
        {
          id: 'REV-SEED-1',
          productId: 1,
          productName: "Keripik Tempe Daun Jeruk",
          userName: "Anisa Rahmawati",
          userEmail: "anisa.rahmawati@gmail.com",
          userCity: "Jakarta Selatan",
          rating: 5,
          tags: ["Aroma Daun Jeruk Segar"],
          comment: "Kerenyahannya luar biasa! Keripik tempenya tipis kriuk, tidak berminyak, dan daun jeruknya harum banget meresap sampai ke gigitan terakhir.",
          photo: null,
          date: "20 Nov 2026",
          createdAt: new Date(2026, 10, 20, 10, 15).getTime()
        },
        {
          id: 'REV-SEED-2',
          productId: 2,
          productName: "Keripik Nangka Vacuum Fried",
          userName: "Dewi Anggraini",
          userEmail: "dewi.anggraini@gmail.com",
          userCity: "Surabaya",
          rating: 5,
          tags: ["Manis Alami Tanpa Gula"],
          comment: "Keripik nangka vacuum fried-nya manis alami buah asli tanpa gula tambahan. Renyah garing dan tebal, anak-anak di rumah suka banget.",
          photo: null,
          date: "19 Nov 2026",
          createdAt: new Date(2026, 10, 19, 14, 30).getTime()
        },
        {
          id: 'REV-SEED-3',
          productId: 3,
          productName: "Keripik Tempe Sagu Pedas Daun Jeruk",
          userName: "Rian Pratama",
          userEmail: "rian.pratama@gmail.com",
          userCity: "Bandung",
          rating: 5,
          tags: ["Pedas Gurih Mantap"],
          comment: "Perpaduan pedas cabai pilihan sama aroma daun jeruknya bener-bener nagih! Tekstur tempe sagunya renyah ringan, gak bikin capek gigi.",
          photo: null,
          date: "18 Nov 2026",
          createdAt: new Date(2026, 10, 18, 16, 45).getTime()
        },
        {
          id: 'REV-SEED-4',
          productId: 4,
          productName: "Keripik Pisang Cokelat Lumer",
          userName: "Jessica Amanda",
          userEmail: "jessica.amanda@gmail.com",
          userCity: "Tangerang",
          rating: 5,
          tags: ["Cokelat Melimpah"],
          comment: "Cokelat lumernya premium dan tebal banget tapi gak bikin eneg. Pisangnya tetap garing kriuk maksimal walau diselimuti cokelat melimpah.",
          photo: null,
          date: "17 Nov 2026",
          createdAt: new Date(2026, 10, 17, 11, 20).getTime()
        },
        {
          id: 'REV-SEED-5',
          productId: 11,
          productName: "Keripik Sukun Gurih Asin",
          userName: "Bambang Sutrisno",
          userEmail: "bambang.sutrisno@gmail.com",
          userCity: "Semarang",
          rating: 5,
          tags: ["Gurih Renyah"],
          comment: "Pengiriman cepat, packing rapi kardus plus bubble wrap tebal. Keripik sukunnya tipis renyah, gurih menteganya pas buat camilan santai!",
          photo: null,
          date: "16 Nov 2026",
          createdAt: new Date(2026, 10, 16, 9, 10).getTime()
        },
        {
          id: 'REV-SEED-6',
          productId: 7,
          productName: "Keripik Apel Malang Original",
          userName: "Farhan Maulana",
          userEmail: "farhan.maulana@gmail.com",
          userCity: "Malang",
          rating: 5,
          tags: ["Khas Malang Autentik"],
          comment: "Rasa manis asam segar alaminya benar-benar khas apel manalagi Malang. Proses vacuum frying bikin teksturnya renyah empuk.",
          photo: null,
          date: "11 Nov 2026",
          createdAt: new Date(2026, 10, 11, 13, 0).getTime()
        },
        {
          id: 'REV-SEED-7',
          productId: 12,
          productName: "Keripik Tempe Original Malang",
          userName: "Siti Rahmawati",
          userEmail: "siti.rahmawati@gmail.com",
          userCity: "Yogyakarta",
          rating: 5,
          tags: ["Resep Sanan Legendaris"],
          comment: "Tempe Sanan legendaris yang selalu bikin kangen kampung halaman. Bumbu bawang ketumbarnya autentik, renyah gurih alami tanpa pengawet.",
          photo: null,
          date: "10 Nov 2026",
          createdAt: new Date(2026, 10, 10, 15, 25).getTime()
        },
        {
          id: 'REV-SEED-8',
          productId: 14,
          productName: "Keripik Kentang Balado Pedas",
          userName: "Hendra Gunawan",
          userEmail: "hendra.gunawan@gmail.com",
          userCity: "Bekasi",
          rating: 5,
          tags: ["Pedas Rawit Crunchy"],
          comment: "Potongan kentang Dieng bergelombang yang renyah pol! Balado cabai rawitnya nendang tapi sedap, langsung habis sebungkus sekali buka.",
          photo: null,
          date: "08 Nov 2026",
          createdAt: new Date(2026, 10, 8, 19, 0).getTime()
        }
      ];

      const existingReviews = JSON.parse(localStorage.getItem('kriuk_reviews') || '[]');
      const mergedReviews = [...existingReviews];
      seedReviews.forEach(sr => {
        if (!mergedReviews.some(r => r.id === sr.id)) {
          mergedReviews.push(sr);
        }
      });
      localStorage.setItem('kriuk_reviews', JSON.stringify(mergedReviews));

      const seedUsers = [
        { name: "Anisa Rahmawati", email: "anisa.rahmawati@gmail.com", phone: "0812-3401-1122", address: "Jl. Kemang Raya No. 18, Jakarta Selatan", avatar: null, lastLogin: "2026-11-20T10:15:00.000Z" },
        { name: "Dewi Anggraini", email: "dewi.anggraini@gmail.com", phone: "0813-5520-8899", address: "Jl. Darmo Permai No. 45, Surabaya", avatar: null, lastLogin: "2026-11-19T14:30:00.000Z" },
        { name: "Rian Pratama", email: "rian.pratama@gmail.com", phone: "0856-2211-4433", address: "Jl. Dago Pakar Barat No. 12, Bandung", avatar: null, lastLogin: "2026-11-18T16:45:00.000Z" },
        { name: "Jessica Amanda", email: "jessica.amanda@gmail.com", phone: "0818-7766-5544", address: "BSD City Sektor 7 Blok B2, Tangerang", avatar: null, lastLogin: "2026-11-17T11:20:00.000Z" },
        { name: "Bambang Sutrisno", email: "bambang.sutrisno@gmail.com", phone: "0821-9900-3344", address: "Jl. Pandanaran No. 74, Semarang", avatar: null, lastLogin: "2026-11-16T09:10:00.000Z" },
        { name: "Farhan Maulana", email: "farhan.maulana@gmail.com", phone: "0819-0011-2233", address: "Jl. Soekarno Hatta No. 9, Malang", avatar: null, lastLogin: "2026-11-11T13:00:00.000Z" },
        { name: "Siti Rahmawati", email: "siti.rahmawati@gmail.com", phone: "0857-4455-6677", address: "Jl. Kaliurang KM 6, Yogyakarta", avatar: null, lastLogin: "2026-11-10T15:25:00.000Z" },
        { name: "Hendra Gunawan", email: "hendra.gunawan@gmail.com", phone: "0812-8877-6655", address: "Harapan Indah Blok C5, Bekasi", avatar: null, lastLogin: "2026-11-08T19:00:00.000Z" }
      ];

      const existingUsers = JSON.parse(localStorage.getItem('kriuk_users') || '[]');
      const mergedUsers = [...existingUsers];
      seedUsers.forEach(su => {
        if (!mergedUsers.some(u => (u.email || '').toLowerCase() === su.email.toLowerCase())) {
          mergedUsers.push(su);
        }
      });
      localStorage.setItem('kriuk_users', JSON.stringify(mergedUsers));
      return;
    }

    // rapikan path gambar produk
    let updated = false;
    existing.forEach(p => {
      if (p.image && p.image.startsWith('images/produk-')) {
        p.image = this.getProductImage(p);
        updated = true;
      } else if (p.image && typeof p.image === 'string' && !p.image.startsWith('data:') && !p.image.startsWith('http') && !p.image.startsWith('../images/produk/')) {
        const resolved = this.resolveAssetPath(p.image);
        if (resolved !== p.image) {
          p.image = resolved;
          updated = true;
        }
      }
      if (Array.isArray(p.images)) {
        p.images = p.images.map(img => {
          if (typeof img !== 'string') return img;
          if (img.startsWith('images/produk-')) {
            updated = true;
            return this.getProductImage(p);
          }
          if (!img.startsWith('data:') && !img.startsWith('http') && !img.startsWith('../images/produk/')) {
            const resolved = this.resolveAssetPath(img);
            if (resolved !== img) {
              updated = true;
              return resolved;
            }
          }
          return img;
        });
      }
    });
    if (updated) {
      localStorage.setItem('kriuk_products', JSON.stringify(existing));
    }
  },

  // ambil daftar kategori
  getCategories() {
    let categories = JSON.parse(localStorage.getItem('kriuk_categories') || 'null');
    if (!categories || !Array.isArray(categories) || categories.length === 0) {
      categories = [
        { name: "Varian Pedas", slug: "pedas" },
        { name: "Varian Manis", slug: "manis" },
        { name: "Varian Asin", slug: "asin" }
      ];
      try {
        const products = JSON.parse(localStorage.getItem('kriuk_products') || '[]');
        products.forEach(p => {
          if (p.category && !categories.some(c => c.name.toLowerCase() === p.category.toLowerCase())) {
            const slug = p.categorySlug || p.category.toLowerCase().replace(/[^a-z0-9]+/g, '-');
            categories.push({ name: p.category, slug });
          }
        });
      } catch (e) {}
      localStorage.setItem('kriuk_categories', JSON.stringify(categories));
    }
    return categories;
  },

  // tambah kategori
  addCategory(name) {
    if (!name || !name.trim()) {
      return { success: false, message: 'Nama kategori tidak boleh kosong.' };
    }
    const trimmed = name.trim();
    let categories = this.getCategories();
    if (categories.some(c => c.name.toLowerCase() === trimmed.toLowerCase())) {
      return { success: false, message: `Kategori "${trimmed}" sudah ada.` };
    }
    const slug = trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || ('cat-' + Date.now());
    const newCat = { name: trimmed, slug };
    categories.push(newCat);
    localStorage.setItem('kriuk_categories', JSON.stringify(categories));
    return { success: true, category: newCat };
  },

  // hapus kategori
  deleteCategory(slug) {
    let categories = this.getCategories();
    if (categories.length <= 1) {
      return { success: false, message: 'Minimal harus ada 1 kategori aktif.' };
    }
    categories = categories.filter(c => c.slug !== slug);
    localStorage.setItem('kriuk_categories', JSON.stringify(categories));
    return { success: true };
  },

  // ubah kategori
  updateCategory(oldSlug, newName) {
    if (!newName || !newName.trim()) {
      return { success: false, message: 'Nama kategori tidak boleh kosong.' };
    }
    const trimmed = newName.trim();
    let categories = this.getCategories();
    const idx = categories.findIndex(c => c.slug === oldSlug);
    if (idx === -1) {
      return { success: false, message: 'Kategori tidak ditemukan.' };
    }
    if (categories.some((c, i) => i !== idx && c.name.toLowerCase() === trimmed.toLowerCase())) {
      return { success: false, message: `Kategori "${trimmed}" sudah ada.` };
    }
    const oldName = categories[idx].name;
    const newSlug = trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || ('cat-' + Date.now());
    categories[idx] = { name: trimmed, slug: newSlug };
    localStorage.setItem('kriuk_categories', JSON.stringify(categories));
    // perbarui kategori pada produk
    try {
      const products = JSON.parse(localStorage.getItem('kriuk_products') || '[]');
      let changed = false;
      products.forEach(p => {
        if (p.category && p.category.toLowerCase() === oldName.toLowerCase()) {
          p.category = trimmed;
          p.categorySlug = newSlug;
          changed = true;
        }
      });
      if (changed) localStorage.setItem('kriuk_products', JSON.stringify(products));
    } catch (e) {}
    return { success: true, category: { name: trimmed, slug: newSlug } };
  },

  getRootPrefix() {
    const script = document.querySelector('script[src*="shared/app.js"]');
    if (script) {
      const src = script.getAttribute('src') || '';
      if (src.startsWith('../')) return '../';
    }
    return '';
  },

  resolveAssetPath(path) {
    if (!path || typeof path !== 'string') return path;
    if (path.startsWith('data:') || path.startsWith('http://') || path.startsWith('https://')) {
      return path;
    }
    let cleanPath = path.trim();
    if (cleanPath.startsWith('../')) cleanPath = cleanPath.slice(3);
    else if (cleanPath.startsWith('./')) cleanPath = cleanPath.slice(2);
    else if (cleanPath.startsWith('/')) cleanPath = cleanPath.slice(1);

    // arahkan path gambar ke folder produk
    if (/^images\/[^/]+\.(png|jpe?g|webp)$/i.test(cleanPath) &&
        cleanPath !== 'images/background.png' &&
        cleanPath !== 'images/hero-utama.jpg') {
      cleanPath = cleanPath.replace(/^images\//i, 'images/produk/');
    }

    return `${this.getRootPrefix()}${cleanPath}`;
  },

  getProductImage(product) {
    if (product.image && !product.image.startsWith('images/produk-')) {
      return this.resolveAssetPath(product.image);
    }
    const colors = [
      ['#F59E0B', '#D97706'], // Amber
      ['#10B981', '#059669'], // Emerald
      ['#EF4444', '#DC2626'], // Red
      ['#8B5CF6', '#7C3AED'], // Violet
      ['#3B82F6', '#2563EB'], // Blue
      ['#EC4899', '#DB2777'], // Pink
    ];
    const colorPair = colors[(product.id || 1) % colors.length];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
      <defs>
        <linearGradient id="grad${product.id}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${colorPair[0]}"/>
          <stop offset="100%" stop-color="${colorPair[1]}"/>
        </linearGradient>
      </defs>
      <rect width="300" height="300" fill="#f8fafc"/>
      <circle cx="150" cy="140" r="100" fill="url(#grad${product.id})" opacity="0.12"/>
      <g transform="translate(75, 65)">
        <rect x="25" y="40" width="100" height="110" rx="16" fill="url(#grad${product.id})"/>
        <path d="M45 40 L45 25 Q75 10 105 25 L105 40" fill="none" stroke="${colorPair[1]}" stroke-width="6" stroke-linecap="round"/>
        <circle cx="75" cy="85" r="28" fill="#FFF5D6" opacity="0.9"/>
        <path d="M65 85 Q75 75 85 85 T95 85" fill="none" stroke="${colorPair[1]}" stroke-width="4" stroke-linecap="round"/>
        <text x="75" y="130" font-family="sans-serif" font-weight="bold" font-size="11" fill="#FFF5D6" text-anchor="middle">KRIUK.IN</text>
      </g>
      <text x="150" y="245" font-family="sans-serif" font-weight="bold" font-size="13" fill="#334155" text-anchor="middle">${(product.name || '').substring(0, 24)}</text>
      <text x="150" y="265" font-family="sans-serif" font-size="11" fill="#64748b" text-anchor="middle">${product.weight || '200 gram'}</text>
    </svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  },

  // format harga rupiah
  formatCurrency(amount) {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(amount || 0);
  },

  // ambil data keranjang
  getCart() {
    const cart = JSON.parse(localStorage.getItem('kriuk_cart') || '[]');
    return cart.map(item => ({
      ...item,
      selected: item.selected !== false
    }));
  },

  // simpan keranjang
  saveCart(cart) {
    localStorage.setItem('kriuk_cart', JSON.stringify(cart));
    this.updateCartBadge();
  },

  // tambah produk ke keranjang
  addToCart(productId, qtyToAdd = 1) {
    if (!this.isLoggedIn()) {
      this.showToast('Perlu Login', 'Silakan masuk ke akun Anda terlebih dahulu untuk menambah ke keranjang.', 'warning');
      setTimeout(() => {
        const returnUrl = encodeURIComponent(window.location.pathname + window.location.search);
        window.location.href = `${this.getRootPrefix()}login/login.html?redirect=${returnUrl}`;
      }, 700);
      return false;
    }

    const products = JSON.parse(localStorage.getItem('kriuk_products') || '[]');
    const product = products.find(p => p.id === productId);
    if (!product) return false;

    let cart = this.getCart();
    const existing = cart.find(item => item.id === productId);

    if (existing) {
      existing.qty += qtyToAdd;
      existing.selected = true;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        weight: product.weight,
        image: product.image,
        qty: qtyToAdd,
        selected: true
      });
    }

    this.saveCart(cart);
    this.showToast('Berhasil Ditambahkan', `${product.name} (x${qtyToAdd}) masuk keranjang!`, 'success');
    return true;
  },

  // beli langsung
  buyNow(productId, qty = 1) {
    if (!this.isLoggedIn()) {
      this.showToast('Perlu Login', 'Silakan masuk ke akun Anda terlebih dahulu untuk membeli produk.', 'warning');
      setTimeout(() => {
        const returnUrl = encodeURIComponent(window.location.pathname + window.location.search);
        window.location.href = `${this.getRootPrefix()}login/login.html?redirect=${returnUrl}`;
      }, 700);
      return false;
    }

    const success = this.addToCart(productId, qty);
    if (success) {
      setTimeout(() => {
        window.location.href = `${this.getRootPrefix()}keranjang/keranjang.html`;
      }, 400);
    }
  },

  toggleCartItemSelection(productId, isSelected) {
    let cart = this.getCart();
    const item = cart.find(i => i.id === productId);
    if (item) {
      item.selected = !!isSelected;
      this.saveCart(cart);
    }
  },

  toggleSelectAllCart(isSelected) {
    let cart = this.getCart();
    cart.forEach(item => {
      item.selected = !!isSelected;
    });
    this.saveCart(cart);
  },

  updateCartQty(productId, delta) {
    let cart = this.getCart();
    const item = cart.find(i => i.id === productId);
    if (!item) return;

    item.qty += delta;
    if (item.qty <= 0) {
      cart = cart.filter(i => i.id !== productId);
    }

    this.saveCart(cart);
    if (typeof renderCartPage === 'function') {
      renderCartPage();
    }
  },

  // hapus item dari keranjang
  removeFromCart(productId) {
    let cart = this.getCart();
    cart = cart.filter(i => i.id !== productId);
    this.saveCart(cart);
    this.showToast('Dihapus', 'Item dihapus dari keranjang belanja.', 'info');
    if (typeof renderCartPage === 'function') {
      renderCartPage();
    }
  },

  updateCartBadge() {
    const cart = this.getCart();
    const totalQty = cart.reduce((sum, item) => sum + (item.qty || 0), 0);
    document.querySelectorAll('.cart-count').forEach(el => {
      el.textContent = totalQty;
    });
  },

  getUser() {
    return JSON.parse(localStorage.getItem('kriuk_user') || 'null');
  },

  getAllUsers() {
    let users = JSON.parse(localStorage.getItem('kriuk_users') || '[]');
    const currentUser = this.getUser();
    if (currentUser && currentUser.email) {
      const idx = users.findIndex(u => (u.email || '').toLowerCase() === currentUser.email.toLowerCase());
      if (idx === -1) {
        users.unshift({
          name: currentUser.name || '',
          email: currentUser.email,
          phone: currentUser.phone || '',
          address: currentUser.address || '',
          avatar: currentUser.avatar || null,
          lastLogin: new Date().toISOString()
        });
      }
    }
    return users.map(u => {
      const isCurrent = !!(currentUser && currentUser.email && (u.email || '').toLowerCase() === currentUser.email.toLowerCase());
      return {
        name: u.name || 'Pengguna',
        email: u.email || '-',
        phone: u.phone || '-',
        address: u.address || '-',
        avatar: u.avatar || null,
        lastLogin: u.lastLogin || null,
        isLoggedIn: isCurrent
      };
    });
  },

  syncUserToRegistry(user) {
    if (!user || !user.email) return;
    let users = JSON.parse(localStorage.getItem('kriuk_users') || '[]');
    const safeUser = {
      name: user.name || '',
      email: user.email,
      phone: user.phone || '',
      address: user.address || '',
      avatar: user.avatar || null,
      lastLogin: new Date().toISOString()
    };
    const idx = users.findIndex(u => (u.email || '').toLowerCase() === safeUser.email.toLowerCase());
    if (idx !== -1) {
      users[idx] = { ...users[idx], ...safeUser };
    } else {
      users.unshift(safeUser);
    }
    localStorage.setItem('kriuk_users', JSON.stringify(users));
  },

  deleteUserAccount(email) {
    if (!email) return false;
    let users = JSON.parse(localStorage.getItem('kriuk_users') || '[]');
    users = users.filter(u => (u.email || '').toLowerCase() !== email.toLowerCase());
    localStorage.setItem('kriuk_users', JSON.stringify(users));

    const currentUser = this.getUser();
    if (currentUser && (currentUser.email || '').toLowerCase() === email.toLowerCase()) {
      localStorage.removeItem('kriuk_user');
      this.setRole('guest');
    }
    return true;
  },

  // cek status login
  isLoggedIn() {
    return this.getUser() !== null;
  },

  setRole(role) {
    localStorage.setItem('kriuk_role', role);
  },

  requireAuth(actionName, callback) {
    if (!this.isLoggedIn()) {
      this.showToast('Perlu Login', `Silakan masuk terlebih dahulu untuk ${actionName}.`, 'warning');
      setTimeout(() => {
        const returnUrl = encodeURIComponent(window.location.pathname + window.location.search);
        window.location.href = `${this.getRootPrefix()}login/login.html?redirect=${returnUrl}`;
      }, 600);
      return false;
    }
    if (typeof callback === 'function') callback();
    return true;
  },

  // keluar akun
  logout() {
    localStorage.removeItem('kriuk_user');
    this.setRole('guest');
    this.showToast('Logout', 'Anda telah keluar dari akun.', 'info');
    setTimeout(() => { window.location.href = `${this.getRootPrefix()}index.html`; }, 400);
  },

  renderAuthNav() {
    const authArea = document.getElementById('authNavArea');
    if (!authArea) return;

    if (this.isLoggedIn()) {
      const user = this.getUser();
      const initial = (user.name || 'U').charAt(0).toUpperCase();
      const avatarHtml = user.avatar 
        ? `<img src="${user.avatar}" class="user-avatar-sm" style="object-fit:cover;">`
        : `<div class="user-avatar-sm">${initial}</div>`;

      authArea.innerHTML = `
        <a href="${this.getRootPrefix()}akun/akun.html" class="user-profile-btn" title="Buka Akun Saya">
          ${avatarHtml}
          <span class="user-nav-label">${user.name.split(' ')[0]}</span>
        </a>
      `;
    } else {
      authArea.innerHTML = `
        <a href="${this.getRootPrefix()}login/login.html" class="btn btn-primary btn-sm">Masuk</a>
      `;
    }
  },

  hasUserPurchasedProduct(productId) {
    if (!this.isLoggedIn()) return false;
    const orders = JSON.parse(localStorage.getItem('kriuk_orders') || '[]');
    return orders.some(order => {
      const isCompleted = (order.status === 'Pesanan Tiba' || order.status === 'Selesai' || order.status === 'Tiba');
      if (!isCompleted) return false;
      return (order.items || []).some(item => parseInt(item.id) === parseInt(productId));
    });
  },

  // ambil ulasan produk
  getReviews(productId) {
    const allReviews = JSON.parse(localStorage.getItem('kriuk_reviews') || '[]');
    if (productId) {
      return allReviews.filter(r => parseInt(r.productId) === parseInt(productId));
    }
    return allReviews;
  },

  saveReview(reviewData) {
    const allReviews = JSON.parse(localStorage.getItem('kriuk_reviews') || '[]');
    const newReview = {
      id: 'REV-' + Date.now(),
      productId: parseInt(reviewData.productId),
      productName: reviewData.productName || '',
      userName: reviewData.userName || 'Pembeli',
      userEmail: reviewData.userEmail || '',
      rating: parseInt(reviewData.rating) || 5,
      tags: reviewData.tags || [],
      comment: reviewData.comment || '',
      photo: reviewData.photo || null,
      date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
      createdAt: Date.now()
    };
    allReviews.unshift(newReview);
    localStorage.setItem('kriuk_reviews', JSON.stringify(allReviews));

    this.recalculateProductRating(reviewData.productId);
    return newReview;
  },

  deleteReview(reviewId) {
    let allReviews = JSON.parse(localStorage.getItem('kriuk_reviews') || '[]');
    const target = allReviews.find(r => r.id === reviewId);
    allReviews = allReviews.filter(r => r.id !== reviewId);
    localStorage.setItem('kriuk_reviews', JSON.stringify(allReviews));

    if (target && target.productId) {
      this.recalculateProductRating(target.productId);
    }
    this.showToast('Dihapus', 'Penilaian Anda berhasil dihapus.', 'info');
  },

  recalculateProductRating(productId) {
    const products = JSON.parse(localStorage.getItem('kriuk_products') || '[]');
    const prod = products.find(p => p.id === parseInt(productId));
    if (!prod) return;

    const prodReviews = this.getReviews(productId);
    if (prodReviews.length > 0) {
      const avg = prodReviews.reduce((sum, r) => sum + r.rating, 0) / prodReviews.length;
      prod.rating = parseFloat(avg.toFixed(1));
      prod.reviewsCount = (prod.reviewsCount || 0) + 1;
      localStorage.setItem('kriuk_products', JSON.stringify(products));
    }
  },

  updateOrderStatus(orderId, newStatus) {
    const orders = JSON.parse(localStorage.getItem('kriuk_orders') || '[]');
    const order = orders.find(o => o.orderId === orderId);
    if (order) {
      order.status = newStatus;
      localStorage.setItem('kriuk_orders', JSON.stringify(orders));
    }

    const latest = JSON.parse(localStorage.getItem('sentra_latest_order') || '{}');
    if (latest && latest.orderId === orderId) {
      latest.status = newStatus;
      localStorage.setItem('sentra_latest_order', JSON.stringify(latest));
    }
  },

  // tampilkan notifikasi
  showToast(title, message, type = 'success') {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.style.cssText = "position:fixed; bottom:24px; right:24px; z-index:99999; display:flex; flex-direction:column; gap:10px;";
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    let borderColor = '#EBA239';
    let iconSymbol = '✓';
    if (type === 'warning') { borderColor = '#EBA239'; iconSymbol = '!'; }
    if (type === 'info') { borderColor = '#FFF5D6'; iconSymbol = 'i'; }
    if (type === 'error') { borderColor = '#EBA239'; iconSymbol = '✕'; }

    toast.style.cssText = `
      background:#4A1815; color:#FFF5D6; padding:14px 18px; border-radius:12px;
      box-shadow:0 10px 25px rgba(74, 24, 21, 0.28); display:flex; align-items:center; gap:12px;
      min-width:280px; max-width:380px; border-left:4px solid ${borderColor};
      transform:translateX(100px); opacity:0; transition:all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    `;

    toast.innerHTML = `
      <div style="font-size:1.15rem; font-weight:bold; color:${borderColor};">${iconSymbol}</div>
      <div style="flex:1;">
        <div style="font-weight:700; font-size:0.88rem; margin-bottom:2px;">${title}</div>
        <div style="font-size:0.78rem; color:rgba(255, 228, 161, 0.85); line-height:1.4;">${message}</div>
      </div>
    `;

    container.appendChild(toast);
    setTimeout(() => { toast.style.transform = 'translateX(0)'; toast.style.opacity = '1'; }, 20);

    setTimeout(() => {
      toast.style.transform = 'translateX(100px)';
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }
};

document.addEventListener('DOMContentLoaded', () => {
  App.initDefaultProducts();
  App.updateCartBadge();
  App.renderAuthNav();
});
