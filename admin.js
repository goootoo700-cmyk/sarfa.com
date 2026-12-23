/* ============================================================
   ATHAR | أَثَر — Admin Dashboard
   NOTE: UI-level guard only. Real protection must be server-side.
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  if (!document.body.classList.contains('admin-body')) return;
  if (!Auth.requireAdmin()) return;

  /* ---------- Tabs ---------- */
  const links = document.querySelectorAll('.sidebar nav a[data-tab]');
  const panels = document.querySelectorAll('.admin-panel');
  function showTab(name) {
    panels.forEach(p => p.classList.toggle('hidden', p.dataset.panel !== name));
    links.forEach(a => a.classList.toggle('active', a.dataset.tab === name));
  }
  links.forEach(a => a.addEventListener('click', (e) => {
    e.preventDefault();
    showTab(a.dataset.tab);
  }));
  showTab('overview');

  /* ---------- KPIs ---------- */
  function renderKPIs() {
    const s = Stats.compute();
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('kpiReports', s.reportsTotal);
    set('kpiSolved', s.reportsSolved);
    set('kpiInitiatives', s.initiativesTotal);
    set('kpiVolunteers', s.volunteersTotal);
    set('kpiHelp', s.helpTotal);
  }

  /* ---------- Reports table ---------- */
  function renderReports() {
    const tbody = document.getElementById('reportsTableBody');
    if (!tbody) return;
    const list = Reports.getAll();
    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center muted">لا توجد بلاغات.</td></tr>`;
      return;
    }
    tbody.innerHTML = list.map(r => `
      <tr>
        <td><code>${r.id}</code></td>
        <td>${ATHAR.escape(r.title)}</td>
        <td>${ATHAR.escape(r.center)}</td>
        <td><span class="status status-${r.status}">${Reports.STATUS_LABELS[r.status]}</span></td>
        <td>${ATHAR.formatDate(r.createdAt)}</td>
        <td>
          <select data-report-status="${r.id}">
            <option value="review" ${r.status === 'review' ? 'selected' : ''}>قيد المراجعة</option>
            <option value="accepted" ${r.status === 'accepted' ? 'selected' : ''}>قبول</option>
            <option value="progress" ${r.status === 'progress' ? 'selected' : ''}>جارٍ العمل</option>
            <option value="done" ${r.status === 'done' ? 'selected' : ''}>تم الحل</option>
            <option value="rejected" ${r.status === 'rejected' ? 'selected' : ''}>رفض</option>
          </select>
        </td>
      </tr>`).join('');
  }

  document.addEventListener('change', (e) => {
    const sel = e.target.closest('[data-report-status]');
    if (!sel) return;
    const id = sel.dataset.reportStatus;
    const status = sel.value;
    let reason = '';
    if (status === 'rejected') {
      reason = prompt('أدخل سبب الرفض:') || 'غير محدد';
    }
    Reports.updateStatus(id, status, reason);
    ATHAR.toast('تم تحديث حالة البلاغ.', 'success');
    renderReports();
    renderKPIs();
  });

  /* ---------- Initiatives ---------- */
  function renderInitiatives() {
    const tbody = document.getElementById('initiativesTableBody');
    if (!tbody) return;
    const list = Initiatives.getAll();
    tbody.innerHTML = list.map(i => `
      <tr>
        <td><code>${i.id}</code></td>
        <td>${ATHAR.escape(i.title)}</td>
        <td>${ATHAR.escape(i.location)}</td>
        <td>${i.registered}/${i.needed}</td>
        <td><span class="status status-${i.status}">${Initiatives.STATUS_LABELS[i.status]}</span></td>
        <td>
          <button class="btn btn-danger btn-sm" data-del-init="${i.id}">حذف</button>
        </td>
      </tr>`).join('');
  }

  document.addEventListener('click', (e) => {
    const del = e.target.closest('[data-del-init]');
    if (del) {
      if (!confirm('حذف المبادرة؟')) return;
      const list = Initiatives.getAll().filter(i => i.id !== del.dataset.delInit);
      ATHAR.write(ATHAR.KEYS.initiatives, list);
      renderInitiatives();
      ATHAR.toast('تم الحذف.', 'success');
    }
  });

  const addInitForm = document.getElementById('addInitiativeForm');
  if (addInitForm) {
    addInitForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = {
        id: ATHAR.uid('INIT'),
        title: addInitForm.title.value.trim(),
        description: addInitForm.description.value.trim(),
        location: addInitForm.location.value.trim(),
        date: addInitForm.date.value,
        type: addInitForm.type.value,
        needed: parseInt(addInitForm.needed.value, 10) || 10,
        registered: 0,
        status: 'open'
      };
      if (!data.title || !data.description || !data.location || !data.date) {
        return ATHAR.toast('أكمل جميع الحقول.', 'error');
      }
      const list = Initiatives.getAll();
      list.unshift(data);
      ATHAR.write(ATHAR.KEYS.initiatives, list);
      ATHAR.toast('تمت إضافة المبادرة.', 'success');
      addInitForm.reset();
      renderInitiatives();
      renderKPIs();
    });
  }

  /* ---------- Volunteers ---------- */
  function renderVolunteers() {
    const tbody = document.getElementById('volunteersTableBody');
    if (!tbody) return;
    const list = ATHAR.read(ATHAR.KEYS.volunteers, []);
    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="5" class="text-center muted">لا توجد طلبات تطوع.</td></tr>`;
      return;
    }
    tbody.innerHTML = list.map(v => `
      <tr>
        <td>${ATHAR.escape(v.name)}</td>
        <td>${ATHAR.escape(v.field)}</td>
        <td>${ATHAR.escape(v.region)}</td>
        <td>${ATHAR.maskPhone(v.contact)}</td>
        <td>${ATHAR.formatDate(v.createdAt)}</td>
      </tr>`).join('');
  }

  /* ---------- Help requests ---------- */
  function renderHelp() {
    const tbody = document.getElementById('helpTableBody');
    if (!tbody) return;
    const list = ATHAR.read(ATHAR.KEYS.helpRequests, []);
    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="4" class="text-center muted">لا توجد طلبات مساعدة.</td></tr>`;
      return;
    }
    tbody.innerHTML = list.map(h => `
      <tr>
        <td>${ATHAR.escape(h.type)}</td>
        <td>${ATHAR.escape(h.region)}</td>
        <td>${ATHAR.escape(h.description.slice(0, 60))}...</td>
        <td>${ATHAR.formatDate(h.createdAt)}</td>
      </tr>`).join('');
  }

  /* ---------- Users ---------- */
  function renderUsers() {
    const tbody = document.getElementById('usersTableBody');
    if (!tbody) return;
    const list = ATHAR.read(ATHAR.KEYS.users, []);
    tbody.innerHTML = list.map(u => `
      <tr>
        <td>${ATHAR.escape(u.name)}</td>
        <td>${ATHAR.escape(u.email)}</td>
        <td>${u.role === 'admin' ? 'مدير' : 'مستخدم'}</td>
        <td>${ATHAR.formatDate(u.createdAt)}</td>
      </tr>`).join('');
  }

  /* ---------- Stories ---------- */
  function renderStoriesAdmin() {
    const tbody = document.getElementById('storiesTableBody');
    if (!tbody) return;
    const list = ATHAR.read(ATHAR.KEYS.stories, []);
    tbody.innerHTML = list.map(s => `
      <tr>
        <td>${s.icon || '🌿'}</td>
        <td>${ATHAR.escape(s.title)}</td>
        <td>${ATHAR.escape(s.summary.slice(0, 50))}...</td>
        <td><button class="btn btn-danger btn-sm" data-del-story="${s.id}">حذف</button></td>
      </tr>`).join('');
  }
  document.addEventListener('click', (e) => {
    const del = e.target.closest('[data-del-story]');
    if (del) {
      const list = ATHAR.read(ATHAR.KEYS.stories, []).filter(s => s.id !== del.dataset.delStory);
      ATHAR.write(ATHAR.KEYS.stories, list);
      renderStoriesAdmin();
      ATHAR.toast('تم الحذف.', 'success');
    }
  });

  const addStoryForm = document.getElementById('addStoryForm');
  if (addStoryForm) {
    addStoryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const story = {
        id: ATHAR.uid('STORY'),
        title: addStoryForm.title.value.trim(),
        summary: addStoryForm.summary.value.trim(),
        icon: addStoryForm.icon.value.trim() || '🌿'
      };
      if (!story.title || !story.summary) return ATHAR.toast('أكمل الحقول.', 'error');
      const list = ATHAR.read(ATHAR.KEYS.stories, []);
      list.unshift(story);
      ATHAR.write(ATHAR.KEYS.stories, list);
      addStoryForm.reset();
      renderStoriesAdmin();
      ATHAR.toast('تمت إضافة القصة.', 'success');
    });
  }

  /* ---------- Init all ---------- */
  renderKPIs();
  renderReports();
  renderInitiatives();
  renderVolunteers();
  renderHelp();
  renderUsers();
  renderStoriesAdmin();
});