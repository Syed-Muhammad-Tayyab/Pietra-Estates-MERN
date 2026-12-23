// One visitor, one browser: nothing to rate-limit in the GitHub Pages build.
export default () => (_req, _res, next) => next();
