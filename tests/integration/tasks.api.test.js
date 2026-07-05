import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { createDatabase } from '../../src/db.js';
import { createTaskRepository } from '../../src/repository/taskRepository.js';

let app;

beforeEach(() => {
  const db = createDatabase(':memory:');
  const repository = createTaskRepository(db);
  app = createApp(repository);
});

describe('POST /api/tasks', () => {
  it('cree une tache valide et retourne un statut 201 avec le format attendu', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .send({ title: 'Ecrire le rapport QA', priority: 'high' });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      title: 'Ecrire le rapport QA',
      priority: 'high',
      status: 'pending',
      overdue: false,
    });
    expect(res.body.id).toBeTypeOf('number');
  });

  it('refuse une tache sans titre avec un statut 400 et un message d\'erreur', async () => {
    const res = await request(app).post('/api/tasks').send({ priority: 'low' });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('refuse une priorite invalide avec un statut 400', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .send({ title: 'Tache', priority: 'urgentissime' });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });
});

describe('GET /api/tasks', () => {
  it('retourne la liste des taches et le nombre de taches en retard', async () => {
    await request(app)
      .post('/api/tasks')
      .send({ title: 'Tache en retard', dueDate: '2000-01-01T00:00:00Z' });
    await request(app).post('/api/tasks').send({ title: 'Tache a venir' });

    const res = await request(app).get('/api/tasks');

    expect(res.status).toBe(200);
    expect(res.body.tasks).toHaveLength(2);
    expect(res.body.overdueCount).toBe(1);
  });

  it('filtre les taches par statut via le parametre de requete', async () => {
    const created = await request(app).post('/api/tasks').send({ title: 'A terminer' });
    await request(app).post(`/api/tasks/${created.body.id}/complete`);
    await request(app).post('/api/tasks').send({ title: 'Encore en cours' });

    const res = await request(app).get('/api/tasks').query({ status: 'done' });

    expect(res.status).toBe(200);
    expect(res.body.tasks).toHaveLength(1);
    expect(res.body.tasks[0].title).toBe('A terminer');
  });
});

describe('POST /api/tasks/:id/complete', () => {
  it('marque une tache comme terminee et elle n\'est plus consideree en retard', async () => {
    const created = await request(app)
      .post('/api/tasks')
      .send({ title: 'En retard', dueDate: '2000-01-01T00:00:00Z' });

    expect(created.body.overdue).toBe(true);

    const res = await request(app).post(`/api/tasks/${created.body.id}/complete`);

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('done');
    expect(res.body.overdue).toBe(false);
  });

  it('retourne 404 si la tache n\'existe pas', async () => {
    const res = await request(app).post('/api/tasks/9999/complete');
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/tasks/:id', () => {
  it('supprime une tache existante et retourne 204', async () => {
    const created = await request(app).post('/api/tasks').send({ title: 'A supprimer' });

    const res = await request(app).delete(`/api/tasks/${created.body.id}`);
    expect(res.status).toBe(204);

    const getRes = await request(app).get(`/api/tasks/${created.body.id}`);
    expect(getRes.status).toBe(404);
  });
});
