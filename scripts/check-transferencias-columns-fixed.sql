-- Check the actual column structure of the transferencias table
SELECT 
    c.column_name,
    c.data_type,
    c.is_nullable,
    c.column_default
FROM information_schema.columns c
WHERE c.table_name = 'transferencias'
  AND c.table_schema = 'public'
ORDER BY c.ordinal_position;

-- Also check if there are any constraints on the table
SELECT 
    tc.constraint_name,
    tc.constraint_type,
    kcu.column_name
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu 
    ON tc.constraint_name = kcu.constraint_name
WHERE tc.table_name = 'transferencias'
  AND tc.table_schema = 'public';
