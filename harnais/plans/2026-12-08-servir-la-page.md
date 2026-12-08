# 2026-12-08 — Servir la page proprement en production

- **Statut** : proposé → validé le 2026-12-08 → livré le 2026-12-08
- **Demande initiale** : chantier « Maintenant » de `roadmap.md`, à la suite de l'incident du
  2026-12-08 (clé Google téléchargeable, interface qui ne se déploie plus).

## Le problème

1. **L'interface ne se déploie plus.** Sur le VPS, `index-dev.html` a été renommé à la main en
   `index.html`, avec l'adresse de l'API retouchée (`http://localhost:3000/api` → `/api`). Ce
   fichier n'est pas suivi par git : une modification de l'interface poussée sur GitHub
   n'arrive jamais chez les apprenants.
2. **Tout le dossier du projet est publié.** `express.static(__dirname)` (`server.js`) sert
   chaque fichier par son URL : `server.js`, `package.json`, `documentation/`, **`.git/`**… et,
   jusqu'au 2026-12-08, la clé Google. Vérifié de l'extérieur le 2026-12-08 : tous en `200` sur
   `https://edukids.pedagokit.be/promptGenerator/` (nginx transmet le sous-dossier à Express) ;
   `.env` en `404`. `.git/config` ne contient pas d'identifiants, et le dépôt est public :
   pas de fuite supplémentaire, mais rien à faire là.

Constats annexes : le fichier `index` (suivi par git) est l'ancienne version Google Apps
Script, inutilisée ; la route `/test` sert un `test.html` qui n'existe pas.

## Options

| Option | Ce que ça implique | Coût / risque |
|---|---|---|
| **A — Une seule page, nom inchangé** | `index-dev.html` garde son nom ; l'adresse de l'API devient relative (`/api`), donc valable en local comme en production ; `server.js` ne publie plus que cette page et `assets/` | Peu de fichiers touchés ; le nom « dev » reste trompeur |
| **B — Une seule page, renommée `index.html`** | Comme A, plus un renommage dans le dépôt | Nom plus juste ; mais doc, harnais et skills à mettre à jour (≈ 8 fichiers) pour un gain cosmétique |
| **C — Deux pages (dev + prod) dans le dépôt** | Chaque environnement a sa page | Deux copies qui divergent à la première retouche : c'est le problème actuel, en versionné |

**Retenue : B** (choix de l'utilisateur, 2026-12-08) : un nom juste pour la page de production ; la mise à jour des fichiers qui citent `index-dev.html` fait partie du chantier.

## Ce qu'on fait

0. **Fait le 2026-12-08** — la page en ligne ne diffère de `index-dev.html` du dépôt que par
   l'adresse de l'API (`/promptGenerator/api/`) et le badge « MODE DEV » retiré : aucune
   autre retouche manuelle à préserver.
1. **Renommer et rendre la page universelle** — `index-dev.html` devient `index.html` ;
   l'adresse de l'API est **calculée depuis l'adresse de la page** (`/promptGenerator/api` en
   ligne, `/api` en local) — une adresse fixe comme `/api` casserait le sous-dossier ; le
   badge « MODE DEV » s'affiche selon l'adresse de la page (`localhost`), plus selon
   `apiUrl`. Fichier : `index.html`.
2. **Ne publier que le nécessaire** — remplacer `express.static(__dirname)` par la seule
   publication de `assets/` ; `GET /` sert `index.html`. Retirer la route `/test`
   (fichier absent). Fichier : `server.js`. Supprimer du dépôt le fichier `index` (ancienne
   version Apps Script, inutilisée — il reste dans l'historique git).
3. **Test local** — page, logo, génération d'un prompt de chaque type (coût < 1 centime, avec
   accord), et `server.js`, `package.json`, `.env.example` répondent `404`.
4. **Doc** — remplacer `index-dev.html` par `index.html` et retirer les gotchas résolus.
   Fichiers : `AGENTS.md`, `init.md`, `roadmap.md`, `harnais/README.md`,
   `.claude/skills/deploiement/SKILL.md`, `.claude/skills/session-ritual/SKILL.md`,
   `harnais/memoire/rollup_app.md`, `documentation/agent.md`.
5. **Commit et push** — par l'utilisateur.
6. **VPS, une seule fois** — mettre le `index.html` retouché de côté (copie de secours hors du
   site ; sinon `git pull` refuse d'écraser ce fichier non suivi), restaurer les fichiers
   suivis par git, `git pull`, `pm2 restart prompt-generator`.
   Ensuite, un simple `git pull` suffit pour toujours.

## Ce qu'on ne fait pas dans ce chantier

- Pas de changement visible de l'interface (textes, design, onglets).
- Pas de retrait du code Secret Manager (entrée « Ensuite » de `roadmap.md`).
- Pas de nettoyage de `documentation/` (ancienne doc, en partie périmée).

## Comment on saura que ça marche

- En production, à l'adresse publique : la page s'affiche avec son logo, **sans** badge
  « MODE DEV », et un prompt de chaque type se génère.
- En local : même chose, **avec** le badge « MODE DEV ».
- `/server.js`, `/package.json` et `/.env.example` répondent `404` en production.
- Une retouche de `index.html` poussée puis déployée par `git pull` se voit à l'écran.

## Retour en arrière

`git revert` du commit, puis sur le VPS : remettre la copie de secours de `index.html` et
`pm2 restart prompt-generator`.

## Points à trancher par l'utilisateur

- [x] Option A ou B ? → **B** (2026-12-08)
- [x] Supprimer du dépôt le fichier `index` (ancienne version Apps Script) ? → **oui** (2026-12-08)
- [x] Adresse publique du site ? → `https://edukids.pedagokit.be/promptGenerator/` (2026-12-08)
