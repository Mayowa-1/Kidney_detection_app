# Docker Setup

This setup runs:

- Flask backend
- PostgreSQL
- Redis

## Files

```text
docker-compose.yml
backend/Dockerfile
.dockerignore
.env.docker.example
```

## Start the Stack

From the project root:

```bash
cp .env.docker.example .env
docker compose up --build
```

The backend will run at:

```text
http://localhost:5001
```

Health check:

```bash
curl http://localhost:5001/api/health
```

## Database Tables

The backend container creates the current SQLAlchemy tables automatically on startup.
In a production project, replace this with Alembic migrations before launch.

## Stop the Stack

```bash
docker compose down
```

To remove database/cache volumes:

```bash
docker compose down -v
```

## Notes

- The backend image copies trained model artifacts from `ml/artifacts`.
- The dataset CSV in `ml/data` is not copied into the image.
- Redis is included for future caching/session work, but the current backend does not require it yet.
- Set strong `SECRET_KEY`, `JWT_SECRET_KEY`, and `POSTGRES_PASSWORD` values before sharing or deploying.
