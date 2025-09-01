-- Check the actual structure of the transferencias table
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'transferencias' 
ORDER BY ordinal_position;

-- Check if the table exists
SELECT EXISTS (
   SELECT FROM information_schema.tables 
   WHERE table_name = 'transferencias'
);
