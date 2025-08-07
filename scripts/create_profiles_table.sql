CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  first_name TEXT,
  last_name TEXT,
  whatsapp_contact TEXT,
  nif TEXT,
  company_name TEXT,
  company_logo_url TEXT,
  date_of_birth DATE,
  address TEXT,
  signature TEXT,
  status TEXT DEFAULT 'ativo' -- Consider using an ENUM type if more statuses are added
);

-- Create a trigger to update the 'updated_at' column automatically
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
BEFORE UPDATE ON profiles
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Policy for users to view their own profile
CREATE POLICY "Users can view their own profile." ON profiles
FOR SELECT USING (auth.uid() = id);

-- Policy for users to update their own profile
CREATE POLICY "Users can update their own profile." ON profiles
FOR UPDATE USING (auth.uid() = id);

-- Policy for users to create their own profile (e.g., after signup)
CREATE POLICY "Users can create their own profile." ON profiles
FOR INSERT WITH CHECK (auth.uid() = id);
