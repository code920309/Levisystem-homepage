# Levisystem Server

Java 25 + Spring Boot server for the Levisystem project.

## Profiles

- `dev` (default): Supabase PostgreSQL
- `prod`: Supabase PostgreSQL
- `test`: H2 in-memory database

## Run locally

1. In Supabase, open your project and select **Connect** (or **Project Settings → Database**).
2. Select the **Session pooler** connection details. Use its host and port, the database name, and the pooler username shown there. The username is usually `postgres.<project-ref>`.
3. From the `server` directory, copy `.env.example` to `.env` and replace the placeholders:

```powershell
Copy-Item .env.example .env
```

Set `DB_URL` to `jdbc:postgresql://<pooler-host>:<pooler-port>/<database>?sslmode=require`, `DB_USERNAME` to the pooler username, and `DB_PASSWORD` to the database password for the Supabase project. Do not use a Supabase API key as the database password.

4. Start the server:

```powershell
.\mvnw.cmd spring-boot:run
```

Spring Boot loads `.env` for local runs. `.env` is ignored by Git; do not commit database credentials. For deployed environments, set `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` as environment variables/secrets instead.

Health endpoint: `http://localhost:8080/api/health`

## Run tests

```powershell
.\mvnw.cmd test
```

## Production

Set `SPRING_PROFILES_ACTIVE=prod` and provide `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` as deployment secrets. Production defaults to `DDL_AUTO=validate`; keep schema changes managed explicitly rather than enabling automatic schema updates on a live database.
