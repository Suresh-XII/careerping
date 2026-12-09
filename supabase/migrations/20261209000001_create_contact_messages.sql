-- ====================================================================
-- CAREERPING MIGRATION 04: Contact Inquiries & Moderation Support
-- ====================================================================

CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_id TEXT NOT NULL,
  name TEXT NOT NULL CHECK (char_length(trim(name)) >= 2),
  email TEXT NOT NULL CHECK (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  subject TEXT NOT NULL CHECK (char_length(trim(subject)) >= 3),
  inquiry_type TEXT NOT NULL DEFAULT 'General Editorial Inquiry',
  message TEXT NOT NULL CHECK (char_length(trim(message)) >= 15),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- Allow public visitors and employers to submit contact/correction inquiries
DROP POLICY IF EXISTS "Allow public contact message submission" ON public.contact_messages;
CREATE POLICY "Allow public contact message submission"
ON public.contact_messages
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Restrict reading/updating/deleting contact messages strictly to verified admins
DROP POLICY IF EXISTS "Admins manage contact messages" ON public.contact_messages;
CREATE POLICY "Admins manage contact messages"
ON public.contact_messages
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());
