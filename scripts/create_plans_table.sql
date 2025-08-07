CREATE TABLE IF NOT EXISTS plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  price NUMERIC NOT NULL,
  currency TEXT NOT NULL DEFAULT 'AOA',
  duration_days INTEGER NOT NULL,
  features JSONB, -- e.g., {'max_users': 5, 'storage_gb': 10}
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- RLS for plans (typically public read, admin write)
ALTER TABLE plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to plans." ON plans
  FOR SELECT USING (TRUE);
