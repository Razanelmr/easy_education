# Documentation de l'API - Easy Education

Cette documentation décrit les endpoints de l'API pour le projet Easy Education. Toutes les routes protégées nécessitent un token d'authentification `Bearer` dans l'en-tête `Authorization`.

**URL de base** : `/api`

## Table des matières

- [Authentification](#authentification)
- [Routes pour les enseignants](#routes-pour-les-enseignants)
- [Routes pour les inspecteurs](#routes-pour-les-inspecteurs)
- [Routes pour les directeurs](#routes-pour-les-directeurs)
- [Routes pour les documents](#routes-pour-les-documents)

---

## Authentification

### 1. Connexion

- **Endpoint** : `POST /login`
- **Description** : Connecte un utilisateur et retourne un token d'authentification.
- **Accès** : Public
- **Payload** :

  ```json
  {
    "numero_emploi": "string",
    "password": "string"
  }
  ```

- **Réponse (Succès)** :

  ```json
  {
    "user": { ... },
    "profile": { ... },
    "token": "string",
    "role": "string"
  }
  ```

### 2. Déconnexion

- **Endpoint** : `POST /logout`
- **Description** : Déconnecte l'utilisateur en invalidant le token.
- **Accès** : Protégé

### 3. Profil de l'utilisateur

- **Endpoint** : `GET /profile`
- **Description** : Récupère les informations de l'utilisateur connecté.
- **Accès** : Protégé

### 4. Mettre à jour le profil

- **Endpoint** : `PUT /profile`
- **Description** : Met à jour les informations de l'utilisateur.
- **Accès** : Protégé
- **Payload** :

  ```json
  {
    "first_name": "string",
    "last_name": "string",
    "email": "string",
    "phone": "string"
  }
  ```

### 5. Changer le mot de passe

- **Endpoint** : `POST /change-password`
- **Description** : Modifie le mot de passe de l'utilisateur.
- **Accès** : Protégé
- **Payload** :

  ```json
  {
    "current_password": "string",
    "new_password": "string",
    "new_password_confirmation": "string"
  }
  ```

---

## Routes pour les enseignants

**Préfixe** : `/teacher`

- `GET /dashboard` : Récupère les statistiques du tableau de bord de l'enseignant.
- `GET /documents` : Liste les documents de l'enseignant.
- `GET /class-levels` : Liste les niveaux de classe de l'enseignant.
- `GET /students` : Liste les élèves de l'enseignant.
- `GET /journal-entries` : Liste les entrées du cahier journal.
- `POST /journal-entries` : Crée une nouvelle entrée dans le cahier journal.
- `PUT /journal-entries/{id}` : Met à jour une entrée du cahier journal.
- `DELETE /journal-entries/{id}` : Supprime une entrée du cahier journal.
- `GET /attendance` : Récupère les données de présence.
- `POST /attendance` : Enregistre les présences.
- `GET /attendance/export` : Exporte les données de présence (CSV/PDF).
- `GET /grades` : Récupère les notes des élèves.
- `POST /grades` : Enregistre les notes des élèves.
- `GET /grades/export` : Exporte les notes (CSV/PDF).
- `GET /training-records` : Liste les formations de l'enseignant.
- `POST /training-records` : Ajoute une nouvelle formation.
- `GET /pedagogical-sections` : Liste les sections du cahier pédagogique.
- `POST /pedagogical-sections` : Ajoute une nouvelle section au cahier pédagogique.

---

## Routes pour les inspecteurs

**Préfixe** : `/inspector`

- `GET /dashboard` : Récupère les statistiques du tableau de bord de l'inspecteur.
- `GET /communes` : Liste les communes sous la responsabilité de l'inspecteur.
- `GET /communes/{id}/teachers` : Liste les enseignants d'une commune spécifique.
- `GET /teachers/{id}` : Affiche le profil d'un enseignant.
- `GET /teachers/{id}/documents` : Liste les documents d'un enseignant.
- `GET /search/teachers` : Recherche des enseignants par nom, établissement ou grade.

---

## Routes pour les directeurs

**Préfixe** : `/director`

- `GET /dashboard` : Récupère les statistiques du tableau de bord du directeur.
- `GET /teachers` : Liste les enseignants de l'établissement du directeur.
- `GET /teachers/{id}` : Affiche le profil d'un enseignant.
- `GET /teachers/{id}/documents` : Liste les documents d'un enseignant.
- `GET /search/teachers` : Recherche des enseignants dans l'établissement.
- `GET /statistics` : Récupère des statistiques sur l'établissement.

---

## Routes pour les documents

**Préfixe** : `/documents`

- `POST /upload` : Uploade un nouveau document.
- `GET /{id}` : Affiche les détails d'un document.
- `GET /{id}/download` : Télécharge un document.
- `DELETE /{id}` : Supprime un document.

