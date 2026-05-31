from typing import List, Optional

from pydantic import BaseModel, Field


# ----- Ingredient schemas -----


class IngredientCreate(BaseModel):
    name: str = Field(..., min_length=1)
    quantity: Optional[str] = None
    unit: Optional[str] = None


class IngredientResponse(BaseModel):
    id: int
    recipe_id: int
    name: str
    quantity: Optional[str]
    unit: Optional[str]

    model_config = {"from_attributes": True}


# ----- Recipe schemas -----


class RecipeCreate(BaseModel):
    title: str = Field(..., min_length=1)
    cuisine: str = "Other"
    servings: int = Field(default=1, ge=1)
    instructions: str = ""
    # A recipe can be created together with its ingredients in one request.
    ingredients: List[IngredientCreate] = []


class RecipeUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1)
    cuisine: Optional[str] = None
    servings: Optional[int] = Field(default=None, ge=1)
    instructions: Optional[str] = None


class RecipeResponse(BaseModel):
    id: int
    title: str
    cuisine: str
    servings: int
    instructions: str
    ingredients: List[IngredientResponse] = []

    model_config = {"from_attributes": True}
