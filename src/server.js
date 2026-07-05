import { createApp } from './app.js';
import { createDatabase } from './db.js';
import { createTaskRepository } from './repository/taskRepository.js';

const dbPath = process.env.DB_PATH || 'data/tasks.sqlite';
const db = createDatabase(dbPath);
const repository = createTaskRepository(db);
const app = createApp(repository);

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`API gestion de taches disponible sur http://localhost:${PORT}`);
});
