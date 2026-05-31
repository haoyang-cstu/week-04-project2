"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Ingredient {
  id: number;
  recipe_id: number;
  name: string;
  quantity: string | null;
  unit: string | null;
}

interface Recipe {
  id: number;
  title: string;
  cuisine: string;
  servings: number;
  instructions: string;
  ingredients: Ingredient[];
}

export default function RecipesPage() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchRecipes() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/recipes`);
        if (!res.ok) {
          throw new Error(`Request failed with status ${res.status}`);
        }
        const data: Recipe[] = await res.json();
        setRecipes(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load recipes");
      } finally {
        setLoading(false);
      }
    }

    fetchRecipes();
  }, []);

  if (loading) {
    return (
      <main className="p-8">
        <p className="text-gray-500">Loading recipes…</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="p-8">
        <p className="text-red-600">Error: {error}</p>
      </main>
    );
  }

  return (
    <main className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Recipes</h1>
        <Link
          href="/recipes/new"
          className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
        >
          + Add a Recipe
        </Link>
      </div>
      {recipes.length === 0 ? (
        <div className="text-gray-500">
          <p>No recipes yet.</p>
          <Link
            href="/recipes/new"
            className="mt-2 inline-block text-blue-600 hover:underline"
          >
            Add your first recipe →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {recipes.map((recipe) => (
            <div
              key={recipe.id}
              className="flex flex-col rounded-lg border border-gray-200 p-4 shadow-sm"
            >
              <h2 className="text-lg font-semibold">{recipe.title}</h2>
              <div className="mt-2 flex items-center gap-2 text-sm">
                <span className="rounded-full bg-gray-100 px-2 py-1 text-gray-700">
                  {recipe.cuisine}
                </span>
                <span className="text-gray-500">
                  Serves {recipe.servings}
                </span>
              </div>
              <p className="mt-3 text-sm text-gray-600">
                {recipe.ingredients.length} ingredient
                {recipe.ingredients.length === 1 ? "" : "s"}
              </p>
              <Link
                href={`/recipes/${recipe.id}`}
                className="mt-3 inline-block text-sm text-blue-600 hover:underline"
              >
                View Recipe →
              </Link>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
