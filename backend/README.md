# Recipe Manager API

FastAPI + PostgreSQL backend for the Recipe Manager full-stack app
(Mini Project 2). It stores recipes and their ingredients in a
**one-to-many relationship** (one recipe has many ingredients).

## Tech

- FastAPI + Uvicorn
- SQLAlchemy ORM
- PostgreSQL
- Pydantic schemas for request/response validation
- Code split into `database.py`, `models.py`, `schemas.py`, `main.py`, `seed.py`

## Data model

| Table         | Columns                                              |
| ------------- | ---------------------------------------------------- |
| `recipes`     | id, title, cuisine, servings, instructions           |
| `ingredients` | id, **recipe_id** (FK), name, quantity, unit          |

`ingredients.recipe_id` is a foreign key into `recipes.id`. Deleting a
recipe cascades to its ingredients.

## Endpoints

| Method | Path                                          | Description               |
| ------ | --------------------------------------------- | ------------------------- |
| GET    | `/recipes`                                    | List recipes (`?cuisine=`)|
| GET    | `/recipes/stats`                              | Counts by cuisine         |
| GET    | `/recipes/{id}`                               | One recipe + ingredients  |
| POST   | `/recipes`                                    | Create recipe (+ingredients) |
| PUT    | `/recipes/{id}`                               | Update a recipe           |
| DELETE | `/recipes/{id}`                               | Delete a recipe           |
| POST   | `/recipes/{id}/ingredients`                   | Add an ingredient         |
| DELETE | `/recipes/{id}/ingredients/{ingredient_id}`   | Remove an ingredient      |

## Setup

```bash
# 1. Start PostgreSQL (Docker) or point DATABASE_URL at your own instance
docker compose up -d db

# 2. Create the .env (already present; do NOT commit it)
#    DATABASE_URL=postgresql://postgres:password@localhost:5432/recipemanager

# 3. Install dependencies
python -m venv venv
./venv/bin/pip install -r requirements.txt

# 4. Run the API (auto-creates tables and seeds sample data on first run)
./venv/bin/uvicorn main:app --reload
```

The database is seeded with 6 sample recipes (each with several
ingredients) the first time it starts, and data persists across restarts
via the Docker `pgdata` volume.

CORS is configured to allow the frontend at `http://localhost:3000`.
