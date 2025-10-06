# Easy Education - Projet Web Complet

Ce projet est une application web complète pour la gestion de l'éducation, conçue pour les enseignants, les inspecteurs et les directeurs. Elle est construite avec un frontend React et un backend Laravel.

## Table des matières

- [Fonctionnalités](#fonctionnalités)
- [Structure du projet](#structure-du-projet)
- [Prérequis](#prérequis)
- [Installation et déploiement local](#installation-et-déploiement-local)
  - [Backend (Laravel)](#backend-laravel)
  - [Frontend (React)](#frontend-react)
- [Données de test et utilisateurs](#données-de-test-et-utilisateurs)
- [Documentation de l'API](#documentation-de-lapi)

## Fonctionnalités

- **Authentification par rôle** : Connexion sécurisée pour les enseignants, les inspecteurs et les directeurs.
- **Tableaux de bord dédiés** : Interfaces personnalisées pour chaque rôle.
- **Gestion des documents** : Upload, stockage et consultation de documents pédagogiques.
- **Suivi des élèves** : Gestion des présences, des notes et des cahiers de textes.
- **Internationalisation** : Support pour l'arabe et le français.
- **Progressive Web App (PWA)** : Peut être installée sur les appareils pour un accès hors ligne.

## Structure du projet

Le projet est organisé en deux répertoires principaux :

- `/easy-education-frontend` : L'application frontend en React.
- `/easy-education-backend` : L'application backend en Laravel.

## Prérequis

Avant de commencer, assurez-vous d'avoir les outils suivants installés sur votre machine :

- **PHP >= 8.1**
- **Composer**
- **Node.js >= 18.x**
- **pnpm** (ou npm/yarn)
- **MySQL** (ou une autre base de données compatible avec Laravel)

## Installation et déploiement local

Suivez ces étapes pour configurer et lancer le projet sur votre machine locale.

### Backend (Laravel)

1.  **Accéder au répertoire du backend** :

    ```bash
    cd /home/ubuntu/easy-education/easy-education-backend
    ```

2.  **Installer les dépendances PHP** :

    ```bash
    composer install
    ```

3.  **Configurer les variables d'environnement** :

    Copiez le fichier `.env.example` vers un nouveau fichier `.env` :

    ```bash
    cp .env.example .env
    ```

    Modifiez le fichier `.env` pour configurer votre base de données :

    ```
    DB_CONNECTION=mysql
    DB_HOST=127.0.0.1
    DB_PORT=3306
    DB_DATABASE=easy_education_db
    DB_USERNAME=root
    DB_PASSWORD=
    ```

4.  **Générer la clé d'application** :

    ```bash
    php artisan key:generate
    ```

5.  **Exécuter les migrations de la base de données** :

    Cela créera toutes les tables nécessaires dans votre base de données.

    ```bash
    php artisan migrate
    ```

6.  **Remplir la base de données avec les données de test** :

    ```bash
    php artisan db:seed
    ```

7.  **Lancer le serveur de développement Laravel** :

    ```bash
    php artisan serve
    ```

    Le backend sera accessible à l'adresse `http://localhost:8000`.

### Frontend (React)

1.  **Accéder au répertoire du frontend** :

    ```bash
    cd /home/ubuntu/easy-education/easy-education-frontend
    ```

2.  **Installer les dépendances JavaScript** :

    ```bash
    pnpm install
    ```

3.  **Lancer le serveur de développement React** :

    ```bash
    pnpm run dev
    ```

    Le frontend sera accessible à l'adresse `http://localhost:5173`.

## Données de test et utilisateurs

Après avoir exécuté les seeders, vous pouvez utiliser les comptes suivants pour vous connecter. Le mot de passe pour tous les utilisateurs est `password123`.

| Rôle      | Numéro d'emploi | Prénom et Nom        |
| :-------- | :-------------- | :------------------- |
| Enseignant| `T001234`       | أحمد الحسني          |
| Enseignant| `T002345`       | فاطمة المرابط        |
| Enseignant| `T003456`       | محمد العلوي          |
| Inspecteur| `I001234`       | عبد الرحمن التازي    |
| Inspecteur| `I002345`       | خديجة الفاسي         |
| Directeur | `D001234`       | يوسف البركاني        |
| Directeur | `D002345`       | نادية الشرقاوي       |

## Documentation de l'API

Pour plus de détails sur les endpoints de l'API, veuillez consulter le fichier [API_DOCUMENTATION.md](API_DOCUMENTATION.md).

