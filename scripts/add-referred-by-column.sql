-- Add referred_by column to profiles table for affiliate tracking
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS referred_by TEXT;

-- Add index for better performance on affiliate queries
CREATE INDEX IF NOT EXISTS idx_profiles_referred_by ON public.profiles(referred_by);

-- Add comment to document the column purpose
COMMENT ON COLUMN public.profiles.referred_by IS 'Stores the affiliate code that referred this user (hidden from user interface)';
