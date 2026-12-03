// skrip halaman login

// tampilkan/sembunyikan password
function togglePasswordVisibility() {
  const input = document.getElementById('loginPassword');
  const eyeIcon = document.getElementById('eyeIcon');
  const eyeOffIcon = document.getElementById('eyeOffIcon');

  const isHidden = input.type === 'password';
  input.type = isHidden ? 'text' : 'password';
  eyeIcon.classList.toggle('hidden', isHidden);
  eyeOffIcon.classList.toggle('hidden', !isHidden);
}

// kredensial login
const ALLOWED_LOGIN_EMAIL = 'kenzikeren@gmail.com';
const ALLOWED_LOGIN_PASSWORD = 'orangkeren67';

// proses login
function handleLoginSubmit(e) {
  e.preventDefault();
  const emailInput = document.getElementById('loginEmail');
  const passwordInput = document.getElementById('loginPassword');
  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;

  if (email !== ALLOWED_LOGIN_EMAIL) {
    App.showToast('Login Gagal', `Email tidak valid! Gunakan email ${ALLOWED_LOGIN_EMAIL} untuk masuk.`, 'error');
    emailInput.focus();
    return;
  }

  if (password !== ALLOWED_LOGIN_PASSWORD) {
    App.showToast('Login Gagal', 'Password salah! Silakan periksa kembali password Anda.', 'error');
    passwordInput.focus();
    return;
  }

  const userName = ALLOWED_LOGIN_EMAIL.split('@')[0];

  const user = {
    name: userName.charAt(0).toUpperCase() + userName.slice(1),
    email: ALLOWED_LOGIN_EMAIL,
    phone: "0812-3456-7890",
    address: "Jl. Tanimbar No. 22, Kasin, Klojen, Kota Malang 65117"
  };
  localStorage.setItem('kriuk_user', JSON.stringify(user));
  if (typeof App !== 'undefined' && App.syncUserToRegistry) App.syncUserToRegistry(user);
  App.setRole('user');

  App.showToast('Login Berhasil', `Selamat datang kembali, ${user.name}!`, 'success');
  
  const params = new URLSearchParams(window.location.search);
  const redirectUrl = params.get('redirect');
  setTimeout(() => {
    window.location.href = redirectUrl ? decodeURIComponent(redirectUrl) : '../index.html';
  }, 500);
}

// login dengan google
function loginWithGoogle() {
  const user = {
    name: "Budi Santoso",
    email: "budi.santoso@gmail.com",
    phone: "0812-3456-7890",
    address: "Jl. Tanimbar No. 22, Kasin, Klojen, Kota Malang 65117"
  };
  localStorage.setItem('kriuk_user', JSON.stringify(user));
  if (typeof App !== 'undefined' && App.syncUserToRegistry) App.syncUserToRegistry(user);
  App.setRole('user');
  App.showToast('Google OAuth', 'Login berhasil via akun Google!', 'success');
  
  const params = new URLSearchParams(window.location.search);
  const redirectUrl = params.get('redirect');
  setTimeout(() => {
    window.location.href = redirectUrl ? decodeURIComponent(redirectUrl) : '../index.html';
  }, 500);
}
