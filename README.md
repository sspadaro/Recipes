# Recipe Organizer

A web app for saving, organizing, and sharing recipes. Users can create an account, add their own recipes with structured ingredients and step-by-step instructions, tag them, and browse recipes shared by everyone.

## Features

- **Accounts**: sign up, log in, and log out with email and password (Supabase Auth)
- **Shared recipe feed**: anyone can browse all recipes, newest first
- **Add recipes**: create a recipe from the app with name, cooking time, and servings
- **Ownership rules**: only a recipe's owner can edit or delete it, enforced in the database with Row Level Security (RLS)

### In progress

- [ ] Ingredients form (each ingredient stored separately with a quantity and unit)
- [ ] Step-by-step instructions form
- [ ] Tags and filtering by tag
- [ ] Recipe detail view
- [ ] Edit and delete recipes

## Tech Stack

| Layer    | Technology |
|----------|------------|
| Frontend | React 19, TypeScript, Vite |
| Backend  | Supabase (hosted PostgreSQL, Auth, Row Level Security) |
| Linting  | Oxlint |

## Database Design

Recipes are stored in a normalized schema rather than as one big text blob, which makes searching and filtering by ingredient or tag possible later.

| Table                | Purpose |
|----------------------|---------|
| `recipes`            | Core recipe info (name, cooking time, servings, owner) |
| `ingredients`        | Shared list of ingredient names |
| `recipe_ingredients` | Links a recipe to its ingredients, with quantity and unit |
| `recipe_steps`       | Ordered cooking instructions for each recipe |
| `tags`               | Shared list of tags |
| `recipe_tags`        | Links recipes to tags |

**Security:** RLS is enabled on every table. Everyone can read recipes; only the owner can create, update, or delete their own. The shared `ingredients` and `tags` tables are add-only: any logged-in user can read and add to them, but not change or remove entries.

The SQL lives in the [`supabase/`](supabase/) folder:

| File | What it does |
|------|--------------|
| [`schema.sql`](supabase/schema.sql) | Creates the six tables |
| [`policies.sql`](supabase/policies.sql) | Enables RLS and adds the access policies |
| [`tests.sql`](supabase/tests.sql) | Manual tests that act as two users (Alice and Bob) to check each policy allows or blocks what it should |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (a current LTS version, 22 or newer)
- A free [Supabase](https://supabase.com/) project

### 1. Clone and install

```bash
git clone https://github.com/sspadaro/Recipes.git
cd Recipes
npm install
```

### 2. Set up the database

In your Supabase project's **SQL Editor**, run these files in order:

1. `supabase/schema.sql`
2. `supabase/policies.sql`

To check the policies, create two test users in Supabase Auth, replace the user IDs in `supabase/tests.sql` with theirs, and run the tests one block at a time.

### 3. Add environment variables

Create a `.env.local` file in the project root:

```
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

You can find both values in your Supabase project's API settings.

> `.env.local` is in `.gitignore` and should never be committed.

### 4. Run it

```bash
npm run dev
```

Then open the local URL Vite prints (usually http://localhost:5173).

### Other scripts

| Command           | What it does |
|-------------------|--------------|
| `npm run build`   | Type-checks and builds for production into `dist/` |
| `npm run preview` | Serves the production build locally |
| `npm run lint`    | Runs Oxlint |

## Project Structure

```
src/
  components/
    AuthForm.tsx      # sign up / log in form
    RecipesPage.tsx   # holds recipe state, renders the form and list
    RecipeForm.tsx    # create a new recipe
    RecipeList.tsx    # displays recipes
  lib/
    supabase.ts       # Supabase client setup
  types.ts            # shared TypeScript types
  App.tsx             # session handling, shows AuthForm or RecipesPage
  main.tsx            # app entry point
supabase/             # schema, RLS policies, and policy tests (SQL)
```

## Roadmap

- Finish recipe creation (ingredients, steps, tags)
- Search and filter by tag
- Edit and delete recipes
- Mobile-friendly layout
- Deploy (and turn email confirmation back on first)

## What I Learned

- Designing a normalized relational schema in PostgreSQL
- Writing and testing Row Level Security policies
- Handling authentication and session state in React
