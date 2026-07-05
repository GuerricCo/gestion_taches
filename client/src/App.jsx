import { useEffect, useState, useCallback } from 'react';
import TaskForm from './components/TaskForm.jsx';
import TaskList from './components/TaskList.jsx';
import StatusFilter from './components/StatusFilter.jsx';
import { fetchTasks, createTask, completeTask, deleteTask } from './api.js';
import './App.css';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [overdueCount, setOverdueCount] = useState(0);
  const [status, setStatus] = useState('all');
  const [loadError, setLoadError] = useState(null);

  const loadTasks = useCallback(async (currentStatus) => {
    try {
      const data = await fetchTasks(currentStatus);
      setTasks(data.tasks);
      setOverdueCount(data.overdueCount);
      setLoadError(null);
    } catch (err) {
      setLoadError(err.message);
    }
  }, []);

  useEffect(() => {
    loadTasks(status);
  }, [status, loadTasks]);

  async function handleCreate(payload) {
    await createTask(payload);
    await loadTasks(status);
  }

  async function handleComplete(id) {
    await completeTask(id);
    await loadTasks(status);
  }

  async function handleDelete(id) {
    await deleteTask(id);
    await loadTasks(status);
  }

  return (
    <main className="app">
      <h1>Gestionnaire de taches</h1>

      <p className="app__overdue-count" data-testid="overdue-count">
        Taches en retard : {overdueCount}
      </p>

      <TaskForm onCreate={handleCreate} />

      <StatusFilter value={status} onChange={setStatus} />

      {loadError && <p className="app__error">{loadError}</p>}

      <TaskList tasks={tasks} onComplete={handleComplete} onDelete={handleDelete} />
    </main>
  );
}
