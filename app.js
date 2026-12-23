/* ============================================================
   ATHAR | أَثَر — Core App (Storage, Theme, UI Helpers)
   Designed & Developed by Abdelrahman Adel Elmokdem
   ============================================================ */

const ATHAR = {
  KEYS: {
    reports: 'athar_reports',
    initiatives: 'athar_initiatives',
    volunteers: 'athar_volunteers',
    helpRequests: 'athar_help_requests',
    stories: 'athar_stories',
    users: 'athar_users',
    session: 'athar_session',
    notifications: 'athar_notifications',
    theme: 'athar_theme',
    ratings: 'athar_ratings',
    settings: 'athar_settings'
  },

  read(key, fallback = []) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
  },
  write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },
  uid(prefix = 'ID') {
    return `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  },

  _hash(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) {
      h = ((h << 5) - h) + str.charCodeAt(i);
      h |= 0;
    }
    return String(h);
  },

  initTheme() {
    const saved = localStorage.getItem(this.KEYS.theme) || 'light';
    document.documentElement.setAttribute('data-theme', saved);
    this.updateThemeIcon(saved);
  },
  toggleTheme() {
    const cur = document.documentElement.getAttribute('data-theme');
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(this.KEYS.theme, next);
    this.updateThemeIcon(next);
  },
  updateThemeIcon(theme) {
    const icon = document.getElementById('themeIcon');
    if (icon) icon.textContent = theme === 'dark' ? '☀️' : '🌙';
  },

  toast(message, type = 'success') {
    let box = document.querySelector('.toast-container');
    if (!box) {
      box = document.createElement('div');
      box.className = 'toast-container';
      document.body.appendChild(box);
    }
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    const icons = { success: '✅', error: '❌', warn: '⚠️' };
    t.innerHTML = `<span>${icons[type] || 'ℹ️'}</span><span>${message}</span>`;
    box.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateX(30px)'; }, 3200);
    setTimeout(() => t.remove(), 3600);
  },

  openModal(id) {
    const m = document.getElementById(id);
    if (m) m.classList.add('open');
  },
  closeModal(id) {
    const m = document.getElementById(id);
    if (m) m.classList.remove('open');
  },

  initNavbar() {
    const toggle = document.getElementById('menuToggle');
    const links = document.getElementById('navLinks');
    if (toggle && links) {
      toggle.addEventListener('click', () => links.classList.toggle('open'));
    }
    const page = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach(a => {
      if (a.getAttribute('href') === page) a.classList.add('active');
    });
    const themeBtn = document.getElementById('themeToggle');
    if (themeBtn) themeBtn.addEventListener('click', () => this.toggleTheme());
    const notifBtn = document.getElementById('notifToggle');
    const notifPanel = document.getElementById('notifPanel');
    if (notifBtn && notifPanel) {
      notifBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        notifPanel.classList.toggle('open');
        this.renderNotifications();
      });
      document.addEventListener('click', () => notifPanel.classList.remove('open'));
      notifPanel.addEventListener('click', e => e.stopPropagation());
    }
  },

  addNotification(title, body) {
    const list = this.read(this.KEYS.notifications, []);
    list.unshift({ id: this.uid('NOTIF'), title, body, date: new Date().toISOString(), read: false });
    this.write(this.KEYS.notifications, list.slice(0, 30));
    this.updateNotifBadge();
  },
  updateNotifBadge() {
    const list = this.read(this.KEYS.notifications, []);
    const unread = list.filter(n => !n.read).length;
    const badge = document.getElementById('notifBadge');
    if (badge) {
      badge.textContent = unread;
      badge.style.display = unread ? 'grid' : 'none';
    }
  },
  renderNotifications() {
    const panel = document.getElementById('notifPanel');
    if (!panel) return;
    const list = this.read(this.KEYS.notifications, []);
    if (!list.length) {
      panel.innerHTML = `<div class="notif-item"><small>لا توجد إشعارات بعد.</small></div>`;
      return;
    }
    panel.innerHTML = list.map(n => `
      <div class="notif-item">
        <strong>${this.escape(n.title)}</strong>
        <div>${this.escape(n.body)}</div>
        <small>${new Date(n.date).toLocaleString('ar-EG')}</small>
      </div>
    `).join('');
    list.forEach(n => n.read = true);
    this.write(this.KEYS.notifications, list);
    this.updateNotifBadge();
  },

  escape(str = '') {
    return String(str).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  },
  formatDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    return d.toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });
  },
  maskPhone(phone = '') {
    if (phone.length < 5) return '*****';
    return phone.slice(0, 3) + '****' + phone.slice(-2);
  },

  getSession() {
    return this.read(this.KEYS.session, null);
  },
  setSession(user) {
    this.write(this.KEYS.session, user);
  },
  clearSession() {
    localStorage.removeItem(this.KEYS.session);
  },

  /* ---------- Seed demo data (auto — no console needed) ---------- */
  seedDemoData() {
    // ✅ 1) تأكد إن الأدمن موجود دائمًا
    const users = this.read(this.KEYS.users, []);
    const hasAdmin = users.some(u => u.email === 'admin@athar.local');
    if (!hasAdmin) {
      users.push({
        id: 'USR-ADMIN',
        name: 'مدير النظام',
        email: 'admin@athar.local',
        phone: '01000000000',
        password: this._hash('Admin@2025'),
        role: 'admin',
        demo: true,
        createdAt: new Date().toISOString()
      });
      this.write(this.KEYS.users, users);
    }

    // ✅ 2) بيانات تجريبية تُضاف مرة واحدة فقط
    if (localStorage.getItem('athar_seeded')) return;

    const demoInitiatives = [
      {
        id: 'INIT-001',
        title: 'تنظيف وتجميل مدخل القرية',
        description: 'مبادرة تطوعية لتنظيف المدخل الرئيسي وزراعة بعض الأشجار.',
        location: 'مشتول السوق',
        date: '2025-12-15',
        needed: 30,
        registered: 18,
        status: 'open',
        type: 'بيئة',
        demo: true
      },
      {
        id: 'INIT-002',
        title: 'دعم طلاب الثانوية العامة',
        description: 'دروس تقوية مجانية لطلاب الثانوية العامة في الرياضيات والفيزياء.',
        location: 'مشتول السوق',
        date: '2025-12-20',
        needed: 10,
        registered: 10,
        status: 'full',
        type: 'تعليم',
        demo: true
      },
      {
        id: 'INIT-003',
        title: 'قافلة طبية مجانية',
        description: 'قافلة طبية للكشف المجاني وتوزيع الأدوية الأساسية.',
        location: 'مركز مشتول',
        date: '2026-01-10',
        needed: 25,
        registered: 7,
        status: 'open',
        type: 'صحة',
        demo: true
      }
    ];

    const demoStories = [
      {
        id: 'STORY-001',
        title: 'من بلاغ إلى حديقة',
        summary: 'بعد بلاغ عن أرض مهجورة، تحوّلت لمتنفس أخضر يجمع أطفال الحي.',
        icon: '🌳',
        demo: true
      },
      {
        id: 'STORY-002',
        title: 'دروس تنقذ مستقبل',
        summary: 'مبادرة تعليمية ساعدت 40 طالبًا على تحسين درجاتهم.',
        icon: '📚',
        demo: true
      }
    ];

    this.write(this.KEYS.initiatives, demoInitiatives);
    this.write(this.KEYS.stories, demoStories);
    this.write(this.KEYS.reports, []);
    this.write(this.KEYS.volunteers, []);
    this.write(this.KEYS.helpRequests, []);
    this.write(this.KEYS.ratings, []);
    localStorage.setItem('athar_seeded', '1');
  }
};

/* ---------- Boot ---------- */
document.addEventListener('DOMContentLoaded', () => {
  ATHAR.seedDemoData();
  ATHAR.initTheme();
  ATHAR.initNavbar();
  ATHAR.updateNotifBadge();
});