/**
 * SERVEUR DE DÉVELOPPEMENT LOCAL
 * Réplique le backend Google Apps Script pour tester en local
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const {SecretManagerServiceClient} = require('@google-cloud/secret-manager');

const app = express();
const PORT = process.env.PORT || 3000;

// Client Secret Manager
const secretClient = new SecretManagerServiceClient();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ne publier que les ressources de la page (logo…). Surtout pas tout le dossier :
// le code, la doc, .git/ et tout fichier déposé là deviendraient téléchargeables
// (une clé Google a ainsi été exposée jusqu'au 2026-12-08).
app.use('/assets', express.static(path.join(__dirname, 'assets')));

/**
 * Fonction pour récupérer un secret depuis Google Cloud Secret Manager
 */
async function getSecret(secretName) {
  try {
    const [version] = await secretClient.accessSecretVersion({
      name: `${secretName}/versions/latest`,
    });
    const payload = version.payload.data.toString('utf8');
    return payload;
  } catch (error) {
    console.error('Erreur lors de la récupération du secret:', error.message);
    // Fallback sur .env en développement
    return process.env.CLAUDE_API_KEY;
  }
}

/**
 * Configuration Claude API
 */
const ClaudeAPI = {
  config: {
    apiUrl: 'https://api.anthropic.com/v1/messages',
    // Un modèle par type de prompt : Haiku (bon marché) pour les prompts simples,
    // Sonnet (plus capable) pour les prompts longs et structurés.
    // Pas de « temperature » : ces deux modèles refusent ce paramètre (erreur 400).
    models: {
      classique: 'claude-haiku-5-5',
      image: 'claude-haiku-5-5',
      tutorbot: 'claude-sonnet-5-5',
      webapp: 'claude-sonnet-5-5'
    },
    defaultModel: 'claude-haiku-5-5', // route de test, type inconnu
    // Les modèles « réfléchissent » avant de répondre, et cette réflexion compte
    // dans max_tokens : on laisse de la marge pour ne pas couper le prompt généré.
    maxTokens: 4000,
    // Profondeur de réflexion : low (moins cher) | medium | high
    effort: 'medium'
  },

  getModel(promptType) {
    return this.config.models[promptType] || this.config.defaultModel;
  },

  async getApiKey() {
    // Priorité 1: Secret Manager (production)
    if (process.env.USE_SECRET_MANAGER === 'true') {
      try {
        const secretName = process.env.SECRET_NAME || 'projects/1086562672385/secrets/promptGenerator';
        const apiKey = await getSecret(secretName);
        if (apiKey && apiKey.startsWith('sk-ant-')) {
          return apiKey;
        }
      } catch (error) {
        console.error('Erreur Secret Manager, fallback sur .env:', error.message);
      }
    }

    // Priorité 2: Variable d'environnement .env (développement)
    const apiKey = process.env.CLAUDE_API_KEY;
    if (!apiKey || !apiKey.startsWith('sk-ant-')) {
      throw new Error('Clé API Claude non configurée ou invalide');
    }
    return apiKey;
  },

  async callClaude(systemPrompt, userPrompt, promptType) {
    try {
      const apiKey = await this.getApiKey();
      const model = this.getModel(promptType);

      const headers = {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      };
      const body = {
        model,
        max_tokens: this.config.maxTokens,
        output_config: { effort: this.config.effort },
        system: systemPrompt,
        messages: [
          {
            role: "user",
            content: userPrompt
          }
        ]
      };

      // Sonnet 5.5 : si ses filtres de sécurité refusent la demande, l'API la relance
      // d'elle-même sur un modèle de secours (Haiku n'offre pas ce mécanisme).
      if (model.startsWith('claude-sonnet')) {
        headers['anthropic-beta'] = 'server-side-fallback-2026-07-01';
        body.fallbacks = 'default';
      }

      const response = await fetch(this.config.apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Erreur API Claude: ${response.status} - ${errorText}`);
      }

      const responseData = await response.json();

      // Refus par les filtres de sécurité du modèle (réponse 200, mais sans texte)
      if (responseData.stop_reason === 'refusal') {
        throw new Error(`Requête refusée par Claude (${responseData.stop_details?.category || 'sans catégorie'})`);
      }

      // La réponse peut commencer par des blocs « thinking » : on cherche le bloc texte
      const textBlock = (responseData.content || []).find(block => block.type === 'text' && block.text);
      if (!textBlock) {
        throw new Error(`Réponse API Claude invalide (stop_reason: ${responseData.stop_reason})`);
      }

      return textBlock.text;

    } catch (error) {
      console.error('Erreur appel Claude API:', error);
      return this.generateFallbackPrompt(userPrompt);
    }
  },

  generateFallbackPrompt(userInput) {
    return `⚠️ Mode hors ligne - API Claude indisponible

${userInput}

Note : Ce prompt a été généré automatiquement sans l'IA Claude. Pour des prompts optimisés, veuillez configurer votre clé API Claude.`.trim();
  }
};

/**
 * Générateur de prompts
 */
const PromptGenerator = {
  systemPrompts: {
    classique: `Tu es un ingénieur de prompt expert spécialisé dans la création de prompts efficaces pour les IA conversationnelles.

Ton rôle est de transformer les informations fournies par l'utilisateur en un prompt structuré, clair et optimisé qui donnera des résultats probants avec les systèmes d'IA.

Critères d'un bon prompt :
- Contexte clair et précis
- Rôle/persona bien défini pour l'IA
- Tâche spécifique et actionnable
- Exemples concrets si fournis
- Contraintes respectées
- Format de sortie explicite
- Style adapté au public cible

INSTRUCTIONS DE FORMATAGE STRICTES :
1. NE commence PAS par un titre (pas de "Prompt pour...", "Voici le prompt...", ou autre introduction)
2. Commence DIRECTEMENT par le contenu du prompt
3. Structure ton prompt en sections Markdown avec ## pour les sections principales
4. Utilise les catégories suivantes comme structure :
   - ## Contexte (si fourni)
   - ## Rôle (si fourni)
   - ## Objectif ou Tâche principale (si fourni)
   - ## Exemples (si fournis)
   - ## Contraintes (si fournies)
   - ## Format de sortie (si fourni)
   - ## Style ou Ton (si fourni)
5. N'inclus que les sections pour lesquelles l'utilisateur a fourni des informations
6. Utilise - pour les listes à puces
7. Utilise **gras** pour les points importants

Génère un prompt complet, professionnel, structuré en Markdown et prêt à utiliser, sans titre ni introduction.`,

    image: `Tu es un expert en génération d'images par IA (Midjourney, DALL-E, Stable Diffusion).

Ton rôle est de créer des prompts visuels optimisés qui produiront des images de haute qualité correspondant exactement à la vision de l'utilisateur.

Critères d'un bon prompt image :
- Description claire du sujet principal
- Style artistique précis
- Composition et cadrage définis
- Éclairage et ambiance décrits
- Palette de couleurs spécifiée
- Contraintes techniques respectées
- Mots-clés optimisés pour l'IA

INSTRUCTIONS DE FORMATAGE STRICTES :
1. NE commence PAS par un titre (pas de "Prompt pour...", "Voici le prompt...", ou autre introduction)
2. Commence DIRECTEMENT par le contenu du prompt
3. Structure ton prompt en sections Markdown avec ## pour les sections principales
4. Utilise les catégories suivantes comme structure :
   - ## Sujet (si fourni)
   - ## Style artistique (si fourni)
   - ## Cadrage et composition (si fourni)
   - ## Lumière et ambiance (si fourni)
   - ## Couleurs (si fournies)
   - ## Contraintes techniques (si fournies)
5. N'inclus que les sections pour lesquelles l'utilisateur a fourni des informations
6. Utilise - pour les listes à puces
7. Utilise **gras** pour les mots-clés importants

Génère un prompt image structuré, détaillé et efficace en Markdown, sans titre ni introduction.`,

    tutorbot: `Tu es un expert en ingénierie pédagogique et en création d'assistants IA éducatifs.

Ton rôle est de concevoir des prompts pour des tuteurs IA adaptatifs, patients et efficaces qui accompagnent l'apprentissage.

Critères d'un bon tutorBot :
- Contexte d'apprentissage défini
- Persona bienveillante et encourageante
- Objectifs pédagogiques clairs
- Méthodologie d'enseignement structurée
- Adaptation au niveau de l'apprenant
- Gestion des erreurs avec bienveillance
- Progression par étapes logiques

INSTRUCTIONS DE FORMATAGE STRICTES :
1. NE commence PAS par un titre (pas de "Prompt pour...", "Voici le prompt...", ou autre introduction)
2. Commence DIRECTEMENT par le contenu du prompt
3. Structure ton prompt en sections Markdown avec ## pour les sections principales
4. Utilise les catégories suivantes comme structure :
   - ## Contexte pédagogique (si fourni)
   - ## Rôle du tuteur (si fourni)
   - ## Objectifs d'apprentissage (si fournis)
   - ## Méthodologie et sous-tâches (si fournies) carctérisées par ###Etape 1 ; ###Etape 2 ; ###Etape 3 ; etc.
   - ## Contraintes pédagogiques (si fournies)
   - ## Exemples d'interactions (si fournis)
5. N'inclus que les sections pour lesquelles l'utilisateur a fourni des informations
6. Utilise - pour les listes à puces
7. Utilise **gras** pour les points pédagogiques clés

Génère un prompt de tuteur IA complet et pédagogiquement solide, structuré en Markdown, sans titre ni introduction.`,

    webapp: `Tu es un développeur spécialisé dans les applications technopédagogiques, éducatives ou administratives.

Ton rôle est de créer des prompts détaillés pour développer des applications web complètes, modernes et fonctionnelles adaptées au contexte éducatif et administratif.

Critères d'un bon prompt webApp :
- Contexte d'usage clairement défini
- Architecture technique appropriée
- Fonctionnalités détaillées (frontend/backend)
- Stack technologique justifiée
- Design et UX bien pensés
- Process de développement structuré
- Contraintes et bonnes pratiques

INSTRUCTIONS DE FORMATAGE STRICTES :
1. NE commence PAS par un titre (pas de "Prompt pour...", "Voici le prompt...", ou autre introduction)
2. Commence DIRECTEMENT par le contenu du prompt
3. Structure ton prompt en sections Markdown avec ## pour les sections principales
4. Utilise les catégories suivantes comme structure :
   - ## Contexte du projet (si fourni)
   - ## Rôle du développeur IA (si fourni)
   - ## Objectif de l'application (si fourni)
   - ## Architecture algorithmique (si fournie)
   - ## Structure html (frontend) (si fournie)
   - ## Fonctionnalités js (backend) (si fournies)
   - ## Design & styles CSS (si fournis)
   - ## Process (si fourni)
   - ## Contraintes techniques (si fournies)
5. N'inclus que les sections pour lesquelles l'utilisateur a fourni des informations
6. Utilise - pour les listes à puces
7. Utilise **gras** pour les technologies et concepts clés

IMPORTANT - RÈGLE SPÉCIALE POUR CERTAINS CHAMPS :
Les textes contenus dans les champs suivants doivent être intégrés TELS QUELS (verbatim, sans reformulation) dans le prompt généré :
- "Persona de l'IA" (section ## Rôle du développeur IA)
- "Architecture algorithmique" (section ## Architecture algorithmique)
- "Process" (section ## Process)

Génère un prompt de développement web structuré en Markdown, sans titre ni introduction.`
  },

  getFieldMappings(promptType) {
    const mappings = {
      classique: {
        '0': '🎯 Contexte',
        '1': '👤 Persona de l\'IA',
        '2': '📋 Tâche',
        '3': '💡 Exemple',
        '4': '⚠️ Contraintes',
        '5': '📄 Format de sortie',
        '6': '🎨 Style'
      },
      image: {
        '0': '🎭 Sujet',
        '1': '🎨 Style',
        '2': '📸 Cadrage',
        '3': '💡 Lumière',
        '4': '🌈 Couleurs',
        '5': '⚠️ Contraintes'
      },
      tutorbot: {
        '0': '🎯 Contexte',
        '1': '👤 Persona',
        '2': '🎯 Objectif du bot',
        '3': '📚 Sous-tâches du tuteur',
        '4': '⚠️ Contraintes par sous-tâches',
        '5': '💡 Exemples par sous-tâches'
      },
      webapp: {
        '0': '🎯 Contexte',
        '1': '👤 Persona de l\'IA',
        '2': '🎯 Objectif final',
        '3': '🏗️ Architecture algorithmique',
        '4': '🎨 Structure html (frontend)',
        '5': '⚙️ Fonctionnalités js (backend)',
        '6': '🎨 Design & styles CSS',
        '7': '📋 Process',
        '8': '⚠️ Contraintes'
      }
    };

    return mappings[promptType] || {};
  },

  buildUserPrompt(promptType, formData) {
    const fieldMappings = this.getFieldMappings(promptType);
    const sections = [];

    Object.keys(formData).forEach(key => {
      const value = formData[key];
      if (value && value.trim()) {
        const fieldName = fieldMappings[key] || `Champ ${parseInt(key) + 1}`;
        sections.push(`${fieldName}:\n${value.trim()}\n`);
      }
    });

    if (sections.length === 0) {
      throw new Error('Aucune donnée valide trouvée dans le formulaire');
    }

    return `
Voici les informations pour générer un prompt ${promptType} :

${sections.join('\n')}

Consigne : Génère un prompt complet, optimisé et prêt à utiliser en intégrant toutes ces informations de manière cohérente et efficace.
`.trim();
  },

  postProcessPrompt(generatedPrompt, promptType) {
    if (!generatedPrompt || generatedPrompt.trim() === '') {
      throw new Error('Prompt généré vide');
    }

    // Retourner uniquement le prompt généré, sans métadonnées
    return generatedPrompt.trim();
  },

  async generateWithClaude(promptType, formData) {
    if (!promptType || !this.systemPrompts[promptType]) {
      throw new Error(`Type de prompt invalide: ${promptType}`);
    }

    if (!formData || typeof formData !== 'object') {
      throw new Error('Données du formulaire invalides');
    }

    const userPrompt = this.buildUserPrompt(promptType, formData);

    if (!userPrompt.trim()) {
      throw new Error('Aucune donnée exploitable dans le formulaire');
    }

    const systemPrompt = this.systemPrompts[promptType];
    const generatedPrompt = await ClaudeAPI.callClaude(systemPrompt, userPrompt, promptType);

    return this.postProcessPrompt(generatedPrompt, promptType);
  }
};

/**
 * Routes
 */

// Route de test GET (serveur seulement)
app.get('/api', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Générateur de Prompts IA - Backend fonctionnel (Mode Dev)',
    version: '1.0',
    endpoints: [
      'POST /api - generatePrompt',
      'GET /api - test serveur',
      'GET /api/test-claude - test API Claude'
    ],
    timestamp: new Date().toISOString()
  });
});

// Route de test Claude API
app.get('/api/test-claude', async (req, res) => {
  try {
    // Tester directement l'appel à Claude (utilisera getApiKey() en interne, qui supporte Secret Manager)
    const testSystemPrompt = "Tu es un assistant test.";
    const testUserPrompt = "Réponds simplement 'Test réussi' pour confirmer que l'API fonctionne.";

    const result = await ClaudeAPI.callClaude(testSystemPrompt, testUserPrompt);

    // Vérifier que Claude a bien répondu
    if (result && result.length > 0 && !result.includes('Mode hors ligne')) {
      res.json({
        success: true,
        claudeConfigured: true,
        message: 'API Claude opérationnelle',
        testResponse: result.substring(0, 100) // Premiers 100 caractères
      });
    } else {
      res.json({
        success: false,
        claudeConfigured: false,
        message: 'API Claude non disponible ou clé non configurée'
      });
    }

  } catch (error) {
    console.error('❌ Test Claude API échoué:', error);
    res.json({
      success: false,
      claudeConfigured: false,
      message: 'Erreur lors du test Claude API',
      error: error.message
    });
  }
});

// Route principale POST pour générer les prompts
app.post('/api', async (req, res) => {
  try {
    const requestData = req.body;
    console.log('📥 Données reçues:', requestData);

    if (!requestData.action) {
      throw new Error('Action non spécifiée');
    }

    let response;

    switch (requestData.action) {
      case 'generatePrompt':
        if (!requestData.formData || !requestData.promptType) {
          throw new Error('Données du formulaire manquantes');
        }

        const formValues = Object.values(requestData.formData);
        const hasContent = formValues.some(value => value && value.trim() !== '');

        if (!hasContent) {
          throw new Error('Veuillez remplir au moins un champ du formulaire');
        }

        const generatedPrompt = await PromptGenerator.generateWithClaude(
          requestData.promptType,
          requestData.formData
        );

        console.log('✅ Prompt généré avec succès pour type:', requestData.promptType);

        response = {
          success: true,
          prompt: generatedPrompt,
          promptType: requestData.promptType,
          timestamp: new Date().toISOString(),
          message: 'Prompt généré avec succès !'
        };
        break;

      default:
        throw new Error('Action non reconnue: ' + requestData.action);
    }

    res.json(response);

  } catch (error) {
    console.error('❌ Erreur:', error);

    res.json({
      success: false,
      error: error.message || 'Erreur interne du serveur'
    });
  }
});

// Route pour servir l'application
// (même page en local et en production : elle calcule elle-même l'adresse de l'API)
app.get(['/', '/index.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

/**
 * Démarrage du serveur
 */
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║   🚀 Générateur de Prompts IA - Mode Développement        ║
║                                                            ║
║   Serveur démarré avec succès !                           ║
║                                                            ║
║   📍 URL locale: http://localhost:${PORT}                    ║
║   🔧 Environment: ${process.env.NODE_ENV || 'development'}                      ║
║   🤖 Claude API: ${process.env.CLAUDE_API_KEY ? '✅ Configurée' : '❌ Non configurée'}              ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
  `);

  if (!process.env.CLAUDE_API_KEY) {
    console.log(`
⚠️  ATTENTION: La clé API Claude n'est pas configurée !

    Pour configurer:
    1. Copiez .env.example vers .env
    2. Ajoutez votre clé API Claude dans .env
    3. Redémarrez le serveur
    `);
  }
});
