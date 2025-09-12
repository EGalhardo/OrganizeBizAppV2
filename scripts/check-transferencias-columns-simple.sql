-- Check what columns actually exist in the transferencias table
SELECT column_name, data_type, is_nullable
FROM information_schema.columns 
WHERE table_name = 'transferencias' 
  AND table_schema = 'public'
ORDER BY ordinal_position;

-- Also check if the table exists
SELECT EXISTS (
  SELECT FROM information_schema.tables 
  WHERE table_name = 'transferencias' 
    AND table_schema = 'public'
) as table_exists;
