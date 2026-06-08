/*
  # Fix Profile RLS for Signup

  1. Issue
    - New users cannot insert their own profile during signup
    - The current INSERT policy requires auth, but signup happens before auth is fully established
    - 403 Forbidden error when trying to create profile after signup

  2. Solution
    - Add policy allowing authenticated users to insert their own profile (matching their auth.uid())
    - This allows the signup flow to succeed while maintaining security

  3. Security
    - Policy checks that the user can only insert a profile where id = their own auth.uid()
    - Prevents users from creating profiles for other users
*/

-- Add policy to allow users to insert their own profile during signup
CREATE POLICY "Users can insert own profile on signup"
  ON profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);
