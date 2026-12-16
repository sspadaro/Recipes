import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import type { Recipe } from "../types";
import RecipeList from "./RecipeList";
import RecipeForm from "./RecipeForm";

type RecipePageProps = {
  userId: string;
}

function RecipesPage({ userId }: RecipePageProps) {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState('');
  
  useEffect(() => {
    supabase.from('recipes').select().order('created_at', { ascending: false }).then(({ data, error }) => {
      if(error) {
        setErrorMessage(error.message)
      } else {
        setRecipes(data)
      }
      setLoading(false)
    })
  }, []);

  function addRecipe(newRecipe: Recipe) {
    setRecipes((prev) => [newRecipe, ...prev])
  }

  function deleteRecipe(recipeId: string) {
    if(!window.confirm("Delete this recipe?")) return
    supabase.from('recipes').delete().eq('recipe_id', recipeId).select().then(({ data, error }) => {
      if(error) {
        setActionError(error.message)
        return
      } else if (data.length === 0) {
        setActionError("Couldn't delete that recipe.")
        return
      } else {
        setRecipes((prev) => prev.filter((recipe) => recipe.recipe_id !== recipeId))
        setActionError('')
      }
    })
  }

  return (
    <>
      <RecipeForm userId={userId} onRecipeAdded={addRecipe} />
      <RecipeList recipes={recipes} errorMessage={errorMessage} loading={loading} userId={userId} onDelete={deleteRecipe} />
      {actionError && <p>{actionError}</p>}
    </>
  )
}

export default RecipesPage;