// App.jsx
import { useState } from "react";
import { Search, ChefHat, Clock, Users, X } from "lucide-react";

const API_KEY = import.meta.env.VITE_SPOONACULAR_KEY;

/* ------------------------------------------------------------------ */
/* COMPONENTS */
/* ------------------------------------------------------------------ */

// Search Bar
const SearchBar = ({ query, setQuery, onSearch, loading }) => (
  <form
    onSubmit={onSearch}
    className="relative w-full max-w-lg flex items-center"
  >
    <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
    <input
      type="text"
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      placeholder="Search for delicious recipes..."
      className="w-full pl-14 pr-12 py-4 rounded-2xl border border-gray-200 
                 bg-white/70 backdrop-blur-md shadow-lg 
                 focus:outline-none focus:ring-4 focus:ring-orange-300/60 
                 transition-all duration-300"
      disabled={loading}
    />
    {query && !loading && (
      <button
        type="button"
        onClick={() => setQuery("")}
        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 
                   hover:text-gray-600 transition"
      >
        <X size={20} />
      </button>
    )}
  </form>
);

// Recipe Card
const RecipeCard = ({ recipe }) => (
  <article className="group bg-white/80 backdrop-blur-lg rounded-3xl overflow-hidden shadow-lg 
                      hover:shadow-2xl hover:-translate-y-2 transform transition-all duration-300">
    <div className="relative overflow-hidden">
      <img
        src={recipe.image}
        alt={recipe.title}
        className="w-full h-52 object-cover group-hover:scale-110 transition-transform duration-500"
        loading="lazy"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 
                      group-hover:opacity-100 transition-opacity duration-300" />
    </div>

    <div className="p-6 space-y-3">
      <h3 className="font-bold text-lg text-gray-800 line-clamp-2 
                     group-hover:text-transparent group-hover:bg-clip-text 
                     group-hover:bg-gradient-to-r from-orange-600 to-red-600 transition-all">
        {recipe.title}
      </h3>

      <div className="flex items-center gap-4 text-sm text-gray-500">
        {recipe.readyInMinutes && (
          <span className="flex items-center gap-1">
            <Clock size={16} /> {recipe.readyInMinutes} min
          </span>
        )}
        {recipe.servings && (
          <span className="flex items-center gap-1">
            <Users size={16} /> {recipe.servings} servings
          </span>
        )}
      </div>

      {recipe.summary && (
        <p className="text-gray-600 text-sm line-clamp-3">
          {recipe.summary.replace(/<[^>]*>/g, "")}
        </p>
      )}

      <button className="w-full mt-4 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 
                         text-white font-semibold shadow-md hover:shadow-lg hover:scale-105 
                         transition-all">
        View Recipe
      </button>
    </div>
  </article>
);

// Skeleton Loader
const SkeletonGrid = () => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
    {Array.from({ length: 6 }).map((_, i) => (
      <div
        key={i}
        className="bg-gray-200/50 rounded-3xl animate-pulse h-96"
      />
    ))}
  </div>
);

// Empty State
const EmptyState = ({ message, icon: Icon }) => (
  <div className="text-center py-20">
    <div className="inline-flex items-center justify-center w-20 h-20 rounded-full
                    bg-gradient-to-br from-orange-100 to-red-100 mb-4">
      <Icon className="w-10 h-10 text-orange-500" />
    </div>
    <h3 className="text-xl font-semibold text-gray-700">{message}</h3>
  </div>
);

/* ------------------------------------------------------------------ */
/* MAIN PAGE */
/* ------------------------------------------------------------------ */

export default function App() {
  const [query, setQuery] = useState("");
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchRecipes = async (e) => {
    e?.preventDefault?.();
    if (!query.trim()) return;

    setLoading(true);
    setError("");
    try {
      const res = await fetch(
        `https://api.spoonacular.com/recipes/complexSearch?query=${encodeURIComponent(
          query
        )}&number=12&apiKey=${API_KEY}&addRecipeInformation=true`
      );
      if (!res.ok) throw new Error(res.statusText);
      const data = await res.json();
      setRecipes(data.results ?? []);
    } catch {
      setError("Unable to fetch recipes. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const clear = () => {
    setQuery("");
    setRecipes([]);
    setError("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50">
      {/* HEADER */}
      <header className="sticky top-0 z-20 bg-white/50 backdrop-blur-lg border-b border-orange-100">
        <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
          <div className="flex items-center justify-center gap-3">
            <ChefHat className="text-orange-600 w-9 h-9" />
            <h1 className="text-4xl font-bold tracking-tight text-gray-800">
              Recipe
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-600">
                Search
              </span>
            </h1>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <SearchBar {...{ query, setQuery, loading }} onSearch={fetchRecipes} />
            <button
              onClick={fetchRecipes}
              disabled={loading || !query.trim()}
              className="px-8 py-4 rounded-2xl font-semibold shadow-lg
                         bg-gradient-to-r from-orange-500 to-red-500 text-white
                         hover:shadow-xl hover:scale-105 disabled:opacity-50
                         disabled:cursor-not-allowed transition-all"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Searching…
                </div>
              ) : (
                "Search"
              )}
            </button>
            {(query || recipes.length) && (
              <button
                onClick={clear}
                className="px-6 py-4 rounded-2xl font-semibold bg-gray-200
                           hover:bg-gray-300 transition"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-7xl mx-auto px-4 py-10">
        {error && (
          <div className="mb-8 p-4 rounded-2xl bg-red-100 text-red-700 text-center">
            {error}
          </div>
        )}

        {loading && <SkeletonGrid />}

        {!loading && recipes.length > 0 && (
          <>
            <p className="mb-6 text-gray-600">
              Found <span className="font-semibold text-orange-600">{recipes.length}</span> recipes
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {recipes.map((r) => (
                <RecipeCard key={r.id} recipe={r} />
              ))}
            </div>
          </>
        )}

        {!loading && !error && recipes.length === 0 && query && (
          <EmptyState message="No recipes found" icon={ChefHat} />
        )}

        {!loading && !error && recipes.length === 0 && !query && (
          <EmptyState message="Ready to cook something amazing?" icon={ChefHat} />
        )}
      </main>
    </div>
  );
}
