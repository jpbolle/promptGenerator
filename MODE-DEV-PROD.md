# 🔄 Guide de transition Dev → Production

Ce document explique les changements nécessaires pour passer de l'environnement de développement local à la production sur VPS Hostinger.

---

## 📊 Tableau comparatif

| Élément | Développement | Production |
|---------|---------------|------------|
| **Fichier HTML** | `index-dev.html` | `index.html` |
| **URL API** | `http://localhost:3000/api` | `/api` ou `https://domain.com/api` |
| **Badge DEV** | Visible | Caché automatiquement |
| **Port** | 3000 (local) | Configurable via `.env` |
| **NODE_ENV** | `development` | `production` |
| **Gestionnaire** | `node server.js` | PM2 (gestionnaire de processus) |
| **Clé API Claude** | Dans `.env` local | Dans `.env` sur VPS |

---

## 🔧 Changements nécessaires

### 1. **Renommer le fichier HTML**

```bash
# Sur votre VPS Hostinger
mv index-dev.html index.html
```

### 2. **Modifier l'URL de l'API dans index.html**

**Localiser la ligne 1030 dans le fichier :**
```javascript
// AVANT (Dev)
const AppState = {
    currentTab: 'classique',
    formData: { ... },
    apiUrl: 'http://localhost:3000/api'  // ← À CHANGER
};
```

**Remplacer par :**
```javascript
// APRÈS (Production)
const AppState = {
    currentTab: 'classique',
    formData: { ... },
    apiUrl: '/api'  // ← Chemin relatif pour production
};
```

**Note :** Si votre application est dans un sous-dossier, adaptez le chemin :
- Racine du domaine : `/api`
- Sous-dossier : `/nom-dossier/api`
- Domaine complet : `https://votredomaine.com/api`

### 3. **Configurer le fichier .env sur le VPS**

**Créer un nouveau `.env` sur le serveur :**
```bash
PORT=3000
NODE_ENV=production
CLAUDE_API_KEY=sk-ant-votre-clé-api-ici
```

**⚠️ IMPORTANT :**
- Ne JAMAIS commit le fichier `.env` avec votre clé API
- Le `.env` est déjà dans `.gitignore`
- Créez-le manuellement sur le VPS

### 4. **Badge "MODE DEV"**

**Aucune action nécessaire !**

Le badge s'affiche automatiquement uniquement quand l'API pointe vers `localhost` ou `127.0.0.1`. En production, il sera masqué automatiquement.

```javascript
// Code dans index.html (ligne ~1715)
if (AppState.apiUrl.includes('localhost') || AppState.apiUrl.includes('127.0.0.1')) {
    document.getElementById('devBadge').classList.add('show');
}
```

---

## 📋 Checklist de déploiement

### Avant le push (sur votre machine locale)

```bash
# 1. Vérifier que .env est bien dans .gitignore
cat .gitignore | grep .env

# 2. Vérifier qu'aucune clé API n'est commitée
git status

# 3. Commit tous les changements
git add .
git commit -m "Prêt pour production - Version 2.0"
git push origin main
```

---

## 🚀 Déploiement sur VPS Hostinger

### Étape 1 : Connexion SSH

```bash
ssh votre-utilisateur@votre-vps.hostinger.com
```

### Étape 2 : Cloner le repository

```bash
cd /home/votre-utilisateur/public_html
# OU le dossier de votre choix

git clone https://github.com/votre-username/promptGenerator.git
cd promptGenerator
```

### Étape 3 : Préparation des fichiers

```bash
# Renommer le fichier HTML
mv index-dev.html index.html

# Modifier l'URL API dans index.html
nano index.html
# Chercher ligne 1030 et changer:
# apiUrl: 'http://localhost:3000/api'
# en:
# apiUrl: '/api'
# Sauvegarder: Ctrl+O, Enter, Ctrl+X
```

### Étape 4 : Configuration Node.js

```bash
# Vérifier que Node.js est installé
node -v
npm -v

# Si non installé, installer Node.js (version 16+ recommandée)
# La méthode dépend de votre hébergement Hostinger
```

### Étape 5 : Installer les dépendances

```bash
npm install
```

### Étape 6 : Créer le fichier .env

```bash
nano .env
```

**Ajouter le contenu suivant :**
```
PORT=3000
NODE_ENV=production
CLAUDE_API_KEY=sk-ant-votre-clé-api-ici
```

**Sauvegarder :** `Ctrl+O`, `Enter`, `Ctrl+X`

### Étape 7 : Installer et configurer PM2

**PM2** est un gestionnaire de processus qui maintient votre application en ligne 24/7.

```bash
# Installer PM2 globalement
npm install -g pm2

# Démarrer l'application avec PM2
pm2 start server.js --name "prompt-generator"

# Vérifier que l'app tourne
pm2 status

# Sauvegarder la config PM2
pm2 save

# Configurer le démarrage automatique au reboot
pm2 startup
# Suivre les instructions affichées
```

**Commandes PM2 utiles :**
```bash
pm2 status              # Voir l'état de l'application
pm2 logs prompt-generator  # Voir les logs
pm2 restart prompt-generator  # Redémarrer
pm2 stop prompt-generator     # Arrêter
pm2 delete prompt-generator   # Supprimer
```

---

## 🌐 Configuration du serveur web

### Option A : Nginx (recommandé)

**Créer un fichier de configuration :**
```bash
sudo nano /etc/nginx/sites-available/prompt-generator
```

**Ajouter la configuration :**
```nginx
server {
    listen 80;
    server_name votredomaine.com www.votredomaine.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

**Activer la configuration :**
```bash
sudo ln -s /etc/nginx/sites-available/prompt-generator /etc/nginx/sites-enabled/
sudo nginx -t  # Tester la config
sudo systemctl reload nginx  # Recharger Nginx
```

### Option B : Apache

**Créer un VirtualHost :**
```bash
sudo nano /etc/apache2/sites-available/prompt-generator.conf
```

**Ajouter la configuration :**
```apache
<VirtualHost *:80>
    ServerName votredomaine.com
    ServerAlias www.votredomaine.com

    ProxyPreserveHost On
    ProxyPass / http://localhost:3000/
    ProxyPassReverse / http://localhost:3000/
</VirtualHost>
```

**Activer les modules et le site :**
```bash
sudo a2enmod proxy
sudo a2enmod proxy_http
sudo a2ensite prompt-generator
sudo systemctl reload apache2
```

---

## 🔒 Configuration HTTPS (SSL)

**Installer Certbot pour SSL gratuit (Let's Encrypt) :**

```bash
# Nginx
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d votredomaine.com -d www.votredomaine.com

# Apache
sudo apt install certbot python3-certbot-apache
sudo certbot --apache -d votredomaine.com -d www.votredomaine.com
```

**Renouvellement automatique :**
```bash
sudo certbot renew --dry-run  # Test
```

Le certificat se renouvellera automatiquement tous les 90 jours.

---

## 🧪 Vérifications post-déploiement

### 1. Tester l'application

```bash
# Accéder à votre domaine
https://votredomaine.com

# Vérifier que le badge "MODE DEV" n'apparaît PAS
# Vérifier la génération de prompts
# Tester les 4 onglets (Classique, Image, TutorBot, WebApp)
```

### 2. Vérifier les logs

```bash
# Logs PM2
pm2 logs prompt-generator

# Logs Nginx
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# Logs serveur Node.js
pm2 logs prompt-generator --lines 100
```

### 3. Tester l'API Claude

Ouvrir la console du navigateur (F12) et vérifier qu'il n'y a pas d'erreurs lors de la génération de prompts.

---

## 🔄 Mise à jour de l'application

**Pour mettre à jour après des modifications :**

```bash
# Sur le VPS
cd /chemin/vers/promptGenerator

# Récupérer les dernières modifications
git pull origin main

# Réinstaller les dépendances si package.json a changé
npm install

# Redémarrer l'application
pm2 restart prompt-generator

# Vérifier les logs
pm2 logs prompt-generator
```

---

## ⚠️ Troubleshooting

### L'application ne démarre pas

```bash
# Vérifier les logs PM2
pm2 logs prompt-generator

# Vérifier que le port 3000 est libre
lsof -i :3000

# Vérifier le fichier .env
cat .env
```

### Erreur 502 Bad Gateway (Nginx)

```bash
# Vérifier que l'app Node.js tourne
pm2 status

# Vérifier que le port est correct dans la config Nginx
sudo nano /etc/nginx/sites-available/prompt-generator

# Relancer l'app
pm2 restart prompt-generator
```

### Le badge "MODE DEV" apparaît en production

→ Vérifier que l'URL API dans `index.html` ne contient pas `localhost`

```javascript
// Mauvais (affichera le badge)
apiUrl: 'http://localhost:3000/api'

// Bon (masquera le badge)
apiUrl: '/api'
```

### Erreur "API Claude non configurée"

→ Vérifier que le fichier `.env` existe et contient la bonne clé :
```bash
cat .env
# Doit afficher: CLAUDE_API_KEY=sk-ant-...
```

---

## 📁 Structure finale en production

```
/home/votre-utilisateur/public_html/promptGenerator/
├── index.html                  ← Renommé depuis index-dev.html
├── server.js                   ← Backend Node.js
├── package.json
├── package-lock.json
├── .env                        ← Créé manuellement sur le VPS
├── .gitignore
├── node_modules/               ← npm install
├── ARCHIVE/                    ← Fichiers obsolètes (optionnel)
├── QUICK-START.md
├── README_Installation.md
└── MODE-DEV-PROD.md           ← Ce fichier
```

---

## 📞 Support

**En cas de problème :**

1. Vérifier les logs : `pm2 logs prompt-generator`
2. Vérifier la config Nginx/Apache
3. Tester l'API en direct : `curl http://localhost:3000/api`
4. Vérifier les variables d'environnement : `cat .env`

**Ressources utiles :**
- Documentation PM2 : https://pm2.keymetrics.io/
- Documentation Nginx : https://nginx.org/en/docs/
- Support Hostinger : https://www.hostinger.com/tutorials/

---

*Dernière mise à jour : 31 décembre 2025*
