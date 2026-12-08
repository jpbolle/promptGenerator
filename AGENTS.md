# promptGenerator — Instructions pour les agents IA

> **Source unique des règles impératives du projet.**
> Lu par Cursor (nativement) et par Claude Code (via le symlink `CLAUDE.md` → `AGENTS.md`).
> Carte complète du harnais : [`harnais/README.md`](./harnais/README.md).

## Démarrage de session

Lire `init.md` à la racine : briefing dense — coordonnées techniques, conventions, gotchas,
état des modules.

L'**état cross-sessions** (ce qui a changé, TODOs, décisions récentes) vit dans
`harnais/memoire/` — pas dans `init.md`.

Profil de l'utilisateur et consignes durables : dépôt `harnais` (`0-moi/`).

## Vérification avant commit / push (IMPORTANT)

`git push origin main` **ne déploie rien** : la production (VPS Hostinger) se met à jour à la
main, par la commande du skill `/deploiement`. Mais des apprenants utilisent l'app : ce qui
est poussé est destiné à partir en production.

- Avant tout commit substantiel : `node --check server.js` doit passer.
- Un hook git `pre-push` (`harnais/hooks/`, activé par
  `git config core.hooksPath harnais/hooks`) bloque le push si la vérification échoue.
  **Ne jamais le contourner** (`--no-verify`) sans accord explicite de l'utilisateur.
- La CI (`.github/workflows/ci.yml`) revérifie après push sur machine neutre.
- **Aucune suite de tests** — d'où le caractère non négociable de la vérification ci-dessus.
  Un changement d'appel à l'API Claude se teste par un vrai appel en local (coût réel :
  demander l'accord avant).
- **Ne jamais commiter ni pousser** : c'est l'utilisateur qui le fait.

## Données des apprenants

Les utilisateurs sont des apprenants **adolescents (mineurs) et adultes**. L'app ne stocke
rien : les textes saisis partent seulement vers l'API Claude (Anthropic).
**Ne jamais ajouter** de stockage, de journal du contenu saisi ni d'envoi vers un autre
service sans un plan validé.

## Gotchas critiques

### Tout le dossier du projet est publié sur le web
`express.static(__dirname)` ([server.js](./server.js)) sert **chaque fichier** du dossier
(sauf les fichiers cachés comme `.env`).

**Symptôme** : un fichier déposé dans le dossier se télécharge par son URL. Le 2026-12-08, la
clé Google Cloud (`credentials/service-account-key.json`) était ainsi accessible : clé
révoquée, Secret Manager abandonné en production.
**Règle** : **aucun secret, aucune clé, aucun export dans le dossier du projet** — ni en local
ni sur le VPS. Les secrets vont dans le `.env` (fichier caché, non servi). Correction de fond
prévue : voir `roadmap.md`.

### Un modèle Claude retiré met l'app en panne sans erreur visible
Les identifiants de modèles sont dans `ClaudeAPI.config.models` ([server.js](./server.js)),
un par type de prompt. En cas d'échec, `callClaude` bascule sur un prompt de secours.

**Symptôme** : tous les prompts générés commencent par « ⚠️ Mode hors ligne » ; les logs PM2
montrent `not_found_error … was retired`. Vécu du 2026-11-30 au 2026-12-08.
**Règle** : changer de modèle = vérifier les paramètres acceptés (Haiku 5.5 et Sonnet 5.5
refusent `temperature`, et la réponse peut commencer par des blocs `thinking`), puis tester
un vrai appel par type de prompt avant de déployer.

### L'interface n'arrive pas en production
Sur le VPS, `index-dev.html` a été renommé à la main en `index.html` (adresse de l'API
retouchée) ; ce fichier n'est pas suivi par git.

**Symptôme** : une modification de `index-dev.html` poussée et déployée ne change rien à
l'écran en production ; `git pull` peut même échouer si `index-dev.html` a changé.
**Règle** : tant que le chantier de `roadmap.md` n'est pas livré, **prévenir l'utilisateur**
dès qu'une tâche touche `index-dev.html`.

## Mise à jour de `init.md`

`init.md` est un briefing **stable**. Il ne change que si :
- un nouveau type de prompt ou une nouvelle route apparaît ;
- une convention change ;
- une coordonnée technique change (variable d'environnement, modèle, chemin sur le VPS) ;
- un gotcha opérationnel nouveau est découvert.

Il ne contient **pas** le journal session par session (qui vit dans `harnais/memoire/`).

## Conventions

- **Code** (variables, fonctions, composants, fichiers) : anglais
- **Interface utilisateur** : français
- **Commentaires** : français
- **Commits** : anglais, format conventionnel (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`)
- **Numéro de version** : géré manuellement par l'utilisateur — ne **jamais**
  l'incrémenter automatiquement (affiché dans `index-dev.html`, « Version 2.0 - 2026 »)
- **Ne pas modifier `.env`** : il contient la clé API ; c'est l'utilisateur qui l'édite.
