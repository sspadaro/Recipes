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
  };

  return (
    <>
      <RecipeForm userId={userId} onRecipeAdded={addRecipe} />
      <RecipeList recipes={recipes} errorMessage={errorMessage} loading={loading} />
    </>
  )
}

export default RecipesPage;