"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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

const CUISINES = [
  "Italian",
  "Indian",
  "Mexican",
  "Greek",
  "Breakfast",
  "Other",
];

export default function RecipeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  // Edit-mode state for the recipe fields.
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editCuisine, setEditCuisine] = useState("Other");
  const [editServings, setEditServings] = useState(1);
  const [editInstructions, setEditInstructions] = useState("");

  // New-ingredient form state.
  const [newName, setNewName] = useState("");
  const [newQuantity, setNewQuantity] = useState("");
  const [newUnit, setNewUnit] = useState("");

  async function loadRecipe() {
    try {
      const res = await fetch(`${apiUrl}/recipes/${id}`);
      if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`);
      }
      const data: Recipe = await res.json();
      setRecipe(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load recipe");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRecipe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  function startEditing() {
    if (!recipe) return;
    setEditTitle(recipe.title);
    setEditCuisine(recipe.cuisine);
    setEditServings(recipe.servings);
    setEditInstructions(recipe.instructions);
    setEditing(true);
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    setIsUpdating(true);
    try {
      const res = await fetch(`${apiUrl}/recipes/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle,
          cuisine: editCuisine,
          servings: editServings,
          instructions: editInstructions,
        }),
      });
      if (!res.ok) throw new Error("Failed to update recipe");
      const updated: Recipe = await res.json();
      setRecipe(updated);
      setEditing(false);
    } catch {
      alert("Error updating recipe");
    } finally {
      setIsUpdating(false);
    }
  }

  async function handleDeleteRecipe() {
    if (!confirm("Delete this recipe and all its ingredients?")) return;
    setIsUpdating(true);
    try {
      const res = await fetch(`${apiUrl}/recipes/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete recipe");
      router.push("/recipes");
    } catch {
      alert("Error deleting recipe");
      setIsUpdating(false);
    }
  }

  async function handleAddIngredient(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    setIsUpdating(true);
    try {
      const res = await fetch(`${apiUrl}/recipes/${id}/ingredients`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName.trim(),
          quantity: newQuantity.trim() || null,
          unit: newUnit.trim() || null,
        }),
      });
      if (!res.ok) throw new Error("Failed to add ingredient");
      setNewName("");
      setNewQuantity("");
      setNewUnit("");
      await loadRecipe();
    } catch {
      alert("Error adding ingredient");
    } finally {
      setIsUpdating(false);
    }
  }

  async function handleDeleteIngredient(ingredientId: number) {
    setIsUpdating(true);
    try {
      const res = await fetch(
        `${apiUrl}/recipes/${id}/ingredients/${ingredientId}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error("Failed to delete ingredient");
      await loadRecipe();
    } catch {
      alert("Error deleting ingredient");
    } finally {
      setIsUpdating(false);
    }
  }

  if (loading) {
    return (
      <main className="p-8">
        <p className="text-gray-500">Loading recipe…</p>
      </main>
    );
  }

  if (error || !recipe) {
    return (
      <main className="p-8">
        <p className="text-red-600">Error: {error ?? "Recipe not found"}</p>
        <Link href="/recipes" className="text-sm text-blue-600 hover:underline">
          ← Back to list
        </Link>
      </main>
    );
  }

  return (
    <main className="p-8">
      <Link href="/recipes" className="text-sm text-blue-600 hover:underline">
        ← Back to list
      </Link>

      <div className="mt-4 max-w-2xl rounded-lg border border-gray-200 p-6 shadow-sm">
        {editing ? (
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Title</label>
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                required
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="mb-1 block text-sm font-medium">
                  Cuisine
                </label>
                <select
                  value={editCuisine}
                  onChange={(e) => setEditCuisine(e.target.value)}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  {CUISINES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="w-32">
                <label className="mb-1 block text-sm font-medium">
                  Servings
                </label>
                <input
                  type="number"
                  min={1}
                  value={editServings}
                  onChange={(e) => setEditServings(Number(e.target.value))}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">
                Instructions
              </label>
              <textarea
                value={editInstructions}
                onChange={(e) => setEditInstructions(e.target.value)}
                rows={6}
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={isUpdating}
                className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {isUpdating ? "Saving…" : "Save changes"}
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-md border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-2xl font-bold">{recipe.title}</h1>
                <div className="mt-2 flex items-center gap-2 text-sm">
                  <span className="rounded-full bg-gray-100 px-2 py-1 text-gray-700">
                    {recipe.cuisine}
                  </span>
                  <span className="text-gray-500">
                    Serves {recipe.servings}
                  </span>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={startEditing}
                  disabled={isUpdating}
                  className="rounded-md bg-gray-800 px-3 py-2 text-sm text-white hover:bg-gray-900 disabled:opacity-50"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={handleDeleteRecipe}
                  disabled={isUpdating}
                  className="rounded-md bg-red-600 px-3 py-2 text-sm text-white hover:bg-red-700 disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            </div>

            {recipe.instructions && (
              <div className="mt-5">
                <h2 className="mb-1 text-sm font-semibold uppercase tracking-wide text-gray-500">
                  Instructions
                </h2>
                <p className="whitespace-pre-line text-gray-700">
                  {recipe.instructions}
                </p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Ingredients — the related "many" records */}
      <div className="mt-6 max-w-2xl rounded-lg border border-gray-200 p-6 shadow-sm">
        <h2 className="mb-3 text-lg font-semibold">
          Ingredients ({recipe.ingredients.length})
        </h2>

        {recipe.ingredients.length === 0 ? (
          <p className="text-sm text-gray-500">No ingredients yet.</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {recipe.ingredients.map((ing) => (
              <li
                key={ing.id}
                className="flex items-center justify-between py-2 text-sm"
              >
                <span>
                  <span className="font-medium">
                    {[ing.quantity, ing.unit].filter(Boolean).join(" ")}
                  </span>{" "}
                  {ing.name}
                </span>
                <button
                  type="button"
                  onClick={() => handleDeleteIngredient(ing.id)}
                  disabled={isUpdating}
                  className="text-red-600 hover:underline disabled:opacity-50"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}

        <form
          onSubmit={handleAddIngredient}
          className="mt-4 flex gap-2 border-t border-gray-100 pt-4"
        >
          <input
            type="text"
            value={newQuantity}
            onChange={(e) => setNewQuantity(e.target.value)}
            placeholder="Qty"
            className="w-20 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <input
            type="text"
            value={newUnit}
            onChange={(e) => setNewUnit(e.target.value)}
            placeholder="Unit"
            className="w-24 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Ingredient name"
            className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={isUpdating || !newName.trim()}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Add
          </button>
        </form>
      </div>
    </main>
  );
}
