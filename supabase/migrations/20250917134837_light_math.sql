/*
  # Create categories table for personal finance tracker

  1. New Tables
    - `categories`
      - `id` (uuid, primary key)
      - `name` (text) - Category name like "Food", "Transportation"
      - `type` (text) - Either "income" or "expense"
      - `color` (text) - Hex color code for UI display
      - `is_default` (boolean) - Whether it's a pre-seeded category
      - `user_id` (uuid) - Links to the authenticated user
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on `categories` table
    - Add policies for authenticated users to manage their own categories

  3. Default Categories
    - Pre-seed common expense categories (Food, Transportation, etc.)
    - Pre-seed common income categories (Salary, Freelance, etc.)
*/

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create categories table
CREATE TABLE IF NOT EXISTS public.categories (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('income', 'expense')),
  color text NOT NULL,
  is_default boolean DEFAULT false,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own categories"
  ON public.categories FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own categories"
  ON public.categories FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own categories"
  ON public.categories FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own categories"
  ON public.categories FOR DELETE
  USING (auth.uid() = user_id);

-- Insert default categories (these will be created for each new user via the app)
-- Note: Default categories are created programmatically when a user first logs in