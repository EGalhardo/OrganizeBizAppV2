-- Create the carteiras table
CREATE TABLE carteiras (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE, -- Link to Supabase Auth users table
  nome_carteira TEXT NOT NULL,
  tipo_carteira TEXT, -- e.g., 'Dinheiro', 'Banco', 'Crédito'
  saldo_atual NUMERIC(15, 2) DEFAULT 0.00 NOT NULL,
  moeda TEXT DEFAULT 'AOA' NOT NULL, -- Default currency
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE carteiras ENABLE ROW LEVEL SECURITY;

-- Policy to allow users to read their own carteiras
CREATE POLICY "Users can view their own carteiras."
  ON carteiras FOR SELECT
  USING (auth.uid() = user_id);

-- Policy to allow users to insert their own carteiras
CREATE POLICY "Users can create their own carteiras."
  ON carteiras FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy to allow users to update their own carteiras
CREATE POLICY "Users can update their own carteiras."
  ON carteiras FOR UPDATE
  USING (auth.uid() = user_id);

-- Policy to prevent users from deleting other users' carteiras
CREATE POLICY "Users can delete their own carteiras."
  ON carteiras FOR DELETE
  USING (auth.uid() = user_id);
