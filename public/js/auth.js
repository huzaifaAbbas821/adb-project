window.BST.auth = {
  init() {
    document.getElementById('open-auth-btn').addEventListener('click', () => this.openModal());
    document.getElementById('close-auth-modal').addEventListener('click', () => this.closeModal());
    document.getElementById('auth-modal').addEventListener('click', (e) => {
      if (e.target.id === 'auth-modal') this.closeModal();
    });
    document.getElementById('logout-btn').addEventListener('click', () => this.logout());

    document.getElementById('tab-login').addEventListener('click', () => this.switchTab('login'));
    document.getElementById('tab-register').addEventListener('click', () => this.switchTab('register'));

    document.getElementById('fill-admin-btn').addEventListener('click', () => {
      this.switchTab('login');
      document.getElementById('login-email').value = 'admin@booktracker.com';
      document.getElementById('login-password').value = 'admin123';
    });

    document.getElementById('fill-reader-btn').addEventListener('click', () => {
      this.switchTab('login');
      document.getElementById('login-email').value = 'reader@booktracker.com';
      document.getElementById('login-password').value = 'reader123';
    });

    document.getElementById('login-form').addEventListener('submit', (e) => this.handleLogin(e));
    document.getElementById('register-form').addEventListener('submit', (e) => this.handleRegister(e));
  },

  openModal() {
    document.getElementById('auth-modal').classList.remove('hidden');
  },

  closeModal() {
    document.getElementById('auth-modal').classList.add('hidden');
  },

  switchTab(tab) {
    const isLogin = tab === 'login';
    document.getElementById('tab-login').classList.toggle('active', isLogin);
    document.getElementById('tab-register').classList.toggle('active', !isLogin);
    document.getElementById('login-form').classList.toggle('hidden', !isLogin);
    document.getElementById('register-form').classList.toggle('hidden', isLogin);
  },

  updateUI() {
    const { user, token } = window.BST.state;
    const outEl = document.getElementById('auth-logged-out');
    const inEl = document.getElementById('auth-logged-in');
    const navLib = document.getElementById('nav-library');
    const navAdm = document.getElementById('nav-admin');
    const mobLib = document.getElementById('mobile-nav-library');
    const mobAdm = document.getElementById('mobile-nav-admin');

    if (user && token) {
      outEl.classList.add('hidden');
      inEl.classList.remove('hidden');
      document.getElementById('nav-user-name').textContent = user.name;
      document.getElementById('nav-user-role').textContent = user.role;

      navLib.classList.remove('hidden');
      mobLib.classList.remove('hidden');

      const isAdmin = user.role === 'admin';
      navAdm.classList.toggle('hidden', !isAdmin);
      mobAdm.classList.toggle('hidden', !isAdmin);
    } else {
      outEl.classList.remove('hidden');
      inEl.classList.add('hidden');
      navLib.classList.add('hidden');
      navAdm.classList.add('hidden');
      mobLib.classList.add('hidden');
      mobAdm.classList.add('hidden');
    }
  },

  async verifySession() {
    this.updateUI();
    if (!window.BST.state.token) return;
    try {
      const data = await window.BST.api('/api/auth/me');
      window.BST.state.user = data.user;
      localStorage.setItem('brt_user', JSON.stringify(data.user));
      this.updateUI();
    } catch (_err) {
      this.clearSession();
    }
  },

  async completeAuth(data) {
    window.BST.state.token = data.token;
    window.BST.state.user = data.user;
    localStorage.setItem('brt_token', data.token);
    localStorage.setItem('brt_user', JSON.stringify(data.user));
    this.updateUI();
    this.closeModal();
    window.BST.showToast(`Welcome, ${data.user.name}!`);

    if (window.BST.state.activeBook) {
      await window.BST.books.refreshModalContext();
    }
  },

  clearSession() {
    window.BST.state.token = null;
    window.BST.state.user = null;
    window.BST.state.myLibrary = [];
    localStorage.removeItem('brt_token');
    localStorage.removeItem('brt_user');
    this.updateUI();
  },

  logout() {
    this.clearSession();
    window.BST.switchView('explore');
    window.BST.showToast('Signed out.');
  },

  async handleLogin(e) {
    e.preventDefault();
    try {
      const data = await window.BST.api('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: document.getElementById('login-email').value.trim(),
          password: document.getElementById('login-password').value
        })
      });
      await this.completeAuth(data);
    } catch (err) {
      window.BST.showToast(err.message, 'error');
    }
  },

  async handleRegister(e) {
    e.preventDefault();
    const password = document.getElementById('reg-password').value;
    const confirmPassword = document.getElementById('reg-confirm').value;

    if (password !== confirmPassword) {
      window.BST.showToast('Passwords do not match.', 'error');
      return;
    }

    try {
      const data = await window.BST.api('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: document.getElementById('reg-name').value.trim(),
          email: document.getElementById('reg-email').value.trim(),
          password,
          confirmPassword
        })
      });
      await this.completeAuth(data);
    } catch (err) {
      window.BST.showToast(err.message, 'error');
    }
  }
};
