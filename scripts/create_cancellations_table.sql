CREATE TABLE IF NOT EXISTS cancellations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT now(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  subscription_id UUID REFERENCES subscriptions(id) ON DELETE CASCADE,
  cancellation_reason_id UUID REFERENCES cancellation_reasons(id),
  feedback TEXT,
  cancellation_date DATE NOT NULL DEFAULT now()
);

ALTER TABLE cancellations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own cancellations." ON cancellations
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own cancellations." ON cancellations
  FOR INSERT WITH CHECK (auth.uid() = user_id);
