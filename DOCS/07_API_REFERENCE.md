# 07_API_REFERENCE.md

# Référence des API
## Portfolio & Blog CMS

**Version :** 1.0  
**Architecture :** Node.js + Express + Firebase + Cloudinary

---

# 1. Introduction

Le backend expose plusieurs services REST permettant la communication entre l'interface publique, le panneau d'administration, Firebase, Cloudinary et les services externes.

L'ensemble des API est développé avec **Express.js** et fonctionne aussi bien en développement qu'en production.

---

# 2. Architecture des API

```
Client React
      │
      │ HTTP / HTTPS
      ▼
Express Server
      │
 ┌────┴───────────────┐
 │                    │
 ▼                    ▼
Firebase         Cloudinary
 │                    │
 ▼                    ▼
Firestore      Images / Documents
```

---

# 3. Health Check API

Permet de vérifier que le serveur fonctionne correctement.

## Endpoint

```
GET /api/health
```

### Réponse

```json
{
   "status":"OK",
   "server":"running"
}
```

### Code HTTP

|Code|Description|
|------|----------------|
|200|Serveur opérationnel|

---

# 4. API Contact

Cette API est appelée lorsqu'un visiteur remplit le formulaire de contact.

## Endpoint

```
POST /api/contact
```

---

### Corps de la requête

```json
{
   "name":"Jean Dupont",
   "email":"jean@email.com",
   "subject":"Demande d'information",
   "message":"Bonjour..."
}
```

---

### Traitement

Le serveur :

- vérifie le Honeypot
- vérifie le délai minimal
- applique le Rate Limiting
- envoie un email avec Resend
- enregistre le message dans Firestore
- retourne une confirmation

---

### Réponse

```json
{
   "success":true,
   "message":"Votre message a été envoyé."
}
```

---

### Codes HTTP

|Code|Description|
|------|----------------|
|200|Message envoyé|
|400|Données invalides|
|429|Trop de requêtes|
|500|Erreur serveur|

---

# 5. API Webhook Social

Permet de publier automatiquement un article provenant de LinkedIn, Facebook ou d'une autre plateforme.

---

## Endpoint

```
POST /api/webhooks/social
```

---

### Authentification

Le webhook est protégé par :

```
SOCIAL_WEBHOOK_SECRET
```

---

### Exemple

```json
{
"title":"Nouvelle conférence",
"content":"Texte...",
"image":"https://...",
"category":"Actualités"
}
```

---

### Résultat

Le serveur :

- valide le secret
- crée un article
- ajoute la date
- définit le statut "Publié"
- l'enregistre dans Firestore

---

# 6. Cloudinary Upload Service

Les fichiers sont téléversés vers Cloudinary avec des paramètres signés par l'API Express. Chaque route exige un ID token Firebase valide et le rôle administrateur lu depuis Firestore. Le client ne choisit ni la plateforme ni le type de ressource et ne reçoit jamais le secret Cloudinary.

| Route | Fonction |
|---|---|
| `POST /api/cloudinary/upload/sign` | Valide le fichier demandé et prépare une signature Cloudinary à usage limité |
| `POST /api/cloudinary/upload/complete` | Vérifie la signature de réponse et les métadonnées relues depuis Cloudinary, puis écrit le document Firestore |
| `GET /api/cloudinary/media/:assetId/download` | Produit un lien de téléchargement de cinq minutes pour un document restreint |
| `POST /api/cloudinary/delete` | Supprime un média non référencé à partir de ses métadonnées serveur |
| `POST /api/cloudinary/rename-folder` | Renomme le dossier et met à jour les métadonnées CMS concernées |

Les métadonnées médias (IDs, URL, type, format, taille, MIME, dossier, plateforme, accès, propriétaire et date) sont enregistrées dans la collection Firestore `media`. L'écriture n'est autorisée que par le serveur Admin SDK. La suppression renvoie un conflit si le fichier est encore référencé.

---

## Images

Formats :

- JPG
- PNG
- WEBP
- GIF

Limite : 10 Mo.

---

## Documents

Formats :

- PDF
- DOC
- DOCX
- XLS
- XLSX
- PPT
- PPTX
- ZIP

PDF : 10 Mo maximum. Les autres documents : 20 Mo maximum. Les documents utilisent la ressource Cloudinary `raw`.

---

## Vidéos

Formats :

- MP4
- MOV
- WEBM

Limite : 50 Mo.

---

Images et vidéos utilisent respectivement les ressources `image` et `video`. Les documents confidentiels doivent utiliser l'accès `authenticated`; un média public reste accessible à toute personne possédant son URL.

Les IDs Cloudinary et dossiers sont préfixés par l'identifiant Mpy dérivé côté serveur. Les paramètres et la réponse Cloudinary sont validés avant d'enregistrer un média dans Firestore.

---

# 7. Firebase Authentication

Authentification des administrateurs.

Services utilisés :

```
signInWithEmailAndPassword()

signOut()

onAuthStateChanged()
```

L'inscription publique est désactivée. Les administrateurs sont créés manuellement avec le rôle Firestore attribué par un opérateur autorisé.

---

## Workflow

Connexion

↓

Vérification Firebase

↓

Lecture du document Users

↓

role == admin ?

↓

Oui

↓

Dashboard

Sinon

↓

Accès refusé

---

# 8. Firestore Services

Collections principales

```
users

articles

projects

messages

activities

settings

publications

services

media
```

Toutes les opérations CRUD utilisent le SDK Firebase.

---

# 9. Activités

Chaque modification génère automatiquement une activité.

Exemples

```
Projet créé

Projet supprimé

Article publié

Connexion admin

Document ajouté

CV remplacé
```

---

# 10. Service Cloudinary

Le navigateur utilise le service `src/services/cloudinary.ts` pour demander les signatures, téléverser le fichier, finaliser l'écriture des métadonnées, récupérer les liens restreints et appeler les routes de suppression/déplacement.

---

# 11. Service CV

Le CV est stocké dans

```
CV/
```

Le CMS permet

- Upload

- Remplacement

- Suppression

Le site public permet

- Visualisation PDF

- Téléchargement

---

# 12. Service Publications

Chaque publication peut contenir

- image

- document

- lien externe

Exemple

```
Titre

Résumé

Auteur

Document PDF

Lien DOI

Lien Site Web
```

---

# 13. Recherche

Le moteur de recherche fonctionne sur :

Blog

Portfolio

Media Library

Recherche :

- titre

- catégorie

- auteur

- mots-clés

- contenu

- date

---

# 14. Synchronisation Temps Réel

Toutes les données utilisent

```
onSnapshot()
```

Toute modification dans Firestore est immédiatement visible :

CMS

↓

Firestore

↓

Site Public

sans rechargement.

---

# 15. Variables d'environnement

```
VITE_FIREBASE_API_KEY

VITE_FIREBASE_AUTH_DOMAIN

VITE_FIREBASE_PROJECT_ID

VITE_FIREBASE_MESSAGING_SENDER_ID

VITE_FIREBASE_APP_ID

CLOUDINARY_CLOUD_NAME
CLOUDINARY_API_KEY
CLOUDINARY_API_SECRET

RESEND_API_KEY

CONTACT_EMAIL

SOCIAL_WEBHOOK_SECRET

VITE_GA_MEASUREMENT_ID
```

---

# 16. Gestion des erreurs

Le serveur retourne toujours des réponses normalisées.

Exemple :

```json
{
"success":false,
"message":"Erreur lors de l'envoi."
}
```

---

# 17. Évolutions prévues

Les API ont été conçues pour intégrer facilement :

- IA (Gemini / OpenAI)

- Paiements

- Notifications Push

- API Mobile Flutter

- Version REST publique

- API GraphQL

- Authentification OAuth

- SSO Microsoft / Google

- WebSockets

- Microservices

sans modification majeure de l'architecture.