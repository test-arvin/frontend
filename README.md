# Interface — Tableau de tâches (Next.js + Zustand)

Page unique qui consomme l'API NestJS : trois colonnes Kanban, création et
édition de tâches, assignation, recherche, filtres, déplacement optimiste et
suppression avec confirmation.

## Stack

- Next.js 16 (App Router), React 19, TypeScript
- Zustand 5 pour l'état client
- Tailwind CSS 4
- Vitest + Testing Library

## Installation et lancement

```bash
cd frontend
npm install
cp .env.example .env   # NEXT_PUBLIC_API_URL=http://localhost:3001
npm run dev            # http://localhost:3000
```

L'API doit tourner sur le port `3001` (voir `../backend/README.md`).

### Variables d'environnement

| Variable              | Défaut                  |
| --------------------- | ----------------------- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:3001` |

## Organisation du code

```text
app/                     layout + page (Server Component qui monte le Board)
components/board/        Board, Column, TaskCard, Toolbar, modale, confirmation
components/ui/           Avatar à initiales, badge de priorité
store/task-store.ts      état Zustand + actions typées
store/selectors.ts       sélecteurs dérivés (recherche, filtre assigné)
lib/api.ts               client fetch typé, gestion des erreurs HTTP
types/task.ts            types alignés sur le backend, libellés français
```

Le découpage suit une logique **conteneur / présentation** : `Board` est le seul
composant qui pilote le store et les appels ; `TaskCard`, `Column`,
`PriorityBadge` et `Avatar` restent des composants purs, faciles à tester.
`page.tsx` reste un Server Component minimal, le tableau étant interactif.

## État et sélecteurs

Le store expose des actions typées :

`fetchInitialData`, `fetchTasks`, `addTask`, `updateTask`, `assignTask`,
`moveTask`, `deleteTask`, `setSearch`, `setAssigneeFilter`, `openCreateModal`,
`openEditModal`, `closeModal`, `clearError`.

- **Aucune liste filtrée n'est stockée** : `selectFilteredTasks` dérive les
  tâches de `tasks` + `search` + `assigneeFilter`, et `selectTasksByStatus`
  alimente chaque colonne.
- **Déplacement optimiste** : `moveTask` met à jour la carte immédiatement puis
  appelle l'API. En cas d'échec, l'ancien statut est restauré et le message
  d'erreur affiché. `assignTask` et `deleteTask` suivent la même logique.
- Le filtre accepte la valeur `0` pour « sans assigné ».

## Comportement de l'interface

- Colonnes « À faire », « En cours », « Terminé » avec compteur dans l'en-tête.
- Carte : titre, badge de priorité coloré, extrait de description, avatar et nom
  de l'assigné (ou « Non assigné »).
- Boutons ← / → pour changer de colonne, édition, suppression.
- Modale de création / édition avec validation client (titre 2–120 caractères,
  description ≤ 1000) et choix de l'assigné.
- Recherche par titre, filtre par personne, réinitialisation.
- États de chargement (squelettes), erreur (bannière avec « Réessayer ») et
  colonne vide visibles.
- Mise en page responsive : colonnes empilées sur mobile, grille 3 colonnes sur
  grand écran.

## Tests

```bash
cd frontend
npm test        # Vitest
npm run lint
npm run build
```

- `store/task-store.test.ts` (5 tests) : chargement, mise à jour optimiste,
  rollback en cas d'échec, assignation, sélecteur de filtres.
- `components/board/TaskCard.test.tsx` (1 test) : rendu de la carte et
  déclenchement des actions déplacement / édition / suppression.

## Avec plus de temps

- Glisser-déposer entre colonnes (`@dnd-kit`).
- Persistance des filtres via le middleware `persist` ou l'URL.
- Premier chargement des tâches dans un Server Component.
- Tests de la modale et des états d'erreur.
