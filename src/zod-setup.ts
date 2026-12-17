import { z } from "zod";

/**
 * Turns off Zod's compiled parsers. Zod probes for them with `new Function`,
 * which the Content Security Policy reports as a violation. It must run
 * before any schema is created, so main.tsx imports this module first.
 */
z.config({ jitless: true });
