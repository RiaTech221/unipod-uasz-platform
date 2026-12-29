# Frontend Web — UniPod UASZ (React 18 + Vite + Tailwind)

Application SPA responsive déployée sur **Vercel** depuis la branche `livraison`.

## Démarrage local

```bash
npm install
npm run dev
```

L'application démarre sur `http://localhost:5173` avec proxy `/api` vers `http://127.0.0.1:8080`.

## Build de production

```bash
npm run build
npm run preview
```

## Variables d'environnement (Vercel)

```env
VITE_API_URL=https://unipod-uasz-platform.onrender.com
```

## Pages principales

- `/` (non connecté) & `/public` : Vitrine publique dynamique (Prototypes, Cahier technique CAO, Galerie, Publications scientifiques PDF)
- `/` (connecté) : Tableau de bord Atelier (KPIs, Annonces d'atelier, Blocages ouverts, Historique des rapports)
- `/projets-admin` (Admin) : Gestion dynamique des prototypes, cotes CAO, PDF, exercices et annonces
- `/participants` (Admin) : Gestion des équipes, import CSV, désignation du chef unique, export Excel
- `/rapport-quotidien` (Admin / Chef) : Saisie des rapports quotidiens, appel numérique et pièces jointes
- `/restitution` : Édition et pré-remplissage de l'article scientifique
