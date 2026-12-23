/* ============================================================
   ATHAR | أَثَر — Help Requests Module
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('helpForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = {
      id: ATHAR.uid('HLP'),
      type: form.type.value,
      description: form.description.value.trim(),
      region: form.region.value.trim(),
      contact: form.contact.value.trim(),
      status: 'review',
      createdAt: new Date().toISOString()
    };

    if (!data.type) return ATHAR.toast('اختر نوع المساعدة.', 'error');
    if (data.description.length < 20) return ATHAR.toast('الوصف قصير جدًا.', 'error');
    if (data.region.length < 2) return ATHAR.toast('أدخل المنطقة.', 'error');
    if (data.contact.length < 6) return ATHAR.toast('أدخل وسيلة تواصل صحيحة.', 'error');

    const list = ATHAR.read(ATHAR.KEYS.helpRequests, []);
    list.unshift(data);
    ATHAR.write(ATHAR.KEYS.helpRequests, list);
    ATHAR.addNotification('طلب مساعدة', `تم استلام طلب مساعدة جديد (${data.type}).`);
    ATHAR.toast('تم إرسال الطلب. سيتم مراجعته بسرية تامة.', 'success');
    form.reset();
  });
});