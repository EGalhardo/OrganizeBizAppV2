-- Check the actual structure of the metas table
SELECT column_name, data_type, is_nullable
FROM information_schema.columns 
WHERE table_name = 'metas' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- Also check if the table exists at all
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name = 'metas';
