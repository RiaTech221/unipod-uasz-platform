# UniPod UASZ — Plateforme de Suivi des Prototypes

![Java](https://img.shields.io/badge/Java-17%2B-16426B?style=flat-square&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.3.5-0D9488?style=flat-square&logo=springboot&logoColor=white)
![React](https://img.shields.io/badge/React-18-16426B?style=flat-square&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-0D9488?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3-16426B?style=flat-square&logo=tailwindcss&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-0D9488?style=flat-square&logo=postgresql&logoColor=white)
![Vercel](https://img.shields.io/badge/Frontend-Vercel-16426B?style=flat-square&logo=vercel&logoColor=white)
![Render](https://img.shields.io/badge/Backend-Render-0D9488?style=flat-square&logo=render&logoColor=white)

Application web **full-stack mobile-first** conçue pour digitaliser le suivi d'atelier, la répartition des équipes, les rapports quotidiens, les feuilles d'appel et la restitution scientifique des prototypes développés à **UniPod — Université Assane Seck de Ziguinchor (UASZ)** dans le cadre de la formation **PNUD**.

---

## Liens en production

- **Application Web (Frontend — Vercel)** : [https://unipod-uasz.vercel.app](https://unipod-uasz.vercel.app)
- **API Backend (Spring Boot — Render)** : [https://unipod-uasz-platform.onrender.com](https://unipod-uasz-platform.onrender.com)
- **Dépôt GitHub** : [https://github.com/RiaTech221/unipod-uasz-platform](https://github.com/RiaTech221/unipod-uasz-platform)

---

## Contexte & Prototypes suivis

La plateforme encadre **18 participants** répartis autour de deux prototypes matériels modélisés sous **Fusion 360** :

| Code | Prototype | Spécifications techniques clés (CAO Fusion 360) |
| :--- | :--- | :--- |
| **P1** | **Smart MED BOX** | Boîtier électronique de rappel de médicaments (`240 × 180 × 90 mm`, parois `3 mm`). ESP32, RTC DS3231, écran LCD (`72 × 25 mm`), LED (`Ø5 mm`), buzzer, bouton poussoir (`Ø16 mm`) et 4 compartiments isolés (*Matin, Midi, Soir, Nuit* — `53,25 mm` par case) avec deux couvercles distincts. |
| **P2** | **Smart AGRO Station** | Station d'arrosage autonome : support contreplaqué en L (`500 × 350 × 10 mm`, 3 équerres, 4 pieds `Ø24 × 8 mm`), bac de culture découpe laser `5 mm` (4 plants), pompe `12 V` + bouteille recyclée + rampe perforée, capteur d'humidité du sol et boîtier électronique étanche (`190 × 130 mm`). |

---

## Architecture globale

```text
[ Utilisateur / Mobile / Desktop ]
               │
               ▼
┌─────────────────────────────────────────┐
│  Frontend SPA — Vercel                  │
│  React 18 · Vite 6 · Tailwind CSS       │
│  https://unipod-uasz.vercel.app         │
│  (Vitrine, PDF CAO, Photos/Vidéos CDN)  │
└──────────────┬──────────────────────────┘
               │ HTTPS REST + JWT (VITE_API_URL)
               ▼
┌─────────────────────────────────────────┐       ┌──────────────────────────────┐
│  Backend API — Render (Docker)          │◄──────│ GitHub Actions Keep-Alive    │
│  Spring Boot 3.3.5 · Java 17            │ ping  │ (.github/workflows/          │
│  Spring Security JWT · JPA / Hibernate  │ /10m  │  keep-alive.yml)             │
└──────────────┬──────────────────────────┘       └──────────────────────────────┘
               │ JDBC / SSL
               ▼
┌─────────────────────────────────────────┐
│  Base de données                        │
│  • Prod : Neon PostgreSQL (profil prod) │
│  • Dev  : H2 fichier (./data/unipod_db) │
└─────────────────────────────────────────┘
```

---

## Fonctionnalités complètes

### 1. Vitrine publique (sans connexion requise)
- **Navigation multi-onglets** (*Accueil*, *Projets*, *Cahier technique*, *Galerie*) avec barre de navigation fixe qui se transforme en pilule flottante au scroll.
- **Carrousel Hero multimédia** sur l'accueil (`4 slides` avec photos d'atelier et vidéos) et **Hero dédié** sur chaque onglet.
- **Cartes prototypes 50/50** avec progression temps réel issue de l'API, membres, chef de groupe et accès direct à l'article scientifique.
- **Cahier technique CAO interactif** (`3 onglets`) :
  - *Cotes & Blocs* : architecture fonctionnelle + cotes réelles Fusion 360 en millimètres.
  - *Exercices & Livrables* : étapes `EX1` à `EX5`, livrables exacts et points de contrôle.
  - *Aperçu PDF* : visionneuse PDF intégrée + modale plein écran + téléchargement des 2 cahiers officiels (`20 pages` P1 & `25 pages` P2).
- **Galerie multimédia** : 34 photos réelles de la formation (avec Lightbox) + 7 vidéos d'atelier.
- **Publication scientifique publique** : lecture seule par projet (`/public/P1`, `/public/P2`) avec bouton **Export PDF** propre (feuille de style `@media print`).

### 2. Espace authentifié & Rôles (JWT + BCrypt)
- **Administrateur (Formateur)** :
  - Gestion complète des participants (ajout manuel, édition, import CSV en lot).
  - Répartition manuelle par groupe (`P1`, `P2`, `Non affecté`) + bouton d'**équilibrage automatique** des non affectés.
  - Règle métier stricte : **un seul chef par groupe**, avec désignation et retrait à tout moment.
  - Génération automatique d'identifiants (`prenom.nom@unipod.local` + mot de passe initial copiable) pour les participants sans email renseigné.
  - Export **Excel CSV (UTF-8 BOM)** des listes de participants et des feuilles de présence.
- **Chef de groupe** :
  - Saisie du **rapport quotidien** (par date et par groupe) : exercice Fusion 360 en cours, tâches réalisées (checklist dynamique + suggestions CAO), pourcentage d'avancement, prochaines étapes.
  - **Feuille d'appel numérique** (présents / absents parmi les membres du groupe).
  - **Suivi des blocages** (description, niveau de gravité *Faible / Moyen / Critique*, statut *Ouvert / Résolu*).
  - **Pièces jointes** (captures Fusion 360 / photos de prototype).
  - **Restitution finale scientifique** : pré-remplissage automatique des sections *Matériel et méthodes* et *Discussion* à partir des rapports quotidiens, puis édition Markdown libre.
- **Membre** :
  - Consultation de son groupe, du tableau de bord global, de l'historique des rapports et des restitutions.

---

## Comptes initiaux (Seed automatique au démarrage)

Le `DataSeeder` crée automatiquement les données initiales si la base est vide :

| Rôle | Identifiant (Email) | Mot de passe initial |
| :--- | :--- | :--- |
| **Administrateur (Formateur)** | `admin@unipod.sn` | `AdminUniPod2026!` |
| **Participants (18)** | Email renseigné (ex. `d.b43@zig.univ.sn`) ou généré (`prenom.nom@unipod.local`) | Visible et copiable dans **Équipe & Répartition** (compte Admin) |

- **P1 — Smart MED BOX (7)** : Dembele Dieydy, Ba Diouwératou, Gueye Ibrahima, Badji Babacar, Diallo Abdoul Aziz, Sow Magath, Sarr Mariama
- **P2 — Smart AGRO Station (8)** : Samb Assane, Ndao Amath, Ba Souleymane, Fall Abdoul Karim, Biaye Tassembou, Seck El Hadj Malick, Diallo Ibrahima, Diallo Amadou
- **Non affectés (3)** : Dieye Anta, Diop Aminata, Sylla Ibrahima

---

## Structure du dépôt

```text
unipod-uasz-platform/
├── .github/workflows/
│   └── keep-alive.yml               # Ping automatique toutes les 10 min vers Render
├── backend/                         # API REST Spring Boot 3.3.5 (Java 17)
│   ├── Dockerfile                   # Build multi-stage Maven + Eclipse Temurin 17 JRE
│   ├── pom.xml                      # Dépendances Spring Web, Security, JPA, JWT, H2, PostgreSQL
│   └── src/
│       ├── main/java/sn/unipod/filrouge/
│       │   ├── controller/          # Auth, Participants, Projects/Reports, ScientificReport, ExceptionHandler
│       │   ├── dto/                 # Records DTO typés
│       │   ├── model/               # 9 entités JPA + enums (Role, Severity, BlockerStatus)
│       │   ├── repository/          # 7 repositories Spring Data JPA
│       │   ├── security/            # SecurityConfig, JwtService, JwtAuthFilter, CustomUserDetailsService
│       │   └── service/             # DataSeeder, ParticipantService, ReportService, ScientificReportService, StorageService
│       ├── main/resources/
│       │   ├── application.yml      # Config dev (H2) + variables d'environnement
│       │   └── application-prod.yml # Config production (PostgreSQL)
│       └── test/                    # Tests d'intégration Spring Boot
├── frontend/                        # SPA React 18 + Vite 6 + Tailwind CSS
│   ├── Dockerfile & nginx.conf      # Image Docker de production
│   ├── vercel.json                  # Rewrites SPA + proxy /api/attachments/*
│   ├── public/
│   │   ├── docs/                    # Cahiers CAO Fusion 360 officiels (PDF)
│   │   └── photos/                  # 46 médias réels (photos & vidéos d'atelier)
│   └── src/
│       ├── api/client.js            # Client HTTP centralisé (support VITE_API_URL + JWT)
│       ├── components/              # Layout, UniPodLogo, Toast
│       ├── context/AuthContext.jsx  # Gestion session utilisateur & token JWT
│       ├── data/showcaseData.js     # Données structurées de la vitrine & cahiers techniques
│       ├── pages/                   # PublicPublication, Login, Dashboard, Participants, DailyReport, ScientificReport
│       └── utils/excelExport.js     # Export CSV compatible Excel (UTF-8 BOM)
├── docker-compose.yml               # Stack locale complète PostgreSQL + Backend + Frontend
├── render.yaml                      # Blueprint Render pour déploiement Docker
└── exemple_participants.csv         # Modèle CSV pour l'import de participants
```

---

## Endpoints API principaux

| Méthode | Endpoint | Accès | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Public | Connexion email / mot de passe → JWT |
| `GET` | `/api/auth/me` | Authentifié | Profil de l'utilisateur connecté |
| `GET` | `/api/public/overview` | Public | Synthèse des projets pour la vitrine |
| `GET` | `/api/public/projects/{code}` | Public | Article scientifique public (`P1` ou `P2`) |
| `GET` | `/api/dashboard` | Authentifié | Statistiques globales, rapports et blocages |
| `GET / POST` | `/api/participants` | Authentifié / Admin | Liste et ajout de participants |
| `PATCH` | `/api/participants/{id}/group` | Admin | Changement de groupe (`P1`, `P2`, non affecté) |
| `POST` | `/api/participants/{id}/assign-chief` | Admin | Désignation du chef unique d'un groupe |
| `POST` | `/api/participants/{id}/remove-chief` | Admin | Retrait du rôle de chef de groupe |
| `POST` | `/api/participants/auto-balance` | Admin | Répartition automatique équilibrée des non affectés |
| `POST` | `/api/participants/import-csv` | Admin | Import de participants par fichier CSV |
| `GET / POST` | `/api/reports` | Authentifié / Chef | Historique et création/mise à jour d'un rapport quotidien |
| `PATCH` | `/api/blockers/{id}/toggle` | Authentifié | Basculer un blocage Ouvert ↔ Résolu |
| `GET / PUT` | `/api/scientific-reports/{code}` | Authentifié / Chef | Lecture et édition de la restitution finale |
| `POST` | `/api/scientific-reports/{code}/prefill` | Chef / Admin | Pré-remplissage auto depuis les rapports quotidiens |

---

## Installation & Lancement en local

### Prérequis
- **Java 17+** et **Maven 3.9+** *(ou IntelliJ IDEA)*
- **Node.js 18+** et **npm**

### 1. Cloner le projet
```bash
git clone https://github.com/RiaTech221/unipod-uasz-platform.git
cd unipod-uasz-platform
```

### 2. Démarrer le Backend (Spring Boot + H2)
```bash
cd backend
mvn spring-boot:run
```
- API disponible sur `http://localhost:8080`
- Console H2 disponible sur `http://localhost:8080/h2-console` (`jdbc:h2:file:./data/unipod_db`)

### 3. Démarrer le Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
- Application disponible sur `http://localhost:5173` *(proxy `/api` configuré automatiquement vers `http://127.0.0.1:8080`)*.

### Alternative : Tout lancer avec Docker Compose
```bash
docker compose up --build -d
```
- Frontend : `http://localhost:3000` | Backend : `http://localhost:8080`

---

## Déploiement en production (Guide complet)

### 1. Backend sur Render (Docker)
- **Source** : `https://github.com/RiaTech221/unipod-uasz-platform`
- **Runtime** : `Docker` | **Root Directory** : `backend`
- **Variables d'environnement** :
  ```env
  SPRING_PROFILES_ACTIVE=prod
  DATABASE_URL=jdbc:postgresql://<HOST_NEON>/neondb?sslmode=require
  DATABASE_USERNAME=<USER_NEON>
  DATABASE_PASSWORD=<PASSWORD_NEON>
  CORS_ALLOWED_ORIGINS=https://*.vercel.app,http://localhost:5173
  JWT_SECRET=<VOTRE_CLE_SECRETE_256_BITS>
  ```
- **Maintien actif (Keep-Alive)** : le workflow [.github/workflows/keep-alive.yml](.github/workflows/keep-alive.yml) ping automatiquement `/api/public/overview` toutes les 10 minutes pour éviter la mise en veille du plan gratuit Render.

### 2. Frontend sur Vercel
- **Root Directory** : `frontend` (détection automatique Vite : `vite build` → `dist`)
- **Variable d'environnement** :
  ```env
  VITE_API_URL=https://unipod-uasz-platform.onrender.com
  ```
- **Redéploiement CLI** :
  ```bash
  cd frontend
  vercel --prod
  ```

---

## Auteur

Conçu et développé par **Diouweratou BA** ([@RiaTech221](https://github.com/RiaTech221))  
**UniPod — Université Assane Seck de Ziguinchor (UASZ)** · Programme PNUD.
