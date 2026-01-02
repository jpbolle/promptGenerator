# Générateur de Prompts IA - Guide de Développement Local

Ce guide vous explique comment configurer et utiliser l'environnement de développement local pour tester vos modifications avant de les déployer sur votre VPS Hostinger.

## 📋 Prérequis

- Node.js (version 14 ou supérieure)
- npm (installé avec Node.js)
- Une clé API Claude (obtenue sur https://console.anthropic.com/)

## 🚀 Installation

### 1. Installer les dépendances

```bash
npm install
```

### 2. Configurer la clé API Claude

Copiez le fichier d'exemple et ajoutez votre clé API :

```bash
cp .env.example .env
```

Éditez le fichier `.env` et ajoutez votre clé API Claude :

```env
CLAUDE_API_KEY=sk-ant-votre_cle_api_ici
PORT=3000
```

⚠️ **Important** : Ne commitez JAMAIS le fichier `.env` ! Il est déjà dans `.gitignore`.

## 💻 Démarrage du serveur de développement

### Méthode 1 : Démarrage simple

```bash
npm run dev
```

### Méthode 2 : Avec nodemon (redémarrage automatique)

Installez d'abord nodemon globalement si ce n'est pas déjà fait :

```bash
npm install -g nodemon
```

Puis modifiez le script `dev` dans `package.json` :

```json
"dev": "nodemon server.js"
```

Lancez le serveur :

```bash
npm run dev
```

Le serveur redémarrera automatiquement à chaque modification du code.

## 🌐 Accéder à l'application

Une fois le serveur démarré, ouvrez votre navigateur et accédez à :

```
http://localhost:3000
```

Vous verrez un badge rouge **🔧 MODE DEV** en haut à droite de la page pour indiquer que vous êtes en mode développement.

## 🔧 Configuration

### Fichiers importants

- **`server.js`** : Serveur Node.js qui réplique le backend Google Apps Script
- **`index-dev.html`** : Version de l'application configurée pour le développement local
- **`prompt-generator-app.html`** : Version originale pour la production (VPS)
- **`.env`** : Variables d'environnement (clé API, port, etc.)

### URLs de l'API

- **Développement** : `http://localhost:3000/api`
- **Production** : Votre URL sur le VPS Hostinger

### Changer l'URL de l'API via l'interface

1. Appuyez sur `Ctrl + Shift + A` pour ouvrir le panneau admin
2. Modifiez l'URL de l'API
3. Cliquez sur "💾 Sauvegarder URL"

## 🧪 Tester la connexion

Pour tester si l'API Claude fonctionne correctement :

1. Appuyez sur `Ctrl + Shift + T` dans l'application
2. Ou ouvrez la console du navigateur et regardez les logs

## 📝 Workflow de développement

### 1. Travailler en local

```bash
# Démarrer le serveur local
npm run dev

# L'application est accessible sur http://localhost:3000
```

### 2. Tester vos modifications

- Modifiez le code (HTML, CSS, JavaScript dans `index-dev.html`)
- Ou modifiez la logique backend dans `server.js`
- Rechargez la page dans le navigateur
- Testez la génération de prompts

### 3. Déployer en production

Une fois satisfait de vos modifications :

#### Pour le frontend (HTML)

Copiez les modifications pertinentes de `index-dev.html` vers `prompt-generator-app.html` :

```bash
# Attention : Ne copiez PAS l'URL de l'API locale !
# Copiez uniquement les modifications HTML/CSS/JS que vous voulez garder
```

Puis uploadez `prompt-generator-app.html` sur votre VPS Hostinger.

#### Pour le backend

Si vous avez modifié la logique backend dans `server.js`, vous devez :

1. Reporter les modifications dans les fichiers `.gs` correspondants :
   - `server.js` → `Code.gs`, `ClaudeAPI.gs`, `PromptGenerator.gs`
2. Mettre à jour votre script Google Apps Script

## 🐛 Débogage

### Activer les logs détaillés

Le serveur affiche automatiquement des logs dans la console :

```
📥 Données reçues: {...}
✅ Prompt généré avec succès pour type: classique
❌ Erreur: ...
```

### Console du navigateur

Ouvrez les DevTools (F12) pour voir les logs JavaScript :

```javascript
🚀 Générateur de Prompts initialisé avec succès !
🔧 Raccourcis: Ctrl+Shift+A (Admin), Ctrl+Shift+T (Test API)
📤 Envoi requête API: {...}
📥 Réponse API: {...}
```

### Problèmes courants

#### 1. Erreur "CLAUDE_API_KEY non configurée"

**Solution** : Vérifiez que vous avez créé le fichier `.env` et ajouté une clé API valide.

#### 2. CORS errors

**Solution** : Le serveur local gère déjà CORS. Si vous voyez des erreurs, vérifiez que vous utilisez bien `index-dev.html` et non `prompt-generator-app.html`.

#### 3. Port 3000 déjà utilisé

**Solution** : Changez le port dans `.env` :

```env
PORT=3001
```

Et mettez à jour l'URL dans le panneau admin de l'application.

## 📊 Structure du projet

```
promptGenerator/
├── server.js                    # Serveur Node.js local
├── package.json                 # Dépendances npm
├── .env                         # Variables d'environnement (à créer)
├── .env.example                 # Exemple de configuration
├── .gitignore                   # Fichiers à ignorer par git
│
├── index-dev.html               # Application en mode développement
├── prompt-generator-app.html    # Application en mode production
│
├── Code.gs                      # Backend Google Apps Script (production)
├── ClaudeAPI.gs                 # Intégration Claude API (production)
├── PromptGenerator.gs           # Logique de génération (production)
│
└── README-DEV.md                # Ce fichier
```

## 🔐 Sécurité

- ✅ Le fichier `.env` est dans `.gitignore`
- ✅ La clé API Claude n'est jamais exposée côté client
- ✅ Les variables d'environnement sont uniquement côté serveur
- ⚠️ Ne commitez JAMAIS vos clés API sur Git !

## 🤝 Contribution

Pour contribuer au projet :

1. Créez une branche pour votre feature : `git checkout -b ma-feature`
2. Testez en local avec `npm run dev`
3. Commitez vos changements : `git commit -m "Description"`
4. Pushez votre branche : `git push origin ma-feature`

## 📚 Ressources

- [Documentation Claude API](https://docs.anthropic.com/claude/reference/getting-started-with-the-api)
- [Node.js Express](https://expressjs.com/)
- [Documentation Google Apps Script](https://developers.google.com/apps-script)

## 🆘 Support

Si vous rencontrez des problèmes :

1. Vérifiez les logs du serveur
2. Vérifiez la console du navigateur (F12)
3. Vérifiez que votre clé API Claude est valide
4. Vérifiez que le serveur est bien démarré sur le bon port

---

**Bon développement !** 🚀
