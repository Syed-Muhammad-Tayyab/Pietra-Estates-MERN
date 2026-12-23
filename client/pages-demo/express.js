// A tiny Express-compatible Router for the browser. The GitHub Pages build swaps it in for
// `express`, so the real files in server/routes/ run unchanged, with no server behind them.
const compile = (p) => {
  const keys = [];
  const rx = p === '/' ? /^\/?$/ : new RegExp(`^${p.replace(/:(\w+)/g, (_m, k) => { keys.push(k); return '([^/]+)'; })}/?$`);
  return { rx, keys };
};

export function Router() {
  const layers = [];
  const router = {
    use: (...handlers) => { layers.push({ handlers }); return router; },
    async handle(req, res) {
      for (const l of layers) {
        let params = {};
        if (l.method) {
          if (l.method !== req.method) continue;
          const m = l.rx.exec(req.path);
          if (!m) continue;
          params = Object.fromEntries(l.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
        }
        req.params = params;
        for (const h of l.handlers) {
          let passed = false;
          let error = null;
          await h(req, res, (e) => { if (e) error = e; else passed = true; });
          if (error) throw error;
          if (!passed) return true; // the handler answered the request
        }
      }
      return false;
    },
  };
  for (const method of ['get', 'post', 'put', 'patch', 'delete']) {
    router[method] = (path, ...handlers) => { layers.push({ method: method.toUpperCase(), ...compile(path), handlers }); return router; };
  }
  return router;
}
export default { Router };
