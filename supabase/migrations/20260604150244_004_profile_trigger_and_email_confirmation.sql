/*
  # Profile Auto-Creation Trigger & Email Confirmation Support

  1. Problem
    - With email confirmation enabled, the user is NOT authenticated when signUp() returns
    - The client-side profile INSERT (TO authenticated) fails with 401/403
    - We need the profile to be created automatically when auth.users row is inserted

  2. Solution
    - Create a database trigger function that fires on auth.users INSERT
    - The trigger runs with SECURITY DEFINER (elevated privileges), bypassing RLS
    - Profile is created immediately when the auth user row is inserted, before email confirmation
    - The username and email are passed via user_metadata set during signUp()

  3. Changes
    - Drop old manual INSERT policy (no longer needed)
    - Add trigger function handle_new_user()
    - Add trigger on auth.users to call handle_new_user()

  4. Security
    - Trigger function uses SECURITY DEFINER to bypass RLS for the initial profile creation
    - Users still cannot insert profiles directly (policy removed)
    - Users can still update their own profile via existing UPDATE policy
*/

-- Drop the old INSERT policy that required the user to be authenticated
-- (no longer needed since trigger handles profile creation)
DROP POLICY IF EXISTS "Users can insert own profile on signup" ON profiles;

-- Create the trigger function that auto-creates a profile on new auth user
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, username, email, profile_completed, is_admin)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    NEW.email,
    false,
    false
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

-- Drop trigger if it already exists to allow re-creation
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Create trigger to fire after a new user is inserted into auth.users
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
