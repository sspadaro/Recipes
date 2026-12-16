import { useState } from "react";
import type { SubmitEvent } from "react";
import type { Recipe } from "../types";
import { supabase } from "../lib/supabase";

type RecipeFormProps = {
  userId: string;
  onRecipeAdded: (recipe: Recipe) => void;
}

// The form has controlled inputs for name, servings, cooking time, and description. 
// Number inputs give you strings, so convert them, and an empty cooking time should become null.
// It checks the input against your table's rules before saving and shows a friendly message if it fails.
// It does the insert with user_id and .select() chained on. 
// On success, it passes the new row (not the array) to the callback, clears the form, and clears any old error.

function RecipeForm({ userId, onRecipeAdded }: RecipeFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    servings: '',
    cooking_time: '',
    description: ''
  });
  const [errorMessage, setErrorMessage] = useState('');
  const [saving, setSaving] = useState(false);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    // Check that input is valid
    if(formData.name.trim().length > 100 || formData.name.trim().length < 1) {
      setErrorMessage('Name must be between 1 and 100 characters.');
      return;
    }
    if(!Number.isInteger(Number(formData.servings)) || Number(formData.servings) < 1) {
      setErrorMessage('Number of servings must be an integer greater than 0.');
      return;
    }
    if(formData.cooking_time !== '' && (!Number.isInteger(Number(formData.cooking_time)) || Number(formData.cooking_time) < 1)) {
      setErrorMessage('Cooking time must be an integer greater than 0.');
      return;
    }
    if(formData.description !== '' && formData.description.trim().length > 500) {
      setErrorMessage('Description must be at most 500 characters.')
      return;
    }
    // Convert servings and cooking time to numbers, and turn an empty cooking time or description into null.
    const new_cooking_time = formData.cooking_time.trim() === '' ? null : Number(formData.cooking_time);
    const new_servings = Number(formData.servings);
    const new_description = formData.description.trim() === '' ? null : formData.description.trim();

    setSaving(true);

    supabase.from('recipes').insert({
      user_id: userId,
      name: formData.name.trim(),
      servings: new_servings,
      cooking_time_minutes: new_cooking_time,
      description: new_description}).select().single().then(({ data, error }) => {
        if(error) {
          setErrorMessage(error.message);
        } else {
          onRecipeAdded(data);
          setFormData({
            name: '',
            servings: '',
            cooking_time: '',
            description: ''
          })
          setErrorMessage('');
          setSaving(false);
        }
      })
  };

  
  return (
    <>
      <form onSubmit={handleSubmit}>
        <label>
          Name:
          <input type="text" name="name" value={formData.name} onChange={(e) => 
            setFormData((previous) => ({ ...previous, name: e.target.value }))} />
        </label>
        <label>
          Description:
          <input type="text" name="description" placeholder="Optional" value={formData.description} onChange={(e) => 
            setFormData((previous) => ({ ...previous, description: e.target.value }))} />
        </label>
        <label>
          Servings:
          <input type="number" name="servings" value={formData.servings} onChange={(e) => 
            setFormData((previous) => ({ ...previous, servings: e.target.value }))} />
        </label>
        <label>
          Cooking Time (in Minutes):
          <input type="number" name="cooking_time" placeholder="Optional" value={formData.cooking_time} onChange={(e) => 
            setFormData((previous) => ({ ...previous, cooking_time: e.target.value }))} />
        </label>
        <input type="submit" value="Submit" disabled={saving} />
      </form>
      {errorMessage &&
        <p>{errorMessage}</p>}
    </>
  )
}

export default RecipeForm