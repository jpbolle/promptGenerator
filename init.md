# promptGenerator — Briefing agent

> Briefing dense lu au début de chaque session pour se localiser vite.
> Ce n'est PAS une documentation exhaustive. Ce qui change session par session vit dans
> `harnais/memoire/`.

---

## ⚡ TL;DR

- **Quoi** : application web qui génère des prompts optimisés (4 types) à partir d'un
  formulaire, via l'API Claude.
- **Statut** : en production (v2.0), utilisée par les apprenants des formations IA de
  l'utilisateur (adolescents et adultes).
- **Stack** : Node.js + Express (`server.js`), une page HTML monolithique (`index.html`),
  pas de base de données, API Claude en HTTP brut (`fetch`).
- **Branche** : `main` → GitHub (dépôt **public**). Le push ne déploie pas : déploiement
  manuel sur le VPS (skill `/deploiement`).
- **Harnais** : né de la matrice `harnais` v1.2.0, taille L.
  Règles impératives dans `AGENTS.md` (source unique, `CLAUDE.md` est un symlink).
  Carte : [`harnais/README.md`](./harnais/README.md).

---

## 1. Coordonnées techniques

| Élément | Valeur |
|---|---|
| Adresse publique | `https://edukids.pedagokit.be/promptGenerator/` (nginx transmet le sous-dossier à Express, port 3000) |
| Hébergement | VPS Hostinger, terminal web hPanel |
| Dossier sur le VPS | `/var/www/html/promptGenerator` |
| Processus PM2 | `prompt-generator` (port 3000, fourni par l'environnement PM2) |
| Dépôt GitHub | `jpbolle/promptGenerator` (public) |
| Modèles Claude | `claude-haiku-5-5` (classique, image) · `claude-sonnet-5-5` (tutorbot, webapp) — `ClaudeAPI.config.models` |
| Réglage des appels | `max_tokens` 4000, `effort` medium, pas de `temperature` ; Sonnet avec repli serveur (bêta `server-side-fallback-2026-07-01`) |

### Variables d'environnement
`CLAUDE_API_KEY`, `USE_SECRET_MANAGER` (`false` en production depuis le 2026-12-08),
`PORT` (optionnel, 3000 par défaut). `SECRET_NAME` et `GOOGLE_APPLICATION_CREDENTIALS` ne
servent que si `USE_SECRET_MANAGER=true` (abandonné) — **ne jamais écrire les valeurs ici.**

### Développement local
```
npm install
npm run dev          # http://localhost:3000
```
Le `.env` local doit contenir `USE_SECRET_MANAGER=false` et `CLAUDE_API_KEY=…`.

---

## 2. Modules livrés

| Module | Route | État | Note |
|---|---|---|---|
| Page de l'app | `GET /` (sert `index.html`, identique en local et en ligne) | livré | 4 onglets, un par type de prompt ; l'adresse de l'API est calculée depuis celle de la page |
| Génération | `POST /api` (`action: generatePrompt`, `promptType`, `formData`) | livré | `PromptGenerator.generateWithClaude` |
| Santé | `GET /api` | livré | — |
| Test Claude | `GET /api/test-claude` | livré | Fait un vrai appel (coût minime) ; sert au contrôle après déploiement |

Les 4 types de prompts (`classique`, `image`, `tutorbot`, `webapp`) : prompt système dans
`PromptGenerator.systemPrompts`, libellés des champs dans `getFieldMappings`.

---

## 3. Gotchas opérationnels

### Un succès de `/api/test-claude` ne prouve pas que la bonne clé est utilisée
`getApiKey()` passe en silence du Secret Manager au `.env` si le premier échoue.
**Symptôme** : le test réussit alors que la configuration attendue est cassée ; seuls les
logs PM2 le montrent (« Erreur Secret Manager, fallback sur .env »).

### Le bandeau de démarrage dit « clé API non configurée » à tort
Il ne regarde que `CLAUDE_API_KEY` dans l'environnement.
**Symptôme** : message alarmant dans `pm2 logs` alors que l'app fonctionne (cas où la clé
venait du Secret Manager).

### Contexte scolaire supposé québécois
Les prompts système ne précisent pas la Belgique.
**Symptôme** : pour « 3e secondaire », TutorBot écrit un prompt pour le Québec.

---

## 4. Pointeurs

### Documentation
- [`AGENTS.md`](./AGENTS.md) — règles impératives
- [`harnais/README.md`](./harnais/README.md) — carte du harnais
- [`harnais/memoire/MEMORY.md`](./harnais/memoire/MEMORY.md) — état cross-sessions
- [`roadmap.md`](./roadmap.md) — où va l'app
- `documentation/` — ancienne documentation (antérieure au harnais ; `MODE-DEV-PROD.md`
  décrit l'installation initiale du VPS, en partie périmée)

### Skills
- `/session-ritual` — début et fin de session
- `/deploiement` — mise en production sur le VPS

### Code
```
server.js        backend Express : ClaudeAPI (appels), PromptGenerator (prompts système), routes
index.html       frontend complet (HTML + CSS + JS intégrés)
assets/          logo — seul dossier publié avec la page
ARCHIVE/         ancienne version Google Apps Script (ignorée par git, absente du VPS)
documentation/   ancienne documentation
```

---

## 5. Contexte métier

Outil de formation : l'utilisateur forme des adolescents et des adultes à l'IA, et
promptGenerator leur apprend à structurer un prompt (contexte, persona, tâche, contraintes,
format). Les types TutorBot et WebApp produisent des prompts longs pour créer un assistant
pédagogique ou une petite application web. Public belge (Fédération Wallonie-Bruxelles) ; une
partie des apprenants travaille sur Chromebook, dans le navigateur *(déduit — à valider)*.
