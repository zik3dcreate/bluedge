import { z } from "zod";

/**
 * Zod for code that runs in the browser (the form schemas). Before its first
 * parse, Zod v4 probes `Function("")` to decide whether it can compile faster
 * validators. Our Content-Security-Policy blocks eval, so that probe is
 * reported as a CSP violation on every form page. Jitless mode skips the probe;
 * validation results are the same. Import `z` from here in src/lib/validation.
 */
z.config({ jitless: true });

export { z };
