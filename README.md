# Gestion de taches

Mini-projet individuel (evaluation "Qualite logicielle & tests") realise en demarche TDD.

Theme choisi : **Thème 1 - Gestionnaire de tâches**.

Stack :
- Backend : Node.js + Express + SQLite (module natif `node:sqlite`)
- Frontend : React (Vite)
- Tests : Vitest (unitaire + integration) + Supertest + Playwright (E2E)
- CI/CD : GitHub Actions

Voir [QA_REPORT.md](./QA_REPORT.md) pour la strategie qualite complete (demarche TDD, risques, couverture des tests, etc.).

## Fonctionnalites

- creer une tache (titre, description, priorite, date d'echeance)
- empecher la creation d'une tache sans titre
- empecher une priorite hors de la liste autorisee (`low`, `medium`, `high`)
- marquer une tache comme terminee
- supprimer une tache
- filtrer les taches par statut (toutes / en cours / terminees)
- detecter automatiquement les taches "en retard" (date d'echeance passee et non terminees)
- afficher le nombre de taches en retard

## Structure du projet

```
project/
  src/
    domain/taskService.js       logique metier pure (regles, validation)
    repository/taskRepository.js acces SQLite
    routes/tasks.js             routes Express
    app.js                      configuration de l'application Express
    server.js                   point d'entree du serveur
    db.js                       connexion + schema SQLite
  tests/
    unit/taskService.test.js         tests unitaires (logique metier)
    integration/tasks.api.test.js    tests d'integration (API + SQLite en memoire)
  e2e/
    tasks.spec.js                test end-to-end Playwright
  client/                        application React (Vite)
  scripts/start-e2e-backend.js   demarre le backend avec une base fraiche pour l'E2E
  .github/workflows/ci.yml       pipeline CI/CD
  QA_REPORT.md                   rapport qualite
```

## Prerequis

- Node.js >= 22.5 (le projet utilise le module natif experimental `node:sqlite`, disponible sans
  installation ni compilation native - pratique car aucun outil de build C++ n'est requis)

## Installation

```bash
# a la racine du projet (backend)
npm install

# dans le dossier client (frontend)
cd client
npm install
cd ..
```

## Lancer l'application

Dans deux terminaux separes :

```bash
# terminal 1 : API backend (http://localhost:3001)
npm run dev

# terminal 2 : interface React (http://localhost:5173)
cd client
npm run dev
```

Le frontend appelle l'API via `client/.env` (`VITE_API_URL=http://localhost:3001/api`).

## Commandes de test

```bash
npm run test:unit          # tests unitaires (Vitest) sur src/domain/taskService.js
npm run test:integration   # tests d'integration (Vitest + Supertest) sur l'API Express
npm test                   # unitaires puis integration
npm run e2e:install        # installe les navigateurs Playwright (une seule fois)
npm run e2e                # test end-to-end Playwright (demarre backend + frontend automatiquement)
```

## Preuve d'execution des tests

### Tests unitaires + integration (`npm test`)

```
> gestion-taches@1.0.0 test
> npm run test:unit && npm run test:integration


> gestion-taches@1.0.0 test:unit
> vitest run tests/unit

 RUN  v2.1.9 C:/dev/Nouveau dossier

 ✓ tests/unit/taskService.test.js (14 tests) 8ms

 Test Files  1 passed (1)
      Tests  14 passed (14)
   Start at  23:58:34
   Duration  789ms (transform 51ms, setup 0ms, collect 41ms, tests 8ms, environment 0ms, prepare 255ms)


> gestion-taches@1.0.0 test:integration
> vitest run tests/integration

 RUN  v2.1.9 C:/dev/Nouveau dossier

(node:26708) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
 ✓ tests/integration/tasks.api.test.js (8 tests) 165ms

 Test Files  1 passed (1)
      Tests  8 passed (8)
   Start at  23:58:36
   Duration  1.36s (transform 69ms, setup 0ms, collect 587ms, tests 165ms, environment 0ms, prepare 167ms)
```

### Test E2E (`npm run e2e`)

```
[WebServer] (node:15592) ExperimentalWarning: SQLite is an experimental feature and might change at any time
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 1 test using 1 worker

  ✓  1 [chromium] › e2e\tasks.spec.js:3:1 › un utilisateur cree une tache, la voit apparaitre puis la marque comme terminee (1.2s)

  1 passed (6.0s)
```

## CI/CD

La pipeline GitHub Actions (`.github/workflows/ci.yml`) se declenche a chaque `push` et `pull_request`
sur la branche `main`. Elle contient deux jobs :

1. `unit-and-integration` : installe les dependances backend puis lance `npm run test:unit` et
   `npm run test:integration`.
2. `e2e` (execute apres le premier job) : installe les dependances backend et frontend, installe
   les navigateurs Playwright, puis lance `npx playwright test`. Le rapport Playwright est
   archive en tant qu'artefact en cas d'echec.

Voir la section dediee du [QA_REPORT.md](./QA_REPORT.md) pour le detail (declenchement, limites).
