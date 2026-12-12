# Guide d'Installation & Configuration

# Portfolio Professionnel & CMS

    Version 2.0

1. Introduction

Ce document décrit la procédure complète d'installation, de configuration et de déploiement du Portfolio Professionnel & CMS.

L'objectif est de permettre à un développeur d'installer le projet sur une nouvelle machine ou un nouveau serveur sans difficulté.

2. Prérequis

Avant de commencer, assurez-vous d'avoir installé les outils suivants.

Node.js

Version recommandée :

Node.js 22 LTS

Téléchargement :

https://nodejs.org

npm

Vérification

npm -v
Git

Téléchargement

https://git-scm.com

Visual Studio Code

Téléchargement

https://code.visualstudio.com

Extensions recommandées :

ESLint
Prettier
Tailwind CSS IntelliSense
Firebase
GitLens
Mermaid Preview
Thunder Client

3. Cloner le projet

git clone https://github.com/votre-compte/portfolio-cms.git

Puis

cd portfolio-cms

4. Installer les dépendances

npm install

ou

npm ci

5. Structure du projet

Portfolio-CMS/

docs/

public/

server.ts

package.json

src/

firebase.json

firestore.rules

.env

README.md

6. Configuration des variables d'environnement

Créer un fichier

.env.local

ou

.env

Ajouter :

# Application

APP_URL=

ALLOWED_ORIGINS=

PLATFORM_ID=

# Firebase client (intégré au build par Vite)

VITE_FIREBASE_API_KEY=

VITE_FIREBASE_AUTH_DOMAIN=

VITE_FIREBASE_PROJECT_ID=

VITE_FIREBASE_MESSAGING_SENDER_ID=

VITE_FIREBASE_APP_ID=

VITE_FIREBASE_MEASUREMENT_ID=

# Firebase Admin (serveur uniquement)

FIREBASE_PROJECT_ID=

FIREBASE_SERVICE_ACCOUNT_JSON=

# Cloudinary

CLOUDINARY_CLOUD_NAME=

CLOUDINARY_API_KEY=

CLOUDINARY_API_SECRET=

# Emails

RESEND_API_KEY=

RESEND_FROM=

CONTACT_EMAIL=

# Webhook

SOCIAL_WEBHOOK_SECRET=

7. Configuration Firebase

Créer un projet :

https://console.firebase.google.com

Activer

Authentication

Firestore Database

Authentication

Méthode

Email / Password

Firestore

Créer la base

Mode production

Copier la configuration

Depuis :

Paramètres du projet

↓

Configuration Web

Coller les informations dans

src/config/firebase.ts

8. Configuration Cloudinary

Créer un compte :

https://cloudinary.com

CLOUDINARY_CLOUD_NAME

CLOUDINARY_API_KEY
CLOUDINARY_API_SECRET

Les téléversements utilisent des signatures Cloudinary générées par l'API Express après vérification du rôle administrateur Firebase. Aucun preset non signé ni stockage Firebase Storage n'est requis.

9. Configuration Resend

Créer un compte

https://resend.com

Créer une API Key

Ajouter

RESEND_API_KEY

Définir ensuite

CONTACT_EMAIL

Toutes les demandes envoyées depuis le formulaire Contact seront redirigées vers cette adresse.

10. Google Analytics

Créer une propriété

https://analytics.google.com

L'identifiant GA4 est configuré dans l'administration du site (Paramètres > googleAnalyticsId) et stocké dans Firestore. Aucune variable VITE_GA_MEASUREMENT_ID n'est requise.

11. Démarrer le projet

Mode développement

npm run dev

Le projet sera disponible sur

http://localhost:3000

Administration

http://localhost:3000/admin

12. Compilation

Installer les dépendances puis créer la version production

npm ci
npm run build

Le dossier

dist/

est généré automatiquement.

13. Production

Lancer

npm run start

`server.ts` réutilise l'application Express existante et sert automatiquement

le frontend (`dist/`)
les API
les fichiers statiques

Le serveur écoute sur `process.env.PORT` (10000 par défaut) et sur `0.0.0.0`. Il ne démarre pas le middleware Vite de développement.

14. Déploiement

Le projet est compatible avec

✅ Vercel

✅ Firebase Hosting

✅ Render

✅ Railway

✅ Docker

✅ Google Cloud Run

### Render (Web Service unique)

- Build Command : `npm ci && npm run build`
- Start Command : `npm start`
- Health Check Path : `/api/health`
- Node.js : 22 LTS recommandé

Configurer les variables `VITE_*` avant le build : elles sont intégrées par Vite dans le bundle frontend. Configurer ensuite les variables serveur dans l'environnement Render. Ne jamais placer de secret dans une variable `VITE_*`.

15. Déploiement Firebase Hosting

Installer

npm install -g firebase-tools

Connexion

firebase login

Initialisation

firebase init

Déploiement

firebase deploy

16. Déploiement Vercel

Installer

npm install -g vercel

Connexion

vercel login

Déploiement

vercel

17. Déploiement Docker

Créer l'image

docker build -t portfolio-cms .

Lancer

docker run -p 3000:3000 portfolio-cms

18. Sauvegardes

Il est recommandé de sauvegarder régulièrement :

Firestore
Cloudinary
Variables d'environnement
Code source GitHub

19. Mise à jour des dépendances

Vérifier

npm outdated

Mettre à jour

npm update

20. Maintenance

Une fois par mois

✔ Vérifier Firebase

✔ Vérifier Cloudinary

✔ Vérifier Resend

✔ Vérifier Google Analytics

✔ Nettoyer les médias inutilisés

✔ Vérifier les administrateurs

✔ Sauvegarder Firestore

✔ Vérifier les journaux d'erreurs

21. Résolution des problèmes

Les images ne s'affichent pas

Vérifier :

Cloud Name
Les variables CLOUDINARY_API_KEY et CLOUDINARY_API_SECRET côté serveur
Connexion Internet
Impossible d'envoyer un email

Contrôler :

RESEND_API_KEY

CONTACT_EMAIL
Erreur Firebase

Vérifier :

src/config/firebase.ts

ainsi que toutes les variables du fichier .env.

Firestore inaccessible

Contrôler :

les règles Firestore ;
le statut du projet Firebase ;
la connexion réseau.
Upload impossible

Vérifier :

le preset Cloudinary ;
le type de fichier ;
la taille du fichier ;
les clés Cloudinary.

22. Bonnes pratiques

Utiliser Git pour toutes les modifications.
Effectuer les tests en environnement local avant chaque déploiement.
Ne jamais publier le fichier .env.
Documenter chaque évolution importante.
Créer une branche dédiée pour les nouvelles fonctionnalités.

23. Conclusion

Cette procédure permet d'installer, configurer et déployer entièrement la plateforme Portfolio Professionnel & CMS dans un nouvel environnement. En suivant ces étapes, un développeur peut remettre le projet en fonctionnement rapidement tout en garantissant la sécurité, les performances et la maintenabilité de l'application.