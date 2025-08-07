CREATE TABLE IF NOT EXISTS earnings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT now(),
  affiliate_id UUID REFERENCES affiliates(id) ON DELETE CASCADE,
  amount NUMERIC NOT NULL,
  currency TEXT NOT NULL DEFAULT 'AOA',
  source_event TEXT NOT NULL, -- e.g., 'new_subscription', 'renewal', 'one_time_purchase'
  related_subscription_id UUID REFERENCES subscriptions(id) ON DELETE SET NULL, -- Optional link to a subscription
  status TEXT NOT NULL DEFAULT 'pending' -- e.g., 'pending', 'approved', 'paid', 'reversed'
);

ALTER TABLE earnings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Affiliates can view their own earnings." ON earnings
  FOR SELECT USING (auth.uid() = affiliate_id);
