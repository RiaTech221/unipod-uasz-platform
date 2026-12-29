# Guide de Contribution — UniPod UASZ Platform

Merci de contribuer à la plateforme **UniPod UASZ** ! Voici les règles pour garder le dépôt propre et fiable.

## Workflow Git & Branches

| Branche | Usage | Règle |
| :--- | :--- | :--- |
| **`main`** | Référence stable | Jamais de commit direct. Synchronisée depuis `livraison` après validation. |
| **`livraison`** | Production (Vercel + Render) | Reçoit les merges validés depuis `develop`. |
| **`develop`** | Développement actif | Branche par défaut pour intégrer les fonctionnalités (`feat/*`, `fix/*`). |

### Cycle recommandé
```bash
# 1. Partir de develop à jour
git checkout develop
git pull origin develop

# 2. Créer une branche de fonctionnalité
git checkout -b feat/ma-fonctionnalite

# 3. Commiter proprement (Conventional Commits)
git commit -m "feat(backend): ajouter l'export des annonces"

# 4. Ouvrir une Pull Request vers develop
# 5. Une fois la CI verte sur develop, merger develop -> livraison (déploiement Vercel & Render)
# 6. Après vérification en prod, synchroniser livraison -> main
```

## Vérifications locales avant Pull Request

- **Backend** : `cd backend && mvn test`
- **Frontend** : `cd frontend && npm run build`
- **Mobile** : `cd mobile && npm run typecheck`
