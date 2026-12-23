/* ============================================================
   ATHAR | أَثَر — Authentication (Local demo)
   NOTE: Front-end demo only. Real auth MUST be server-side.
   ============================================================ */

const Auth = {
  hash(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) {
      h = ((h << 5) - h) + str.charCodeAt(i);
      h |= 0;
    }
    return String(h);
  },

  register({ name, email, password, phone }) {
    const users = ATHAR.read(ATHAR.KEYS.users, []);
    if (users.some(u => u.email === email)) {
      return { ok: false, message: 'هذا البريد مسجّل بالفعل.' };
    }
    const user = {
      id: ATHAR.uid('USR'),
      name,
      email,
      phone,
      password: this.hash(password),
      role: 'user',
      createdAt: new Date().toISOString()
    };
    users.push(user);
    ATHAR.write(ATHAR.KEYS.users, users);
    ATHAR.setSession({ id: user.id, name: user.name, email: user.email, role: user.role });
    return { ok: true, user };
  },

  login(email, password) {
    const users = ATHAR.read(ATHAR.KEYS.users, []);
    const user = users.find(u => u.email === email && u.password === this.hash(password));
    if (!user) return { ok: false, message: 'بيانات الدخول غير صحيحة.' };
    ATHAR.setSession({ id: user.id, name: user.name, email: user.email, role: user.role });
    return { ok: true, user };
  },

  logout() {
    ATHAR.clearSession();
    location.href = '../index.html';
  },

  isLoggedIn() {
    return !!ATHAR.getSession();
  },

  requireAdmin() {
    const s = ATHAR.getSession();
    if (!s || s.role !== 'admin') {
      ATHAR.toast('هذه الصفحة مخصصة للإدارة فقط.', 'error');
      setTimeout(() => location.href = '../login.html', 1200);
      return false;
    }
    return true;
  }
};

/* ---------- Page bindings ---------- */
document.addEventListener('DOMContentLoaded', () => {
  /* Register page */
  const regForm = document.getElementById('registerForm');
  if (regForm) {
    regForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = regForm.name.value.trim();
      const email = regForm.email.value.trim();
      const password = regForm.password.value;
      const phone = regForm.phone.value.trim();

      if (name.length < 3) return ATHAR.toast('الاسم قصير جدًا.', 'error');
      if (!/^\S+@\S+\.\S+$/.test(email)) return ATHAR.toast('بريد غير صالح.', 'error');
      if (password.length < 6) return ATHAR.toast('كلمة المرور يجب أن تكون 6 أحرف على الأقل.', 'error');

      const res = Auth.register({ name, email, password, phone });
      if (!res.ok) return ATHAR.toast(res.message, 'error');
      ATHAR.toast('تم إنشاء الحساب بنجاح!', 'success');
      setTimeout(() => location.href = 'index.html', 900);
    });
  }

  /* Login page */
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = loginForm.email.value.trim();
      const password = loginForm.password.value;
      const res = Auth.login(email, password);
      if (!res.ok) return ATHAR.toast(res.message, 'error');
      ATHAR.toast('مرحبًا بك!', 'success');
      setTimeout(() => location.href = res.user.role === 'admin' ? 'admin/dashboard.html' : 'index.html', 900);
    });
  }

  /* Logout buttons */
  document.querySelectorAll('[data-logout]').forEach(b => {
    b.addEventListener('click', (e) => { e.preventDefault(); Auth.logout(); });
  });

  /* Show/hide auth buttons */
  const session = ATHAR.getSession();
  document.querySelectorAll('[data-guest]').forEach(el => el.style.display = session ? 'none' : '');
  document.querySelectorAll('[data-auth]').forEach(el => el.style.display = session ? '' : 'none');
  document.querySelectorAll('[data-username]').forEach(el => el.textContent = session ? session.name : '');
});