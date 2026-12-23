/* ============================================================
   ATHAR | أَثَر — Reports Module
   ============================================================ */

const Reports = {
  STATUS_LABELS: {
    review: 'قيد المراجعة',
    accepted: 'تم قبول البلاغ',
    progress: 'جارٍ العمل على الحل',
    done: 'تم الحل',
    rejected: 'تم رفض البلاغ'
  },

  create(data) {
    const list = ATHAR.read(ATHAR.KEYS.reports, []);
    const report = {
      id: ATHAR.uid('RPT'),
      ...data,
      status: 'review',
      createdAt: new Date().toISOString(),
      rejectReason: ''
    };
    list.unshift(report);
    ATHAR.write(ATHAR.KEYS.reports, list);
    ATHAR.addNotification('بلاغ جديد', `تم استلام البلاغ ${report.id} وهو قيد المراجعة.`);
    return report;
  },

  getAll() { return ATHAR.read(ATHAR.KEYS.reports, []); },
  getPublished() { return this.getAll().filter(r => r.status !== 'rejected'); },
  getById(id) { return this.getAll().find(r => r.id === id); },

  updateStatus(id, status, reason = '') {
    const list = this.getAll();
    const r = list.find(x => x.id === id);
    if (!r) return false;
    r.status = status;
    if (status === 'rejected') r.rejectReason = reason;
    ATHAR.write(ATHAR.KEYS.reports, list);
    return true;
  }
};

/* ---------- Report Form ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('reportForm');
  if (!form) return;

  // auto date
  const dateInput = document.getElementById('reportDate');
  if (dateInput) {
    dateInput.value = new Date().toISOString().slice(0, 10);
    dateInput.readOnly = true;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = form.title.value.trim();
    const type = form.type.value;
    const governorate = form.governorate.value;
    const center = form.center.value.trim();
    const village = form.village.value.trim();
    const description = form.description.value.trim();

    if (title.length < 5) return ATHAR.toast('عنوان المشكلة قصير جدًا.', 'error');
    if (!type) return ATHAR.toast('اختر نوع المشكلة.', 'error');
    if (!governorate) return ATHAR.toast('اختر المحافظة.', 'error');
    if (center.length < 2) return ATHAR.toast('أدخل المركز.', 'error');
    if (description.length < 20) return ATHAR.toast('الوصف قصير جدًا (20 حرفًا على الأقل).', 'error');

    const report = Reports.create({ title, type, governorate, center, village, description });
    ATHAR.toast(`تم إرسال البلاغ. رقم المتابعة: ${report.id}`, 'success');
    form.reset();
    if (dateInput) dateInput.value = new Date().toISOString().slice(0, 10);
  });

  // Track report
  const trackForm = document.getElementById('trackForm');
  if (trackForm) {
    trackForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = trackForm.trackId.value.trim().toUpperCase();
      const r = Reports.getById(id);
      const out = document.getElementById('trackResult');
      if (!r) {
        out.innerHTML = `<div class="empty"><div class="ic">🔍</div>لا يوجد بلاغ بهذا الرقم.</div>`;
        return;
      }
      out.innerHTML = `
        <div class="card">
          <div class="flex wrap gap-10" style="justify-content:space-between">
            <h3>${ATHAR.escape(r.title)}</h3>
            <span class="status status-${r.status === 'review' ? 'review' : r.status === 'accepted' ? 'accepted' : r.status === 'progress' ? 'progress' : r.status === 'done' ? 'done' : 'rejected'}">${Reports.STATUS_LABELS[r.status]}</span>
          </div>
          <p>${ATHAR.escape(r.description)}</p>
          <div class="card-meta">
            <span class="chip">📍 ${ATHAR.escape(r.center)}، ${ATHAR.escape(r.governorate)}</span>
            <span class="chip">🗓️ ${ATHAR.formatDate(r.createdAt)}</span>
            <span class="chip">🔖 ${r.id}</span>
          </div>
          ${r.status === 'rejected' && r.rejectReason ? `<p style="color:var(--danger)"><strong>سبب الرفض:</strong> ${ATHAR.escape(r.rejectReason)}</p>` : ''}
        </div>`;
    });
  }
});