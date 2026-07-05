import { describe, it, expect } from 'vitest';
import {
  validateTaskInput,
  ValidationError,
  isOverdue,
  filterByStatus,
  countOverdue,
} from '../../src/domain/taskService.js';

describe('validateTaskInput', () => {
  it('accepte un titre valide et applique les valeurs par defaut', () => {
    const result = validateTaskInput({ title: '  Faire les courses  ' });

    expect(result).toEqual({
      title: 'Faire les courses',
      description: '',
      priority: 'medium',
      dueDate: null,
      status: 'pending',
    });
  });

  it('rejette une tache sans titre', () => {
    expect(() => validateTaskInput({ title: '' })).toThrow(ValidationError);
  });

  it('rejette une tache dont le titre ne contient que des espaces', () => {
    expect(() => validateTaskInput({ title: '   ' })).toThrow(ValidationError);
  });

  it('rejette une tache sans propriete title', () => {
    expect(() => validateTaskInput({})).toThrow(ValidationError);
  });

  it('accepte une priorite appartenant a la liste autorisee', () => {
    const result = validateTaskInput({ title: 'Tache', priority: 'high' });
    expect(result.priority).toBe('high');
  });

  it('rejette une priorite qui ne fait pas partie de la liste autorisee', () => {
    expect(() => validateTaskInput({ title: 'Tache', priority: 'urgentissime' })).toThrow(
      ValidationError
    );
  });
});

describe('isOverdue', () => {
  const now = new Date('2026-07-05T12:00:00Z');

  it('retourne true pour une tache en attente dont la date d\'echeance est passee', () => {
    const task = { status: 'pending', dueDate: '2026-07-01T00:00:00Z' };
    expect(isOverdue(task, now)).toBe(true);
  });

  it('retourne false pour une tache dont la date d\'echeance est future', () => {
    const task = { status: 'pending', dueDate: '2026-08-01T00:00:00Z' };
    expect(isOverdue(task, now)).toBe(false);
  });

  it('retourne false pour une tache terminee, meme avec une date d\'echeance passee', () => {
    const task = { status: 'done', dueDate: '2026-07-01T00:00:00Z' };
    expect(isOverdue(task, now)).toBe(false);
  });

  it('retourne false pour une tache sans date d\'echeance', () => {
    const task = { status: 'pending', dueDate: null };
    expect(isOverdue(task, now)).toBe(false);
  });
});

describe('filterByStatus', () => {
  const tasks = [
    { id: 1, status: 'pending' },
    { id: 2, status: 'done' },
    { id: 3, status: 'pending' },
  ];

  it('retourne uniquement les taches ayant le statut demande', () => {
    expect(filterByStatus(tasks, 'pending')).toEqual([
      { id: 1, status: 'pending' },
      { id: 3, status: 'pending' },
    ]);
  });

  it('retourne toutes les taches si le statut est "all"', () => {
    expect(filterByStatus(tasks, 'all')).toEqual(tasks);
  });
});

describe('countOverdue', () => {
  const now = new Date('2026-07-05T12:00:00Z');

  it('compte uniquement les taches en retard non terminees', () => {
    const tasks = [
      { status: 'pending', dueDate: '2026-07-01T00:00:00Z' },
      { status: 'done', dueDate: '2026-07-01T00:00:00Z' },
      { status: 'pending', dueDate: '2026-08-01T00:00:00Z' },
      { status: 'pending', dueDate: '2026-01-01T00:00:00Z' },
    ];

    expect(countOverdue(tasks, now)).toBe(2);
  });

  it('retourne 0 si aucune tache n\'est en retard', () => {
    expect(countOverdue([], now)).toBe(0);
  });
});
