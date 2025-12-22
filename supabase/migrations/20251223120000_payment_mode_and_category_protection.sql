-- Add payment_mode to transactions with allowed values
ALTER TABLE public.transactions
ADD COLUMN IF NOT EXISTS payment_mode text CHECK (payment_mode IN ('cash','upi','card','netbanking')) DEFAULT 'cash';

-- Enforce non-default categories cannot be deleted by policy
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies WHERE polname = 'Users can delete their own categories'
  ) THEN
    DROP POLICY "Users can delete their own categories" ON public.categories;
  END IF;
END $$;

CREATE POLICY "Users can delete their non-default categories"
  ON public.categories
  FOR DELETE
  USING (auth.uid() = user_id AND is_default = false);

-- Optional: ensure inserts/updates continue to require ownership
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE polname = 'Users can update their own categories'
  ) THEN
    CREATE POLICY "Users can update their own categories"
      ON public.categories FOR UPDATE USING (auth.uid() = user_id);
  END IF;
END $$;
