import { Router } from 'express';
import {
  validateTaskInput,
  normalizeTaskFields,
  ValidationError,
  isOverdue,
  filterByStatus,
  countOverdue,
} from '../domain/taskService.js';

function serialize(task) {
  return { ...task, overdue: isOverdue(task) };
}

export function createTaskRouter(repository) {
  const router = Router();

  router.get('/', (req, res) => {
    const allTasks = repository.findAll();
    const filtered = filterByStatus(allTasks, req.query.status);

    res.json({
      tasks: filtered.map(serialize),
      overdueCount: countOverdue(allTasks),
    });
  });

  router.get('/:id', (req, res) => {
    const task = repository.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'Tache introuvable.' });
    }
    res.json(serialize(task));
  });

  router.post('/', (req, res) => {
    try {
      const data = validateTaskInput(req.body);
      const created = repository.create(data);
      res.status(201).json(serialize(created));
    } catch (err) {
      if (err instanceof ValidationError) {
        return res.status(400).json({ error: err.message });
      }
      throw err;
    }
  });

  router.patch('/:id', (req, res) => {
    const existing = repository.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Tache introuvable.' });
    }

    try {
      const merged = normalizeTaskFields({ ...existing, ...req.body });
      const nextStatus = req.body.status || existing.status;
      const updated = repository.update(existing.id, { ...merged, status: nextStatus });
      res.json(serialize(updated));
    } catch (err) {
      if (err instanceof ValidationError) {
        return res.status(400).json({ error: err.message });
      }
      throw err;
    }
  });

  router.post('/:id/complete', (req, res) => {
    const existing = repository.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Tache introuvable.' });
    }

    const updated = repository.update(existing.id, { ...existing, status: 'done' });
    res.json(serialize(updated));
  });

  router.delete('/:id', (req, res) => {
    const existing = repository.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Tache introuvable.' });
    }

    repository.remove(existing.id);
    res.status(204).send();
  });

  return router;
}
