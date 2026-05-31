"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Stats {
  total_recipes: number;
  total_ingredients: number;
  by_cuisine: Record<string, number>;
}

export default function Home() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/recipes/stats`
        );
        if (!res.ok) {
          throw new Error(`Request failed with status ${res.status}`);
        }
        const data: Stats = await res.json();
        setStats(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load stats");
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  return (
    <main className="mx-auto w-full max-w-3xl p-8">
      <h1 className="text-3xl font-bold">Recipe Manager</h1>
      <p className="mt-2 max-w-xl text-gray-600">
        Keep your go-to recipes in one place — each one with its full list of
        ingredients, serving size, and step-by-step instructions. Add new
        recipes, edit them as you tweak the method, and remove the ones you no
        longer make.
      </p>

      <Link
        href="/recipes"
        className="mt-6 inline-block rounded-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
      >
        Browse recipes →
      </Link>

      <section className="mt-10">
        <h2 className="mb-3 text-lg font-semibold">Your kitchen at a glance</h2>

        {loading && <p className="text-gray-500">Loading stats…</p>}

        {error && (
          <p className="text-red-600">
            Error: {error}. Is the API running on{" "}
            {process.env.NEXT_PUBLIC_API_URL}?
          </p>
        )}

        {stats && (
          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-1 rounded-lg border border-gray-200 p-4 shadow-sm">
                <p className="text-3xl font-bold">{stats.total_recipes}</p>
                <p className="text-sm text-gray-600">Recipes</p>
              </div>
              <div className="flex-1 rounded-lg border border-gray-200 p-4 shadow-sm">
                <p className="text-3xl font-bold">{stats.total_ingredients}</p>
                <p className="text-sm text-gray-600">Ingredients tracked</p>
              </div>
            </div>

            <div className="rounded-lg border border-gray-200 p-4 shadow-sm">
              <p className="mb-2 text-sm font-medium text-gray-700">
                Recipes by cuisine
              </p>
              <div className="flex flex-wrap gap-2">
                {Object.entries(stats.by_cuisine).map(([cuisine, count]) => (
                  <span
                    key={cuisine}
                    className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700"
                  >
                    {cuisine}: {count}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
