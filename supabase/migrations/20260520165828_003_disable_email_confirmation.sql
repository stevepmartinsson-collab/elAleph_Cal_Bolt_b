/*
  # Disable Email Confirmation Requirement

  1. Issue
    - Users receiving "Check Your Email" message on signup
    - Confirmation emails not arriving (or not needed for this use case)
    - 500 errors when trying to fetch profiles after signup

  2. Solution
    - Email confirmation is disabled by default in Supabase but some projects have it enabled
    - This migration is a note - actual email confirmation setting is configured in Supabase Auth settings
    - Fix code to use proper select syntax to avoid 500 errors

  3. Note
    - Email confirmation must be disabled in Supabase Dashboard: Authentication > Providers > Email > Disable Email Confirmation
    - Or configure SMTP to send confirmation emails if confirmation is required
*/

-- This is a placeholder migration documenting the email confirmation issue
-- The actual fix requires disabling email confirmation in Supabase dashboard settings
SELECT 1;
