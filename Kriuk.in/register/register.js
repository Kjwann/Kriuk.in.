// skrip halaman register

// tampilkan/sembunyikan password
function toggleRegPassword() {
  const input = document.getElementById('regPass');
  const eye = document.getElementById('regEyeIcon');
  const eyeOff = document.getElementById('regEyeOffIcon');

  const isHidden = input.type === 'password';
  input.type = isHidden ? 'text' : 'password';
  eye.classList.toggle('hidden', isHidden);
  eyeOff.classList.toggle('hidden', !isHidden);
}

// proses daftar akun
function handleRegisterSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const phone = document.getElementById('regPhone').value.trim();

  const newUser = {
    name: name,
    email: email,
    phone: phone,
    address: "Jl. Tanimbar No. 22, Kasin, Klojen, Kota Malang 65117"
  };

  localStorage.setItem('kriuk_user', JSON.stringify(newUser));
  if (typeof App !== 'undefined' && App.syncUserToRegistry) App.syncUserToRegistry(newUser);
  App.setRole('user');
  App.showToast('Pendaftaran Berhasil', `Selamat datang di Kriuk.in, ${name}!`, 'success');
  setTimeout(() => { window.location.href = '../index.html'; }, 500);
}
