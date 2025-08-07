CREATE TABLE IF NOT EXISTS clientes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT now(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  address TEXT,
  nif TEXT
);

ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own clients." ON clientes
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own clients." ON clientes
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own clients." ON clientes
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own clients." ON clientes
  FOR DELETE USING (auth.uid() = user_id);
