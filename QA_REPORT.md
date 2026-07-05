# Rapport QA - Gestionnaire de taches

## 1. Presentation du projet

- **Theme choisi** : Thème 1 - Gestionnaire de tâches (parmi les thèmes proposés dans le sujet).
- **Objectif** : proposer une petite application permettant de creer, terminer, filtrer et
  suivre des taches, avec une logique metier clairement isolee, testee a trois niveaux
  (unitaire, integration, E2E) et automatisee via une pipeline CI/CD.
- **Stack utilisee** :
  - Backend : Node.js + Express, persistance SQLite via le module natif `node:sqlite`.
  - Frontend : React (Vite).
  - Tests : Vitest (unitaire + integration), Supertest (API), Playwright (E2E).
  - CI/CD : GitHub Actions.
- **Fonctionnalites principales** : creation/validation de taches, marquage "terminee",
  suppression, filtrage par statut, detection automatique des taches en retard.

## 2. Fonctionnalites developpees

- Creer une tache (titre obligatoire, description optionnelle, priorite, date d'echeance
  optionnelle).
- Refuser la creation d'une tache sans titre ou avec une priorite non autorisee.
- Lister les taches avec filtre par statut (`all` / `pending` / `done`).
- Marquer une tache comme terminee.
- Supprimer une tache.
- Calculer et afficher le nombre de taches en retard (taches non terminees dont la date
  d'echeance est passee).
- Interface React consommant l'API : formulaire de creation, liste des taches, filtre par
  statut, badges "en retard" / "terminee".

Perimetre volontairement reduit : pas de modification de tache existante autre que son statut
via l'IHM (l'API expose un `PATCH /api/tasks/:id` teste en interne mais non branche sur
l'interface), pas d'authentification, pas de pagination. Choix assume pour garder un projet
petit, complet et bien teste plutot qu'un projet large et incomplet.

## 3. Regles metier principales

1. Une tache sans titre (ou dont le titre est vide/uniquement des espaces) est invalide.
2. Une priorite doit appartenir a la liste autorisee (`low`, `medium`, `high`).
3. Une tache non terminee dont la date d'echeance est passee est consideree "en retard".
4. Une tache terminee n'est jamais consideree "en retard", meme si sa date d'echeance est
   passee.

Ces regles sont implementees de maniere pure et testable dans `src/domain/taskService.js`,
independamment d'Express et de SQLite.

## 4. Demarche TDD

Demarche appliquee sur `src/domain/taskService.js` (logique metier). Chaque cycle a ete
reellement execute (test en echec constate avant l'implementation, puis test en succes apres).

### Cycle 1 - creation d'une tache valide avec valeurs par defaut

- **Comportement attendu** : `validateTaskInput({ title })` normalise le titre (trim) et
  applique des valeurs par defaut (`description: ''`, `priority: 'medium'`, `dueDate: null`,
  `status: 'pending'`).
- **Test ecrit** :
  ```js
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
  ```
- **Resultat initial** : echec -
  `Error: Failed to load url ../../src/domain/taskService.js ... Does the file exist?`
  (le module n'existait pas encore).
- **Code ajoute** : creation de `validateTaskInput` dans `src/domain/taskService.js` avec le
  trim du titre et les valeurs par defaut.
- **Resultat final** : succes - `✓ tests/unit/taskService.test.js (1 test)`.

### Cycle 2 - rejet d'une tache sans titre

- **Comportement attendu** : un titre vide, uniquement des espaces, ou absent doit lever une
  `ValidationError`.
- **Test ecrit** : 3 cas (`title: ''`, `title: '   '`, objet sans `title`) qui attendent
  `toThrow(ValidationError)`.
- **Resultat initial** : echec -
  `AssertionError: expected function to throw an error, but it didn't` (3 tests en echec).
- **Code ajoute** :
  ```js
  if (!trimmedTitle) {
    throw new ValidationError('Le titre de la tache est obligatoire.');
  }
  ```
- **Resultat final** : succes - `✓ tests/unit/taskService.test.js (4 tests)`.

### Cycle 3 - validation de la priorite

- **Comportement attendu** : une priorite doit appartenir a `['low', 'medium', 'high']`,
  sinon `ValidationError`.
- **Test ecrit** : acceptation de `priority: 'high'`, rejet de `priority: 'urgentissime'`.
- **Resultat initial** : echec -
  `AssertionError: expected function to throw an error, but it didn't` sur le cas de priorite
  invalide.
- **Code ajoute** :
  ```js
  const finalPriority = priority || 'medium';
  if (!ALLOWED_PRIORITIES.includes(finalPriority)) {
    throw new ValidationError(`La priorite doit etre l'une des valeurs suivantes : ...`);
  }
  ```
- **Resultat final** : succes - `✓ tests/unit/taskService.test.js (6 tests)`.

### Cycle 4 - detection du retard (`isOverdue`)

- **Comportement attendu** : une tache non terminee avec une date d'echeance passee est en
  retard ; une tache future ou sans date ne l'est pas ; **une tache terminee n'est jamais en
  retard**, meme avec une date d'echeance passee.
- **Test ecrit** : 4 cas (`pending` + date passee -> `true`, `pending` + date future ->
  `false`, `done` + date passee -> `false`, `pending` + `dueDate: null` -> `false`).
- **Resultat initial** : echec - `TypeError: isOverdue is not a function` (4 tests).
- **Code ajoute** :
  ```js
  export function isOverdue(task, now = new Date()) {
    if (task.status === 'done') return false;
    if (!task.dueDate) return false;
    return new Date(task.dueDate).getTime() < now.getTime();
  }
  ```
- **Resultat final** : succes - `✓ tests/unit/taskService.test.js (10 tests)`.

### Cycle 5 - filtrage et comptage sur une liste de taches

- **Comportement attendu** : `filterByStatus` retourne les taches correspondant a un statut
  (ou toutes si `status === 'all'`) ; `countOverdue` compte les taches en retard dans une
  liste.
- **Test ecrit** : filtrage sur une liste de 3 taches, comptage sur une liste de 4 taches dont
  2 en retard, cas limite d'une liste vide (`countOverdue([]) === 0`).
- **Resultat initial** : echec -
  `TypeError: filterByStatus is not a function` / `TypeError: countOverdue is not a function`
  (4 tests).
- **Code ajoute** :
  ```js
  export function filterByStatus(tasks, status) {
    if (!status || status === 'all') return tasks;
    return tasks.filter((task) => task.status === status);
  }

  export function countOverdue(tasks, now = new Date()) {
    return tasks.filter((task) => isOverdue(task, now)).length;
  }
  ```
- **Resultat final** : succes - `✓ tests/unit/taskService.test.js (14 tests)`.

## 5. Risques qualite identifies

- **Mauvaise validation des donnees** : une route API qui accepterait un titre vide ou une
  priorite invalide casserait l'integrite des donnees -> couvert par les tests unitaires sur
  `taskService` et les tests d'integration sur les routes (`POST /api/tasks`).
- **Erreur de calcul du retard** : une tache terminee affichee comme "en retard" induirait
  l'utilisateur en erreur -> couvert explicitement par un test unitaire dedie (cycle 4).
- **Etat incoherent apres suppression** : une tache supprimee encore accessible via l'API ->
  couvert par le test d'integration `DELETE /api/tasks/:id` (verifie le `404` apres
  suppression).
- **Route API qui accepte des donnees invalides malgre la validation cote domaine** : risque
  si la route oublie d'appeler `validateTaskInput` -> couvert par les tests d'integration qui
  verifient le statut `400` et le message d'erreur.
- **Regression silencieuse sur le filtrage** : un mauvais filtre pourrait afficher des taches
  terminees dans la vue "en cours" -> couvert par un test d'integration dedie
  (`GET /api/tasks?status=done`).
- **Fragilite du test E2E** : un selecteur CSS trop generique casserait le test au moindre
  changement visuel -> attenue par l'utilisation d'attributs `data-testid` dedies plutot que
  de classes CSS ou de texte brut.

## 6. Strategie de tests

- **Tests unitaires** (`tests/unit/taskService.test.js`) : ciblent uniquement
  `src/domain/taskService.js`, sans Express ni SQLite. Ils verifient les regles metier pures
  (validation, calcul du retard, filtrage, comptage) rapidement et sans dependance externe.
- **Tests d'integration** (`tests/integration/tasks.api.test.js`) : verifient que les routes
  Express, la validation metier et le repository SQLite (instance `:memory:` fraiche a chaque
  test) fonctionnent ensemble - statuts HTTP corrects, format JSON de reponse, enchainement
  creation -> completion -> suppression.
- **Test E2E** (`e2e/tasks.spec.js`, Playwright) : verifie un parcours utilisateur reel dans un
  navigateur Chromium, du formulaire jusqu'a l'affichage dans la liste et le changement de
  statut - le seul niveau qui verifie que le frontend React est correctement branche sur
  l'API.
- **Ce qui est couvert** : les 4 regles metier principales, les codes HTTP nominaux et
  d'erreur, le filtrage par statut, le parcours "creer -> voir -> terminer -> filtrer".
- **Ce qui n'est pas couvert** : la mise a jour partielle d'une tache existante (`PATCH`) cote
  interface (l'endpoint existe et est teste manuellement mais n'a pas de test d'integration
  dedie ni de bouton dans l'IHM), la concurrence d'acces (deux clients modifiant la meme tache
  simultanement), l'accessibilite, la performance.

## 7. Tests unitaires realises

Fichier : `tests/unit/taskService.test.js` (14 tests). Voir le detail des 5 cycles ci-dessus.
Couverture : cas nominal (creation valide), cas limites (titre uniquement des espaces, liste
vide pour `countOverdue`, absence de date d'echeance), cas d'erreur (titre manquant, priorite
invalide).

## 8. Tests d'integration realises

Fichier : `tests/integration/tasks.api.test.js` (8 tests), utilisant Supertest sur
l'application Express avec une base SQLite `:memory:` recreee avant chaque test :

- `POST /api/tasks` : cas nominal (201 + forme de la reponse), titre manquant (400), priorite
  invalide (400).
- `GET /api/tasks` : liste + `overdueCount`, filtrage par statut.
- `POST /api/tasks/:id/complete` : passage a "terminee" (l'`overdue` repasse a `false`), tache
  introuvable (404).
- `DELETE /api/tasks/:id` : suppression (204) puis verification du 404 sur la tache supprimee.

## 9. Test E2E realise

Fichier : `e2e/tasks.spec.js`, execute avec Playwright (navigateur Chromium).

Parcours simule : un utilisateur remplit le formulaire (titre unique + priorite "Haute"),
soumet la tache, verifie qu'elle apparait dans la liste avec la bonne priorite, la marque
comme "Terminer", verifie le badge "Terminee", puis verifie que le filtre "En cours" la masque
et que le filtre "Terminees" l'affiche.

Le test utilise des attributs `data-testid` (`task-title-input`, `task-priority-select`,
`task-submit-button`, `status-filter-pending`, `status-filter-done`, etc.) plutot que des
selecteurs CSS ou du texte fragile, conformement a la consigne de robustesse des selecteurs.
Playwright demarre automatiquement le backend (`scripts/start-e2e-backend.js`, avec une base
SQLite dediee re-initialisee a chaque lancement) et le frontend (`vite dev` sur le port 5173)
via la configuration `webServer` de `playwright.config.js`.

## 10. Pipeline CI/CD

- **Emplacement** : `.github/workflows/ci.yml`.
- **Declenchement** : a chaque `push` et `pull_request` cible sur la branche `main`.
- **Job `unit-and-integration`** : installe Node.js 24 puis les dependances backend
  (`npm install`), execute `npm run test:unit` puis `npm run test:integration`.
- **Job `e2e`** (execute apres le premier job) : installe les dependances backend et frontend,
  installe les navigateurs Playwright (`npx playwright install --with-deps chromium`), lance
  `npx playwright test`. Le rapport Playwright est archive comme artefact en cas d'echec.
- **En cas d'echec d'un test** : le job correspondant est marque en echec, la pipeline
  s'arrete (le job `e2e` ne se lance pas si `unit-and-integration` echoue grace a `needs`), et
  la pull request/le commit est signale rouge dans GitHub.
- **Limites actuelles de la pipeline** : pas de job de build/deploiement (pas d'hebergement
  cible pour ce mini-projet), pas de linting automatise, pas de gate de couverture de code, un
  seul systeme d'exploitation teste (`ubuntu-latest`).

## 11. Utilisation de l'IA generative

- **Outil utilise** : Claude (Claude Code, modele Claude Sonnet 5), utilise en pair-programming
  direct dans le terminal du projet.
- **Prompts utilises (resumes)** : le sujet d'evaluation (PDF fourni) a ete transmis
  integralement, avec les consignes suivantes de l'utilisateur : stack imposee
  (React + Node.js/Express + SQLite), thème 1 (gestionnaire de taches), preuve d'execution des
  tests sous forme de "log copie dans le README", et une demande explicite de poser des
  questions en cas de doute (ce qui a mene a deux questions de clarification sur la stack de
  test exacte et sur l'initialisation de git, posees via un choix a options avant de commencer
  a coder).
- **Ce qui a ete conserve** : la quasi-totalite du code genere a ete conservee telle quelle
  (domaine, repository, routes, frontend React, tests, configuration CI), la demarche TDD ayant
  ete executee reellement (tests lances et verifies en echec puis en succes a chaque cycle, et
  non simplement redigee a posteriori).
- **Ce qui a ete modifie / adapte en cours de route** : le choix initial de la dependance
  `better-sqlite3` a du etre abandonne apres un echec d'installation reel (compilation native
  impossible sans Visual Studio Build Tools sur la machine Windows utilisee). L'IA a
  diagnostique l'erreur `node-gyp` et propose de bascule vers le module natif experimental
  `node:sqlite` (disponible depuis Node 22.5, sans dependance ni compilation). Un second
  probleme reel a ete rencontre et corrige : Vite/vitest reecrivait incorrectement
  l'import `node:sqlite` (perte du prefixe `node:` lors de la resolution), corrige en chargeant
  le module via `createRequire` plutot qu'un `import` statique.
- **Ce qui a ete refuse / ecarte** : l'option de forcer une resolution de vulnerabilites npm
  via `npm audit fix --force` a ete ecartee car elle aurait force une mise a jour majeure de
  Vitest pour corriger des vulnerabilites mineures limitees au serveur de developpement
  (`esbuild`/`vite`), sans impact en production.
- **Limites observees** : une IA generative peut proposer un choix de dependance (ici
  `better-sqlite3`) qui semble standard mais qui echoue silencieusement selon
  l'environnement local (absence d'outils de compilation) ; il a fallu executer reellement les
  commandes (et pas seulement lire le code genere) pour detecter le probleme et le corriger.
  Cela confirme l'importance de toujours executer les tests et l'application plutot que de
  faire confiance a du code non verifie.
- L'etudiant (utilisateur du present rapport) reste responsable du code et des tests rendus :
  chaque choix a ete valide par l'execution reelle des tests (unitaires, integration, E2E)
  presentee dans ce rapport et dans le README.

## 12. Limites actuelles

- Pas d'authentification ni de notion d'utilisateur (toutes les taches sont partagees).
- La mise a jour partielle d'une tache (`PATCH /api/tasks/:id`) n'est pas exposee dans
  l'interface (seuls "Terminer" et "Supprimer" le sont), meme si l'API le permet.
- Un seul test E2E (un seul parcours utilisateur), conformement au minimum demande.
- Le module `node:sqlite` est experimental (avertissement affiche a chaque demarrage) ; une
  evolution de Node.js pourrait modifier son API.
- Pas de gestion de la pagination ni de tri des taches.

## 13. Ameliorations possibles

- Ajouter un formulaire d'edition complete dans l'interface (branche sur le `PATCH` deja
  teste).
- Ajouter un test d'integration dedie au `PATCH /api/tasks/:id`.
- Ajouter un second test E2E couvrant un cas d'erreur (ex. soumission d'une tache sans titre
  et verification du message d'erreur affiche).
- Ajouter un job de linting (ESLint/Prettier) dans la pipeline CI.
- Ajouter une mesure de couverture de code (`vitest --coverage`) avec un seuil minimal.
