# 🚀 Installation du Générateur de Prompts IA

## Architecture Google Apps Script

Ce projet utilise Google Apps Script comme backend pour :
- ✅ Hébergement gratuit et sécurisé
- ✅ Gestion automatique CORS
- ✅ Stockage sécurisé des clés API
- ✅ Intégration native Google Sheets

## 📋 Étapes d'Installation

### 1. Créer le Projet Google Apps Script

1. Aller sur [script.google.com](https://script.google.com)
2. Cliquer sur **"+ Nouveau projet"**
3. Renommer le projet : **"Générateur Prompts IA"**

### 2. Ajouter les Fichiers

Créer ces 4 fichiers dans votre projet :

#### `Code.gs` (Point d'entrée principal)
```javascript
// Copier le contenu du fichier Code.gs fourni
```

#### `ClaudeAPI.gs` (Gestion API Claude)
```javascript
// Copier le contenu du fichier ClaudeAPI.gs fourni
```

#### `PromptGenerator.gs` (Logique de génération)
```javascript
// Copier le contenu du fichier PromptGenerator.gs fourni
```

#### `DataManager.gs` (Gestion données Google Sheets)
```javascript
// Copier le contenu du fichier DataManager.gs fourni
```

### 3. Configuration de l'API Claude

1. **Obtenir une clé API Claude :**
   - Aller sur [console.anthropic.com](https://console.anthropic.com)
   - Créer un compte / se connecter
   - Générer une clé API (commence par `sk-ant-`)

2. **Configurer la clé dans Google Apps Script :**
   ```javascript
   // Dans l'éditeur, exécuter cette fonction UNE SEULE FOIS :
   function setupClaudeApiKey() {
     const API_KEY = 'sk-ant-VOTRE_VRAIE_CLE_API_ICI';
     ClaudeAPI.setApiKey(API_KEY);
   }
   ```

3. **Tester la connexion :**
   ```javascript
   // Exécuter cette fonction pour vérifier :
   function testClaudeConnection() {
     const result = ClaudeAPI.testConnection();
     console.log(result);
   }
   ```

### 4. Initialiser le Système de Données

```javascript
// Exécuter cette fonction pour créer les Google Sheets :
function initializeDataSystem() {
  const result = DataManager.getOrCreateSpreadsheet();
  console.log('Classeur créé:', result.getUrl());
}
```

### 5. Déployer l'Application Web

1. **Cliquer sur "Déployer" > "Nouveau déploiement"**
2. **Paramètres :**
   - Type : Application Web
   - Description : "Générateur Prompts IA v1.0"
   - Exécuter en tant que : Moi
   - Accès : Tous

3. **Autoriser les permissions :**
   - Accès Google Sheets
   - Connexions externes (API Claude)

4. **Récupérer l'URL webapp :**
   - Format : `https://script.google.com/macros/s/{ID}/exec`
   - ⚠️ **NOTER CETTE URL** - elle sera utilisée dans le frontend !

### 6. Intégrer avec le Frontend HTML

Dans votre fichier `prompt-generator-app.html`, remplacer l'URL de test :

```javascript
// Ligne ~1077 dans ActionManager.generatePrompt()
// Remplacer la simulation par :

const API_URL = 'https://script.google.com/macros/s/VOTRE_ID_WEBAPP/exec';

const requestData = {
  action: 'generatePrompt',
  promptType: AppState.currentTab,
  formData: formData,
  studentId: localStorage.getItem('studentId') || null
};

try {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestData)
  });
  
  const result = await response.json();
  
  if (result.success) {
    resultContent.textContent = result.prompt;
    // ... reste du code
  } else {
    throw new Error(result.error);
  }
} catch (error) {
  console.error('Erreur API:', error);
  Utils.showToast('Erreur de génération: ' + error.message, 'error');
}
```

## 🧪 Tests et Validation

### Tests Unitaires

```javascript
// Test de chaque composant :
function runAllTests() {
  console.log('🧪 Tests du Générateur de Prompts');
  
  // Test API Claude
  const claudeTest = ClaudeAPI.testConnection();
  console.log('Claude API:', claudeTest.success ? '✅' : '❌');
  
  // Test génération prompt
  const promptTest = testPromptGeneration('classique');
  console.log('Génération:', promptTest ? '✅' : '❌');
  
  // Test données
  const dataTest = initializeDataSystem();
  console.log('Données:', dataTest.success ? '✅' : '❌');
}
```

### Test Frontend-Backend

1. Ouvrir `prompt-generator-app.html` dans un navigateur
2. Remplir un formulaire de test
3. Cliquer "Générer le Prompt"
4. Vérifier que le prompt apparaît
5. Contrôler les logs dans Google Apps Script

## 📊 Monitoring et Statistiques

### Tableau de Bord Professeur

Le Google Sheets créé automatiquement contient :
- **Feuille "Élèves"** : Liste et stats des élèves
- **Feuille "Historique Prompts"** : Tous les prompts générés
- **Feuille "Statistiques"** : Analytics d'usage

### URL du Classeur

Récupérer l'URL via :
```javascript
function getSpreadsheetUrl() {
  const spreadsheet = DataManager.getOrCreateSpreadsheet();
  console.log('📊 URL Classeur:', spreadsheet.getUrl());
  return spreadsheet.getUrl();
}
```

## 🔧 Dépannage

### Erreurs Communes

1. **"Clé API Claude non configurée"**
   - Exécuter `setupClaudeApiKey()` avec votre vraie clé

2. **"CORS Error"**
   - Vérifier que l'URL webapp est correcte
   - Redéployer avec les bonnes permissions

3. **"Spreadsheet Error"**
   - Exécuter `initializeDataSystem()` 
   - Vérifier les permissions Google Sheets

### Logs et Debug

```javascript
// Voir les logs détaillés :
function enableDebugMode() {
  console.log('🔍 Mode debug activé');
  // Ajouter plus de console.log dans les fonctions
}
```

## 🎯 Prochaines Étapes

1. ✅ Backend Google Apps Script opérationnel
2. 🔄 Adaptation du frontend HTML  
3. 🧪 Tests complets
4. 🚀 Mise en production
5. 📊 Monitoring et améliorations

---

**✨ Votre Générateur de Prompts IA est maintenant prêt !**
