# Guide de déploiement - Easy Education

Ce guide vous accompagne dans le déploiement du projet Easy Education en utilisant Docker et docker-compose pour une configuration simplifiée.

## Prérequis

Avant de commencer le déploiement, assurez-vous d'avoir installé les outils suivants sur votre serveur :

- **Docker** (version 20.10 ou supérieure)
- **Docker Compose** (version 2.0 ou supérieure)
- **Git** pour cloner le projet

## Déploiement avec Docker

### Étape 1 : Cloner le projet

```bash
git clone <repository-url>
cd easy-education
```

### Étape 2 : Configuration de l'environnement

Créez un fichier `.env` dans le répertoire `easy-education-backend` :

```bash
cp easy-education-backend/.env.example easy-education-backend/.env
```

Modifiez les variables d'environnement dans le fichier `.env` :

```env
APP_NAME="Easy Education"
APP_ENV=production
APP_KEY=base64:your-generated-key-here
APP_DEBUG=false
APP_URL=http://localhost

DB_CONNECTION=mysql
DB_HOST=mysql
DB_PORT=3306
DB_DATABASE=easy_education_db
DB_USERNAME=easy_education_user
DB_PASSWORD=easy_education_password

BROADCAST_DRIVER=log
CACHE_DRIVER=file
FILESYSTEM_DISK=local
QUEUE_CONNECTION=sync
SESSION_DRIVER=file
SESSION_LIFETIME=120
```

### Étape 3 : Générer la clé d'application

```bash
cd easy-education-backend
php artisan key:generate
```

Copiez la clé générée dans votre fichier `.env` et dans le `docker-compose.yml`.

### Étape 4 : Construire et lancer les conteneurs

Depuis le répertoire racine du projet :

```bash
docker-compose up -d --build
```

Cette commande va :
- Construire les images Docker pour le frontend et le backend
- Démarrer la base de données MySQL
- Exécuter les migrations et les seeders
- Lancer tous les services

### Étape 5 : Vérifier le déploiement

Une fois tous les conteneurs démarrés, vous pouvez accéder à l'application :

- **Frontend** : http://localhost (port 80)
- **Backend API** : http://localhost/api
- **Base de données** : localhost:3306

### Étape 6 : Tester la connexion

Utilisez les comptes de test suivants pour vérifier que l'application fonctionne correctement :

| Rôle      | Numéro d'emploi | Mot de passe  |
|-----------|-----------------|---------------|
| Enseignant| T001234         | password123   |
| Inspecteur| I001234         | password123   |
| Directeur | D001234         | password123   |

## Commandes utiles

### Voir les logs des conteneurs

```bash
# Tous les services
docker-compose logs -f

# Service spécifique
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mysql
```

### Arrêter les services

```bash
docker-compose down
```

### Redémarrer un service spécifique

```bash
docker-compose restart backend
```

### Exécuter des commandes Laravel

```bash
# Accéder au conteneur backend
docker-compose exec backend bash

# Exécuter des migrations
docker-compose exec backend php artisan migrate

# Vider le cache
docker-compose exec backend php artisan cache:clear
```

## Déploiement en production

### Configuration SSL

Pour un déploiement en production avec SSL, modifiez le fichier `nginx.conf` pour inclure les certificats SSL :

```nginx
server {
    listen 443 ssl;
    server_name votre-domaine.com;
    
    ssl_certificate /etc/nginx/ssl/cert.pem;
    ssl_certificate_key /etc/nginx/ssl/key.pem;
    
    # Reste de la configuration...
}

server {
    listen 80;
    server_name votre-domaine.com;
    return 301 https://$server_name$request_uri;
}
```

### Variables d'environnement de production

Modifiez les variables suivantes dans votre fichier `.env` pour la production :

```env
APP_ENV=production
APP_DEBUG=false
APP_URL=https://votre-domaine.com

# Utilisez des mots de passe forts
DB_PASSWORD=mot-de-passe-securise
MYSQL_ROOT_PASSWORD=mot-de-passe-root-securise
```

### Sauvegarde de la base de données

Pour sauvegarder la base de données :

```bash
docker-compose exec mysql mysqldump -u easy_education_user -p easy_education_db > backup.sql
```

Pour restaurer une sauvegarde :

```bash
docker-compose exec -i mysql mysql -u easy_education_user -p easy_education_db < backup.sql
```

## Dépannage

### Problème de permissions

Si vous rencontrez des problèmes de permissions avec Laravel :

```bash
docker-compose exec backend chown -R www-data:www-data /var/www/html/storage
docker-compose exec backend chmod -R 755 /var/www/html/storage
```

### Problème de connexion à la base de données

Vérifiez que le conteneur MySQL est bien démarré :

```bash
docker-compose ps mysql
```

Testez la connexion :

```bash
docker-compose exec mysql mysql -u easy_education_user -p easy_education_db
```

### Reconstruire les conteneurs

Si vous avez modifié le code, reconstruisez les images :

```bash
docker-compose down
docker-compose up -d --build
```

## Support

Pour toute question ou problème de déploiement, consultez les logs des conteneurs et vérifiez la configuration des variables d'environnement.
