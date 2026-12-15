window.BST = {
  state: {
    token: localStorage.getItem('brt_token') || null,
    user: JSON.parse(localStorage.getItem('brt_user') || 'null'),
    currentView: 'explore',
    books: [],
    myLibrary: [],
    myStats: { wantToRead: 0, reading: 0, completed: 0, onHold: 0, totalPagesRead: 0 },
    activeShelfTab: 'reading',
    searchQuery: '',
    selectedGenre: 'All',
    sortBy: 'newest',
    activeBook: null,
    selectedRating: 0,
    editingReviewId: null
  },

  async api(url, options = {}) {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    if (this.state.token) {
      headers.Authorization = `Bearer ${this.state.token}`;
    }

    const res = await fetch(url, { ...options, headers });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(data.message || `Request failed (${res.status})`);
    }
    return data;
  },

  showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.2s ease';
      setTimeout(() => toast.remove(), 200);
    }, 3000);
  },

  escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  },

  genreClass(genre) {
    return `genre-${(genre || 'fiction').toLowerCase().replace(/\s+/g, '-')}`;
  },

  renderCover(book) {
    const fallback = `
      <div class="cover-fallback ${this.genreClass(book.genre)}">
        <span class="text-[10px] uppercase tracking-widest opacity-80 font-semibold">${this.escapeHtml(book.genre)}</span>
        <div>
          <p class="font-editorial font-bold text-sm leading-snug line-clamp-2">${this.escapeHtml(book.title)}</p>
          <p class="text-[11px] opacity-80 mt-1">${this.escapeHtml(book.author)}</p>
        </div>
      </div>
    `;
    if (!book.coverImage) return fallback;

    return `
      <img
        src="${this.escapeHtml(book.coverImage)}"
        alt="${this.escapeHtml(book.title)} cover"
        loading="lazy"
        onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
      />
      <div class="cover-fallback ${this.genreClass(book.genre)}" style="display:none;">
        <span class="text-[10px] uppercase tracking-widest opacity-80 font-semibold">${this.escapeHtml(book.genre)}</span>
        <div>
          <p class="font-editorial font-bold text-sm leading-snug line-clamp-2">${this.escapeHtml(book.title)}</p>
          <p class="text-[11px] opacity-80 mt-1">${this.escapeHtml(book.author)}</p>
        </div>
      </div>
    `;
  },

  renderStars(rating) {
    const rounded = Math.round(rating || 0);
    let html = '';
    for (let i = 1; i <= 5; i++) {
      html += `<span class="${i <= rounded ? 'star-filled' : 'text-stone-300'}">&#9733;</span>`;
    }
    return html;
  },

  switchView(view) {
    if (view === 'library' && !this.state.user) {
      this.auth.openModal();
      return;
    }
    if (view === 'admin' && (!this.state.user || this.state.user.role !== 'admin')) {
      this.showToast('Admin privileges required.', 'error');
      return;
    }

    this.state.currentView = view;

    document.getElementById('view-explore').classList.toggle('hidden', view !== 'explore');
    document.getElementById('view-library').classList.toggle('hidden', view !== 'library');
    document.getElementById('view-admin').classList.toggle('hidden', view !== 'admin');

    document.querySelectorAll('.nav-btn[data-view]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === view);
    });

    if (view === 'explore') {
      this.books.loadCatalog();
    } else if (view === 'library') {
      this.tracker.loadLibrary();
    } else if (view === 'admin') {
      this.admin.loadDashboard();
    }
  },

  async init() {
    document.getElementById('brand-btn').addEventListener('click', () => this.switchView('explore'));
    document.querySelectorAll('.nav-btn[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => this.switchView(btn.dataset.view));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.books.closeModal();
        this.auth.closeModal();
        this.admin.closeBookModal();
      }
    });

    this.auth.init();
    this.books.init();
    this.tracker.init();
    this.admin.init();

    await this.auth.verifySession();
    this.updateModeBadge();
    this.books.loadCatalog();
  },

  async updateModeBadge() {
    try {
      const health = await this.api('/api/health');
      const badge = document.getElementById('mode-badge');
      const adminPill = document.getElementById('admin-mode-pill');
      if (health.mongoConnected) {
        if (badge) {
          badge.textContent = 'MongoDB Atlas';
          badge.className = 'hidden sm:inline-block text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200';
        }
        if (adminPill) {
          adminPill.textContent = 'MongoDB Atlas Connected';
          adminPill.className = 'text-xs font-semibold px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200';
        }
      }
    } catch (_e) {
      // ignore
    }
  }
};

document.addEventListener('DOMContentLoaded', () => window.BST.init());
