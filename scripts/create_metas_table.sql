CREATE TABLE IF NOT EXISTS metas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(), -- Duplicate line, should be removed or kept as intended
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  target_amount NUMERIC NOT NULL,
  current_amount NUMERIC DEFAULT 0.00,
  due_date DATE,
  status TEXT DEFAULT 'pending' -- 'pending', 'achieved', 'failed'
);

ALTER TABLE metas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own goals." ON metas
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own goals." ON metas
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own goals." ON metas
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own goals." ON metas
  FOR DELETE USING (auth.uid() = user_id);
