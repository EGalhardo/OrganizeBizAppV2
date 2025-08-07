-- Migration: create_ai_interactions_table
-- Purpose: Create the 'ai_interactions' table to store user interactions with AI assistance.
-- Affected tables/columns: ai_interactions (new table)
-- Special considerations: Enables Row Level Security (RLS) for user-specific data.

create table public.ai_interactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete cascade not null,
  prompt text not null,
  response text not null,
  created_at timestamp with time zone default now() not null,
  feedback text,
  rating integer check (rating >= 1 and rating <= 5)
);

-- Enable Row Level Security (RLS) for the ai_interactions table
alter table public.ai_interactions enable row level security;

-- Policy for authenticated users to select their own AI interactions
create policy "Authenticated users can view their own AI interactions."
on public.ai_interactions for select to authenticated using (auth.uid() = user_id);

-- Policy for authenticated users to insert their own AI interactions
create policy "Authenticated users can insert their own AI interactions."
on public.ai_interactions for insert to authenticated with check (auth.uid() = user_id);

-- Policy for authenticated users to update their own AI interactions
create policy "Authenticated users can update their own AI interactions."
on public.ai_interactions for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Policy for authenticated users to delete their own AI interactions
create policy "Authenticated users can delete their own AI interactions."
on public.ai_interactions for delete to authenticated using (auth.uid() = user_id);
