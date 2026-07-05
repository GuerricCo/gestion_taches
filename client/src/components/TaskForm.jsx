import { useState } from 'react';

const PRIORITIES = [
  { value: 'low', label: 'Basse' },
  { value: 'medium', label: 'Moyenne' },
  { value: 'high', label: 'Haute' },
];

export default function TaskForm({ onCreate }) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await onCreate({
        title,
        priority,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      });
      setTitle('');
      setPriority('medium');
      setDueDate('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="task-form" onSubmit={handleSubmit} data-testid="task-form">
      <div className="task-form__row">
        <input
          type="text"
          placeholder="Titre de la tache"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          data-testid="task-title-input"
        />

        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          data-testid="task-priority-select"
        >
          {PRIORITIES.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          data-testid="task-duedate-input"
        />

        <button type="submit" disabled={submitting} data-testid="task-submit-button">
          Ajouter
        </button>
      </div>

      {error && (
        <p className="task-form__error" data-testid="task-form-error">
          {error}
        </p>
      )}
    </form>
  );
}
