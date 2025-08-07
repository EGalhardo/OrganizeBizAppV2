-- Migration: create_legal_documents_table
-- Purpose: Create the 'legal_documents' table to store terms and policies content.
-- Affected tables/columns: legal_documents (new table)
-- Special considerations: Enables Row Level Security (RLS) for public read access.

create table public.legal_documents (
  id bigint generated always as identity primary key,
  type text not null unique, -- e.g., 'terms_of_service', 'privacy_policy'
  version text not null,
  content text not null,
  published_at timestamp with time zone default now() not null
);

-- Enable Row Level Security (RLS) for the legal_documents table
alter table public.legal_documents enable row level security;

-- Policy for anonymous and authenticated users to select all legal documents (public access)
create policy "Anyone can view legal documents."
on public.legal_documents for select to anon, authenticated using (true);

-- Policy for service_role to insert legal documents
-- This policy allows only the service_role to add new legal documents.
create policy "Service role can insert legal documents."
on public.legal_documents for insert to service_role with check (true);

-- Policy for service_role to update legal documents
-- This policy allows only the service_role to update existing legal documents.
create policy "Service role can update legal documents."
on public.legal_documents for update to service_role using (true) with check (true);

-- Policy for service_role to delete legal documents
-- This policy allows only the service_role to delete legal documents.
create policy "Service role can delete legal documents."
on public.legal_documents for delete to service_role using (true);
