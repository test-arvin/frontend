# Interface — Tableau de tâches (Next.js + Zustand)

Page unique qui consomme l'API NestJS : trois colonnes Kanban, création et
édition de tâches, assignation, recherche, filtres, déplacement optimiste et
suppression avec confirmation.

## Stack

- Next.js 16 (App Router), React 19, TypeScript
- Zustand 5 pour l'état client
- `@dnd-kit/core` pour le glisser-déposer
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
| `NEXT_PUBLIC_API_URL` | `backend-fnua.onrender.com` |

## Organisation du code

```text
app/                     layout + page (Server Component qui monte le Board)
components/board/        Board, colonnes, cartes, toolbar, modale, confirmation
components/ui/           Avatar à initiales, badge de priorité
hooks/use-filters-url.ts synchronisation des filtres avec l'URL
store/task-store.ts      état Zustand + actions typées
store/selectors.ts       sélecteurs dérivés (recherche, filtre assigné)
lib/api.ts               client fetch typé, gestion des erreurs HTTP
lib/filters-url.ts       parsing / sérialisation des filtres d'URL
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
- **Recherche et filtre dans l'URL** : `?search=…&assignee=…` initialise le
  store au chargement, puis chaque changement est réécrit avec
  `history.replaceState` (pas d'entrée d'historique par frappe). Un lien
  partagé rouvre donc le tableau filtré.

## Comportement de l'interface

- Colonnes « À faire », « En cours », « Terminé » avec compteur dans l'en-tête.
- Carte : titre, badge de priorité coloré, extrait de description, avatar et nom
  de l'assigné (ou « Non assigné »). La carte prend la couleur de son statut :
  gris (à faire), orange (en cours), vert (terminé).
- Glisser-déposer de la carte entière vers une autre colonne (souris,
  appui long sur écran tactile et clavier via `@dnd-kit/core`) ; le déplacement
  reste optimiste, sans boutons fléchés sur les cartes.
- Boutons d'édition et de suppression sur chaque carte.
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
- `lib/filters-url.test.ts` (3 tests) : lecture, validation et écriture des
  paramètres `search` / `assignee`.

Soit 9 tests au total.

## Avec plus de temps

- Premier chargement des tâches dans un Server Component.
- Tests d'interaction du glisser-déposer et de la modale.
- Tri des cartes dans une colonne.
