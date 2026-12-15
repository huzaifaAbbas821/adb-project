window.BST.books = {
  init() {
    let searchTimer;
    document.getElementById('search-input').addEventListener('input', (e) => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        window.BST.state.searchQuery = e.target.value;
        this.loadCatalog();
      }, 250);
    });

    document.getElementById('sort-select').addEventListener('change', (e) => {
      window.BST.state.sortBy = e.target.value;
      this.loadCatalog();
    });

    document.querySelectorAll('#genre-pills .genre-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('#genre-pills .genre-pill').forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        window.BST.state.selectedGenre = pill.dataset.genre;
        this.loadCatalog();
      });
    });

    document.getElementById('close-book-modal').addEventListener('click', () => this.closeModal());
    document.getElementById('book-modal').addEventListener('click', (e) => {
      if (e.target.id === 'book-modal') this.closeModal();
    });
    document.getElementById('modal-signin-link').addEventListener('click', () => {
      window.BST.auth.openModal();
    });

    document.querySelectorAll('#modal-shelf-buttons .shelf-pill').forEach((btn) => {
      btn.addEventListener('click', () => this.handleShelfAction(btn.dataset.shelfAction));
    });

    document.querySelectorAll('#star-selector .star-btn').forEach((btn) => {
      btn.addEventListener('click', () => this.setRating(Number(btn.dataset.star)));
    });

    document.getElementById('review-form').addEventListener('submit', (e) => this.handleReviewSubmit(e));
    document.getElementById('review-cancel-edit-btn').addEventListener('click', () => this.resetReviewForm());
  },

  renderCard(book) {
    const app = window.BST;
    return `
      <article class="book-card" data-book-id="${book._id}">
        <div class="cover-frame">${app.renderCover(book)}</div>
        <div class="p-4 flex-1 flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between gap-2 mb-1.5">
              <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#FFEDD5] text-[#9A3412] border border-[#FED7AA]">
                ${app.escapeHtml(book.genre)}
              </span>
              <span class="text-[11px] text-[#5C5B57]">${book.publicationYear}</span>
            </div>
            <h3 class="font-editorial font-bold text-base text-[#1F2421] line-clamp-2 leading-snug mb-1">
              ${app.escapeHtml(book.title)}
            </h3>
            <p class="text-xs text-[#5C5B57] mb-3">${app.escapeHtml(book.author)}</p>
          </div>
          <div>
            <div class="flex items-center gap-1.5 text-xs mb-3">
              <span>${app.renderStars(book.averageRating)}</span>
              <span class="font-semibold text-[#1F2421]">${(book.averageRating || 0).toFixed(1)}</span>
              <span class="text-[#5C5B57]">(${book.reviewCount || 0} reviews)</span>
            </div>
            <button type="button" class="btn-terracotta w-full py-2 text-xs">View Details</button>
          </div>
        </div>
      </article>
    `;
  },

  bindCardClicks(container) {
    container.querySelectorAll('.book-card').forEach((card) => {
      card.addEventListener('click', () => this.openModal(card.dataset.bookId));
    });
  },

  async loadCatalog() {
    const app = window.BST;
    const loadingEl = document.getElementById('books-loading');
    const emptyEl = document.getElementById('books-empty');
    const gridEl = document.getElementById('books-grid');
    const highlightsEl = document.getElementById('highlights-section');

    loadingEl.classList.remove('hidden');
    emptyEl.classList.add('hidden');
    gridEl.innerHTML = '';

    try {
      const params = new URLSearchParams();
      if (app.state.searchQuery.trim()) params.set('search', app.state.searchQuery.trim());
      if (app.state.selectedGenre !== 'All') params.set('genre', app.state.selectedGenre);
      if (app.state.sortBy) params.set('sort', app.state.sortBy);

      const isFiltering = Boolean(app.state.searchQuery.trim() || app.state.selectedGenre !== 'All');
      highlightsEl.classList.toggle('hidden', isFiltering);

      const data = await app.api(`/api/books?${params.toString()}`);
      app.state.books = data.books || [];

      if (!isFiltering) {
        const popular = [...app.state.books]
          .sort((a, b) => b.averageRating - a.averageRating || b.reviewCount - a.reviewCount)
          .slice(0, 4);
        const recent = [...app.state.books]
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 4);

        const popGrid = document.getElementById('popular-grid');
        const recGrid = document.getElementById('recent-grid');
        popGrid.innerHTML = popular.map((b) => this.renderCard(b)).join('');
        recGrid.innerHTML = recent.map((b) => this.renderCard(b)).join('');
        this.bindCardClicks(popGrid);
        this.bindCardClicks(recGrid);
      }

      if (app.state.books.length === 0) {
        emptyEl.classList.remove('hidden');
        return;
      }

      gridEl.innerHTML = app.state.books.map((b) => this.renderCard(b)).join('');
      this.bindCardClicks(gridEl);
    } catch (err) {
      app.showToast(err.message, 'error');
    } finally {
      loadingEl.classList.add('hidden');
    }
  },

  async openModal(bookId) {
    const app = window.BST;
    document.getElementById('book-modal').classList.remove('hidden');

    try {
      const [{ book }, reviewsData] = await Promise.all([
        app.api(`/api/books/${bookId}`),
        app.api(`/api/reviews/book/${bookId}`)
      ]);

      app.state.activeBook = book;
      document.getElementById('modal-cover').innerHTML = app.renderCover(book);
      document.getElementById('modal-meta-pages').textContent = `${book.totalPages} pages`;
      document.getElementById('modal-genre').textContent = book.genre;
      document.getElementById('modal-year').textContent = `Published ${book.publicationYear}`;
      document.getElementById('modal-isbn').textContent = `ISBN ${book.isbn}`;
      document.getElementById('modal-title').textContent = book.title;
      document.getElementById('modal-author').textContent = `by ${book.author}`;
      document.getElementById('modal-description').textContent =
        book.description || 'No description available.';
      this.updateModalRating(book);

      await this.refreshModalContext();
      this.renderReviews(reviewsData.reviews || []);
      this.resetReviewForm();
    } catch (err) {
      app.showToast(err.message, 'error');
      this.closeModal();
    }
  },

  updateModalRating(book) {
    const app = window.BST;
    document.getElementById('modal-rating').innerHTML = `
      <span>${app.renderStars(book.averageRating)}</span>
      <span class="font-semibold text-[#1F2421]">${(book.averageRating || 0).toFixed(1)}</span>
      <span class="text-[#5C5B57]">(${book.reviewCount || 0} total reviews)</span>
    `;
  },

  async refreshModalContext() {
    const app = window.BST;
    const hintEl = document.getElementById('modal-auth-hint');
    const btns = document.querySelectorAll('#modal-shelf-buttons .shelf-pill');

    if (!app.state.user) {
      hintEl.classList.remove('hidden');
      btns.forEach((b) => b.classList.remove('active'));
      return;
    }

    hintEl.classList.add('hidden');
    try {
      const lib = await app.api('/api/tracker');
      app.state.myLibrary = lib.items || [];
      app.state.myStats = lib.stats || app.state.myStats;
    } catch (_e) {
      // ignore
    }

    const existing = app.state.myLibrary.find(
      (item) => item.book && item.book._id === app.state.activeBook._id
    );
    btns.forEach((b) => {
      b.classList.toggle('active', Boolean(existing && existing.status === b.dataset.shelfAction));
    });
  },

  closeModal() {
    document.getElementById('book-modal').classList.add('hidden');
    window.BST.state.activeBook = null;
    this.resetReviewForm();
  },

  renderReviews(reviews) {
    const app = window.BST;
    const listEl = document.getElementById('reviews-list');

    if (reviews.length === 0) {
      listEl.innerHTML =
        '<p class="text-sm text-[#5C5B57] bg-[#FAF7F2] border border-[#E6DDD0] rounded-xl p-4">No reader reviews yet. Be the first to share your thoughts!</p>';
      return;
    }

    listEl.innerHTML = reviews
      .map((rev) => {
        const isOwner = app.state.user && rev.user && app.state.user._id === rev.user._id;
        const isAdmin = app.state.user && app.state.user.role === 'admin';
        const dateStr = new Date(rev.createdAt).toLocaleDateString(undefined, {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        });

        return `
          <div class="bg-[#FAF7F2] border border-[#E6DDD0] rounded-xl p-4">
            <div class="flex items-start justify-between gap-2">
              <div>
                <p class="text-sm font-semibold text-[#1F2421]">${app.escapeHtml(rev.user ? rev.user.name : 'Reader')}</p>
                <div class="flex items-center gap-2 text-xs">
                  <span>${app.renderStars(rev.rating)}</span>
                  <span class="text-[#5C5B57]">${dateStr}</span>
                </div>
              </div>
              <div class="flex items-center gap-1.5">
                ${
                  isOwner
                    ? `<button type="button" data-edit-review="${rev._id}" class="btn-outline-warm text-xs px-2.5 py-1">Edit</button>`
                    : ''
                }
                ${
                  isOwner || isAdmin
                    ? `<button type="button" data-delete-review="${rev._id}" class="text-xs font-medium text-red-700 bg-white border border-red-200 rounded-md px-2.5 py-1 cursor-pointer">Delete</button>`
                    : ''
                }
              </div>
            </div>
            <p class="text-sm text-[#1F2421] mt-2">${app.escapeHtml(rev.comment)}</p>
          </div>
        `;
      })
      .join('');

    listEl.querySelectorAll('[data-edit-review]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rev = reviews.find((r) => r._id === btn.dataset.editReview);
        if (!rev) return;
        app.state.editingReviewId = rev._id;
        this.setRating(rev.rating);
        document.getElementById('review-comment').value = rev.comment;
        document.getElementById('review-form-heading').textContent = 'Edit Your Review';
        document.getElementById('review-submit-btn').textContent = 'Update Review';
        document.getElementById('review-cancel-edit-btn').classList.remove('hidden');
      });
    });

    listEl.querySelectorAll('[data-delete-review]').forEach((btn) => {
      btn.addEventListener('click', () => this.handleDeleteReview(btn.dataset.deleteReview));
    });
  },

  setRating(rating) {
    window.BST.state.selectedRating = rating;
    document.querySelectorAll('#star-selector .star-btn').forEach((btn) => {
      btn.classList.toggle('filled', Number(btn.dataset.star) <= rating);
    });
    document.getElementById('selected-rating-label').textContent =
      rating > 0 ? `${rating} out of 5 stars` : 'Select 1–5 stars';
  },

  resetReviewForm() {
    window.BST.state.editingReviewId = null;
    this.setRating(0);
    document.getElementById('review-comment').value = '';
    document.getElementById('review-form-heading').textContent = 'Write a Review';
    document.getElementById('review-submit-btn').textContent = 'Submit Review';
    document.getElementById('review-cancel-edit-btn').classList.add('hidden');
  },

  async handleShelfAction(status) {
    const app = window.BST;
    if (!app.state.user) {
      app.auth.openModal();
      return;
    }
    if (!app.state.activeBook) return;

    try {
      await app.api('/api/tracker', {
        method: 'POST',
        body: JSON.stringify({ bookId: app.state.activeBook._id, status })
      });
      await this.refreshModalContext();
      app.showToast('Library shelf updated.');
    } catch (err) {
      app.showToast(err.message, 'error');
    }
  },

  async handleReviewSubmit(e) {
    e.preventDefault();
    const app = window.BST;
    if (!app.state.user) {
      app.auth.openModal();
      return;
    }
    if (!app.state.activeBook) return;

    const rating = app.state.selectedRating;
    const comment = document.getElementById('review-comment').value.trim();

    if (rating < 1 || rating > 5) {
      app.showToast('Please select a 1–5 star rating.', 'error');
      return;
    }
    if (!comment) {
      app.showToast('Please enter a review comment.', 'error');
      return;
    }

    try {
      let res;
      if (app.state.editingReviewId) {
        res = await app.api(`/api/reviews/${app.state.editingReviewId}`, {
          method: 'PUT',
          body: JSON.stringify({ rating, comment })
        });
        app.showToast('Review updated.');
      } else {
        res = await app.api('/api/reviews', {
          method: 'POST',
          body: JSON.stringify({ bookId: app.state.activeBook._id, rating, comment })
        });
        app.showToast('Review submitted.');
      }

      this.resetReviewForm();
      const reviewsData = await app.api(`/api/reviews/book/${app.state.activeBook._id}`);
      this.renderReviews(reviewsData.reviews || []);

      if (res.book) {
        app.state.activeBook = res.book;
        this.updateModalRating(res.book);
      }
      this.loadCatalog();
    } catch (err) {
      app.showToast(err.message, 'error');
    }
  },

  async handleDeleteReview(reviewId) {
    const app = window.BST;
    try {
      const res = await app.api(`/api/reviews/${reviewId}`, { method: 'DELETE' });
      app.showToast('Review deleted.');
      if (app.state.activeBook) {
        const reviewsData = await app.api(`/api/reviews/book/${app.state.activeBook._id}`);
        this.renderReviews(reviewsData.reviews || []);
        if (res.book) {
          app.state.activeBook = res.book;
          this.updateModalRating(res.book);
        }
      }
      this.loadCatalog();
    } catch (err) {
      app.showToast(err.message, 'error');
    }
  }
};
