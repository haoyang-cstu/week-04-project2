# Recipe Manager — Frontend

Next.js (App Router) + Tailwind CSS frontend for the Recipe Manager
full-stack app (Mini Project 2). It talks to the FastAPI backend in
`week-04-api`.

## What it does

Store your favorite recipes along with their ingredients. Browse the
recipe list, view a recipe's instructions and ingredients, create new
recipes (with ingredients), edit them, delete them, and add/remove
ingredients on the detail page.

## Pages

| Route            | Purpose                                                |
| ---------------- | ------------------------------------------------------ |
| `/`              | Home/overview with live stats (recipes, ingredients)   |
| `/recipes`       | List of all recipes                                    |
| `/recipes/new`   | Form to create a new recipe + its ingredients          |
| `/recipes/[id]`  | Recipe detail: edit, delete, manage ingredients        |

All data-fetching pages handle **loading** and **error** states and read
the API base URL from the `NEXT_PUBLIC_API_URL` environment variable.

## Setup

```bash
npm install

# .env.local (already present)
# NEXT_PUBLIC_API_URL=http://localhost:8000

npm run dev
```

Open http://localhost:3000. The FastAPI backend must be running on
http://localhost:8000 (see `week-04-api`).
