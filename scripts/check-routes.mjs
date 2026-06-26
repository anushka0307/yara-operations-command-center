const BASE = process.env.BASE_URL ?? 'http://localhost:3000';

const routes = [
  '/',
  '/initiatives',
  '/tasks',
  '/tasks?view=kanban',
  '/teams',
  '/meetings',
  '/blockers',
  '/escalations',
  '/reports',
  '/reports/generate',
  '/settings',
  '/initiatives/init-conference',
  '/initiatives/init-conference/tasks',
  '/initiatives/init-conference/teams',
  '/initiatives/init-conference/meetings',
  '/initiatives/init-conference/blockers',
  '/initiatives/init-conference/risks',
  '/initiatives/init-conference/reports',
  '/tasks/task-conf-vendor-approval',
  '/teams/team-ops-core',
  '/members/member-sarah-chen',
  '/meetings/mtg-conf-weekly',
  '/blockers/block-conf-legal',
  '/escalations/esc-conf-dep',
  '/reports/rpt-weekly-2026-w25',
  '/tasks/does-not-exist',
  '/initiatives/does-not-exist',
  '/members/does-not-exist',
];

const errorPatterns = [
  /Application error/i,
  /Internal Server Error/i,
  /Unhandled Runtime Error/i,
  /500\s*-\s*Internal Server Error/i,
  /Cannot find module/i,
  /ENOENT:/i,
  /Module not found/i,
];

async function checkRoute(path) {
  const url = `${BASE}${path}`;
  try {
    const res = await fetch(url, { redirect: 'follow' });
    const text = await res.text();
    const serverError = res.status >= 500;
    const bodyError = errorPatterns.some((p) => p.test(text));
    const nextError = text.includes('__NEXT_DATA__') && text.includes('"err"');
    return {
      path,
      status: res.status,
      ok: res.ok && !serverError && !bodyError && !nextError,
      issue: serverError
        ? `HTTP ${res.status}`
        : bodyError
          ? 'Error text in body'
          : nextError
            ? 'Next.js error payload'
            : null,
    };
  } catch (err) {
    return { path, status: 0, ok: false, issue: err.message };
  }
}

const results = [];
for (const path of routes) {
  results.push(await checkRoute(path));
}

const failed = results.filter((r) => !r.ok);
console.log(JSON.stringify({ total: results.length, passed: results.length - failed.length, failed }, null, 2));

if (failed.length) process.exit(1);
