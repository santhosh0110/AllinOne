import { DurableObject } from 'cloudflare:workers';
import router from './_worker.js';

/**
 * Global SQLite-backed Durable Object for real-time active users & total visits.
 * Works on Cloudflare Workers Free Plan (new_sqlite_classes) with zero manual D1 setup.
 */
export class LiveMetricsDO extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.ctx.blockConcurrencyWhile(async () => {
      this.ctx.storage.sql.exec(`
        CREATE TABLE IF NOT EXISTS active_visitors (
          session_token TEXT PRIMARY KEY,
          page_path TEXT NOT NULL,
          last_seen_epoch INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS site_counters (
          key TEXT PRIMARY KEY,
          value INTEGER NOT NULL DEFAULT 0
        );
      `);
    });
  }

  async fetch(request) {
    const url = new URL(request.url);
    const nowEpoch = Math.floor(Date.now() / 1000);
    const cutoff = nowEpoch - 300;

    if (url.pathname === '/ping' && request.method === 'POST') {
      let body = {};
      try {
        body = await request.json();
      } catch {
        body = {};
      }
      const token = String(body.sessionToken || '').slice(0, 64) || `anon_${crypto.randomUUID().slice(0, 12)}`;
      const pagePath = String(body.pagePath || '/').slice(0, 120);
      const isNewSession = Boolean(body.isNewSession);

      this.ctx.storage.sql.exec(
        `INSERT INTO active_visitors (session_token, page_path, last_seen_epoch)
         VALUES (?, ?, ?)
         ON CONFLICT(session_token) DO UPDATE SET page_path = excluded.page_path, last_seen_epoch = excluded.last_seen_epoch`,
        token,
        pagePath,
        nowEpoch
      );

      this.ctx.storage.sql.exec('DELETE FROM active_visitors WHERE last_seen_epoch < ?', cutoff);

      if (isNewSession) {
        this.ctx.storage.sql.exec(
          `INSERT INTO site_counters (key, value) VALUES ('total_sessions', 1)
           ON CONFLICT(key) DO UPDATE SET value = value + 1`
        );
      }

      const activeRow = this.ctx.storage.sql
        .exec('SELECT COUNT(*) as cnt FROM active_visitors WHERE last_seen_epoch >= ?', cutoff)
        .one();
      const totalRow = this.ctx.storage.sql
        .exec("SELECT value FROM site_counters WHERE key = 'total_sessions'")
        .toArray()[0];

      return Response.json({
        ok: true,
        mode: 'do-live',
        activeUsers: Math.max(1, Number(activeRow?.cnt || 1)),
        totalSessions: Math.max(1, Number(totalRow?.value || 1))
      });
    }

    if (url.pathname === '/visitors' && request.method === 'GET') {
      this.ctx.storage.sql.exec('DELETE FROM active_visitors WHERE last_seen_epoch < ?', cutoff);
      const activeRow = this.ctx.storage.sql
        .exec('SELECT COUNT(*) as cnt FROM active_visitors WHERE last_seen_epoch >= ?', cutoff)
        .one();
      const totalRow = this.ctx.storage.sql
        .exec("SELECT value FROM site_counters WHERE key = 'total_sessions'")
        .toArray()[0];

      return Response.json({
        ok: true,
        mode: 'do-live',
        activeUsers: Number(activeRow?.cnt || 0),
        totalSessions: Number(totalRow?.value || 0)
      });
    }

    return Response.json({ ok: false, error: 'Not found' }, { status: 404 });
  }
}

export default {
  fetch(request, env, ctx) {
    return router.fetch(request, env, ctx);
  }
};
