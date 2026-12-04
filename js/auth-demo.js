// ============================================================================
// NOVAxLH Cinema (Phần 1) · Tương tác Hero Banner & Lưu tài khoản (localStorage)
// Kết nối trực tiếp kiến thức Bài 5 (Form JS + JSON + localStorage)
// ============================================================================

'use strict';

const USERS_KEY = 'novaxlh_cinema_users';
const CURRENT_KEY = 'novaxlh_cinema_current_user';

function readUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function showMessage(text, type) {
  const msgEl = document.getElementById('auth-msg');
  if (!msgEl) return;
  msgEl.textContent = text;
  msgEl.className = 'auth-msg ' + type;
}

// 1. Xử lý Đăng ký
const regForm = document.getElementById('register-form');
if (regForm) {
  regForm.addEventListener('submit', function (event) {
    event.preventDefault();
    const username = document.getElementById('reg-username').value.trim();
    const email = document.getElementById('reg-email').value.trim().toLowerCase();
    const password = document.getElementById('reg-password').value;

    const users = readUsers();
    const existed = users.some(function (u) { return u.email === email; });
    if (existed) {
      showMessage('Email này đã được đăng ký rồi. Hãy thử email khác hoặc Đăng nhập.', 'error');
      return;
    }

    users.push({ username: username, email: email, password: password });
    saveUsers(users);
    localStorage.setItem(CURRENT_KEY, JSON.stringify({ username: username, email: email }));
    showMessage('Tạo tài khoản thành công! Đang chuyển về Trang chủ...', 'success');
    setTimeout(function () { window.location.href = 'index.html'; }, 700);
  });
}

// 2. Xử lý Đăng nhập
const loginForm = document.getElementById('login-form');
if (loginForm) {
  loginForm.addEventListener('submit', function (event) {
    event.preventDefault();
    const email = document.getElementById('login-email').value.trim().toLowerCase();
    const password = document.getElementById('login-password').value;

    const users = readUsers();
    const found = users.find(function (u) {
      return u.email === email && u.password === password;
    });

    if (!found) {
      showMessage('Sai email hoặc mật khẩu (nếu mới vào lần đầu, hãy Đăng ký trước nhé).', 'error');
      return;
    }

    localStorage.setItem(CURRENT_KEY, JSON.stringify({ username: found.username, email: found.email }));
    showMessage('Đăng nhập thành công! Chào mừng ' + found.username + '.', 'success');
    setTimeout(function () { window.location.href = 'index.html'; }, 700);
  });
}

// 3. Hiển thị tên người dùng trên Navbar Trang chủ + Click poster đổi Banner
const navAuthArea = document.getElementById('nav-auth-area');
if (navAuthArea) {
  try {
    const current = JSON.parse(localStorage.getItem(CURRENT_KEY) || 'null');
    if (current && current.username) {
      navAuthArea.innerHTML = '';
      const trendingLink = document.createElement('a');
      trendingLink.href = '#trending';
      trendingLink.className = 'btn btn-ghost';
      trendingLink.textContent = 'Trending Movies';

      const pill = document.createElement('span');
      pill.className = 'user-pill';
      pill.textContent = 'Xin chào, ' + current.username;

      const logoutBtn = document.createElement('button');
      logoutBtn.type = 'button';
      logoutBtn.className = 'btn btn-ghost';
      logoutBtn.textContent = 'Đăng xuất';
      logoutBtn.addEventListener('click', function () {
        localStorage.removeItem(CURRENT_KEY);
        window.location.reload();
      });

      navAuthArea.append(trendingLink, pill, logoutBtn);
    }
  } catch {
    // Ignore storage parse error
  }
}

const movieCards = document.querySelectorAll('.movie-card');
const heroTitle = document.getElementById('hero-title');
const heroGenre = document.getElementById('hero-genre');
const heroDesc = document.getElementById('hero-desc');
const heroPoster = document.getElementById('hero-poster');
const dialog = document.getElementById('movie-dialog');

if (movieCards.length && heroTitle) {
  movieCards.forEach(function (card) {
    card.addEventListener('click', function () {
      movieCards.forEach(function (c) { c.classList.remove('is-active'); });
      card.classList.add('is-active');
      heroTitle.textContent = card.dataset.title || '';
      heroGenre.textContent = 'Phim nổi bật · ' + (card.dataset.genre || '');
      heroDesc.textContent = card.dataset.desc || '';
      if (heroPoster && card.dataset.poster) {
        heroPoster.src = card.dataset.poster;
        heroPoster.alt = 'Poster ' + (card.dataset.title || '');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}

function openMovieDialog(modeText) {
  if (!dialog) return;
  document.getElementById('dialog-title').textContent =
    (heroTitle ? heroTitle.textContent : 'NOVAxLH Cinema') + ' · ' + modeText;
  document.getElementById('dialog-genre').textContent = heroGenre ? heroGenre.textContent : '';
  document.getElementById('dialog-desc').textContent = heroDesc ? heroDesc.textContent : '';
  dialog.showModal();
}

const watchBtn = document.getElementById('hero-watch-btn');
const infoBtn = document.getElementById('hero-info-btn');
const closeBtn = document.getElementById('dialog-close');

if (watchBtn) watchBtn.addEventListener('click', function () { openMovieDialog('Xem trước (Buổi 7 gắn API)'); });
if (infoBtn) infoBtn.addEventListener('click', function () { openMovieDialog('Chi tiết phim'); });
if (closeBtn && dialog) closeBtn.addEventListener('click', function () { dialog.close(); });
if (dialog) {
  dialog.addEventListener('click', function (e) {
    if (e.target === dialog) dialog.close();
  });
}
