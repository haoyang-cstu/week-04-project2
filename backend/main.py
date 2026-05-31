from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from database import get_db, engine, SessionLocal
from models import Recipe, Ingredient, Base
from schemas import (
    RecipeCreate,
    RecipeUpdate,
    RecipeResponse,
    IngredientCreate,
    IngredientResponse,
)
from seed import seed_if_empty

# Create tables in the database (if they don't exist yet).
Base.metadata.create_all(bind=engine)

# Pre-load sample data the first time the database is created. This runs
# against the real Postgres database, so the data persists across restarts.
with SessionLocal() as _db:
    seed_if_empty(_db)

app = FastAPI(title="Recipe Manager API", version="1.0.0")

# Allow the Next.js frontend (running on localhost:3000) to call this API.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def read_root():
    return {"message": "Welcome to the Recipe Manager API"}


@app.get("/health")
def health():
    return {"status": "ok"}


# ----- Recipe endpoints -----


@app.get("/recipes", response_model=list[RecipeResponse])
def get_recipes(cuisine: str | None = None, db: Session = Depends(get_db)):
    query = db.query(Recipe)
    if cuisine:
        # Filter by cuisine query parameter, e.g. GET /recipes?cuisine=Italian
        query = query.filter(Recipe.cuisine == cuisine)
    return query.order_by(Recipe.id).all()


@app.get("/recipes/stats")
def get_stats(db: Session = Depends(get_db)):
    recipes = db.query(Recipe).all()
    total = len(recipes)

    # Count recipes per cuisine.
    by_cuisine: dict[str, int] = {}
    for recipe in recipes:
        by_cuisine[recipe.cuisine] = by_cuisine.get(recipe.cuisine, 0) + 1

    total_ingredients = db.query(Ingredient).count()

    return {
        "total_recipes": total,
        "total_ingredients": total_ingredients,
        "by_cuisine": by_cuisine,
    }


@app.get("/recipes/{recipe_id}", response_model=RecipeResponse)
def get_recipe(recipe_id: int, db: Session = Depends(get_db)):
    recipe = db.query(Recipe).filter(Recipe.id == recipe_id).first()
    if recipe is None:
        raise HTTPException(status_code=404, detail="Recipe not found")
    return recipe


@app.post("/recipes", response_model=RecipeResponse, status_code=201)
def create_recipe(data: RecipeCreate, db: Session = Depends(get_db)):
    recipe = Recipe(
        title=data.title,
        cuisine=data.cuisine,
        servings=data.servings,
        instructions=data.instructions,
        ingredients=[Ingredient(**ing.model_dump()) for ing in data.ingredients],
    )
    db.add(recipe)
    db.commit()
    db.refresh(recipe)
    return recipe


@app.put("/recipes/{recipe_id}", response_model=RecipeResponse)
def update_recipe(recipe_id: int, updates: RecipeUpdate, db: Session = Depends(get_db)):
    recipe = db.query(Recipe).filter(Recipe.id == recipe_id).first()
    if recipe is None:
        raise HTTPException(status_code=404, detail="Recipe not found")

    # Only overwrite fields that were actually provided in the request body.
    data = updates.model_dump(exclude_unset=True)
    for field, value in data.items():
        setattr(recipe, field, value)

    db.commit()
    db.refresh(recipe)
    return recipe


@app.delete("/recipes/{recipe_id}")
def delete_recipe(recipe_id: int, db: Session = Depends(get_db)):
    recipe = db.query(Recipe).filter(Recipe.id == recipe_id).first()
    if recipe is None:
        raise HTTPException(status_code=404, detail="Recipe not found")

    db.delete(recipe)  # cascade also removes this recipe's ingredients
    db.commit()
    return {"message": f"Recipe {recipe_id} deleted"}


# ----- Ingredient endpoints (the "many" side of the relationship) -----


@app.post(
    "/recipes/{recipe_id}/ingredients",
    response_model=IngredientResponse,
    status_code=201,
)
def add_ingredient(
    recipe_id: int, data: IngredientCreate, db: Session = Depends(get_db)
):
    recipe = db.query(Recipe).filter(Recipe.id == recipe_id).first()
    if recipe is None:
        raise HTTPException(status_code=404, detail="Recipe not found")

    ingredient = Ingredient(recipe_id=recipe_id, **data.model_dump())
    db.add(ingredient)
    db.commit()
    db.refresh(ingredient)
    return ingredient


@app.delete("/recipes/{recipe_id}/ingredients/{ingredient_id}")
def delete_ingredient(
    recipe_id: int, ingredient_id: int, db: Session = Depends(get_db)
):
    ingredient = (
        db.query(Ingredient)
        .filter(Ingredient.id == ingredient_id, Ingredient.recipe_id == recipe_id)
        .first()
    )
    if ingredient is None:
        raise HTTPException(status_code=404, detail="Ingredient not found")

    db.delete(ingredient)
    db.commit()
    return {"message": f"Ingredient {ingredient_id} deleted"}
