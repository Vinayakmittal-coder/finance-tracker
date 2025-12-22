-- Recurring transactions master table
CREATE TABLE IF NOT EXISTS public.recurring_transactions (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  title text NOT NULL,
  amount numeric NOT NULL CHECK (amount > 0),
  type text NOT NULL CHECK (type IN ('income','expense')),
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  interval text NOT NULL CHECK (interval IN ('daily','weekly','monthly','yearly')),
  start_date date NOT NULL,
  next_run_at date NOT NULL,
  occurrences_remaining integer,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.recurring_transactions ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view their recurring transactions"
  ON public.recurring_transactions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their recurring transactions"
  ON public.recurring_transactions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their recurring transactions"
  ON public.recurring_transactions FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their recurring transactions"
  ON public.recurring_transactions FOR DELETE
  USING (auth.uid() = user_id);
