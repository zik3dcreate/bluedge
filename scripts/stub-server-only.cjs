/* eslint-disable @typescript-eslint/no-require-imports -- a CommonJS preload */
/**
 * `server-only` throws outside React Server Components. Scripts that read the
 * content API (scripts/build-knowledge.ts) preload this to turn it into a no-op.
 */
const Module = require("node:module");

const resolve = Module._resolveFilename;
Module._resolveFilename = function (request, ...rest) {
  return request === "server-only" ? __filename : resolve.call(this, request, ...rest);
};
