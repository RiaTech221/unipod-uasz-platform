# Backend — UniPod UASZ API (Spring Boot + MySQL / TiDB)

API RESTful développée avec **Java 17** et **Spring Boot 3.3.5**, configurée en **`application.properties`**, avec sécurité **JWT**, documentation **Swagger/OpenAPI** et support natif **MySQL 8 / TiDB Cloud**.

## Configuration & Profils

| Fichier | Usage |
| :--- | :--- |
| `src/main/resources/application.properties` | Développement local (H2 en mode compatibilité `MODE=MySQL`) |
| `src/main/resources/application-prod.properties` | Production **Render + TiDB Cloud** ou **Docker MySQL 8** (`com.mysql.cj.jdbc.Driver`) |
| `src/test/resources/application-test.properties` | Tests d'intégration isolés (`create-drop` en mémoire, mode MySQL) |

## Commandes utiles

```bash
# Lancer l'API en local (port 8080)
mvn spring-boot:run

# Lancer la suite complète de tests d'intégration
mvn test

# Construire le JAR de production
mvn clean package -DskipTests
```

## Documentation API (Swagger / OpenAPI)

Une fois l'API démarrée :
- **Swagger UI** : `http://localhost:8080/swagger-ui.html`
- **Spec OpenAPI JSON** : `http://localhost:8080/v3/api-docs`

## Principaux Endpoints

- **Public** : `GET /api/public/overview`, `GET /api/public/catalog`, `GET /api/public/announcements`, `GET /api/public/projects/{code}`
- **Auth** : `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/change-password`
- **Projets & Exercices (Admin)** : `POST /api/projects`, `PUT /api/projects/{code}`, `PATCH /api/projects/{code}/active`, `POST/PUT/DELETE /api/projects/{code}/exercises`, `POST /api/projects/{code}/media`
- **Annonces (Admin)** : `GET/POST /api/announcements`, `PUT/DELETE /api/announcements/{id}`
- **Atelier** : `GET /api/dashboard`, `POST /api/reports`, `PATCH /api/blockers/{id}/toggle`, `GET/PUT/POST /api/scientific-reports/{code}`
