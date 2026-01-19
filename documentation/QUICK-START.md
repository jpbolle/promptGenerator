# 🚀 Démarrage Rapide - Mode Développement

## Installation en 3 étapes

### 1️⃣ Configurer votre clé API Claude

Éditez le fichier `.env` et remplacez la ligne :

```env
CLAUDE_API_KEY=sk-ant-YOUR_API_KEY_HERE
```

Par votre vraie clé API Claude :

```env
CLAUDE_API_KEY=sk-ant-api03-votre_vraie_cle_ici
```

💡 **Obtenir une clé API** : https://console.anthropic.com/

---

### 2️⃣ Démarrer le serveur

**Option A - Script automatique (recommandé)** :

```bash
./start-dev.sh
```

**Option B - Manuel** :

```bash
npm run dev
```

---

### 3️⃣ Ouvrir l'application

Ouvrez votre navigateur à l'adresse :

```
http://localhost:3000
```

Vous devriez voir un badge rouge **🔧 MODE DEV** en haut à droite.

---

## ✅ Test rapide

1. Remplissez au moins un champ dans l'onglet "Prompt Classique"
2. Cliquez sur "🚀 Générer le Prompt"
3. Un prompt devrait apparaître à droite

---

## 🔧 Raccourcis clavier

| Raccourci | Action |
|-----------|--------|
| `Ctrl + Shift + A` | Ouvrir le panneau admin |
| `Ctrl + Shift + T` | Tester la connexion API |
| `Ctrl + Enter` | Générer le prompt |

---

## 🐛 Problèmes ?

### Le serveur ne démarre pas
```bash
# Vérifiez que Node.js est installé
node -v

# Réinstallez les dépendances
rm -rf node_modules
npm install
```

### Erreur "Clé API non configurée"
- Vérifiez que vous avez modifié le fichier `.env`
- Vérifiez que votre clé commence bien par `sk-ant-`

### L'application ne se charge pas
- Vérifiez que le serveur est bien démarré (regardez la console)
- Vérifiez l'URL : `http://localhost:3000` (et non `https`)
- Essayez un autre navigateur

---

## 📝 Workflow quotidien

### Commencer à travailler
```bash
./start-dev.sh
# Le serveur démarre sur http://localhost:3000
```

### Modifier le code
1. Éditez `index-dev.html` ou `server.js`
2. Rechargez la page dans le navigateur
3. Testez vos modifications

### Arrêter le serveur
Appuyez sur `Ctrl + C` dans le terminal

---

## 🚢 Déploiement en production

Une fois vos modifications testées :

1. **Pour le frontend** :
   - Copiez les modifications de `index-dev.html` vers `prompt-generator-app.html`
   - ⚠️ Ne copiez PAS l'URL de l'API locale !
   - Uploadez sur votre VPS Hostinger

2. **Pour le backend** :
   - Reportez les modifications de `server.js` dans les fichiers `.gs`
   - Mettez à jour votre Google Apps Script

---

## 📚 Documentation complète

Pour plus de détails, consultez `README-DEV.md`

---

**Bon développement !** 🎉
