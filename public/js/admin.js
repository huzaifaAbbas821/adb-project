window.BST.admin = {
  init() {
    document.querySelectorAll('.editorial-tab[data-admin-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.editorial-tab[data-admin-tab]').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        const target = tab.dataset.adminTab;
        document.getElementById('admin-tab-books').classList.toggle('hidden', target !== 'books');
        document.getElementById('admin-tab-users').classList.toggle('hidden', target !== 'users');
        document.getElementById('admin-tab-reviews').classList.toggle('hidden', target !== 'reviews');
      });
    });

    document.getElementById('open-add-book-btn').addEventListener('click', () => this.openBookModal());
    document.getElementById('close-admin-book-modal').addEventListener('click', () => this.closeBookModal());
    document.getElementById('admin-book-modal').addEventListener('click', (e) => {
      if (e.target.id === 'admin-book-modal') this.closeBookModal();
    });
    document.getElementById('admin-book-form').addEventListener('submit', (e) => this.handleSaveBook(e));
  },

  openBookModal(book = null) {
    document.getElementById('admin-book-modal').classList.remove('hidden');
    document.getElementById('admin-book-modal-title').textContent = book ? 'Edit Book' : 'Add New Book';
    document.getElementById('admin-book-id').value = book ? book._id : '';
    document.getElementById('admin-book-title').value = book ? book.title : '';
    document.getElementById('admin-book-author').value = book ? book.author : '';
    document.getElementById('admin-book-genre').value = book ? book.genre : 'Fiction';
    document.getElementById('admin-book-isbn').value = book ? book.isbn : '';
    document.getElementById('admin-book-year').value = book ? book.publicationYear : new Date().getFullYear();
    document.getElementById('admin-book-pages').value = book ? book.totalPages : '';
    document.getElementById('admin-book-cover').value = book ? book.coverImage || '' : '';
    document.getElementById('admin-book-description').value = book ? book.description || '' : '';
  },

  closeBookModal() {
    document.getElementById('admin-book-modal').classList.add('hidden');
  },

  async loadDashboard() {
    const app = window.BST;
    try {
      const [statsData, booksData, usersData] = await Promise.all([
        app.api('/api/admin/stats'),
        app.api('/api/books?limit=100'),
        app.api('/api/admin/users')
      ]);

      document.getElementById('admin-stat-books').textContent = statsData.totalBooks;
      document.getElementById('admin-stat-users').textContent = statsData.totalUsers;
      document.getElementById('admin-stat-reviews').textContent = statsData.totalReviews;
      document.getElementById('admin-stat-pages').textContent = statsData.readingStats.totalPagesRead;

      this.renderBooksTable(booksData.books || []);
      this.renderUsersTable(usersData.users || []);
      this.renderReviewsTable(statsData.reviews || []);
    } catch (err) {
      app.showToast(err.message, 'error');
    }
  },

  renderBooksTable(books) {
    const app = window.BST;
    const tbody = document.getElementById('admin-books-tbody');
    tbody.innerHTML = books
      .map(
        (b) => `
        <tr>
          <td class="py-3 pr-4 font-semibold text-[#1F2421]">${app.escapeHtml(b.title)}</td>
          <td class="py-3 pr-4 text-[#5C5B57]">${app.escapeHtml(b.author)}</td>
          <td class="py-3 pr-4">${app.escapeHtml(b.genre)}</td>
          <td class="py-3 pr-4">${b.publicationYear}</td>
          <td class="py-3 pr-4">${b.totalPages}</td>
          <td class="py-3 pr-4">${(b.averageRating || 0).toFixed(1)} (${b.reviewCount || 0})</td>
          <td class="py-3 text-right space-x-1.5">
            <button type="button" data-edit-book="${b._id}" class="btn-outline-warm text-xs px-2.5 py-1">Edit</button>
            <button type="button" data-delete-book="${b._id}" class="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-md px-2.5 py-1 cursor-pointer">Delete</button>
          </td>
        </tr>
      `
      )
      .join('');

    tbody.querySelectorAll('[data-edit-book]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const book = books.find((b) => b._id === btn.dataset.editBook);
        if (book) this.openBookModal(book);
      });
    });

    tbody.querySelectorAll('[data-delete-book]').forEach((btn) => {
      btn.addEventListener('click', () => this.handleDeleteBook(btn.dataset.deleteBook));
    });
  },

  renderUsersTable(users) {
    const app = window.BST;
    const tbody = document.getElementById('admin-users-tbody');
    tbody.innerHTML = users
      .map(
        (u) => `
        <tr>
          <td class="py-3 pr-4 font-semibold text-[#1F2421]">${app.escapeHtml(u.name)}</td>
          <td class="py-3 pr-4 text-[#5C5B57]">${app.escapeHtml(u.email)}</td>
          <td class="py-3 pr-4 uppercase text-xs font-semibold text-[#9A3412]">${app.escapeHtml(u.role)}</td>
          <td class="py-3 pr-4">${u.shelfCount}</td>
          <td class="py-3">${u.reviewCount}</td>
        </tr>
      `
      )
      .join('');
  },

  renderReviewsTable(reviews) {
    const app = window.BST;
    const tbody = document.getElementById('admin-reviews-tbody');
    tbody.innerHTML = reviews
      .map(
        (r) => `
        <tr>
          <td class="py-3 pr-4 font-semibold text-[#1F2421]">${app.escapeHtml(r.bookTitle)}</td>
          <td class="py-3 pr-4 text-[#5C5B57]">${app.escapeHtml(r.userName)}</td>
          <td class="py-3 pr-4">${r.rating} / 5</td>
          <td class="py-3 pr-4 text-[#5C5B57] max-w-xs truncate">${app.escapeHtml(r.comment)}</td>
          <td class="py-3 text-right">
            <button type="button" data-admin-del-review="${r._id}" class="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-md px-2.5 py-1 cursor-pointer">Delete</button>
          </td>
        </tr>
      `
      )
      .join('');

    tbody.querySelectorAll('[data-admin-del-review]').forEach((btn) => {
      btn.addEventListener('click', () => this.handleDeleteReview(btn.dataset.adminDelReview));
    });
  },

  async handleSaveBook(e) {
    e.preventDefault();
    const app = window.BST;
    const bookId = document.getElementById('admin-book-id').value;
    const payload = {
      title: document.getElementById('admin-book-title').value.trim(),
      author: document.getElementById('admin-book-author').value.trim(),
      genre: document.getElementById('admin-book-genre').value,
      isbn: document.getElementById('admin-book-isbn').value.trim(),
      publicationYear: Number(document.getElementById('admin-book-year').value),
      totalPages: Number(document.getElementById('admin-book-pages').value),
      coverImage: document.getElementById('admin-book-cover').value.trim(),
      description: document.getElementById('admin-book-description').value.trim()
    };

    try {
      if (bookId) {
        await app.api(`/api/books/${bookId}`, { method: 'PUT', body: JSON.stringify(payload) });
        app.showToast('Book updated.');
      } else {
        await app.api('/api/books', { method: 'POST', body: JSON.stringify(payload) });
        app.showToast('Book added.');
      }
      this.closeBookModal();
      await this.loadDashboard();
    } catch (err) {
      app.showToast(err.message, 'error');
    }
  },

  async handleDeleteBook(bookId) {
    try {
      await window.BST.api(`/api/books/${bookId}`, { method: 'DELETE' });
      window.BST.showToast('Book deleted.');
      await this.loadDashboard();
    } catch (err) {
      window.BST.showToast(err.message, 'error');
    }
  },

  async handleDeleteReview(reviewId) {
    try {
      await window.BST.api(`/api/reviews/${reviewId}`, { method: 'DELETE' });
      window.BST.showToast('Review deleted.');
      await this.loadDashboard();
    } catch (err) {
      window.BST.showToast(err.message, 'error');
    }
  }
};
