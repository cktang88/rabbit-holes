// S-Curves: data integrity, derived numbers, toggles and axis fitting.
module.exports = {
  page: 's-curves/index.html',
  tests: {
    'data: 12 adoption series and 11 job series, every point sourced': async ({ page, eq, ok }) => {
      const r = await page.evaluate(() => { const D = window.SC_DATA; const bad = [];
        for (const g of ['adopt', 'jobs']) for (const [k, pts] of Object.entries(D[g])) for (const p of pts) { if (!D.src[p[2]]) bad.push(k + ' no source ' + p[0]); if (g === 'adopt' && (p[1] < 0 || p[1] > 100)) bad.push(k + ' pct ' + p[1]); if (g === 'jobs' && !(p[1] > 0)) bad.push(k + ' count ' + p[1]); }
        return { a: Object.keys(D.adopt).length, j: Object.keys(D.jobs).length, notes: Object.keys(D.notes).length, bad }; });
      eq(r.a, 12); eq(r.j, 11); eq(r.notes, 11); eq(r.bad, []);
    },
    'derived: telephone slower than internet; typists and coal down 90%+ from peak; tellers peaked 2007': async ({ page, ok, eq }) => {
      const r = await page.evaluate(() => ({ tel: __sc.SPEED['Telephone (landline)'].yrs, int: __sc.SPEED['Internet'].yrs, ty: __sc.DECL['Typists'].chg, coal: __sc.DECL['Coal miners'].chg, tp: __sc.DECL['Bank tellers'].peakY }));
      ok(r.tel > 30 && r.int < 12, JSON.stringify(r)); ok(r.ty < -0.9 && r.coal < -0.9); eq(r.tp, 2007);
    },
    'toggling lines and groups; axes refit to what is on': async ({ page, ok, eq }) => {
      await page.evaluate(() => __sc.group('Since 1980'));
      await page.waitForTimeout(900);
      const r = await page.evaluate(() => ({ on: __sc.series().filter(s => __sc.isOn(s.name)).map(s => s.name), x0: __sc.geo.X0 }));
      eq(r.on.length, 6); ok(r.x0 >= 1975, 'x axis starts near 1980, got ' + r.x0);
      await page.evaluate(() => __sc.setTab('jobs'));
      await page.click('.seg button[data-v="count"]');
      await page.evaluate(() => { for (const n of __sc.series().map(s => s.name)) if (n !== 'Travel agents' && __sc.isOn(n)) __sc.toggle(n); });
      await page.waitForTimeout(900);
      // with only travel agents on, the y axis tops out near their 105k peak, not farm workers' 11.5M
      eq(await page.evaluate(() => __sc.geo.ser.length), 1);
      const px = await page.evaluate(() => { const g = __sc.geo; const p = g.ser[0].pts.reduce((m, q) => q.y > m.y ? q : m); return g.py(p.y) - g.m.t; });
      ok(px < 60, 'peak of the only line sits near the top, offset ' + px);
    },
    'state is saved across reloads': async ({ page, eq }) => {
      await page.evaluate(() => { __sc.setTab('jobs'); __sc.toggle('Typists'); });
      await page.reload(); await page.waitForTimeout(600);
      eq(await page.evaluate(() => [__sc.S.tab, __sc.isOn('Typists')]), ['jobs', false]);
    },
    'ledger opens with tables and sources': async ({ page, ok }) => {
      await page.click('#info'); await page.waitForTimeout(200);
      const t = await page.evaluate(() => document.querySelector('.modal').textContent);
      ok(t.includes('How fast each climbed') && t.includes('Sources') && t.includes('MSHA'));
    },
  },
};
