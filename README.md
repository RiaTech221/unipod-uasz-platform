# UniPod UASZ — Plateforme de Suivi des Prototypes (v2)

![Java](https://img.shields.io/badge/Java-17%2B-16426B?style=flat-square&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.3.5-0D9488?style=flat-square&logo=springboot&logoColor=white)
![MySQL / TiDB](https://img.shields.io/badge/Database-MySQL%208%20%2F%20TiDB%20Cloud-16426B?style=flat-square&logo=mysql&logoColor=white)
![React](https://img.shields.io/badge/Web-React%2018%20%2B%20Vite-0D9488?style=flat-square&logo=react&logoColor=white)
![Expo](https://img.shields.io/badge/Mobile-React%20Native%20Expo-16426B?style=flat-square&logo=expo&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose%20MySQL-0D9488?style=flat-square&logo=docker&logoColor=white)
![Vercel](https://img.shields.io/badge/Frontend-Vercel-16426B?style=flat-square&logo=vercel&logoColor=white)
![Render](https://img.shields.io/badge/Backend-Render-0D9488?style=flat-square&logo=render&logoColor=white)

Plateforme **full-stack Web + Mobile** conçue pour digitaliser et dynamiser le suivi d'atelier, la gestion des prototypes, les équipes, les rapports quotidiens, les feuilles d'appel, les annonces et la restitution scientifique à **UniPod — Université Assane Seck de Ziguinchor (UASZ)** (programme **PNUD**).

---

## Architecture Globale

```text
[ Web (React · Vercel) ]          [ Mobile (Expo · Android/iOS) ]
           │                                     │
           └──────────────┬──────────────────────┘
                          │ HTTPS REST + JWT
                          ▼
┌──────────────────────────────────────────────────────────┐
│  Backend API — Render (Docker · branche livraison)       │
│  Spring Boot 3.3.5 · Java 17 · application.properties    │
│  Spring Security JWT · JPA / Hibernate · OpenAPI Swagger │
└─────────────────────────┬────────────────────────────────┘
                          │ JDBC MySQL SSL
                          ▼
┌──────────────────────────────────────────────────────────┐
│  Base de données MySQL                                   │
│  • Production : TiDB Cloud Serverless (MySQL 8 / TLS)    │
│  • Docker     : MySQL 8.0 (docker-compose.yml)           │
│  • Dev local  : H2 (mode compatibilité MySQL)            │
└──────────────────────────────────────────────────────────┘
```

---

## Structure du Monorepo

| Dossier / Fichier | Rôle | Documentation |
| :--- | :--- | :--- |
| **`backend/`** | API REST Spring Boot 3.3.5 (`application.properties`, MySQL/TiDB, JWT, Swagger, Tests d'intégration) | [backend/README.md](backend/README.md) |
| **`frontend/`** | Application Web React 18 + Vite 6 + Tailwind CSS (Vitrine dynamique + Espace Atelier + Admin Projets/Annonces) | [frontend/README.md](frontend/README.md) |
| **`mobile/`** | Application Mobile React Native + Expo Router (TypeScript) | [mobile/README.md](mobile/README.md) |
| **`.github/workflows/`** | CI/CD (`ci.yml` : tests d'intégration, build frontend, typecheck mobile, build Docker) + `keep-alive.yml` | — |
| **`docker-compose.yml`** | Stack locale complète **MySQL 8 + Backend + Frontend** | — |
| **`render.yaml`** | Blueprint Render (Docker, branche `livraison`, TiDB Cloud) | — |
| **`CONTRIBUTING.md`** | Workflow Git (`develop` → `livraison` → `main`) et conventions | [CONTRIBUTING.md](CONTRIBUTING.md) |

---

## Stratégie Git & Branches

- **`main`** : Branche de référence stable (toujours à jour).
- **`develop`** : Branche principale de développement et d'intégration continue.
- **`livraison`** : Branche de déploiement continu connectée à **Vercel** (Frontend) et **Render** (Backend).

---

## Fonctionnalités Principales

### Vitrine Publique Dynamique
- **Prototypes & Cotes CAO 100 % dynamiques** : chaque projet actif créé par l'administrateur apparaît automatiquement sur la vitrine, les statistiques et le cahier technique interactif (blocs d'architecture, cotes Fusion 360, exercices, points de contrôle, visionneuse PDF).
- **Galerie multimédia** (photos Lightbox + vidéos d'atelier) et **Publication scientifique exportable en PDF**.

### Espace Atelier & Administration
- **Administration des Projets & Exercices (`/projets-admin`)** : création, édition, archivage de projets/prototypes, gestion des cotes CAO, upload photo & cahier PDF, CRUD complet des exercices.
- **Annonces d'atelier** : publication d'annonces épinglées (`INFO`, `ATELIER`, `SOUTENANCE`, `URGENT`) visibles sur le tableau de bord Web, l'application mobile et la vitrine.
- **Équipe & Répartition** : gestion des participants, import CSV, auto-équilibrage, règle métier **un seul chef par groupe**, export Excel CSV.
- **Rapports quotidiens, Appel & Blocages** : saisie par date/exercice, suivi des blocages (*Ouvert ↔ Résolu*), pièces jointes.
- **Restitution scientifique** : pré-remplissage automatique depuis les rapports quotidiens + édition Markdown + export PDF.
- **Documentation API interactive** : Swagger UI disponible sur `/swagger-ui.html`.

---

## Lancement Rapide

### Option 1 : Stack complète avec Docker Compose (MySQL 8)
```bash
cp .env.example .env
docker compose up --build -d
```
- **Frontend Web** : `http://localhost:3000`
- **Backend API** : `http://localhost:8080`
- **Swagger UI** : `http://localhost:8080/swagger-ui.html`
- **MySQL 8** : `localhost:3306`

### Option 2 : Développement local (sans Docker)
1. **Backend** : `cd backend && mvn spring-boot:run` *(H2 mode MySQL par défaut sur `http://localhost:8080`)*
2. **Frontend** : `cd frontend && npm install && npm run dev` *(`http://localhost:5173`)*
3. **Mobile** : `cd mobile && npm install && npm start` *(Expo Go)*

---

## Déploiement Production (TiDB Cloud + Render + Vercel)

### 1. Base de données MySQL sur TiDB Cloud
1. Créez un cluster **TiDB Cloud Serverless** (gratuit) et une base `unipod_uasz`.
2. Récupérez vos identifiants JDBC MySQL :
   ```env
   DATABASE_URL=jdbc:mysql://<HOST>.prod.aws.tidbcloud.com:4000/unipod_uasz?sslMode=VERIFY_IDENTITY&useSSL=true&serverTimezone=UTC
   DATABASE_USERNAME=<TIDB_USER>
   DATABASE_PASSWORD=<TIDB_PASSWORD>
   ```

### 2. Backend Spring Boot sur Render
- Branche de déploiement : **`livraison`**
- Runtime : **Docker** (`backend/Dockerfile`)
- Variables d'environnement : `SPRING_PROFILES_ACTIVE=prod`, `DATABASE_URL`, `DATABASE_USERNAME`, `DATABASE_PASSWORD`, `JWT_SECRET`, `CORS_ALLOWED_ORIGINS`.

### 3. Frontend React sur Vercel
- Branche de déploiement : **`livraison`**
- Root Directory : **`frontend`**
- Variable d'environnement : `VITE_API_URL=https://<votre-backend>.onrender.com`

---

## Compte Administrateur Initial (Seed)

- **Email** : `admin@unipod.sn`
- **Mot de passe** : `AdminUniPod2026!` *(à modifier après la première mise en production)*

---

## Auteur

Développé par **Diouweratou BA** ([@RiaTech221](https://github.com/RiaTech221)) — **UniPod UASZ (Ziguinchor)** · Programme PNUD.
