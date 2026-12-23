/* ============================================================
   ATHAR | أَثَر — Impact Stats
   ============================================================ */

const Stats = {
  compute() {
    const reports = ATHAR.read(ATHAR.KEYS.reports, []);
    const initiatives = ATHAR.read(ATHAR.KEYS.initiatives, []);
    const volunteers = ATHAR.read(ATHAR.KEYS.volunteers, []);
    const help = ATHAR.read(ATHAR.KEYS.helpRequests, []);

    return {
      reportsTotal: reports.length,
      reportsSolved: reports.filter(r => r.status === 'done').length,
      initiativesTotal: initiatives.length,
      initiativesDone: initiatives.filter(i => i.status === 'full' || i.status === 'closed').length,
      volunteersTotal: volunteers.length + initiatives.reduce((s, i) => s + (i.registered || 0), 0),
      helpTotal: help.length,
      regions: new Set([...initiatives.map(i => i.location), ...reports.map(r => r.center)].filter(Boolean)).size
    };
  },

  animateNumber(el, target) {
    const start = 0;
    const duration = 1200;
    const t0 = performance.now();
    function tick(t) {
      const p = Math.min(1, (t - t0) / duration);
      el.textContent = Math.floor(start + (target - start) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
};

document.addEventListener('DOMContentLoaded', () => {
  const map = {
    statReports: 'reportsSolved',
    statInitiatives: 'initiativesTotal',
    statVolunteers: 'volunteersTotal',
    statRegions: 'regions'
  };
  const stats = Stats.compute();
  Object.entries(map).forEach(([elId, key]) => {
    const el = document.getElementById(elId);
    if (el) Stats.animateNumber(el, stats[key]);
  });

  /* Achievements page detailed stats */
  const achReports = document.getElementById('achReports');
  if (achReports) {
    achReports.textContent = stats.reportsSolved;
    document.getElementById('achInitiatives').textContent = stats.initiativesDone;
    document.getElementById('achVolunteers').textContent = stats.volunteersTotal;
    document.getElementById('achRegions').textContent = stats.regions;
  }
});