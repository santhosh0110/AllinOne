import apiWorker from './workers/owner-api.js';

/**
 * Cloudflare Pages Advanced Mode Worker.
 * _routes.json limits Worker execution strictly to /api/* and /owner/* so all static pages
 * remain on Cloudflare Pages unlimited free bandwidth.
 */
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      return apiWorker.fetch(request, env, ctx);
    }
    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }
    return new Response('Static assets binding unavailable', { status: 500 });
  }
};
