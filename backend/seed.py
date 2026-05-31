"""Seed the database with sample recipes the first time it runs.

Called from main.py on startup. It does nothing if recipes already exist,
so it is safe to run on every boot and data still persists across restarts.
"""

from sqlalchemy.orm import Session

from models import Ingredient, Recipe

SEED_RECIPES = [
    {
        "title": "Classic Margherita Pizza",
        "cuisine": "Italian",
        "servings": 2,
        "instructions": (
            "1. Stretch the dough into a round base.\n"
            "2. Spread a thin layer of crushed tomatoes and season.\n"
            "3. Top with torn mozzarella and a drizzle of olive oil.\n"
            "4. Bake at 250°C for 8-10 minutes until the crust blisters.\n"
            "5. Finish with fresh basil leaves before serving."
        ),
        "ingredients": [
            {"name": "Pizza dough", "quantity": "1", "unit": "ball"},
            {"name": "Crushed tomatoes", "quantity": "1/2", "unit": "cup"},
            {"name": "Fresh mozzarella", "quantity": "125", "unit": "g"},
            {"name": "Fresh basil", "quantity": "6", "unit": "leaves"},
            {"name": "Olive oil", "quantity": "1", "unit": "tbsp"},
        ],
    },
    {
        "title": "Chicken Tikka Masala",
        "cuisine": "Indian",
        "servings": 4,
        "instructions": (
            "1. Marinate the chicken in yogurt and spices for 1 hour.\n"
            "2. Sear the chicken, then set aside.\n"
            "3. Cook onion, garlic and ginger, add tomato and cream.\n"
            "4. Return the chicken and simmer for 15 minutes.\n"
            "5. Serve over basmati rice."
        ),
        "ingredients": [
            {"name": "Chicken thighs", "quantity": "600", "unit": "g"},
            {"name": "Plain yogurt", "quantity": "1/2", "unit": "cup"},
            {"name": "Garam masala", "quantity": "2", "unit": "tsp"},
            {"name": "Crushed tomatoes", "quantity": "400", "unit": "g"},
            {"name": "Heavy cream", "quantity": "1/2", "unit": "cup"},
            {"name": "Garlic", "quantity": "3", "unit": "cloves"},
        ],
    },
    {
        "title": "Avocado Toast with Egg",
        "cuisine": "Breakfast",
        "servings": 1,
        "instructions": (
            "1. Toast the bread until golden.\n"
            "2. Mash the avocado with lemon, salt and chili flakes.\n"
            "3. Spread onto the toast.\n"
            "4. Top with a fried or poached egg and serve."
        ),
        "ingredients": [
            {"name": "Sourdough bread", "quantity": "2", "unit": "slices"},
            {"name": "Avocado", "quantity": "1", "unit": ""},
            {"name": "Egg", "quantity": "1", "unit": ""},
            {"name": "Lemon juice", "quantity": "1", "unit": "tsp"},
            {"name": "Chili flakes", "quantity": "1", "unit": "pinch"},
        ],
    },
    {
        "title": "Beef Tacos",
        "cuisine": "Mexican",
        "servings": 3,
        "instructions": (
            "1. Brown the ground beef with taco seasoning.\n"
            "2. Warm the tortillas in a dry pan.\n"
            "3. Fill with beef, then top with lettuce, cheese and salsa.\n"
            "4. Squeeze lime over the top and serve."
        ),
        "ingredients": [
            {"name": "Ground beef", "quantity": "500", "unit": "g"},
            {"name": "Taco seasoning", "quantity": "2", "unit": "tbsp"},
            {"name": "Corn tortillas", "quantity": "6", "unit": ""},
            {"name": "Cheddar cheese", "quantity": "1", "unit": "cup"},
            {"name": "Salsa", "quantity": "1/2", "unit": "cup"},
            {"name": "Lime", "quantity": "1", "unit": ""},
        ],
    },
    {
        "title": "Greek Salad",
        "cuisine": "Greek",
        "servings": 4,
        "instructions": (
            "1. Chop the tomatoes, cucumber and red onion.\n"
            "2. Combine in a bowl with olives and cubed feta.\n"
            "3. Dress with olive oil, oregano and a pinch of salt.\n"
            "4. Toss gently and serve chilled."
        ),
        "ingredients": [
            {"name": "Tomatoes", "quantity": "3", "unit": ""},
            {"name": "Cucumber", "quantity": "1", "unit": ""},
            {"name": "Red onion", "quantity": "1/2", "unit": ""},
            {"name": "Kalamata olives", "quantity": "1/2", "unit": "cup"},
            {"name": "Feta cheese", "quantity": "150", "unit": "g"},
            {"name": "Olive oil", "quantity": "3", "unit": "tbsp"},
        ],
    },
    {
        "title": "Banana Oat Pancakes",
        "cuisine": "Breakfast",
        "servings": 2,
        "instructions": (
            "1. Blend the banana, oats, eggs and milk until smooth.\n"
            "2. Heat a lightly oiled pan over medium heat.\n"
            "3. Pour small rounds of batter and cook until bubbles form.\n"
            "4. Flip and cook the other side. Serve with maple syrup."
        ),
        "ingredients": [
            {"name": "Banana", "quantity": "1", "unit": ""},
            {"name": "Rolled oats", "quantity": "1", "unit": "cup"},
            {"name": "Eggs", "quantity": "2", "unit": ""},
            {"name": "Milk", "quantity": "1/4", "unit": "cup"},
            {"name": "Maple syrup", "quantity": "2", "unit": "tbsp"},
        ],
    },
]


def seed_if_empty(db: Session) -> None:
    """Insert sample data only when the recipes table is empty."""
    if db.query(Recipe).first() is not None:
        return

    for entry in SEED_RECIPES:
        recipe = Recipe(
            title=entry["title"],
            cuisine=entry["cuisine"],
            servings=entry["servings"],
            instructions=entry["instructions"],
            ingredients=[Ingredient(**ing) for ing in entry["ingredients"]],
        )
        db.add(recipe)

    db.commit()
