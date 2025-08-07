-- Migration: create_faqs_table
-- Purpose: Create the 'faqs' table to store frequently asked questions and their answers.
-- Affected tables/columns: faqs (new table)
-- Special considerations: Enables Row Level Security (RLS) for public read access.

create table public.faqs (
  id bigint generated always as identity primary key,
  question text not null,
  answer text not null,
  category text,
  order_index integer default 0
);

-- Enable Row Level Security (RLS) for the faqs table
alter table public.faqs enable row level security;

-- Policy for anonymous and authenticated users to select all FAQs (public access)
create policy "Anyone can view FAQs."
on public.faqs for select to anon, authenticated using (true);

-- Policy for service_role to insert FAQs
-- This policy allows only the service_role to add new FAQs.
create policy "Service role can insert FAQs."
on public.faqs for insert to service_role with check (true);

-- Policy for service_role to update FAQs
-- This policy allows only the service_role to update existing FAQs.
create policy "Service role can update FAQs."
on public.faqs for update to service_role using (true) with check (true);

-- Policy for service_role to delete FAQs
-- This policy allows only the service_role to delete FAQs.
create policy "Service role can delete FAQs."
on public.faqs for delete to service_role using (true);
