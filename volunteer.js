/* ============================================================
   ATHAR | أَثَر — Volunteer Module
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('volunteerForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = {
      id: ATHAR.uid('VOL'),
      name: form.name.value.trim(),
      skills: form.skills.value.trim(),
      field: form.field.value,
      region: form.region.value.trim(),
      contact: form.contact.value.trim(),
      createdAt: new Date().toISOString()
    };

    if (data.name.length < 3) return ATHAR.toast('الاسم قصير جدًا.', 'error');
    if (!data.skills) return ATHAR.toast('اذكر مهاراتك.', 'error');
    if (!data.field) return ATHAR.toast('اختر مجال التطوع.', 'error');
    if (data.region.length < 2) return ATHAR.toast('أدخل المنطقة.', 'error');
    if (data.contact.length < 6) return ATHAR.toast('أدخل وسيلة تواصل صحيحة.', 'error');

    const list = ATHAR.read(ATHAR.KEYS.volunteers, []);
    list.unshift(data);
    ATHAR.write(ATHAR.KEYS.volunteers, list);
    ATHAR.addNotification('تسجيل متطوع', `تم استلام طلب التطوع من ${data.name}.`);
    ATHAR.toast('تم إرسال طلب التطوع بنجاح. سنتواصل معك.', 'success');
    form.reset();
  });
});