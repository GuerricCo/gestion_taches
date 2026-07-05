export class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
  }
}

export const ALLOWED_PRIORITIES = ['low', 'medium', 'high'];
export const ALLOWED_STATUSES = ['pending', 'done'];

export function normalizeTaskFields({ title, description, priority, dueDate } = {}) {
  const trimmedTitle = typeof title === 'string' ? title.trim() : '';

  if (!trimmedTitle) {
    throw new ValidationError('Le titre de la tache est obligatoire.');
  }

  const finalPriority = priority || 'medium';
  if (!ALLOWED_PRIORITIES.includes(finalPriority)) {
    throw new ValidationError(
      `La priorite doit etre l'une des valeurs suivantes : ${ALLOWED_PRIORITIES.join(', ')}.`
    );
  }

  return {
    title: trimmedTitle,
    description: description ? String(description).trim() : '',
    priority: finalPriority,
    dueDate: dueDate || null,
  };
}

export function validateTaskInput(input) {
  return { ...normalizeTaskFields(input), status: 'pending' };
}

export function isOverdue(task, now = new Date()) {
  if (task.status === 'done') return false;
  if (!task.dueDate) return false;
  return new Date(task.dueDate).getTime() < now.getTime();
}

export function filterByStatus(tasks, status) {
  if (!status || status === 'all') return tasks;
  return tasks.filter((task) => task.status === status);
}

export function countOverdue(tasks, now = new Date()) {
  return tasks.filter((task) => isOverdue(task, now)).length;
}
