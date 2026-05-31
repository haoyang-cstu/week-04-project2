from sqlalchemy import Column, Integer, String, Text, ForeignKey
from sqlalchemy.orm import relationship

from database import Base


class Recipe(Base):
    __tablename__ = "recipes"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    cuisine = Column(String, nullable=False, default="Other")
    servings = Column(Integer, nullable=False, default=1)
    instructions = Column(Text, nullable=False, default="")

    # One recipe has many ingredients. cascade="all, delete-orphan" means
    # deleting a recipe also deletes its ingredients, and removing an
    # ingredient from this list deletes the row.
    ingredients = relationship(
        "Ingredient",
        back_populates="recipe",
        cascade="all, delete-orphan",
        order_by="Ingredient.id",
    )


class Ingredient(Base):
    __tablename__ = "ingredients"

    id = Column(Integer, primary_key=True, index=True)
    # The foreign key that ties each ingredient to exactly one recipe.
    recipe_id = Column(Integer, ForeignKey("recipes.id"), nullable=False)
    name = Column(String, nullable=False)
    quantity = Column(String, nullable=True)  # kept as text to allow "1/2", "2-3"
    unit = Column(String, nullable=True)

    # The other side of the one-to-many relationship.
    recipe = relationship("Recipe", back_populates="ingredients")
