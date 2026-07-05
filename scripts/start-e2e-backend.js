import fs from 'node:fs';

const dbPath = process.env.DB_PATH || 'data/e2e-test.sqlite';
fs.rmSync(dbPath, { force: true });

await import('../src/server.js');
