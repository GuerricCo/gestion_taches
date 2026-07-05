export function createTaskRepository(db) {
  const insertStmt = db.prepare(
    `INSERT INTO tasks (title, description, priority, dueDate, status, createdAt)
     VALUES (?, ?, ?, ?, ?, ?)`
  );
  const selectAllStmt = db.prepare('SELECT * FROM tasks ORDER BY id ASC');
  const selectByIdStmt = db.prepare('SELECT * FROM tasks WHERE id = ?');
  const updateStmt = db.prepare(
    `UPDATE tasks SET title = ?, description = ?, priority = ?, dueDate = ?, status = ?
     WHERE id = ?`
  );
  const deleteStmt = db.prepare('DELETE FROM tasks WHERE id = ?');

  return {
    create(task) {
      const createdAt = new Date().toISOString();
      const info = insertStmt.run(
        task.title,
        task.description,
        task.priority,
        task.dueDate,
        task.status,
        createdAt
      );
      return selectByIdStmt.get(info.lastInsertRowid);
    },

    findAll() {
      return selectAllStmt.all();
    },

    findById(id) {
      return selectByIdStmt.get(Number(id));
    },

    update(id, task) {
      updateStmt.run(
        task.title,
        task.description,
        task.priority,
        task.dueDate,
        task.status,
        Number(id)
      );
      return selectByIdStmt.get(Number(id));
    },

    remove(id) {
      deleteStmt.run(Number(id));
    },
  };
}
