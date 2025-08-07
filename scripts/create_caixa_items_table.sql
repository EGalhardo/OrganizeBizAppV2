CREATE TABLE IF NOT EXISTS caixa_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT now(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  initial_balance NUMERIC DEFAULT 0.00
);

ALTER TABLE caixa_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own caixa items." ON caixa_items
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own caixa items." ON caixa_items
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own caixa items." ON caixa_items
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own caixa items." ON caixa_items
  FOR DELETE USING (auth.uid() = user_id);
