# 🔐 Configuration Google Cloud Secret Manager

Ce guide explique comment configurer et utiliser Google Cloud Secret Manager pour stocker votre clé API Claude de manière sécurisée.

---

## 📝 Résumé

- **Secret créé** : `projects/1086562672385/secrets/promptGenerator`
- **Avantage** : La clé API n'est jamais stockée en clair dans le code ou `.env` en production
- **Mode** : Activé/désactivé via la variable `USE_SECRET_MANAGER` dans `.env`

---

## 🚀 Configuration

### En développement (local)

**Aucune action nécessaire !** Le serveur utilise directement `.env` :

```env
USE_SECRET_MANAGER=false
CLAUDE_API_KEY=sk-ant-votre-clé...
```

### En production (VPS Hostinger)

**1. Installer et configurer Google Cloud SDK**

```bash
# Installer le SDK Google Cloud
curl https://sdk.cloud.google.com | bash
exec -l $SHELL

# Initialiser
gcloud init
```

**2. Créer une clé de service**

```bash
# Depuis Google Cloud Console
# 1. Aller sur : https://console.cloud.google.com/iam-admin/serviceaccounts
# 2. Créer un compte de service
# 3. Donner le rôle : "Secret Manager Secret Accessor"
# 4. Télécharger la clé JSON

# OU en ligne de commande :
gcloud iam service-accounts create prompt-generator-sa \
  --display-name="Prompt Generator Service Account"

gcloud projects add-iam-policy-binding 1086562672385 \
  --member="serviceAccount:prompt-generator-sa@VOTRE-PROJECT-ID.iam.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"

# Télécharger la clé
gcloud iam service-accounts keys create ~/service-account-key.json \
  --iam-account=prompt-generator-sa@VOTRE-PROJECT-ID.iam.gserviceaccount.com
```

**3. Configurer l'authentification sur le VPS**

```bash
# Sur votre VPS, placer la clé de service
mkdir -p ~/credentials
mv ~/service-account-key.json ~/credentials/

# Ajouter la variable d'environnement
echo 'export GOOGLE_APPLICATION_CREDENTIALS=~/credentials/service-account-key.json' >> ~/.bashrc
source ~/.bashrc

# Vérifier
echo $GOOGLE_APPLICATION_CREDENTIALS
```

**4. Modifier le fichier .env en production**

```bash
# Sur le VPS
cd /chemin/vers/promptGenerator
nano .env
```

```env
PORT=3000
NODE_ENV=production

# Activer Secret Manager
USE_SECRET_MANAGER=true
SECRET_NAME=projects/1086562672385/secrets/promptGenerator

# La clé Claude n'est plus nécessaire ici en production!
# CLAUDE_API_KEY=  (peut être vide ou commenté)
```

**5. Redémarrer l'application**

```bash
pm2 restart prompt-generator
pm2 logs prompt-generator
```

---

## 🧪 Tester l'authentification

### Test local (avant déploiement)

```bash
# Activer temporairement Secret Manager en local
export USE_SECRET_MANAGER=true
export GOOGLE_APPLICATION_CREDENTIALS=~/chemin/vers/votre-cle.json

# Redémarrer le serveur
npm run dev
```

### Test de l'accès au secret

```bash
# Tester avec gcloud
gcloud secrets versions access latest --secret=promptGenerator --project=1086562672385
```

Devrait afficher votre clé API Claude.

---

## 🔄 Fonctionnement

Le code dans `server.js` fonctionne ainsi :

```javascript
async getApiKey() {
  // 1. Si USE_SECRET_MANAGER=true → récupère depuis Google Cloud
  if (process.env.USE_SECRET_MANAGER === 'true') {
    const apiKey = await getSecret('projects/1086562672385/secrets/promptGenerator');
    return apiKey;
  }

  // 2. Sinon → utilise CLAUDE_API_KEY du .env (développement)
  return process.env.CLAUDE_API_KEY;
}
```

### Système de fallback

Si Secret Manager échoue, le serveur revient automatiquement à `.env` :

```javascript
try {
  return await getSecret(secretName);
} catch (error) {
  console.error('Erreur Secret Manager, fallback sur .env');
  return process.env.CLAUDE_API_KEY;
}
```

---

## 📁 Structure des fichiers

```
/promptGenerator/
├── server.js                    ← Intègre Secret Manager
├── .env                         ← Config locale (USE_SECRET_MANAGER=false)
├── credentials/                 ← Dossier pour la clé de service (VPS uniquement)
│   └── service-account-key.json ← Clé d'authentification Google Cloud
└── GOOGLE-CLOUD-SECRET-MANAGER.md ← Ce fichier
```

---

## 🔐 Sécurité

### ✅ Bonnes pratiques

- ✅ Ne JAMAIS committer `service-account-key.json`
- ✅ Ne JAMAIS committer `.env` avec des clés API
- ✅ Utiliser Secret Manager en production
- ✅ Limiter les permissions du compte de service (rôle Secret Accessor uniquement)
- ✅ Rotation régulière des secrets dans Secret Manager

### ⚠️ À éviter

- ❌ Stocker la clé de service dans le repository git
- ❌ Donner des permissions trop larges au compte de service
- ❌ Utiliser le même compte de service pour plusieurs projets

---

## 🆘 Troubleshooting

### Erreur : "Could not load the default credentials"

**Solution :**
```bash
export GOOGLE_APPLICATION_CREDENTIALS=~/credentials/service-account-key.json
pm2 restart prompt-generator
```

### Erreur : "Permission 'secretmanager.versions.access' denied"

**Solution :** Le compte de service n'a pas les bonnes permissions.

```bash
gcloud projects add-iam-policy-binding 1086562672385 \
  --member="serviceAccount:VOTRE-SA@VOTRE-PROJECT.iam.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"
```

### Erreur : "Secret not found"

**Vérifier que le secret existe :**
```bash
gcloud secrets describe promptGenerator --project=1086562672385
```

**Vérifier le nom dans .env :**
```bash
# Doit correspondre exactement
SECRET_NAME=projects/1086562672385/secrets/promptGenerator
```

### Le serveur utilise .env au lieu de Secret Manager

**Vérifier la configuration :**
```bash
cat .env | grep USE_SECRET_MANAGER
# Doit afficher: USE_SECRET_MANAGER=true

# Vérifier les logs
pm2 logs prompt-generator
```

---

## 📊 Comparaison des modes

| Critère | Dev (.env) | Prod (Secret Manager) |
|---------|------------|------------------------|
| **Sécurité** | Moyenne | Élevée |
| **Simplicité** | ✅ Simple | Configuration requise |
| **Rotation des clés** | Manuelle | Automatisable |
| **Coût** | Gratuit | ~$0.06/10k accès |
| **Audit** | Non | ✅ Logs Google Cloud |
| **Recommandé pour** | Développement | Production |

---

## 🔄 Rotation de la clé API

### Créer une nouvelle version du secret

```bash
# Générer une nouvelle clé API Claude
# Puis la mettre à jour dans Secret Manager

echo -n "sk-ant-NOUVELLE-CLE" | \
  gcloud secrets versions add promptGenerator \
  --data-file=- \
  --project=1086562672385
```

L'application récupérera automatiquement la dernière version (`/versions/latest`).

---

## 📖 Ressources

- [Documentation Google Cloud Secret Manager](https://cloud.google.com/secret-manager/docs)
- [Console Google Cloud](https://console.cloud.google.com)
- [Anthropic Console](https://console.anthropic.com/)

---

*Dernière mise à jour : 2 janvier 2026*
