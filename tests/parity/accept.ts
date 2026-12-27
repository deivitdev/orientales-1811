/**
 * Accepts the current rules: plays every scenario with src/sim and stores the runs that differ from
 * the original game in tests/fixtures/accepted. Usage: npm run rules:accept
 */
import { createServer } from 'vite';

// the modules in src need Vite to resolve their imports
const server = await createServer({ configFile: false, server: { middlewareMode: true }, appType: 'custom', logLevel: 'warn' });
try {
  const load = (file: string) => server.ssrLoadModule(`/tests/parity/${file}.ts`);
  const { SCENARIOS, play } = await load('scenario'), { refactoredEngine } = await load('refactored'), { accept } = await load('golden');
  for (const s of SCENARIOS) console.log(s.name, accept(s.name, play(await refactoredEngine(), s)));
} finally { await server.close() }
