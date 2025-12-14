-- Enable pg_trgm extension for trigram indexes
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Drop the old regular B-tree index on name (not useful for ILIKE searches)
DROP INDEX IF EXISTS "user_name_idx";

-- Create GIN trigram indexes for performant ILIKE searches
CREATE INDEX IF NOT EXISTS "user_name_trgm_idx" ON "users" USING gin ("name" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "user_email_trgm_idx" ON "users" USING gin ("email" gin_trgm_ops);

