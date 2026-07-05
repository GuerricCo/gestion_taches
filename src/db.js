import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

// node:sqlite has no unprefixed alias, and some versions of Vite's build-in
// externalization rewrite `import ... from 'node:sqlite'` incorrectly. Loading it
// through createRequire avoids Vite/vite-node static import analysis entirely.
const require = createRequire(import.meta.url);
const { DatabaseSync } = require('node:sqlite');

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    priority TEXT NOT NULL,
    dueDate TEXT,
    status TEXT NOT NULL DEFAULT 'pending',
    createdAt TEXT NOT NULL
  );
`;

export function createDatabase(filename = ':memory:') {
  if (filename !== ':memory:') {
    const dir = path.dirname(filename);
    fs.mkdirSync(dir, { recursive: true });
  }

  const db = new DatabaseSync(filename);
  db.exec(SCHEMA);
  return db;
}
