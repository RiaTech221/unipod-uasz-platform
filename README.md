# UniPod UASZ — Plateforme de Suivi des Prototypes

![Java](https://img.shields.io/badge/Java-17%2B-16426B?style=flat-square&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.3.5-0D9488?style=flat-square&logo=springboot&logoColor=white)
![React](https://img.shields.io/badge/React-18-16426B?style=flat-square&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-0D9488?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3-16426B?style=flat-square&logo=tailwindcss&logoColor=white)

Application web **full-stack mobile-first** conçue pour digitaliser le suivi d'atelier, la gestion des équipes, les rapports quotidiens et la restitution scientifique des prototypes développés à **UniPod — Université Assane Seck de Ziguinchor (UASZ)** dans le cadre de la formation **PNUD**.

---

## Prototypes suivis

| Code | Projet | Description technique |
| :--- | :--- | :--- |
| **P1** | **Smart MED BOX** | Boîtier électronique de rappel de médicaments : ESP32, RTC DS3231, écran LCD, LED + buzzer, bouton poussoir et 4 compartiments (*Matin, Midi, Soir, Nuit*) modélisés sous Fusion 360 (`240 × 180 × 90 mm`). |
| **P2** | **Smart AGRO Station** | Station d'arrosage autonome : support bois en L (`500 × 350 × 10 mm`), bac de culture découpe laser `5 mm`, pompe `12 V`, capteur d'humidité du sol et boîtier électronique étanche (`190 × 130 mm`). |

---

## Fonctionnalités principales

- **Vitrine publique (sans connexion)** : présentation interactive des prototypes, cahier technique CAO avec cotes réelles Fusion 360, consultation/téléchargement des supports PDF officiels, galerie multimédia (photos & vidéos d'atelier) et lecture publique des restitutions scientifiques avec export PDF.
- **Authentification & Rôles (JWT + BCrypt)** :
  - **Administrateur (Formateur)** : import CSV, ajout/édition des participants, répartition manuelle ou automatique équilibrée, désignation/retrait d'un chef unique par groupe, génération automatique d'identifiants pour les participants sans email.
  - **Chef de groupe** : saisie du rapport quotidien (exercice Fusion 360 en cours, tâches réalisées, pourcentage d'avancement, feuille d'appel numérique, signalement de blocages par gravité, pièces jointes/captures CAO).
  - **Membre** : consultation de son groupe, de l'avancement global et des livrables.
- **Tableau de bord & Export Excel** : suivi en temps réel de l'avancement par projet, historique chronologique des rapports, gestion des blocages ouverts/résolus et export des présences & listes au format CSV compatible Excel.
- **Restitution finale scientifique** : éditeur structuré (Résumé, Introduction, Matériel & méthodes, Résultats, Discussion, Conclusion, Références) avec pré-remplissage automatique à partir des rapports quotidiens et export PDF propre.

---

## Architecture du projet

```text
unipod-uasz/
├── backend/                     # API REST Spring Boot 3 (Java 17+, Spring Security JWT, JPA, H2/PostgreSQL)
│   ├── src/main/java/sn/unipod/filrouge/
│   │   ├── config/              # DataSeeder, CORS, WebMvc
│   │   ├── controller/          # Endpoints REST publics et sécurisés
│   │   ├── dto/                 # Objets de transfert de données
│   │   ├── entity/              # Modèle relationnel JPA (9 entités)
│   │   ├── exception/           # Gestion globale des erreurs HTTP
│   │   ├── repository/          # Repositories Spring Data JPA
│   │   ├── security/            # Filtre JWT, UserDetailsService, SecurityConfig
│   │   └── service/             # Logique métier & agrégation des rapports
│   └── src/test/                # Tests d'intégration Spring Boot
├── frontend/                    # SPA React 18 + Vite 6 + Tailwind CSS + Lucide Icons
│   ├── public/
│   │   ├── docs/                # Cahiers CAO Fusion 360 officiels (PDF)
│   │   └── photos/              # Médias réels de la formation UniPod UASZ
│   └── src/
│       ├── api/                 # Client HTTP centralisé
│       ├── components/          # Layout, UniPodLogo, Toast
│       ├── context/             # AuthContext (JWT)
│       ├── data/                # Données structurées de la vitrine
│       ├── pages/               # Vitrine, Login, Dashboard, Équipe, Rapport, Restitution
│       └── utils/               # Export Excel CSV (UTF-8 BOM)
├── docker-compose.yml           # Stack complète PostgreSQL + Backend + Frontend Nginx
└── exemple_participants.csv     # Modèle d'import CSV des participants
```

---

## Installation & Lancement en local

### Prérequis
- **Java 17+** & **Maven 3.9+** (ou IntelliJ IDEA)
- **Node.js 18+** & **npm**

### 1. Lancer le Backend (Spring Boot + H2)
```bash
cd backend
mvn spring-boot:run
```
- API disponible sur `http://localhost:8080`
- Console H2 disponible sur `http://localhost:8080/h2-console` (`jdbc:h2:file:./data/unipod_db`)

### 2. Lancer le Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
- Application accessible sur `http://localhost:5173` (proxy `/api` configuré vers `http://127.0.0.1:8080`)

### 3. Compte administrateur initial (Seed)
- **Email** : `admin@unipod.sn`
- **Mot de passe** : `AdminUniPod2026!`

---

## Déploiement Docker (Production)

```bash
docker compose up --build -d
```
- Frontend : `http://localhost:3000`
- Backend API : `http://localhost:8080`

> Pensez à personnaliser `JWT_SECRET` et `POSTGRES_PASSWORD` dans `docker-compose.yml` avant toute mise en production.

---

## Auteur

Développé par **Diouweratou BA** ([@RiaTech221](https://github.com/RiaTech221)) — **UniPod · Université Assane Seck de Ziguinchor (UASZ)**.
