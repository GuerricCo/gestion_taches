const PRIORITY_LABELS = {
  low: 'Basse',
  medium: 'Moyenne',
  high: 'Haute',
};

export default function TaskItem({ task, onComplete, onDelete }) {
  return (
    <li
      className={`task-item${task.overdue ? ' task-item--overdue' : ''}`}
      data-testid={`task-item-${task.id}`}
    >
      <div className="task-item__main">
        <span className="task-item__title" data-testid="task-item-title">
          {task.title}
        </span>
        <span className="task-item__priority">{PRIORITY_LABELS[task.priority]}</span>
        {task.status === 'done' && <span className="task-item__badge">Terminee</span>}
        {task.overdue && (
          <span className="task-item__badge task-item__badge--overdue" data-testid="task-item-overdue-badge">
            En retard
          </span>
        )}
      </div>

      <div className="task-item__actions">
        {task.status !== 'done' && (
          <button
            type="button"
            onClick={() => onComplete(task.id)}
            data-testid={`complete-task-${task.id}`}
          >
            Terminer
          </button>
        )}
        <button
          type="button"
          onClick={() => onDelete(task.id)}
          data-testid={`delete-task-${task.id}`}
        >
          Supprimer
        </button>
      </div>
    </li>
  );
}
