# Application Mobile — UniPod UASZ (React Native + Expo)

Application mobile multiplateforme (**Android & iOS**) développée avec **React Native**, **Expo Router** et **TypeScript**, connectée directement à l'API REST Spring Boot.

## Installation & Lancement

```bash
cp .env.example .env
npm install
npm start
```

- Scannez le QR code avec l'application **Expo Go** (Android / iOS), ou lancez `npm run android` / `npm run ios`.
- Pour tester avec un backend local sur un téléphone physique, définissez `EXPO_PUBLIC_API_URL=http://<VOTRE_IP_LOCALE>:8080` dans `.env`.

## Vérification TypeScript

```bash
npm run typecheck
```

## Écrans inclus

- **Prototypes** (`app/(tabs)/index.tsx`) : Liste dynamique des projets actifs, progression temps réel et tags techniques.
- **Fiche Prototype** (`app/project/[code].tsx`) : Cotes réelles Fusion 360, exercices et livrables.
- **Atelier** (`app/(tabs)/dashboard.tsx`) : Tableau de bord connecté, blocages ouverts (avec résolution en un clic) et derniers rapports.
- **Annonces** (`app/(tabs)/announcements.tsx`) : Fil d'annonces d'atelier épinglées.
- **Compte** (`app/(tabs)/profile.tsx`) : Authentification JWT sécurisée (`expo-secure-store`) et profil utilisateur.
