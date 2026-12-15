window.BST.tracker = {
  init() {
    document.querySelectorAll('.editorial-tab[data-shelf]').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.editorial-tab[data-shelf]').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        window.BST.state.activeShelfTab = tab.dataset.shelf;
        this.renderShelves();
      });
    });
  },

  async loadLibrary() {
    const app = window.BST;
    const loadingEl = document.getElementById('library-loading');
    const listEl = document.getElementById('library-list');

    loadingEl.classList.remove('hidden');
    listEl.innerHTML = '';

    try {
      const data = await app.api('/api/tracker');
      app.state.myLibrary = data.items || [];
      app.state.myStats = data.stats || {
        wantToRead: 0,
        reading: 0,
        completed: 0,
        onHold: 0,
        totalPagesRead: 0
      };

      document.getElementById('kpi-want').textContent = app.state.myStats.wantToRead;
      document.getElementById('kpi-reading').textContent = app.state.myStats.reading;
      document.getElementById('kpi-completed').textContent = app.state.myStats.completed;
      document.getElementById('kpi-hold').textContent = app.state.myStats.onHold;
      document.getElementById('kpi-pages').textContent = app.state.myStats.totalPagesRead;

      this.renderShelves();
    } catch (err) {
      app.showToast(err.message, 'error');
    } finally {
      loadingEl.classList.add('hidden');
    }
  },

  renderShelves() {
    const app = window.BST;
    const listEl = document.getElementById('library-list');
    const filtered = app.state.myLibrary.filter(
      (item) => item.book && item.status === app.state.activeShelfTab
    );

    if (filtered.length === 0) {
      const messages = {
        reading: 'No books currently being read. Pick one from Explore Books!',
        'want-to-read': 'Your Want to Read shelf is empty.',
        completed: 'No completed books yet. Keep turning pages!',
        'on-hold': 'No books currently on hold.'
      };
      listEl.innerHTML = `
        <div class="bg-white border border-[#E6DDD0] rounded-xl p-8 text-center">
          <p class="font-editorial text-lg text-[#1F2421] mb-1">Shelf is empty</p>
          <p class="text-sm text-[#5C5B57]">${messages[app.state.activeShelfTab]}</p>
        </div>
      `;
      return;
    }

    listEl.innerHTML = filtered
      .map((entry) => {
        const book = entry.book;
        const pct = Math.min(100, Math.round((entry.currentPage / book.totalPages) * 100));

        return `
          <div class="bg-white border border-[#E6DDD0] rounded-xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center gap-4">
            <div class="flex items-center gap-4 flex-1">
              <div class="w-16 h-24 flex-shrink-0 rounded-lg overflow-hidden border border-[#E6DDD0]">
                <div class="cover-frame">${app.renderCover(book)}</div>
              </div>
              <div class="flex-1">
                <h3 class="font-editorial font-bold text-lg text-[#1F2421] leading-snug">${app.escapeHtml(book.title)}</h3>
                <p class="text-xs text-[#5C5B57] mb-2">${app.escapeHtml(book.author)}</p>
                <div class="flex items-center justify-between text-xs text-[#5C5B57] mb-1">
                  <span>Progress: <strong class="text-[#1F2421]">${entry.currentPage} / ${book.totalPages} pages</strong></span>
                  <span class="font-semibold text-[#9A3412]">${pct}%</span>
                </div>
                <div class="w-full h-2 bg-[#F3EDE4] rounded-full overflow-hidden">
                  <div class="h-full bg-[#9A3412] transition-all duration-300" style="width: ${pct}%"></div>
                </div>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <label class="text-xs text-[#5C5B57] flex items-center gap-1">
                Page
                <input
                  type="number"
                  min="0"
                  max="${book.totalPages}"
                  value="${entry.currentPage}"
                  data-current-page="${entry._id}"
                  class="w-20 px-2 py-1.5 border border-[#E6DDD0] rounded-lg text-xs text-[#1F2421]"
                />
              </label>
              <label class="text-xs text-[#5C5B57] flex items-center gap-1">
                Total
                <input
                  type="number"
                  min="1"
                  value="${book.totalPages}"
                  data-total-pages="${entry._id}"
                  class="w-20 px-2 py-1.5 border border-[#E6DDD0] rounded-lg text-xs text-[#1F2421]"
                />
              </label>
              <button type="button" data-save-entry="${entry._id}" class="btn-terracotta px-3 py-1.5 text-xs">
                Save
              </button>
              <select data-status-entry="${entry._id}" class="px-2.5 py-1.5 border border-[#E6DDD0] rounded-lg text-xs bg-white text-[#1F2421]">
                <option value="want-to-read" ${entry.status === 'want-to-read' ? 'selected' : ''}>Want to Read</option>
                <option value="reading" ${entry.status === 'reading' ? 'selected' : ''}>Currently Reading</option>
                <option value="completed" ${entry.status === 'completed' ? 'selected' : ''}>Completed</option>
                <option value="on-hold" ${entry.status === 'on-hold' ? 'selected' : ''}>On Hold</option>
              </select>
              <button type="button" data-remove-entry="${entry._id}" class="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1.5 cursor-pointer">
                Remove
              </button>
            </div>
          </div>
        `;
      })
      .join('');

    listEl.querySelectorAll('[data-save-entry]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.saveEntry;
        const currentPage = Number(listEl.querySelector(`[data-current-page="${id}"]`).value);
        const totalPages = Number(listEl.querySelector(`[data-total-pages="${id}"]`).value);
        this.updateEntry(id, { currentPage, totalPages }, 'Reading progress saved!');
      });
    });

    listEl.querySelectorAll('[data-status-entry]').forEach((sel) => {
      sel.addEventListener('change', () => {
        this.updateEntry(sel.dataset.statusEntry, { status: sel.value }, 'Shelf status updated!');
      });
    });

    listEl.querySelectorAll('[data-remove-entry]').forEach((btn) => {
      btn.addEventListener('click', () => this.removeEntry(btn.dataset.removeEntry));
    });
  },

  async updateEntry(id, payload, msg) {
    try {
      await window.BST.api(`/api/tracker/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      window.BST.showToast(msg);
      await this.loadLibrary();
    } catch (err) {
      window.BST.showToast(err.message, 'error');
    }
  },

  async removeEntry(id) {
    try {
      await window.BST.api(`/api/tracker/${id}`, { method: 'DELETE' });
      window.BST.showToast('Book removed from library.');
      await this.loadLibrary();
    } catch (err) {
      window.BST.showToast(err.message, 'error');
    }
  }
};
