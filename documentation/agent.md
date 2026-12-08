# Guide Agent IA - Prompt Generator

> Ce fichier est destiné aux agents conversationnels (Claude, GPT, etc.) pour une prise en main rapide du projet.

## Vue d'ensemble

**Projet:** Générateur de Prompts IA
**Version:** 2.0
**Objectif:** Application web pour générer des prompts optimisés pour différents cas d'usage IA (Claude, Midjourney, etc.)

## Architecture

```
promptGenerator/
├── server.js              # Backend Node.js/Express (517 lignes)
├── index-dev.html         # Frontend SPA (1766 lignes)
├── package.json           # Dépendances npm
├── .env                   # Configuration (NE PAS COMMIT)
├── .env.example           # Template de configuration
├── documentation/         # Documentation projet
├── ARCHIVE/               # Fichiers production Google Apps Script
├── credentials/           # Clés Google Cloud (NE PAS COMMIT)
└── assets/                # Ressources statiques
```

## Fichiers critiques

### server.js
- **Port:** 3000 (configurable via .env)
- **Modules intégrés:**
  - `ClaudeAPI` - Appels API Claude avec fallback Secret Manager
  - `PromptGenerator` - Logique de génération avec 4 types de prompts
- **Routes:**
  - `GET /` - Sert le frontend
  - `GET /api` - Health check
  - `GET /api/test-claude` - Test connexion API
  - `POST /api` - Génération de prompt
- **Modèles Claude:** `claude-haiku-5-5` (classique, image) et `claude-sonnet-5-5` (tutorbot, webapp) — effort `medium`, sans `temperature`
- **Paramètres:** max_tokens=4000, effort=medium

### index-dev.html
Frontend monolithique avec modules JavaScript intégrés:
- `AppState` - État global de l'application
- `TabManager` - Gestion des 4 onglets
- `ActionManager` - Soumission formulaires, génération
- `APIManager` - Communication backend
- `ResizeManager` - Panneau redimensionnable
- `KeyboardManager` - Raccourcis clavier

## Les 4 types de prompts

| Type | Usage | Champs principaux |
|------|-------|-------------------|
| **Classique** | Prompts conversationnels généraux | Contexte, Persona, Tâche, Contraintes, Format |
| **Image** | Midjourney, DALL-E, Stable Diffusion | Sujet, Style artistique, Cadrage, Éclairage |
| **TutorBot** | IA pédagogique/tutorielle | Contexte apprentissage, Objectifs, Sous-tâches |
| **WebApp** | Développement web full-stack | Objectifs, Architecture, HTML, JS, CSS |

## Flux de données

```
Formulaire HTML → collectFormData() → POST /api
→ buildUserPrompt() → systemPrompts[type]
→ callClaude() → postProcessPrompt() → JSON response
```

## Configuration requise

```env
# .env
PORT=3000
USE_SECRET_MANAGER=false
CLAUDE_API_KEY=sk-ant-xxxxx
```

## Commandes

```bash
npm install          # Installation dépendances
npm run dev          # Démarrage serveur dev (nodemon)
npm start            # Démarrage production
```

## Points d'attention pour les agents

1. **Ne jamais modifier `.env`** - Contient la clé API
2. **Fichiers ARCHIVE/** - Version production Google Apps Script (ne pas modifier sauf migration)
3. **Les system prompts** sont dans `server.js` lignes ~50-200 (objet `systemPrompts`)
4. **Validation API key** - Doit commencer par `sk-ant-`
5. **Mode hors-ligne** - Le frontend génère un prompt de fallback si l'API échoue

## Modifications fréquentes

- **Ajouter un type de prompt:** Modifier `systemPrompts` dans server.js + ajouter onglet dans index-dev.html
- **Modifier un system prompt:** Éditer `server.js` section `systemPrompts`
- **Ajouter un champ de formulaire:** Modifier le HTML de l'onglet concerné + `buildUserPrompt()`
- **Changer le modèle Claude:** Modifier `models` dans `ClaudeAPI.config` (server.js), un modèle par type de prompt

## Dépendances principales

- `express` - Serveur web
- `cors` - Cross-origin
- `dotenv` - Variables d'environnement
- `@google-cloud/secret-manager` - Gestion secrets (optionnel)

## Historique récent

- **v2.0** - Production ready avec Google Cloud Secret Manager
- Amélioration prompt système TutorBot
- Sécurisation .gitignore

---

*Dernière mise à jour: 2025-01-19*
*Ce fichier doit être consulté et amélioré par les agents travaillant sur ce projet.*
