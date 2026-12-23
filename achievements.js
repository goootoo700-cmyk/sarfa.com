/* ============================================================
   ATHAR | أَثَر — Achievements & Success Stories
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  const storiesGrid = document.getElementById('storiesGrid');
  if (storiesGrid) {
    const stories = ATHAR.read(ATHAR.KEYS.stories, []);
    if (!stories.length) {
      storiesGrid.innerHTML = `<div class="empty"><div class="ic">🌱</div>لا توجد قصص نجاح منشورة بعد.</div>`;
    } else {
      storiesGrid.innerHTML = stories.map(s => `
        <div class="story-card">
          <div class="story-cover">${s.icon || '🌿'}</div>
          <div class="story-body">
            <h3>${ATHAR.escape(s.title)}</h3>
            <p>${ATHAR.escape(s.summary)}</p>
          </div>
        </div>`).join('');
    }
  }

  /* Home: latest stories */
  const latestStories = document.getElementById('latestStories');
  if (latestStories) {
    const stories = ATHAR.read(ATHAR.KEYS.stories, []).slice(0, 2);
    latestStories.innerHTML = stories.length ? stories.map(s => `
      <div class="story-card">
        <div class="story-cover">${s.icon || '🌿'}</div>
        <div class="story-body">
          <h3>${ATHAR.escape(s.title)}</h3>
          <p>${ATHAR.escape(s.summary)}</p>
        </div>
      </div>`).join('') : `<div class="empty"><div class="ic">🌱</div>لا توجد قصص بعد.</div>`;
  }

  /* Home: latest published reports */
  const latestReports = document.getElementById('latestReports');
  if (latestReports) {
    const list = Reports.getPublished().slice(0, 3);
    if (!list.length) {
      latestReports.innerHTML = `<div class="empty"><div class="ic">🗂️</div>لا توجد بلاغات منشورة بعد.</div>`;
    } else {
      latestReports.innerHTML = list.map(r => `
        <div class="card">
          <div class="flex wrap gap-10" style="justify-content:space-between">
            <h3>${ATHAR.escape(r.title)}</h3>
            <span class="status status-${r.status}">${Reports.STATUS_LABELS[r.status]}</span>
          </div>
          <p>${ATHAR.escape(r.description.slice(0, 120))}...</p>
          <div class="card-meta">
            <span class="chip">📍 ${ATHAR.escape(r.center)}، ${ATHAR.escape(r.governorate)}</span>
            <span class="chip">🏷️ ${ATHAR.escape(r.type)}</span>
          </div>
        </div>`).join('');
    }
  }
});