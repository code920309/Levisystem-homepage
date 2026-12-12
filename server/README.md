# Levisystem Server

Java 17 + Spring Boot server for the Levisystem project.

## Profiles

- `dev` (default): MariaDB
- `prod`: Supabase PostgreSQL
- `test`: H2 in-memory database

## Run locally

1. Start MariaDB.
2. Create a database named `levisystem`.
3. Copy `.env.example` and set the database values.
4. Run:

```powershell
.\mvnw.cmd spring-boot:run
```

Health endpoint: `http://localhost:8080/api/health`

## Run tests

```powershell
.\mvnw.cmd test
```

## Production

Set `SPRING_PROFILES_ACTIVE=prod` and provide `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD`.
