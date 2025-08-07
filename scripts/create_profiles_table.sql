-- Create the profiles table
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id), -- Link to Supabase Auth users table
  first_name TEXT,
  last_name TEXT,
  whatsapp_contact TEXT,
  nif TEXT,
  company_name TEXT,
  company_logo_url TEXT,
  date_of_birth DATE,
  address TEXT,
  signature TEXT,
  profile_image_url TEXT,
  status TEXT DEFAULT 'ativo',
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Policy to allow users to read their own profile
CREATE POLICY "Users can view their own profile."
  ON profiles FOR SELECT
  USING (auth.uid() = id);

-- Policy to allow users to update their own profile
CREATE POLICY "Users can update their own profile."
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Policy to allow users to insert their own profile (on signup)
CREATE POLICY "Users can create their own profile."
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);
