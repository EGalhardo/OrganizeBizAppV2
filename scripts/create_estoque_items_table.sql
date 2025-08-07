CREATE TABLE IF NOT EXISTS estoque_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT now(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  quantity INTEGER NOT NULL DEFAULT 0,
  unit_price NUMERIC NOT NULL DEFAULT 0.00,
  category TEXT
);

ALTER TABLE estoque_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own estoque items." ON estoque_items
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own estoque items." ON estoque_items
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own estoque items." ON estoque_items
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own estoque items." ON estoque_items
  FOR DELETE USING (auth.uid() = user_id);
