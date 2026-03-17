/* ── State ── */
  const STORAGE_KEY = 'noted_app_v1';
  let notes = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  let searchQuery = '';

  /* ── DOM refs ── */
  const titleInput  = document.getElementById('note-title');
  const bodyInput   = document.getElementById('note-body');
  const addBtn      = document.getElementById('add-btn');
  const grid        = document.getElementById('notes-grid');
  const emptyState  = document.getElementById('empty-state');
  const badge       = document.getElementById('note-count-badge');
  const charCount   = document.getElementById('char-count');
  const searchInput = document.getElementById('search-input');
  const toast       = document.getElementById('toast');

  /* ── Helpers ── */
  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  }

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2400);
  }

  function formatDate(ts) {
    const d = new Date(ts);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function updateBadge() {
    const n = notes.length;
    badge.textContent = n === 1 ? '1 note' : `${n} notes`;
  }

  function escapeHTML(str) {
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  /* ── Render ── */
  function render() {
    const filtered = notes.filter(n => {
      const q = searchQuery.toLowerCase();
      return n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q);
    });

    // Remove existing cards (keep empty state)
    grid.querySelectorAll('.note-card').forEach(c => c.remove());

    emptyState.classList.toggle('visible', filtered.length === 0);

    filtered.forEach((note, i) => {
      const card = document.createElement('div');
      card.className = 'note-card';
      card.dataset.id = note.id;
      card.style.animationDelay = `${i * 0.05}s`;
      card.innerHTML = `
        <div class="note-card-title">${escapeHTML(note.title) || '<em style="opacity:.5;font-style:italic">Untitled</em>'}</div>
        <div class="note-card-body">${escapeHTML(note.body)}</div>
        <div class="note-card-footer">
          <span class="note-date">${formatDate(note.ts)}</span>
          <button class="delete-btn" aria-label="Delete note" data-id="${note.id}">
            <svg viewBox="0 0 24 24"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>
          </button>
        </div>`;
      grid.appendChild(card);
    });

    updateBadge();
  }

  /* ── Add note ── */
  function addNote() {
    const title = titleInput.value.trim();
    const body  = bodyInput.value.trim();
    if (!title && !body) return;

    const note = { id: Date.now().toString(), title, body, ts: Date.now() };
    notes.unshift(note);
    save();
    render();

    titleInput.value = '';
    bodyInput.value  = '';
    charCount.textContent = '0';
    addBtn.disabled = true;
    titleInput.focus();
    showToast('✓ Note saved');
  }

  /* ── Delete note ── */
  function deleteNote(id) {
    const card = grid.querySelector(`[data-id="${id}"]`);
    if (card) {
      card.classList.add('removing');
      card.addEventListener('animationend', () => {
        notes = notes.filter(n => n.id !== id);
        save();
        render();
        showToast('Note deleted');
      }, { once: true });
    }
  }

  /* ── Validation ── */
  function checkValidity() {
    const hasContent = titleInput.value.trim() || bodyInput.value.trim();
    addBtn.disabled = !hasContent;
  }

  /* ── Event listeners ── */
  titleInput.addEventListener('input', checkValidity);

  bodyInput.addEventListener('input', () => {
    charCount.textContent = bodyInput.value.length;
    checkValidity();
  });

  addBtn.addEventListener('click', addNote);

  [titleInput, bodyInput].forEach(el => {
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) addNote();
    });
  });

  grid.addEventListener('click', e => {
    const btn = e.target.closest('.delete-btn');
    if (btn) deleteNote(btn.dataset.id);
  });

  searchInput.addEventListener('input', () => {
    searchQuery = searchInput.value;
    render();
  });

  /* ── Init ── */
  render();