/* ============================================================
   ATHAR | أَثَر — Initiatives Module
   ============================================================ */

const Initiatives = {
  STATUS_LABELS: { open: 'مفتوحة', full: 'مكتملة العدد', closed: 'مغلقة' },
  getAll() { return ATHAR.read(ATHAR.KEYS.initiatives, []); },

  registerVolunteer(id) {
    const list = this.getAll();
    const i = list.find(x => x.id === id);
    if (!i) return { ok: false, message: 'المبادرة غير موجودة.' };
    if (i.status === 'closed') return { ok: false, message: 'المبادرة مغلقة.' };
    if (i.registered >= i.needed) return { ok: false, message: 'اكتمل العدد المطلوب.' };
    i.registered++;
    if (i.registered >= i.needed) i.status = 'full';
    ATHAR.write(ATHAR.KEYS.initiatives, list);
    ATHAR.addNotification('تسجيل في مبادرة', `تم تسجيلك في: ${i.title}`);
    return { ok: true, initiative: i };
  },

  shareWhatsApp(i) {
    const text = `مبادرة: ${i.title}%0A${i.description}%0A📍 ${i.location}%0A🗓️ ${i.date}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  }
};

/* ---------- Render initiatives page ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('initiativesGrid');
  if (!grid) return;

  const searchInput = document.getElementById('searchInput');
  const regionFilter = document.getElementById('regionFilter');
  const typeFilter = document.getElementById('typeFilter');

  function render(list) {
    if (!list.length) {
      grid.innerHTML = `<div class="empty"><div class="ic">📭</div>لا توجد مبادرات مطابقة.</div>`;
      return;
    }
    grid.innerHTML = list.map(i => {
      const pct = Math.min(100, Math.round((i.registered / i.needed) * 100));
      const statusClass = i.status === 'open' ? 'open' : i.status === 'full' ? 'full' : 'closed';
      return `
        <div class="card" data-id="${i.id}">
          <div class="flex wrap gap-10" style="justify-content:space-between">
            <h3>${ATHAR.escape(i.title)}</h3>
            <span class="status status-${statusClass}">${Initiatives.STATUS_LABELS[i.status]}</span>
          </div>
          <p>${ATHAR.escape(i.description)}</p>
          <div class="card-meta">
            <span class="chip">📍 ${ATHAR.escape(i.location)}</span>
            <span class="chip">🗓️ ${ATHAR.formatDate(i.date)}</span>
            <span class="chip gold">👥 ${i.registered}/${i.needed}</span>
            <span class="chip">🏷️ ${ATHAR.escape(i.type || 'عام')}</span>
          </div>
          <div class="progress"><span style="width:${pct}%"></span></div>
          <div class="flex gap-10 wrap">
            <button class="btn btn-primary btn-sm" data-action="join" data-id="${i.id}" ${i.status !== 'open' ? 'disabled style="opacity:.5;cursor:not-allowed"' : ''}>🤝 مشاركة</button>
            <button class="btn btn-ghost btn-sm" data-action="share" data-id="${i.id}">📤 واتساب</button>
          </div>
        </div>`;
    }).join('');
  }

  function applyFilters() {
    let list = Initiatives.getAll();
    const q = (searchInput?.value || '').trim().toLowerCase();
    const region = regionFilter?.value || '';
    const type = typeFilter?.value || '';
    if (q) list = list.filter(i => (i.title + i.description + i.location).toLowerCase().includes(q));
    if (region) list = list.filter(i => i.location.includes(region));
    if (type) list = list.filter(i => i.type === type);
    render(list);
  }

  render(Initiatives.getAll());
  searchInput?.addEventListener('input', applyFilters);
  regionFilter?.addEventListener('change', applyFilters);
  typeFilter?.addEventListener('change', applyFilters);

  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const id = btn.dataset.id;
    const action = btn.dataset.action;
    const init = Initiatives.getAll().find(i => i.id === id);
    if (!init) return;

    if (action === 'join') {
      if (!Auth.isLoggedIn()) {
        ATHAR.toast('يرجى تسجيل الدخول أولًا.', 'warn');
        setTimeout(() => location.href = 'login.html', 900);
        return;
      }
      const res = Initiatives.registerVolunteer(id);
      if (!res.ok) return ATHAR.toast(res.message, 'error');
      ATHAR.toast('تم تسجيلك بنجاح!', 'success');
      applyFilters();
    }
    if (action === 'share') Initiatives.shareWhatsApp(init);
  });
});

/* ---------- Home page: latest initiatives ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const latest = document.getElementById('latestInitiatives');
  if (!latest) return;
  const list = Initiatives.getAll().slice(0, 3);
  if (!list.length) {
    latest.innerHTML = `<div class="empty"><div class="ic">📭</div>لا توجد مبادرات بعد.</div>`;
    return;
  }
  latest.innerHTML = list.map(i => `
    <div class="card">
      <div class="flex wrap gap-10" style="justify-content:space-between">
        <h3>${ATHAR.escape(i.title)}</h3>
        <span class="status status-${i.status}">${Initiatives.STATUS_LABELS[i.status]}</span>
      </div>
      <p>${ATHAR.escape(i.description)}</p>
      <div class="card-meta">
        <span class="chip">📍 ${ATHAR.escape(i.location)}</span>
        <span class="chip gold">👥 ${i.registered}/${i.needed}</span>
      </div>
    </div>`).join('');
});