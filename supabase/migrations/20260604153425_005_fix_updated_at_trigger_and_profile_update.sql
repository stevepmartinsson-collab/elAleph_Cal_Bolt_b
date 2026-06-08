/*
  # Fix Profile Update: Add updated_at Auto-Trigger

  1. Problem
    - PATCH requests to profiles return 500 Internal Server Error
    - The updated_at column has a DEFAULT of now() but no trigger to auto-update on row changes
    - PostgREST may fail when updated_at is not properly managed during updates

  2. Solution
    - Enable the moddatetime extension (Supabase built-in)
    - Add trigger to auto-update updated_at on every row change
    - This ensures updated_at is always current and PostgREST can process updates correctly

  3. Security
    - No security changes - only adding a utility trigger
*/

-- Enable the moddatetime extension if not already enabled
CREATE EXTENSION IF NOT EXISTS moddatetime SCHEMA extensions;

-- Add trigger to auto-update updated_at on profiles
DROP TRIGGER IF EXISTS handle_updated_at ON public.profiles;
CREATE TRIGGER handle_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION extensions.moddatetime('updated_at');
