/*
  # Create transactions table for personal finance tracker

  1. New Tables
    - `transactions`
      - `id` (uuid, primary key)
      - `amount` (numeric) - Transaction amount (positive for income, positive for expenses too)
      - `description` (text) - Transaction description
      - `category_id` (uuid) - Foreign key to categories table
      - `type` (text) - Either "income" or "expense"
      - `date` (date) - When the transaction occurred
      - `user_id` (uuid) - Links to the authenticated user
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on `transactions` table
    - Add policies for authenticated users to manage their own transactions

  3. Indexes
    - Add indexes for better query performance on user_id and date
*/

-- Create transactions table
CREATE TABLE IF NOT EXISTS public.transactions (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  amount numeric NOT NULL CHECK (amount > 0),
  description text NOT NULL,
  category_id uuid REFERENCES public.categories(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('income', 'expense')),
  date date NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own transactions"
  ON public.transactions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own transactions"
  ON public.transactions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own transactions"
  ON public.transactions FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own transactions"
  ON public.transactions FOR DELETE
  USING (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS transactions_user_id_idx ON public.transactions(user_id);
CREATE INDEX IF NOT EXISTS transactions_date_idx ON public.transactions(date);
CREATE INDEX IF NOT EXISTS transactions_category_id_idx ON public.transactions(category_id);