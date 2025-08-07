-- Create the afiliados table
CREATE TABLE afiliados (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE, -- The user who is the affiliate
  link_afiliado TEXT NOT NULL UNIQUE,
  status TEXT DEFAULT 'ativo', -- e.g., 'ativo', 'inativo'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE afiliados ENABLE ROW LEVEL SECURITY;

-- Policy to allow users to read their own affiliate link
CREATE POLICY "Users can view their own affiliate link."
  ON afiliados FOR SELECT
  USING (auth.uid() = user_id);

-- Policy to allow users to create their own affiliate link
CREATE POLICY "Users can create their own affiliate link."
  ON afiliados FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy to allow users to update their own affiliate link
CREATE POLICY "Users can update their own affiliate link."
  ON afiliados FOR UPDATE
  USING (auth.uid() = user_id);
