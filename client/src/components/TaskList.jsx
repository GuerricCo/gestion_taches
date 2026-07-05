import TaskItem from './TaskItem.jsx';

export default function TaskList({ tasks, onComplete, onDelete }) {
  if (tasks.length === 0) {
    return (
      <p className="task-list__empty" data-testid="task-list-empty">
        Aucune tache pour le moment.
      </p>
    );
  }

  return (
    <ul className="task-list" data-testid="task-list">
      {tasks.map((task) => (
        <TaskItem key={task.id} task={task} onComplete={onComplete} onDelete={onDelete} />
      ))}
    </ul>
  );
}
