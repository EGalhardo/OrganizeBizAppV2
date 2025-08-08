CREATE TABLE IF NOT EXISTS metas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT now(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE, -- Adicionado: Coluna user_id
  name TEXT NOT NULL,
  description TEXT,
  target_amount NUMERIC NOT NULL DEFAULT 0.00,
  current_amount NUMERIC NOT NULL DEFAULT 0.00,
  due_date DATE,
  status TEXT DEFAULT 'Pendente',
  modulo TEXT,
  tipo TEXT,
  periodo TEXT
);

ALTER TABLE metas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own metas." ON metas
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own metas." ON metas
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own metas." ON metas
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own metas." ON metas
  FOR DELETE USING (auth.uid() = user_id);
