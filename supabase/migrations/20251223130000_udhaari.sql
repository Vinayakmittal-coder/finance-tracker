-- Udhaari (lend/borrow) table
CREATE TABLE IF NOT EXISTS public.udhaari (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  counterparty text NOT NULL,
  amount numeric NOT NULL CHECK (amount > 0),
  type text NOT NULL CHECK (type IN ('lend','borrow')),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','partial','settled')),
  due_date date,
  note text,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.udhaari ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view their udhaari"
  ON public.udhaari FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their udhaari"
  ON public.udhaari FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their udhaari"
  ON public.udhaari FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their udhaari"
  ON public.udhaari FOR DELETE
  USING (auth.uid() = user_id);
